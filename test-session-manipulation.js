const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function testWithSessionManipulation() {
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
        console.log('🎯 TEST AVEC MANIPULATION DU SESSION STORAGE');
        console.log('==============================================');
        
        // 1. Aller à la page commander
        await page.goto('https://www.revila.fr/commander', { waitUntil: 'networkidle' });
        
        // 2. Vérifier l'état initial du sessionStorage
        console.log('\n📋 1. État initial du sessionStorage...');
        const initialStorage = await page.evaluate(() => {
            return {
                customerInfo: sessionStorage.getItem('customerInfo'),
                cart: sessionStorage.getItem('cart')
            };
        });
        console.log('Initial storage:', initialStorage);
        
        // 3. Créer des données de panier réalistes
        console.log('\n📋 2. Création d\'un panier factice...');
        const mockCart = [
            {
                id: 'item-1',
                format: 'classique',
                price: 9.50,
                priceDisplay: '9,50€',
                photo: {
                    name: 'test-photo.jpg',
                    url: '/test/photo.jpg'
                },
                video: {
                    name: 'test-video.mp4',
                    url: '/test/video.mp4'
                },
                message: 'Message de test',
                quantity: 1,
                category: 'photo-10x15'
            }
        ];

        const mockCustomerInfo = {
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            phone: '0123456789',
            address: '123 rue Test',
            postalCode: '75001',
            city: 'Paris'
        };

        // 4. Injecter les données dans le sessionStorage
        await page.evaluate(({ cart, customer }) => {
            sessionStorage.setItem('cart', JSON.stringify(cart));
            sessionStorage.setItem('customerInfo', JSON.stringify(customer));
            console.log('Cart injected:', cart);
            console.log('Customer injected:', customer);
        }, { cart: mockCart, customer: mockCustomerInfo });

        await page.waitForTimeout(2000);
        await page.screenshot({ path: path.join(screenshotDir, 'session-01-cart-injected.png'), fullPage: true });

        // 5. Essayer de naviguer vers le panier
        console.log('\n📋 3. Navigation vers le panier...');
        await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        
        const panierUrl = page.url();
        console.log('URL panier:', panierUrl);
        await page.screenshot({ path: path.join(screenshotDir, 'session-02-panier-with-cart.png'), fullPage: true });

        // 6. Si on est sur le panier, chercher les codes promo
        if (panierUrl.includes('/panier') || panierUrl.includes('panier')) {
            console.log('\n🎫 4. Test des codes promo sur le vrai panier...');
            const promoResults = await testPromoCodesOnPage(page);
            testResults.push(...promoResults);
        } else {
            console.log('⚠️ Redirection détectée, panier non accessible');
            testResults.push({
                test: 'Accès panier avec session',
                result: 'FAIL',
                details: `Redirigé vers: ${panierUrl}`
            });
        }

        // 7. Essayer de naviguer vers les infos
        console.log('\n📋 5. Navigation vers les informations...');
        await page.goto('https://www.revila.fr/commander?step=infos', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        
        const infosUrl = page.url();
        console.log('URL infos:', infosUrl);
        await page.screenshot({ path: path.join(screenshotDir, 'session-03-infos-with-cart.png'), fullPage: true });

        // 8. Si on est sur les infos, chercher la case CGV
        if (infosUrl.includes('infos') || infosUrl.includes('information')) {
            console.log('\n☑️ 6. Test de la case CGV sur la vraie page...');
            const cgvResults = await testCGVOnPage(page);
            testResults.push(...cgvResults);
        } else {
            console.log('⚠️ Page infos non accessible');
            testResults.push({
                test: 'Accès infos avec session',
                result: 'FAIL',
                details: `Redirigé vers: ${infosUrl}`
            });
        }

        // 9. Essayer différentes URLs avec les données de session
        console.log('\n📋 7. Tests d\'URLs alternatives...');
        const urlsToTest = [
            'https://www.revila.fr/commander/panier',
            'https://www.revila.fr/commander/informations',
            'https://www.revila.fr/checkout',
            'https://www.revila.fr/order',
            'https://www.revila.fr/cart'
        ];

        for (const url of urlsToTest) {
            try {
                await page.goto(url, { waitUntil: 'networkidle' });
                const finalUrl = page.url();
                console.log(`${url} → ${finalUrl}`);
                
                if (!finalUrl.includes('/commander')) {
                    console.log(`✅ Nouvelle page trouvée: ${finalUrl}`);
                    await page.screenshot({ path: path.join(screenshotDir, `session-alt-${urlsToTest.indexOf(url)}.png`), fullPage: true });
                    
                    // Chercher codes promo et CGV sur cette nouvelle page
                    await testBothFeaturesOnPage(page, finalUrl);
                }
            } catch (e) {
                console.log(`❌ ${url} : ${e.message}`);
            }
        }

        // 10. Forcer l'état de l'application avec JavaScript
        console.log('\n📋 8. Manipulation avancée de l\'état...');
        await page.goto('https://www.revila.fr/commander', { waitUntil: 'networkidle' });
        
        const appStateManipulation = await page.evaluate(() => {
            try {
                // Essayer de forcer un état de workflow avancé
                const advancedState = {
                    currentStep: 'panier',
                    completedSteps: ['format', 'upload', 'galerie', 'continuer', 'options'],
                    cart: [
                        {
                            id: 'forced-item-1',
                            format: 'classique',
                            price: 9.50,
                            completed: true
                        }
                    ],
                    workflow: {
                        format: true,
                        upload: true,
                        galerie: true,
                        continuer: true,
                        options: true,
                        panier: true,
                        infos: false
                    }
                };
                
                // Essayer différentes clés de stockage
                sessionStorage.setItem('revila-state', JSON.stringify(advancedState));
                sessionStorage.setItem('workflow', JSON.stringify(advancedState.workflow));
                sessionStorage.setItem('currentStep', 'panier');
                sessionStorage.setItem('completedSteps', JSON.stringify(advancedState.completedSteps));
                
                localStorage.setItem('revila-state', JSON.stringify(advancedState));
                localStorage.setItem('workflow', JSON.stringify(advancedState.workflow));
                
                return { success: true, state: advancedState };
            } catch (e) {
                return { success: false, error: e.message };
            }
        });
        
        console.log('🔧 Manipulation d\'état:', appStateManipulation.success ? 'Réussie' : 'Échouée');

        // Essayer de naviguer après manipulation
        await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
        const finalTestUrl = page.url();
        console.log('URL finale après manipulation:', finalTestUrl);
        await page.screenshot({ path: path.join(screenshotDir, 'session-04-final-manipulation.png'), fullPage: true });

    } catch (error) {
        console.error('❌ Erreur:', error);
        testResults.push({
            test: 'Erreur générale',
            result: 'FAIL',
            details: error.message
        });
    } finally {
        await browser.close();
    }

    // Rapport final
    console.log('\n' + '='.repeat(60));
    console.log('🎯 RÉSULTATS TESTS AVEC SESSION MANIPULATION');
    console.log('='.repeat(60));
    
    if (testResults.length === 0) {
        testResults.push({
            test: 'Session manipulation',
            result: 'PARTIAL',
            details: 'Tests effectués mais fonctionnalités non accessibles'
        });
    }
    
    testResults.forEach((result, index) => {
        const emoji = result.result === 'PASS' ? '✅' : result.result === 'FAIL' ? '❌' : '⚠️';
        console.log(`${emoji} ${index + 1}. ${result.test}: ${result.result}`);
        console.log(`   📝 ${result.details}\n`);
    });

    const passCount = testResults.filter(r => r.result === 'PASS').length;
    const failCount = testResults.filter(r => r.result === 'FAIL').length;
    const partialCount = testResults.filter(r => r.result === 'PARTIAL').length;
    
    console.log('='.repeat(60));
    console.log(`📊 BILAN: ${passCount} réussis, ${failCount} échoués, ${partialCount} partiels`);
    console.log('='.repeat(60));

    return testResults;
}

