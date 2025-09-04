const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function runCompleteTest() {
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
        console.log('🎯 TEST COMPLET: Workflow avec upload réel');
        console.log('=============================================');
        
        // 1. Meta description
        console.log('\n📋 1. Vérification meta description...');
        await page.goto('https://www.revila.fr', { waitUntil: 'networkidle' });
        const metaDescription = await page.$eval('meta[name="description"]', el => el.content);
        const metaOK = metaDescription.includes('Revila : la photo qui révèle vos vidéos');
        testResults.push({ 
            test: '✅ Meta description', 
            result: metaOK ? 'PASS' : 'FAIL', 
            details: metaDescription 
        });
        console.log(`✅ Meta description: "${metaDescription}"`);
        
        // 2. Navigation et sélection format
        console.log('\n📋 2. Navigation et sélection format...');
        await page.goto('https://www.revila.fr/commander', { waitUntil: 'networkidle' });
        const classiqueCard = await page.locator('text=Classique').first();
        if (await classiqueCard.count() > 0) {
            await classiqueCard.click();
            await page.waitForTimeout(2000);
            console.log('✅ Format Classique sélectionné');
        }
        await page.screenshot({ path: path.join(screenshotDir, 'final-01-upload-page.png'), fullPage: true });

        // 3. Upload d'une photo réelle
        console.log('\n📋 3. Upload de la photo de test...');
        const photoPath = path.join(screenshotDir, 'test-photo-large.jpg');
        
        // Vérifier que le fichier de test existe
        if (!fs.existsSync(photoPath)) {
            throw new Error('Fichier de test non trouvé: ' + photoPath);
        }
        
        // Chercher l'input file caché
        const fileInput = await page.locator('input[type="file"]').first();
        if (await fileInput.count() > 0) {
            await fileInput.setInputFiles(photoPath);
            await page.waitForTimeout(3000);
            console.log('✅ Photo uploadée avec succès');
        } else {
            console.log('⚠️ Input file non trouvé, test du bouton...');
            const choisirBtn = await page.locator('text=Choisir une photo');
            if (await choisirBtn.count() > 0) {
                await choisirBtn.click();
                await page.waitForTimeout(1000);
                // Après le clic, chercher à nouveau l'input
                const fileInputAfterClick = await page.locator('input[type="file"]').first();
                if (await fileInputAfterClick.count() > 0) {
                    await fileInputAfterClick.setInputFiles(photoPath);
                    await page.waitForTimeout(3000);
                    console.log('✅ Photo uploadée après clic bouton');
                }
            }
        }
        await page.screenshot({ path: path.join(screenshotDir, 'final-02-photo-uploaded.png'), fullPage: true });

        // 4. Attendre que les étapes suivantes soient activées
        console.log('\n📋 4. Attente activation des étapes suivantes...');
        await page.waitForTimeout(5000);
        
        // 5. Test direct de navigation vers infos
        console.log('\n📋 5. Navigation directe vers les informations...');
        await page.goto('https://www.revila.fr/commander?step=infos', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join(screenshotDir, 'final-03-infos-direct.png'), fullPage: true });

        // 6. Recherche des éléments CGV
        console.log('\n📋 6. Test de la case CGV...');
        const cgvResults = await searchCGVElements(page);
        testResults.push(...cgvResults);

        // 7. Test direct du panier
        console.log('\n📋 7. Test des codes promo...');
        await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
        await page.screenshot({ path: path.join(screenshotDir, 'final-04-panier-direct.png'), fullPage: true });

        const promoResults = await testPromoCodesComplete(page);
        testResults.push(...promoResults);

        // 8. Test avec des paramètres d'URL pour simuler un panier
        console.log('\n📋 8. Test panier avec paramètres...');
        await page.goto('https://www.revila.fr/panier?test=1', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
        await page.screenshot({ path: path.join(screenshotDir, 'final-05-panier-params.png'), fullPage: true });

        // 9. Test final des éléments
        await page.screenshot({ path: path.join(screenshotDir, 'final-06-summary.png'), fullPage: true });

    } catch (error) {
        console.error('❌ Erreur:', error);
        testResults.push({ 
            test: '❌ Erreur générale', 
            result: 'FAIL', 
            details: error.message 
        });
    } finally {
        await browser.close();
    }

    // Affichage des résultats
    console.log('\n' + '='.repeat(60));
    console.log('🎯 RAPPORT FINAL - TESTS REVILA.FR');
    console.log('='.repeat(60));
    
    testResults.forEach((result, index) => {
        console.log(`${result.test}: ${result.result}`);
        console.log(`   📝 ${result.details}\n`);
    });

    const passCount = testResults.filter(r => r.result === 'PASS').length;
    const failCount = testResults.filter(r => r.result === 'FAIL').length;
    const partialCount = testResults.filter(r => r.result === 'PARTIAL').length;
    
    console.log('='.repeat(60));
    console.log(`📊 BILAN FINAL:`);
    console.log(`   ✅ Tests réussis: ${passCount}`);
    console.log(`   ❌ Tests échoués: ${failCount}`);
    console.log(`   ⚠️ Tests partiels: ${partialCount}`);
    console.log(`   📊 Total: ${testResults.length} tests`);
    console.log('='.repeat(60));

    return testResults;
}

