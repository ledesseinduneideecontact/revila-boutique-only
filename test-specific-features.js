const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function testSpecificFeatures() {
    const browser = await chromium.launch({ 
        headless: false, 
        slowMo: 2000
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
        console.log('🎯 TEST CIBLÉ: Simulation complète du workflow de commande');
        console.log('===============================================================');
        
        // 1. Page d'accueil - vérification meta description
        console.log('\n📋 1. Vérification meta description...');
        await page.goto('https://www.revila.fr', { waitUntil: 'networkidle' });
        const metaDescription = await page.$eval('meta[name="description"]', el => el.content);
        console.log(`✅ Meta description: "${metaDescription}"`);
        const metaOK = metaDescription.includes('Revila : la photo qui révèle vos vidéos');
        testResults.push({ test: 'Meta description', result: metaOK ? 'PASS' : 'FAIL', details: metaDescription });
        
        // 2. Navigation vers /commander
        console.log('\n📋 2. Navigation vers /commander...');
        await page.goto('https://www.revila.fr/commander', { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-01-commander.png'), fullPage: true });
        
        // 3. Sélection d'un format (par exemple, Classique 10x15)
        console.log('\n📋 3. Sélection du format Classique...');
        const classiqueCard = await page.locator('text=Classique').first();
        if (await classiqueCard.count() > 0) {
            await classiqueCard.click();
            await page.waitForTimeout(2000);
            console.log('✅ Format Classique sélectionné');
        }
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-02-format-selected.png'), fullPage: true });
        
        // 4. Continuer vers Upload (en cliquant sur l'étape Upload dans la navigation)
        console.log('\n📋 4. Navigation vers Upload...');
        const uploadStep = await page.locator('text=Upload').first();
        if (await uploadStep.count() > 0) {
            await uploadStep.click();
            await page.waitForTimeout(3000);
        }
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-03-upload-step.png'), fullPage: true });

        // 5. Simuler l'upload (chercher les éléments d'upload)
        console.log('\n📋 5. Recherche des éléments d\'upload...');
        const fileInputs = await page.$$('input[type="file"]');
        const uploadButtons = await page.$$('button:has-text("Ajouter"), button:has-text("Choisir"), [class*="upload"], [data-testid*="upload"]');
        
        console.log(`📁 ${fileInputs.length} input(s) file trouvé(s)`);
        console.log(`🔲 ${uploadButtons.length} bouton(s) upload trouvé(s)`);

        // 6. Continuer vers Ma Galerie si possible
        console.log('\n📋 6. Navigation vers Ma Galerie...');
        const galerieStep = await page.locator('text=Ma Galerie').first();
        if (await galerieStep.count() > 0) {
            await galerieStep.click();
            await page.waitForTimeout(3000);
        }
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-04-galerie-step.png'), fullPage: true });

        // 7. Continuer vers Options
        console.log('\n📋 7. Navigation vers Options...');
        const optionsStep = await page.locator('text=Options').first();
        if (await optionsStep.count() > 0) {
            await optionsStep.click();
            await page.waitForTimeout(3000);
        }
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-05-options-step.png'), fullPage: true });

        // 8. Navigation vers Panier
        console.log('\n📋 8. Navigation vers Panier...');
        const panierStep = await page.locator('text=Panier').first();
        if (await panierStep.count() > 0) {
            await panierStep.click();
            await page.waitForTimeout(3000);
        }
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-06-panier-step.png'), fullPage: true });

        // 9. Test des codes promo dans le panier
        console.log('\n📋 9. Test des codes promo...');
        const promoTestResults = await testPromoCodes(page);
        testResults.push(...promoTestResults);

        // 10. Navigation vers Infos
        console.log('\n📋 10. Navigation vers Infos (formulaire)...');
        const infosStep = await page.locator('text=Infos').first();
        if (await infosStep.count() > 0) {
            await infosStep.click();
            await page.waitForTimeout(3000);
        }
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-07-infos-step.png'), fullPage: true });

        // 11. Recherche de la case CGV
        console.log('\n📋 11. Recherche de la case CGV...');
        const cgvTestResults = await testCGVCheckbox(page);
        testResults.push(...cgvTestResults);

        // 12. Test direct de la page panier
        console.log('\n📋 12. Test direct de la page /panier...');
        await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(screenshotDir, 'workflow-08-direct-panier.png'), fullPage: true });
        
        const directPanierPromoTests = await testPromoCodes(page);
        if (directPanierPromoTests.length > 0) {
            testResults.push({ test: 'Codes promo (page directe)', result: directPanierPromoTests[0].result, details: 'Test depuis /panier direct' });
        }

        await page.screenshot({ path: path.join(screenshotDir, 'workflow-09-final.png'), fullPage: true });

    } catch (error) {
        console.error('❌ Erreur:', error);
        testResults.push({ test: 'Erreur générale', result: 'FAIL', details: error.message });
    } finally {
        await browser.close();
    }

    // Affichage des résultats
    console.log('\n' + '='.repeat(60));
    console.log('🎯 RÉSULTATS DES TESTS CIBLÉS');
    console.log('='.repeat(60));
    
    testResults.forEach((result, index) => {
        const emoji = result.result === 'PASS' ? '✅' : result.result === 'FAIL' ? '❌' : '📋';
        console.log(`${emoji} ${index + 1}. ${result.test}: ${result.result}`);
        console.log(`   📝 ${result.details}\n`);
    });

    const passCount = testResults.filter(r => r.result === 'PASS').length;
    const failCount = testResults.filter(r => r.result === 'FAIL').length;
    
    console.log('='.repeat(60));
    console.log(`🎯 RÉSUMÉ: ${passCount} réussis, ${failCount} échoués sur ${testResults.length} tests`);
    console.log('='.repeat(60));

    return testResults;
}

async function testPromoCodes(page) {
    const results = [];
    
    // Chercher tous les types de champs de saisie possibles
    const promoSelectors = [
        'input[placeholder*="code" i]',
        'input[placeholder*="promo" i]', 
        'input[name*="promo" i]',
        'input[name*="code" i]',
        'input[id*="promo" i]',
        'input[id*="code" i]',
        'input[class*="promo" i]',
        'input[class*="code" i]',
        'input[type="text"]' // Fallback pour tous les champs texte
    ];

    let promoInput = null;
    for (const selector of promoSelectors) {
        const inputs = await page.$$(selector);
        if (inputs.length > 0) {
            // Vérifier si c'est vraiment un champ de promo en regardant le contexte
            for (const input of inputs) {
                const placeholder = await input.getAttribute('placeholder') || '';
                const name = await input.getAttribute('name') || '';
                const id = await input.getAttribute('id') || '';
                
                if (placeholder.toLowerCase().includes('code') || 
                    placeholder.toLowerCase().includes('promo') ||
                    name.toLowerCase().includes('code') ||
                    name.toLowerCase().includes('promo') ||
                    id.toLowerCase().includes('code') ||
                    id.toLowerCase().includes('promo')) {
                    
                    promoInput = input;
                    console.log(`✅ Champ promo trouvé: ${selector}`);
                    break;
                }
            }
            if (promoInput) break;
        }
    }

    if (!promoInput) {
        results.push({ test: 'Codes promo', result: 'FAIL', details: 'Aucun champ de code promo trouvé' });
        return results;
    }

    // Chercher le bouton d'application
    const buttonSelectors = [
        'button:has-text("Appliquer")',
        'button:has-text("Valider")', 
        'button:has-text("OK")',
        'button[type="submit"]'
    ];

    let applyButton = null;
    for (const selector of buttonSelectors) {
        const button = await page.$(selector);
        if (button) {
            applyButton = button;
            break;
        }
    }

    if (!applyButton) {
        results.push({ test: 'Codes promo', result: 'PARTIAL', details: 'Champ trouvé mais pas de bouton d\'application' });
        return results;
    }

    try {
        // Test STUDIO69
        await promoInput.fill('STUDIO69');
        await page.waitForTimeout(1000);
        await applyButton.click();
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join('./test-screenshots', 'promo-studio69.png'), fullPage: true });
        
        // Test SERGUEY  
        await promoInput.fill('SERGUEY');
        await page.waitForTimeout(1000);
        await applyButton.click();
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join('./test-screenshots', 'promo-serguey.png'), fullPage: true });
        
        // Test code invalide
        await promoInput.fill('FAUX123');
        await page.waitForTimeout(1000);
        await applyButton.click();
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join('./test-screenshots', 'promo-invalid.png'), fullPage: true });

        results.push({ test: 'Codes promo', result: 'PASS', details: 'Tests STUDIO69, SERGUEY et code invalide effectués' });
    } catch (error) {
        results.push({ test: 'Codes promo', result: 'FAIL', details: `Erreur lors des tests: ${error.message}` });
    }

    return results;
}

