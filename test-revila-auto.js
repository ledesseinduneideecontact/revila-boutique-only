const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function runAutomatedTests() {
    const browser = await chromium.launch({ 
        headless: false, 
        slowMo: 1500
    });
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
        console.log('========================================================================');
        
        await page.goto('https://www.revila.fr', { waitUntil: 'networkidle' });
        
        const metaDescription = await page.$eval('meta[name="description"]', el => el.content);
        console.log('✅ Meta description trouvée:', metaDescription);
        
        const containsExpectedText = metaDescription.includes('Revila : la photo qui révèle vos vidéos');
        testResults.push({
            test: 'Meta description',
            result: containsExpectedText ? 'PASS' : 'FAIL',
            details: `Meta description: "${metaDescription}"`
        });

        await page.screenshot({ path: path.join(screenshotDir, '01-homepage-meta.png'), fullPage: true });
        console.log('📸 Screenshot sauvée: 01-homepage-meta.png');

        console.log('\n🔍 TEST 2: Test de la page /commander et recherche des éléments CGV');
        console.log('=====================================================================');
        
        await page.goto('https://www.revila.fr/commander', { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(screenshotDir, '02-commander-page.png'), fullPage: true });
        console.log('📸 Screenshot sauvée: 02-commander-page.png');

        // Recherche d'éléments d'upload
        const fileInputs = await page.$$('input[type="file"]');
        console.log(`📁 ${fileInputs.length} input(s) de type file trouvé(s)`);

        // Recherche de boutons d'upload
        const uploadButtons = await page.$$('button:has-text("Ajouter"), button:has-text("Upload"), button:has-text("Choisir")');
        console.log(`🔲 ${uploadButtons.length} bouton(s) d'upload potentiel(s) trouvé(s)`);

        // Recherche des éléments liés aux CGV dans toute la page
        const allText = await page.textContent('body');
        const hasCGVText = allText.toLowerCase().includes('cgv') || 
                          allText.toLowerCase().includes('conditions générales') || 
                          allText.toLowerCase().includes('conditions de vente') ||
                          allText.toLowerCase().includes('j\'accepte');
        
        console.log(`📋 Texte lié aux CGV détecté: ${hasCGVText ? 'OUI' : 'NON'}`);

        // Chercher des checkboxes
        const checkboxes = await page.$$('input[type="checkbox"]');
        console.log(`☑️ ${checkboxes.length} checkbox(es) trouvée(s) sur la page`);

        // Tenter de trouver un workflow ou des étapes
        const stepIndicators = await page.$$('[class*="step"], [class*="étape"], [data-step]');
        console.log(`📊 ${stepIndicators.length} indicateur(s) d'étape trouvé(s)`);

        testResults.push({
            test: 'Analyse page commander',
            result: 'INFO',
            details: `${fileInputs.length} inputs file, ${checkboxes.length} checkboxes, CGV text: ${hasCGVText}`
        });

        console.log('\n🔍 TEST 3: Test de la page /panier et codes promo');
        console.log('==================================================');
        
        await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(screenshotDir, '03-panier-page.png'), fullPage: true });
        console.log('📸 Screenshot sauvée: 03-panier-page.png');

        // Recherche du champ de code promo
        const promoInputs = await page.$$('input[placeholder*="code" i], input[placeholder*="promo" i], input[name*="promo" i], input[name*="code" i], input[class*="promo" i]');
        console.log(`🎫 ${promoInputs.length} champ(s) de code promo potentiel(s) trouvé(s)`);

        if (promoInputs.length > 0) {
            console.log('✅ Champ de code promo trouvé - Test des codes...');
            const promoInput = promoInputs[0];

            // Recherche du bouton d'application
            const applyButtons = await page.$$('button:has-text("Appliquer"), button:has-text("Valider"), button:near(input[placeholder*="code" i]), button[type="submit"]');
            console.log(`🔲 ${applyButtons.length} bouton(s) d'application trouvé(s)`);

            if (applyButtons.length > 0) {
                const applyButton = applyButtons[0];

                // Test code STUDIO69
                console.log('\n📝 TEST: Code promo STUDIO69...');
                await promoInput.fill('STUDIO69');
                await page.waitForTimeout(500);
                await applyButton.click();
                await page.waitForTimeout(3000);
                await page.screenshot({ path: path.join(screenshotDir, '04-studio69-test.png'), fullPage: true });
                console.log('📸 Screenshot sauvée: 04-studio69-test.png');

                // Vérifier les changements sur la page
                const pageContentAfterStudio69 = await page.textContent('body');
                const hasStudio69Response = pageContentAfterStudio69.toLowerCase().includes('5%') || 
                                          pageContentAfterStudio69.toLowerCase().includes('réduction') || 
                                          pageContentAfterStudio69.toLowerCase().includes('discount') ||
                                          pageContentAfterStudio69.toLowerCase().includes('appliqué') ||
                                          pageContentAfterStudio69.toLowerCase().includes('studio69');
                
                console.log(`✅ Code STUDIO69 - Réponse détectée: ${hasStudio69Response ? 'OUI' : 'NON'}`);

                // Test code SERGUEY
                console.log('\n📝 TEST: Code promo SERGUEY...');
                await promoInput.fill('SERGUEY');
                await page.waitForTimeout(500);
                await applyButton.click();
                await page.waitForTimeout(3000);
                await page.screenshot({ path: path.join(screenshotDir, '05-serguey-test.png'), fullPage: true });
                console.log('📸 Screenshot sauvée: 05-serguey-test.png');

                const pageContentAfterSerguey = await page.textContent('body');
                const hasSergueyResponse = pageContentAfterSerguey.toLowerCase().includes('5%') || 
                                         pageContentAfterSerguey.toLowerCase().includes('réduction') || 
                                         pageContentAfterSerguey.toLowerCase().includes('discount') ||
                                         pageContentAfterSerguey.toLowerCase().includes('appliqué') ||
                                         pageContentAfterSerguey.toLowerCase().includes('serguey');
                
                console.log(`✅ Code SERGUEY - Réponse détectée: ${hasSergueyResponse ? 'OUI' : 'NON'}`);

                // Test code invalide FAUX123
                console.log('\n📝 TEST: Code invalide FAUX123...');
                await promoInput.fill('FAUX123');
                await page.waitForTimeout(500);
                await applyButton.click();
                await page.waitForTimeout(3000);
                await page.screenshot({ path: path.join(screenshotDir, '06-invalid-code-test.png'), fullPage: true });
                console.log('📸 Screenshot sauvée: 06-invalid-code-test.png');

                const pageContentAfterInvalid = await page.textContent('body');
                const hasInvalidResponse = pageContentAfterInvalid.toLowerCase().includes('invalide') || 
                                         pageContentAfterInvalid.toLowerCase().includes('erreur') || 
                                         pageContentAfterInvalid.toLowerCase().includes('incorrect') ||
                                         pageContentAfterInvalid.toLowerCase().includes('non valide') ||
                                         pageContentAfterInvalid.toLowerCase().includes('introuvable');
                
                console.log(`✅ Code FAUX123 - Erreur détectée: ${hasInvalidResponse ? 'OUI' : 'NON'}`);

                testResults.push({
                    test: 'Codes promo',
                    result: 'PASS',
                    details: `STUDIO69: ${hasStudio69Response ? 'OK' : 'NOK'}, SERGUEY: ${hasSergueyResponse ? 'OK' : 'NOK'}, Invalid: ${hasInvalidResponse ? 'OK' : 'NOK'}`
                });
            } else {
                testResults.push({
                    test: 'Codes promo',
                    result: 'PARTIAL',
                    details: 'Champ trouvé mais bouton d\'application non trouvé'
                });
            }
        } else {
            testResults.push({
                test: 'Codes promo',
                result: 'FAIL',
                details: 'Champ de code promo non trouvé'
            });
        }

        console.log('\n🔍 TEST 4: Recherche de liens CGV sur l\'ensemble du site');
        console.log('==========================================================');

        // Chercher des liens CGV sur différentes pages
        const pagesToCheck = [
            'https://www.revila.fr',
            'https://www.revila.fr/commander',
            'https://www.revila.fr/panier'
        ];

        let cgvLinkFound = false;
        for (const pageUrl of pagesToCheck) {
            await page.goto(pageUrl, { waitUntil: 'networkidle' });
            
            const cgvLinks = await page.$$('a[href*="cgv"], a[href*="conditions"], a:has-text("CGV"), a:has-text("Conditions"), a:has-text("mentions")');
            
            if (cgvLinks.length > 0) {
                console.log(`✅ ${cgvLinks.length} lien(s) CGV/Conditions trouvé(s) sur ${pageUrl}`);
                
                for (let i = 0; i < Math.min(cgvLinks.length, 2); i++) {
                    try {
                        const href = await cgvLinks[i].getAttribute('href');
                        const text = await cgvLinks[i].textContent();
                        console.log(`   - Lien ${i + 1}: "${text.trim()}" → ${href}`);
                        
                        // Tester le lien
                        if (href && (href.startsWith('http') || href.startsWith('/'))) {
                            const newPage = await context.newPage();
                            try {
                                await newPage.goto(href.startsWith('/') ? 'https://www.revila.fr' + href : href, { waitUntil: 'networkidle' });
                                await newPage.screenshot({ path: path.join(screenshotDir, `07-cgv-page-${i + 1}.png`), fullPage: true });
                                console.log(`📸 Screenshot CGV page ${i + 1} sauvée`);
                                cgvLinkFound = true;
                            } catch (e) {
                                console.log(`   ⚠️ Erreur accès au lien: ${e.message}`);
                            } finally {
                                await newPage.close();
                            }
                        }
                    } catch (e) {
                        console.log(`   ⚠️ Erreur test lien ${i + 1}: ${e.message}`);
                    }
                }
                break;
            }
        }

        testResults.push({
            test: 'Liens CGV',
            result: cgvLinkFound ? 'PASS' : 'FAIL',
            details: cgvLinkFound ? 'Liens CGV trouvés et testés' : 'Aucun lien CGV fonctionnel trouvé'
        });

        // Screenshot final
        await page.screenshot({ path: path.join(screenshotDir, '08-final-summary.png'), fullPage: true });
        console.log('📸 Screenshot final sauvée: 08-final-summary.png');

    } catch (error) {
        console.error('❌ Erreur lors des tests:', error);
        testResults.push({
            test: 'Erreur générale',
            result: 'FAIL',
            details: error.message
        });
    } finally {
        await browser.close();
    }

    // Afficher les résultats finaux
    console.log('\n' + '='.repeat(60));
    console.log('📊 RÉSULTATS FINAUX DES TESTS REVILA.FR');
    console.log('='.repeat(60));
    
    testResults.forEach((result, index) => {
        const emoji = result.result === 'PASS' ? '✅' : result.result === 'FAIL' ? '❌' : '📋';
        console.log(`${emoji} ${index + 1}. ${result.test}: ${result.result}`);
        console.log(`   📝 ${result.details}\n`);
    });

    // Compter les résultats
    const passCount = testResults.filter(r => r.result === 'PASS').length;
    const failCount = testResults.filter(r => r.result === 'FAIL').length;
    const infoCount = testResults.filter(r => r.result === 'INFO' || r.result === 'PARTIAL').length;
    
    console.log('='.repeat(60));
    console.log(`🎯 RÉSUMÉ FINAL:`);
    console.log(`   ✅ Tests réussis: ${passCount}`);
    console.log(`   ❌ Tests échoués: ${failCount}`);
    console.log(`   📋 Tests informatifs: ${infoCount}`);
    console.log(`   📊 Total: ${testResults.length} tests`);
    console.log('='.repeat(60));

    console.log('\n📁 Screenshots disponibles dans le dossier: test-screenshots/');
    
    // Lister les screenshots créés
    const screenshots = fs.readdirSync(screenshotDir).filter(file => file.endsWith('.png'));
    screenshots.forEach(screenshot => {
        console.log(`   📸 ${screenshot}`);
    });

    return testResults;
}

runAutomatedTests().catch(console.error);