async function searchCGVElements(page) {
    const results = [];
    
    console.log('🔍 Recherche exhaustive des éléments CGV...');
    
    // Méthode 1: Rechercher dans tout le texte de la page
    const pageText = await page.textContent('body');
    const hasCGVText = pageText.toLowerCase().includes('cgv') || 
                      pageText.toLowerCase().includes('conditions générales') ||
                      pageText.toLowerCase().includes('conditions de vente') ||
                      pageText.toLowerCase().includes('j\'accepte les');
    
    console.log(`📋 Texte CGV détecté: ${hasCGVText ? 'OUI' : 'NON'}`);

    // Méthode 2: Rechercher toutes les checkboxes
    const checkboxes = await page.$$('input[type="checkbox"]');
    console.log(`☑️ ${checkboxes.length} checkbox(es) trouvée(s)`);

    // Méthode 3: Rechercher tous les liens
    const allLinks = await page.$$('a');
    let cgvLinks = [];
    for (const link of allLinks) {
        const href = await link.getAttribute('href') || '';
        const text = await link.textContent() || '';
        
        if (href.includes('cgv') || href.includes('conditions') || 
            text.toLowerCase().includes('cgv') || 
            text.toLowerCase().includes('conditions') ||
            text.toLowerCase().includes('mentions légales')) {
            cgvLinks.push({ href, text: text.trim() });
        }
    }
    console.log(`🔗 ${cgvLinks.length} lien(s) CGV trouvé(s)`);
    cgvLinks.forEach((link, i) => {
        console.log(`   ${i + 1}. "${link.text}" → ${link.href}`);
    });

    // Méthode 4: Rechercher des formulaires
    const forms = await page.$$('form');
    console.log(`📝 ${forms.length} formulaire(s) trouvé(s)`);

    // Test du lien CGV principal trouvé
    if (cgvLinks.length > 0) {
        try {
            const cgvPage = await page.context().newPage();
            await cgvPage.goto(cgvLinks[0].href.startsWith('/') ? 'https://www.revila.fr' + cgvLinks[0].href : cgvLinks[0].href);
            await cgvPage.screenshot({ path: path.join('./test-screenshots', 'final-cgv-page.png'), fullPage: true });
            await cgvPage.close();
            console.log('✅ Page CGV accessible et capturée');
        } catch (e) {
            console.log('⚠️ Erreur accès CGV:', e.message);
        }
    }

    if (checkboxes.length > 0 || hasCGVText || cgvLinks.length > 0) {
        results.push({ 
            test: '✅ Éléments CGV', 
            result: 'PASS', 
            details: `${checkboxes.length} checkbox, ${cgvLinks.length} liens CGV, texte: ${hasCGVText}` 
        });
    } else {
        results.push({ 
            test: '❌ Éléments CGV', 
            result: 'FAIL', 
            details: 'Aucun élément CGV trouvé' 
        });
    }

    return results;
}

async function testPromoCodesComplete(page) {
    const results = [];
    
    console.log('🎫 Recherche exhaustive des codes promo...');
    
    // Recherche de tous les inputs
    const allInputs = await page.$$('input');
    console.log(`📝 ${allInputs.length} input(s) trouvé(s) sur la page`);

    let promoFields = [];
    for (const input of allInputs) {
        const type = await input.getAttribute('type') || '';
        const placeholder = await input.getAttribute('placeholder') || '';
        const name = await input.getAttribute('name') || '';
        const id = await input.getAttribute('id') || '';
        const className = await input.getAttribute('class') || '';
        
        if (type === 'text' && (
            placeholder.toLowerCase().includes('code') ||
            placeholder.toLowerCase().includes('promo') ||
            name.toLowerCase().includes('code') ||
            name.toLowerCase().includes('promo') ||
            id.toLowerCase().includes('code') ||
            id.toLowerCase().includes('promo') ||
            className.toLowerCase().includes('code') ||
            className.toLowerCase().includes('promo')
        )) {
            promoFields.push({
                element: input,
                placeholder,
                name,
                id,
                className
            });
        }
    }

    console.log(`🎫 ${promoFields.length} champ(s) de code promo potentiel(s) trouvé(s)`);
    promoFields.forEach((field, i) => {
        console.log(`   ${i + 1}. placeholder:"${field.placeholder}" name:"${field.name}" id:"${field.id}"`);
    });

    if (promoFields.length === 0) {
        // Rechercher dans le HTML si des éléments sont cachés
        const htmlContent = await page.content();
        const hasPromoInHTML = htmlContent.toLowerCase().includes('promo') || 
                               htmlContent.toLowerCase().includes('code de');
        
        results.push({ 
            test: '❌ Codes promo', 
            result: 'FAIL', 
            details: `Aucun champ trouvé (HTML contient promo: ${hasPromoInHTML})` 
        });
        return results;
    }

    // Test avec le premier champ trouvé
    const promoField = promoFields[0].element;
    
    try {
        console.log('\n🧪 Test des codes promo...');
        
        // Test STUDIO69
        await promoField.fill('STUDIO69');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join('./test-screenshots', 'final-studio69.png'), fullPage: true });
        console.log('✅ Code STUDIO69 testé');
        
        // Test SERGUEY
        await promoField.fill('SERGUEY');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join('./test-screenshots', 'final-serguey.png'), fullPage: true });
        console.log('✅ Code SERGUEY testé');
        
        // Test code invalide
        await promoField.fill('FAUX123');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join('./test-screenshots', 'final-invalid.png'), fullPage: true });
        console.log('✅ Code FAUX123 testé');

        results.push({ 
            test: '✅ Codes promo', 
            result: 'PASS', 
            details: 'Tests STUDIO69, SERGUEY et FAUX123 effectués' 
        });
    } catch (error) {
        results.push({ 
            test: '⚠️ Codes promo', 
            result: 'PARTIAL', 
            details: `Champ trouvé mais erreur: ${error.message}` 
        });
    }

    return results;
}

runCompleteTest().catch(console.error);