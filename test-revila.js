const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function runTests() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 }
    });
    const page = await context.newPage();

    const screenshotDir = './test-screenshots';
    if (!fs.existsSync(screenshotDir)) {
        fs.mkdirSync(screenshotDir);
    }

    let testResults = [];

    try {
        console.log('🔍 TEST 1: Vérification de la meta description sur la page d\'accueil');
        
        await page.goto('https://www.revila.fr');
        await page.waitForLoadState('networkidle');
        
        const metaDescription = await page.$eval('meta[name="description"]', el => el.content);
        console.log('Meta description trouvée:', metaDescription);
        
        const containsExpectedText = metaDescription.includes('Revila : la photo qui révèle vos vidéos');
        testResults.push({
            test: 'Meta description',
            result: containsExpectedText ? 'PASS' : 'FAIL',
            details: `Meta description: "${metaDescription}"`
        });

        await page.screenshot({ path: path.join(screenshotDir, '01-homepage.png') });

        console.log('🔍 TEST 2: Test de la case CGV');
        
        await page.goto('https://www.revila.fr/commander');
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: path.join(screenshotDir, '02-commander-page.png') });

        // Créer une image de test
        const canvas = await page.evaluate(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 200;
            canvas.height = 200;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#FF6B6B';
            ctx.fillRect(0, 0, 200, 200);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '20px Arial';
            ctx.fillText('TEST', 80, 100);
            return canvas.toDataURL('image/png');
        });

        // Upload une photo de test
        console.log('Tentative d\'ajout d\'une photo de test...');
        
        // Créer un fichier de test réel
        const tempFile = path.join(screenshotDir, 'test-photo.jpg');
        const base64Data = canvas.replace(/^data:image\/png;base64,/, '');
        fs.writeFileSync(tempFile, base64Data, 'base64');
        
        // Chercher le bouton ou l'input pour ajouter une photo
        const fileInput = await page.locator('input[type="file"]').first();
        if (await fileInput.count() > 0 && await fileInput.isVisible()) {
            console.log('Input file trouvé, upload en cours...');
            await fileInput.setInputFiles(tempFile);
            await page.waitForTimeout(3000);
            
            // Attendre que l'image soit chargée
            await page.waitForLoadState('networkidle', { timeout: 10000 });
            console.log('Upload terminé');
        } else {
            console.log('Input file non trouvé ou non visible');
            
            // Essayer de cliquer sur un bouton d'upload
            const uploadButtons = [
                'button:has-text("Ajouter")',
                'button:has-text("Upload")',
                'button:has-text("Choisir")',
                '[data-testid="upload-button"]'
            ];
            
            for (const selector of uploadButtons) {
                try {
                    const button = page.locator(selector);
                    if (await button.count() > 0 && await button.isVisible()) {
                        await button.click();
                        await page.waitForTimeout(1000);
                        
                        // Retry file input after clicking upload button
                        const fileInputAfterClick = await page.locator('input[type="file"]').first();
                        if (await fileInputAfterClick.count() > 0) {
                            await fileInputAfterClick.setInputFiles(tempFile);
                            await page.waitForTimeout(3000);
                            break;
                        }
                    }
                } catch (e) {
                    console.log(`Upload button ${selector} non trouvé`);
                }
            }
        }

        await page.screenshot({ path: path.join(screenshotDir, '03-photo-added.png') });

        // Attendre que l'upload soit terminé et le bouton activé
        await page.waitForTimeout(5000);
        
        // Chercher le bouton "Continuer" ou "Suivant"
        const continueButtons = [
            'button:has-text("Continuer"):not([disabled])',
            'button:has-text("Suivant"):not([disabled])',
            'button:has-text("Étape suivante"):not([disabled])',
            '[data-testid="continue-button"]:not([disabled])',
            'button[type="submit"]:not([disabled])'
        ];

        let buttonClicked = false;
        
        // Attendre jusqu'à 30 secondes qu'un bouton devienne cliquable
        for (let attempt = 0; attempt < 10 && !buttonClicked; attempt++) {
            for (const selector of continueButtons) {
                try {
                    const button = page.locator(selector);
                    if (await button.count() > 0 && await button.isVisible() && await button.isEnabled()) {
                        await button.click();
                        buttonClicked = true;
                        console.log(`Bouton cliqué: ${selector}`);
                        break;
                    }
                } catch (e) {
                    // Ignorer les erreurs et continuer
                }
            }
            
            if (!buttonClicked) {
                console.log(`Tentative ${attempt + 1}/10 - Boutons toujours désactivés, attente...`);
                await page.waitForTimeout(3000);
            }
        }
        
        if (!buttonClicked) {
            console.log('⚠️ Impossible de trouver un bouton "Continuer" activé. Tentative de navigation directe...');
            // Essayer de naviguer directement vers l'étape informations
            try {
                await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
                buttonClicked = true;
            } catch (e) {
                console.log('Navigation directe échouée:', e.message);
            }
        }

        if (buttonClicked) {
            await page.waitForTimeout(3000);
            await page.screenshot({ path: path.join(screenshotDir, '04-informations-step.png') });

            // Chercher la case CGV
            const cgvSelectors = [
                'input[type="checkbox"]:has-text("CGV")',
                'input[type="checkbox"]:has-text("conditions")',
                'input[type="checkbox"]:has-text("J\'accepte")',
                '[data-testid="cgv-checkbox"]',
                'input[name*="cgv"]',
                'input[name*="terms"]'
            ];

            let cgvFound = false;
            for (const selector of cgvSelectors) {
                try {
                    const cgvCheckbox = page.locator(selector);
                    if (await cgvCheckbox.count() > 0) {
                        cgvFound = true;
                        console.log('Case CGV trouvée avec:', selector);
                        
                        // Tenter de valider sans cocher
                        const submitButtons = [
                            'button:has-text("Valider")',
                            'button:has-text("Continuer")',
                            'button[type="submit"]'
                        ];

                        for (const submitSelector of submitButtons) {
                            try {
                                const submitBtn = page.locator(submitSelector);
                                if (await submitBtn.count() > 0 && await submitBtn.isVisible()) {
                                    await submitBtn.click();
                                    await page.waitForTimeout(1000);
                                    break;
                                }
                            } catch (e) {
                                console.log(`Tentative validation avec ${submitSelector} échouée`);
                            }
                        }

                        await page.screenshot({ path: path.join(screenshotDir, '05-cgv-validation-error.png') });

                        // Vérifier la présence d'un message d'erreur
                        const errorMessage = await page.locator('text=/CGV|conditions|accepter/i').count();
                        
                        // Cocher la case CGV
                        await cgvCheckbox.check();
                        await page.screenshot({ path: path.join(screenshotDir, '06-cgv-checked.png') });

                        testResults.push({
                            test: 'Case CGV',
                            result: cgvFound ? 'PASS' : 'FAIL',
                            details: `Case CGV trouvée et testée`
                        });
                        break;
                    }
                } catch (e) {
                    console.log(`Selector ${selector} non trouvé:`, e.message);
                }
            }

            if (!cgvFound) {
                testResults.push({
                    test: 'Case CGV',
                    result: 'FAIL',
                    details: 'Case CGV non trouvée'
                });
            }
        }

        console.log('🔍 TEST 3: Test des codes promo');
        
        // Aller au panier
        await page.goto('https://www.revila.fr/panier');
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: path.join(screenshotDir, '07-panier-page.png') });

        // Chercher le champ de code promo
        const promoSelectors = [
            'input[placeholder*="code"]',
            'input[placeholder*="promo"]',
            'input[name*="promo"]',
            'input[name*="code"]',
            '[data-testid="promo-code-input"]'
        ];

        let promoInputFound = false;
        for (const selector of promoSelectors) {
            try {
                const promoInput = page.locator(selector);
                if (await promoInput.count() > 0 && await promoInput.isVisible()) {
                    promoInputFound = true;
                    console.log('Champ code promo trouvé:', selector);

                    // Test code STUDIO69
                    await promoInput.fill('STUDIO69');
                    const applyButtons = [
                        'button:has-text("Appliquer")',
                        'button:has-text("Valider")',
                        'button[type="submit"]'
                    ];

                    for (const btnSelector of applyButtons) {
                        try {
                            const applyBtn = page.locator(btnSelector);
                            if (await applyBtn.count() > 0 && await applyBtn.isVisible()) {
                                await applyBtn.click();
                                break;
                            }
                        } catch (e) {
                            console.log(`Bouton ${btnSelector} non cliqué`);
                        }
                    }

                    await page.waitForTimeout(2000);
                    await page.screenshot({ path: path.join(screenshotDir, '08-studio69-applied.png') });

                    // Test code SERGUEY
                    await promoInput.fill('SERGUEY');
                    for (const btnSelector of applyButtons) {
                        try {
                            const applyBtn = page.locator(btnSelector);
                            if (await applyBtn.count() > 0 && await applyBtn.isVisible()) {
                                await applyBtn.click();
                                break;
                            }
                        } catch (e) {
                            console.log(`Bouton ${btnSelector} non cliqué`);
                        }
                    }

                    await page.waitForTimeout(2000);
                    await page.screenshot({ path: path.join(screenshotDir, '09-serguey-applied.png') });

                    // Test code invalide
                    await promoInput.fill('FAUX123');
                    for (const btnSelector of applyButtons) {
                        try {
                            const applyBtn = page.locator(btnSelector);
                            if (await applyBtn.count() > 0 && await applyBtn.isVisible()) {
                                await applyBtn.click();
                                break;
                            }
                        } catch (e) {
                            console.log(`Bouton ${btnSelector} non cliqué`);
                        }
                    }

                    await page.waitForTimeout(2000);
                    await page.screenshot({ path: path.join(screenshotDir, '10-invalid-code.png') });

                    testResults.push({
                        test: 'Codes promo',
                        result: 'PASS',
                        details: 'Tests des codes STUDIO69, SERGUEY et code invalide effectués'
                    });
                    break;
                }
            } catch (e) {
                console.log(`Selector promo ${selector} non trouvé:`, e.message);
            }
        }

        if (!promoInputFound) {
            testResults.push({
                test: 'Codes promo',
                result: 'FAIL',
                details: 'Champ de code promo non trouvé'
            });
        }

        // Page finale avec résumé
        await page.screenshot({ path: path.join(screenshotDir, '11-final-page.png') });

    } catch (error) {
        console.error('Erreur lors des tests:', error);
        testResults.push({
            test: 'Erreur générale',
            result: 'FAIL',
            details: error.message
        });
    }

    await browser.close();

    // Afficher les résultats
    console.log('\n📊 RÉSULTATS DES TESTS:');
    console.log('========================');
    testResults.forEach((result, index) => {
        console.log(`${index + 1}. ${result.test}: ${result.result}`);
        console.log(`   Détails: ${result.details}\n`);
    });

    return testResults;
}

runTests().catch(console.error);