async function testCGVCheckbox(page) {
    const results = [];

    // Chercher toutes les checkboxes
    const checkboxes = await page.$$('input[type="checkbox"]');
    console.log(`☑️ ${checkboxes.length} checkbox(es) trouvée(s)`);

    if (checkboxes.length === 0) {
        results.push({ test: 'Case CGV', result: 'FAIL', details: 'Aucune checkbox trouvée sur la page' });
        return results;
    }

    let cgvCheckbox = null;
    let cgvLabel = '';

    // Examiner chaque checkbox pour trouver celle liée aux CGV
    for (let i = 0; i < checkboxes.length; i++) {
        const checkbox = checkboxes[i];
        
        // Méthode 1: Chercher un label associé
        const id = await checkbox.getAttribute('id');
        if (id) {
            const label = await page.$(`label[for="${id}"]`);
            if (label) {
                const labelText = await label.textContent();
                if (labelText && (
                    labelText.toLowerCase().includes('cgv') ||
                    labelText.toLowerCase().includes('conditions') ||
                    labelText.toLowerCase().includes('accepte') ||
                    labelText.toLowerCase().includes('j\'accepte')
                )) {
                    cgvCheckbox = checkbox;
                    cgvLabel = labelText;
                    break;
                }
            }
        }

        // Méthode 2: Chercher le texte à proximité de la checkbox
        const parentElement = await page.evaluateHandle(el => el.parentElement, checkbox);
        const parentText = await page.evaluate(el => el.textContent, parentElement);
        if (parentText && (
            parentText.toLowerCase().includes('cgv') ||
            parentText.toLowerCase().includes('conditions') ||
            parentText.toLowerCase().includes('accepte')
        )) {
            cgvCheckbox = checkbox;
            cgvLabel = parentText;
            break;
        }
    }

    if (!cgvCheckbox) {
        results.push({ test: 'Case CGV', result: 'FAIL', details: 'Case CGV non trouvée' });
        return results;
    }

    try {
        console.log(`✅ Case CGV trouvée: "${cgvLabel.trim()}"`);
        
        // Tester la validation sans cocher
        const submitButtons = await page.$$('button[type="submit"], button:has-text("Valider"), button:has-text("Continuer")');
        if (submitButtons.length > 0) {
            // S'assurer que la case est décochée
            await page.evaluate(el => el.checked = false, cgvCheckbox);
            
            await submitButtons[0].click();
            await page.waitForTimeout(2000);
            await page.screenshot({ path: path.join('./test-screenshots', 'cgv-validation-error.png'), fullPage: true });
            console.log('✅ Test validation sans CGV effectué');
        }

        // Cocher la case
        await cgvCheckbox.check();
        await page.screenshot({ path: path.join('./test-screenshots', 'cgv-checked.png'), fullPage: true });
        console.log('✅ Case CGV cochée');

        // Chercher et tester le lien CGV
        const cgvLinks = await page.$$('a[href*="cgv"], a[href*="conditions"], a:has-text("CGV"), a:has-text("conditions")');
        if (cgvLinks.length > 0) {
            const href = await cgvLinks[0].getAttribute('href');
            console.log(`✅ Lien CGV trouvé: ${href}`);
        }

        results.push({ test: 'Case CGV', result: 'PASS', details: `Case CGV trouvée et testée: "${cgvLabel.trim()}"` });
    } catch (error) {
        results.push({ test: 'Case CGV', result: 'FAIL', details: `Erreur lors du test: ${error.message}` });
    }

    return results;
}

testSpecificFeatures().catch(console.error);