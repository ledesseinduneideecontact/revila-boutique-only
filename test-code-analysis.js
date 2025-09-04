const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function analyzeAppArchitecture() {
    const browser = await chromium.launch({ 
        headless: false, 
        slowMo: 1000
    });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 }
    });
    const page = await context.newPage();

    const screenshotDir = './test-screenshots';
    if (!fs.existsSync(screenshotDir)) {
        fs.mkdirSync(screenshotDir);
    }

    let findings = [];

    try {
        console.log('🔍 ANALYSE DE L\'ARCHITECTURE ET RECHERCHE D\'APIs');
        console.log('====================================================');
        
        await page.goto('https://www.revila.fr/commander', { waitUntil: 'networkidle' });
        
        // 1. Analyser les requêtes réseau pour comprendre les APIs
        console.log('\n📡 1. Analyse des requêtes réseau...');
        const requests = [];
        const responses = [];
        
        page.on('request', request => {
            requests.push({
                url: request.url(),
                method: request.method(),
                headers: request.headers(),
                postData: request.postData()
            });
        });
        
        page.on('response', response => {
            responses.push({
                url: response.url(),
                status: response.status(),
                headers: response.headers()
            });
        });

        // 2. Analyser le JavaScript de la page
        console.log('\n💻 2. Analyse du JavaScript...');
        const jsAnalysis = await page.evaluate(() => {
            const info = {
                localStorage: {},
                sessionStorage: {},
                globals: {},
                reactComponents: [],
                forms: [],
                apis: []
            };
            
            // LocalStorage et SessionStorage
            try {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    info.localStorage[key] = localStorage.getItem(key);
                }
                
                for (let i = 0; i < sessionStorage.length; i++) {
                    const key = sessionStorage.key(i);
                    info.sessionStorage[key] = sessionStorage.getItem(key);
                }
            } catch (e) {
                info.storageError = e.message;
            }
            
            // Variables globales intéressantes
            info.globals = {
                hasReact: !!window.React,
                hasNextJS: !!window.__NEXT_DATA__,
                hasSupabase: !!window.supabase,
                hasStripe: !!window.Stripe,
                location: window.location.href,
                nextData: window.__NEXT_DATA__ ? 'present' : 'absent'
            };
            
            // Formulaires
            const forms = document.querySelectorAll('form');
            forms.forEach((form, i) => {
                const inputs = Array.from(form.querySelectorAll('input')).map(input => ({
                    type: input.type,
                    name: input.name,
                    placeholder: input.placeholder,
                    id: input.id
                }));
                
                info.forms.push({
                    index: i,
                    action: form.action,
                    method: form.method,
                    inputs: inputs
                });
            });
            
            // Rechercher des patterns API dans les scripts
            const scripts = Array.from(document.querySelectorAll('script'));
            scripts.forEach(script => {
                if (script.innerHTML) {
                    const content = script.innerHTML;
                    if (content.includes('/api/')) {
                        const apiMatches = content.match(/['"](\/api\/[^'"]+)['"]/g);
                        if (apiMatches) {
                            info.apis.push(...apiMatches.map(m => m.replace(/['"]/g, '').trim()));
                        }
                    }
                }
            });
            
            return info;
        });
        
        console.log('📊 Analyse JavaScript terminée');
        console.log('  - LocalStorage keys:', Object.keys(jsAnalysis.localStorage));
        console.log('  - SessionStorage keys:', Object.keys(jsAnalysis.sessionStorage));
        console.log('  - Formulaires trouvés:', jsAnalysis.forms.length);
        console.log('  - APIs détectées:', jsAnalysis.apis.length);
        
        findings.push({
            type: 'JavaScript Analysis',
            data: jsAnalysis
        });

        // 3. Tester différentes approches d'ajout au panier
        console.log('\n🛒 3. Tests d\'ajout au panier...');
        
        // Sélectionner un format et essayer d'ajouter programmatiquement
        const classiqueCard = await page.locator('text=Classique').first();
        if (await classiqueCard.count() > 0) {
            await classiqueCard.click();
            await page.waitForTimeout(2000);
        }
        
        // Essayer d'accéder au localStorage/sessionStorage après sélection
        const storageAfterSelection = await page.evaluate(() => {
            const data = {};
            try {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    data['localStorage_' + key] = localStorage.getItem(key);
                }
                for (let i = 0; i < sessionStorage.length; i++) {
                    const key = sessionStorage.key(i);
                    data['sessionStorage_' + key] = sessionStorage.getItem(key);
                }
            } catch (e) {
                data.error = e.message;
            }
            return data;
        });
        
        console.log('💾 Stockage après sélection:', Object.keys(storageAfterSelection));
        
        // 4. Essayer de forcer la navigation avec du JavaScript
        console.log('\n🔄 4. Tests de navigation forcée...');
        
        try {
            await page.evaluate(() => {
                // Essayer de manipuler l'état de l'application
                if (window.history && window.history.pushState) {
                    window.history.pushState({}, '', '/panier');
                }
            });
            await page.waitForTimeout(2000);
            
            const currentUrl = page.url();
            console.log('URL après manipulation:', currentUrl);
        } catch (e) {
            console.log('Manipulation d\'URL échouée:', e.message);
        }

        // 5. Rechercher des endpoints d'API via inspection du code
        console.log('\n🕵️ 5. Recherche d\'endpoints API...');
        
        const apiEndpoints = await page.evaluate(() => {
            const endpoints = new Set();
            const scripts = document.querySelectorAll('script');
            
            scripts.forEach(script => {
                const content = script.textContent || script.innerHTML || '';
                
                // Rechercher des patterns d'API
                const patterns = [
                    /fetch\s*\(\s*['"`]([^'"`]+)['"`]/g,
                    /axios\.(get|post|put|delete)\s*\(\s*['"`]([^'"`]+)['"`]/g,
                    /['"`](\/api\/[^'"`]+)['"`]/g,
                    /['"`](https?:\/\/[^'"`]*api[^'"`]*)['"`]/g
                ];
                
                patterns.forEach(pattern => {
                    let match;
                    while ((match = pattern.exec(content)) !== null) {
                        if (match[1]) endpoints.add(match[1]);
                        if (match[2]) endpoints.add(match[2]);
                        if (match[0]) endpoints.add(match[0].replace(/['"`]/g, ''));
                    }
                });
            });
            
            return Array.from(endpoints);
        });
        
        console.log('🔗 Endpoints trouvés:', apiEndpoints);
        
        findings.push({
            type: 'API Endpoints',
            data: apiEndpoints
        });

        // 6. Screenshot final
        await page.screenshot({ path: path.join(screenshotDir, 'analysis-final.png'), fullPage: true });

        // 7. Essayer de créer un panier artificiel
        console.log('\n🎯 6. Tentative de création de panier artificiel...');
        
        const cartCreation = await page.evaluate(() => {
            try {
                // Essayer différentes approches pour créer un état de panier
                const mockCartData = {
                    items: [{
                        id: 'test-1',
                        format: 'classique',
                        price: 9.50,
                        photo: 'test.jpg'
                    }],
                    total: 9.50
                };
                
                // Stocker dans différents endroits possibles
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('cart', JSON.stringify(mockCartData));
                    localStorage.setItem('cartItems', JSON.stringify(mockCartData.items));
                }
                
                if (typeof sessionStorage !== 'undefined') {
                    sessionStorage.setItem('cart', JSON.stringify(mockCartData));
                    sessionStorage.setItem('cartItems', JSON.stringify(mockCartData.items));
                }
                
                return { success: true, data: mockCartData };
            } catch (e) {
                return { success: false, error: e.message };
            }
        });
        
        console.log('🛒 Création panier artificiel:', cartCreation);
        
        // Essayer de naviguer vers le panier après création artificielle
        await page.goto('https://www.revila.fr/panier', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        
        const finalUrl = page.url();
        console.log('📍 URL finale après création panier:', finalUrl);
        
        await page.screenshot({ path: path.join(screenshotDir, 'artificial-cart-test.png'), fullPage: true });

    } catch (error) {
        console.error('❌ Erreur lors de l\'analyse:', error);
        findings.push({
            type: 'Error',
            data: error.message
        });
    } finally {
        await browser.close();
    }

    // Rapport final
    console.log('\n' + '='.repeat(60));
    console.log('📋 RAPPORT D\'ANALYSE ARCHITECTURE');
    console.log('='.repeat(60));
    
    findings.forEach((finding, index) => {
        console.log(`\n${index + 1}. ${finding.type}:`);
        if (typeof finding.data === 'object') {
            console.log(JSON.stringify(finding.data, null, 2));
        } else {
            console.log(finding.data);
        }
    });
    
    return findings;
}

analyzeAppArchitecture().catch(console.error);