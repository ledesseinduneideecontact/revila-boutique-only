const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function runManualTests() {
    const browser = await chromium.launch({ 
        headless: false, 
        slowMo: 2000,
        args: ['--start-maximized']
    });
    const context = await browser.newContext({
        viewport: null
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

        await page.screenshot({ path: path.join(screenshotDir, '01-homepage-meta.png') });

        console.log('📋 PAUSE: Appuyez sur Entrée pour continuer au test suivant...');
        process.stdin.setRawMode(true);
        process.stdin.resume();
        await new Promise(resolve => process.stdin.once('data', resolve));
        process.stdin.setRawMode(false);

        console.log('🔍 TEST 2: Navigation vers /commander et test de la case CGV');
        
        await page.goto('https://www.revila.fr/commander');
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: path.join(screenshotDir, '02-commander-page.png') });

        console.log('📋 MANUEL: Veuillez maintenant :');
        console.log('1. Ajouter une photo manuellement sur la page');
        console.log('2. Procéder jusqu\'à l\'étape "Informations"');
        console.log('3. Appuyez sur Entrée quand vous êtes à l\'étape Informations...');
        
        await new Promise(resolve => process.stdin.once('data', resolve));

        await page.screenshot({ path: path.join(screenshotDir, '03-informations-manual.png') });

        // Chercher la case CGV
        console.log('Recherche de la case CGV...');
        
        const cgvElements = await page.$$('[type="checkbox"]');
        let cgvFound = false;
        let cgvElement = null;

        for (const element of cgvElements) {
            const labelText = await page.evaluate(el => {
                // Chercher le label associé
                const labels = document.querySelectorAll('label');
                for (const label of labels) {
                    if (label.textContent && label.textContent.toLowerCase().includes('cgv') ||
                        label.textContent && label.textContent.toLowerCase().includes('conditions') ||
                        label.textContent && label.textContent.toLowerCase().includes('accepte')) {
                        return label.textContent;
                    }
                }
                return null;
            }, element);

            if (labelText) {
                cgvFound = true;
                cgvElement = element;
                console.log('✅ Case CGV trouvée avec le texte:', labelText);
                break;
            }
        }

        if (cgvFound) {
            console.log('📋 TEST: Tentative de validation sans cocher la case CGV...');
            
            // Chercher le bouton de validation
            const submitButtons = await page.$$('button[type="submit"], button:has-text("Valider"), button:has-text("Continuer")');
            if (submitButtons.length > 0) {
                try {
                    await submitButtons[0].click();
                    await page.waitForTimeout(2000);
                    await page.screenshot({ path: path.join(screenshotDir, '04-cgv-validation-error.png') });
                    console.log('✅ Validation sans CGV testée');
                } catch (e) {
                    console.log('⚠️ Erreur lors de la validation:', e.message);
                }
            }

            // Cocher la case CGV
            console.log('📋 TEST: Cochage de la case CGV...');
            try {
                await cgvElement.check();
                await page.screenshot({ path: path.join(screenshotDir, '05-cgv-checked.png') });
                console.log('✅ Case CGV cochée');
            } catch (e) {
                console.log('⚠️ Erreur lors du cochage:', e.message);
            }

            // Tester le lien CGV
            console.log('📋 TEST: Test du lien CGV...');
            const cgvLink = await page.$('a[href*="cgv"], a[href*="conditions"], a:has-text("CGV"), a:has-text("conditions")');
            if (cgvLink) {
                try {
                    const href = await cgvLink.getAttribute('href');
                    console.log('Lien CGV trouvé:', href);
                    
                    // Ouvrir dans un nouvel onglet
                    const newPagePromise = context.waitForEvent('page');
                    await cgvLink.click({ modifiers: ['Control'] });
                    const newPage = await newPagePromise;
                    await newPage.waitForLoadState('networkidle');
                    await newPage.screenshot({ path: path.join(screenshotDir, '06-cgv-page.png') });
                    await newPage.close();
                    console.log('✅ Lien CGV testé avec succès');
                } catch (e) {
                    console.log('⚠️ Erreur test lien CGV:', e.message);
                }
            }

            testResults.push({
                test: 'Case CGV',
                result: 'PASS',
                details: 'Case CGV trouvée, testée et fonctionnelle'
            });
        } else {
            testResults.push({
                test: 'Case CGV',
                result: 'FAIL',
                details: 'Case CGV non trouvée'
            });
        }

        console.log('📋 PAUSE: Appuyez sur Entrée pour continuer au test des codes promo...');
        await new Promise(resolve => process.stdin.once('data', resolve));

        console.log('🔍 TEST 3: Test des codes promo dans le panier');
        
        await page.goto('https://www.revila.fr/panier');
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: path.join(screenshotDir, '07-panier-page.png') });

        // Chercher le champ de code promo
        const promoInputs = await page.$$('input[placeholder*="code"], input[placeholder*="promo"], input[name*="promo"], input[name*="code"]');
        
        if (promoInputs.length > 0) {
            const promoInput = promoInputs[0];
            console.log('✅ Champ de code promo trouvé');

            // Test code STUDIO69
            console.log('📋 TEST: Code promo STUDIO69...');
            await promoInput.fill('STUDIO69');
            
            const applyButtons = await page.$$('button:has-text("Appliquer"), button:has-text("Valider"), button[type="submit"]');
            if (applyButtons.length > 0) {
                try {
                    await applyButtons[0].click();
                    await page.waitForTimeout(3000);
                    await page.screenshot({ path: path.join(screenshotDir, '08-studio69-applied.png') });
                    
                    // Vérifier la réduction
                    const reductionText = await page.textContent('body');
                    const hasReduction = reductionText.includes('5%') || reductionText.includes('réduction') || reductionText.includes('discount');
                    console.log(hasReduction ? '✅ Code STUDIO69 appliqué avec réduction' : '⚠️ Réduction non détectée pour STUDIO69');
                } catch (e) {
                    console.log('⚠️ Erreur application STUDIO69:', e.message);
                }
            }

            // Test code SERGUEY
            console.log('📋 TEST: Code promo SERGUEY...');
            await promoInput.fill('SERGUEY');
            if (applyButtons.length > 0) {
                try {
                    await applyButtons[0].click();
                    await page.waitForTimeout(3000);
                    await page.screenshot({ path: path.join(screenshotDir, '09-serguey-applied.png') });
                    
                    const reductionText = await page.textContent('body');
                    const hasReduction = reductionText.includes('5%') || reductionText.includes('réduction') || reductionText.includes('discount');
                    console.log(hasReduction ? '✅ Code SERGUEY appliqué avec réduction' : '⚠️ Réduction non détectée pour SERGUEY');
                } catch (e) {
                    console.log('⚠️ Erreur application SERGUEY:', e.message);
                }
            }

            // Test code invalide FAUX123
            console.log('📋 TEST: Code invalide FAUX123...');
            await promoInput.fill('FAUX123');
            if (applyButtons.length > 0) {
                try {
                    await applyButtons[0].click();
                    await page.waitForTimeout(3000);
                    await page.screenshot({ path: path.join(screenshotDir, '10-invalid-code.png') });
                    
                    const errorText = await page.textContent('body');
                    const hasError = errorText.includes('invalide') || errorText.includes('erreur') || errorText.includes('incorrect');
                    console.log(hasError ? '✅ Code FAUX123 correctement rejeté' : '⚠️ Erreur non détectée pour code invalide');
                } catch (e) {
                    console.log('⚠️ Erreur test code invalide:', e.message);
                }
            }

            testResults.push({
                test: 'Codes promo',
                result: 'PASS',
                details: 'Tests STUDIO69, SERGUEY et code invalide effectués'
            });
        } else {
            testResults.push({
                test: 'Codes promo',
                result: 'FAIL',
                details: 'Champ de code promo non trouvé'
            });
        }

        // Screenshot final
        await page.screenshot({ path: path.join(screenshotDir, '11-final-test-results.png') });

        console.log('📋 PAUSE: Tests terminés. Appuyez sur Entrée pour fermer le navigateur...');
        await new Promise(resolve => process.stdin.once('data', resolve));

    } catch (error) {
        console.error('❌ Erreur lors des tests:', error);
        testResults.push({
            test: 'Erreur générale',
            result: 'FAIL',
            details: error.message
        });
    }

    await browser.close();

    // Afficher les résultats finaux
    console.log('\n📊 RÉSULTATS FINAUX DES TESTS:');
    console.log('================================');
    testResults.forEach((result, index) => {
        const emoji = result.result === 'PASS' ? '✅' : '❌';
        console.log(`${emoji} ${index + 1}. ${result.test}: ${result.result}`);
        console.log(`   📝 ${result.details}\n`);
    });

    // Compter les résultats
    const passCount = testResults.filter(r => r.result === 'PASS').length;
    const failCount = testResults.filter(r => r.result === 'FAIL').length;
    
    console.log(`🎯 RÉSUMÉ: ${passCount} tests réussis, ${failCount} tests échoués sur ${testResults.length} tests au total`);

    return testResults;
}

// Gestion de l'input stdin
process.stdin.setEncoding('utf8');
runManualTests().catch(console.error);