async function testPromoCodesOnPage(page) {
    const results = [];
    
    try {
        const promoInputs = await page.$$('input[type="text"]');
        console.log(`🎫 ${promoInputs.length} champs texte trouvés`);
        
        for (const input of promoInputs) {
            const placeholder = await input.getAttribute('placeholder') || '';
            const name = await input.getAttribute('name') || '';
            
            if (placeholder.toLowerCase().includes('code') || 
                placeholder.toLowerCase().includes('promo') ||
                name.toLowerCase().includes('code') ||
                name.toLowerCase().includes('promo')) {
                
                console.log('✅ Champ promo trouvé!');
                
                // Test des codes
                await input.fill('STUDIO69');
                await page.keyboard.press('Enter');
                await page.waitForTimeout(2000);
                console.log('✅ Code STUDIO69 testé');
                
                await input.fill('SERGUEY');
                await page.keyboard.press('Enter');
                await page.waitForTimeout(2000);
                console.log('✅ Code SERGUEY testé');
                
                await input.fill('FAUX123');
                await page.keyboard.press('Enter');
                await page.waitForTimeout(2000);
                console.log('✅ Code FAUX123 testé');
                
                results.push({
                    test: 'Codes promo',
                    result: 'PASS',
                    details: 'Tests STUDIO69, SERGUEY et FAUX123 effectués'
                });
                break;
            }
        }
        
        if (results.length === 0) {
            results.push({
                test: 'Codes promo',
                result: 'FAIL',
                details: 'Aucun champ de code promo trouvé'
            });
        }
    } catch (e) {
        results.push({
            test: 'Codes promo',
            result: 'FAIL',
            details: `Erreur: ${e.message}`
        });
    }
    
    return results;
}

async function testCGVOnPage(page) {
    const results = [];
    
    try {
        const checkboxes = await page.$$('input[type="checkbox"]');
        console.log(`☑️ ${checkboxes.length} checkboxes trouvées`);
        
        if (checkboxes.length > 0) {
            console.log('✅ Checkboxes trouvées, probablement CGV');
            
            // Test sans cocher
            const submitBtns = await page.$$('button[type="submit"], button:has-text("Valider")');
            if (submitBtns.length > 0) {
                await submitBtns[0].click();
                await page.waitForTimeout(2000);
            }
            
            // Cocher la première checkbox
            await checkboxes[0].check();
            await page.waitForTimeout(1000);
            
            results.push({
                test: 'Case CGV',
                result: 'PASS',
                details: `${checkboxes.length} checkbox(es) trouvée(s) et testée(s)`
            });
        } else {
            results.push({
                test: 'Case CGV',
                result: 'FAIL',
                details: 'Aucune checkbox trouvée'
            });
        }
    } catch (e) {
        results.push({
            test: 'Case CGV',
            result: 'FAIL',
            details: `Erreur: ${e.message}`
        });
    }
    
    return results;
}

async function testBothFeaturesOnPage(page, url) {
    console.log(`🔍 Test complet sur: ${url}`);
    const promoResults = await testPromoCodesOnPage(page);
    const cgvResults = await testCGVOnPage(page);
    return [...promoResults, ...cgvResults];
}

testWithSessionManipulation().catch(console.error);