// ========================================
// SCRIPT DE TEST AUTOMATIQUE REVILA
// ========================================
// Instructions :
// 1. Ouvrir le site sur /commander
// 2. Ouvrir la console (F12)
// 3. Copier-coller ce script
// 4. Appuyer sur Entrée
// ========================================

(async function() {
    console.log('🚀 Démarrage du script de test Revila...');
    
    // Configuration du test
    const TEST_CONFIG = {
        // Photos à créer avec leurs configurations
        photos: [
            // 2x 10x10 (même photo clonée)
            { format: '10x10', quantity: 2, photoId: 'A', color: '#FF6B6B', message: 'Message test 10x10 - Photo A', signature: 'Jean Dupont' },
            
            // 3x 10x15 (2 identiques + 1 différente)
            { format: '10x15', quantity: 2, photoId: 'B', color: '#4ECDC4', message: 'Message test 10x15 - Photo B', signature: 'Marie Martin' },
            { format: '10x15', quantity: 1, photoId: 'C', color: '#45B7D1', message: 'Message test 10x15 - Photo C', signature: 'Pierre Durand' },
            
            // 4x 20x30 (2 identiques + 2 différentes)
            { format: '20x30', quantity: 2, photoId: 'D', color: '#96CEB4', message: 'Message test 20x30 - Photo D', signature: 'Sophie Lambert' },
            { format: '20x30', quantity: 1, photoId: 'E', color: '#FFEAA7', message: 'Message test 20x30 - Photo E', signature: 'Luc Bernard' },
            { format: '20x30', quantity: 1, photoId: 'F', color: '#DDA0DD', message: 'Message test 20x30 - Photo F', signature: 'Emma Petit' },
            
            // 5x 30x45 (3 identiques + 2 différentes)
            { format: '30x45', quantity: 3, photoId: 'G', color: '#FFB6C1', message: 'Message test 30x45 - Photo G', signature: 'Thomas Moreau' },
            { format: '30x45', quantity: 1, photoId: 'H', color: '#98D8C8', message: 'Message test 30x45 - Photo H', signature: 'Julie Simon' },
            { format: '30x45', quantity: 1, photoId: 'I', color: '#F7DC6F', message: 'Message test 30x45 - Photo I', signature: 'Nicolas Roux' }
        ],
        
        // Cadres à ajouter
        cadres: {
            '10x15': 2,
            '20x30': 3,
            '30x45': 4
        },
        
        // Informations client
        client: {
            email: 'test@revila.fr',
            prenom: 'Test',
            nom: 'Automatique',
            telephone: '0612345678',
            adresse: '123 Rue du Test',
            codePostal: '75001',
            ville: 'Paris',
            pays: 'France'
        }
    };
    
    // Fonction pour créer une image de test
    function createTestImage(format, photoId, color) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Dimensions selon le format
            const dimensions = {
                '10x10': { w: 400, h: 400 },
                '10x15': { w: 400, h: 600 },
                '20x30': { w: 600, h: 900 },
                '30x45': { w: 600, h: 900 }
            };
            
            const dim = dimensions[format];
            canvas.width = dim.w;
            canvas.height = dim.h;
            
            // Fond coloré
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Bordure
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 10;
            ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
            
            // Texte principal
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 60px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`TEST ${format}`, canvas.width / 2, canvas.height / 2 - 50);
            
            // ID de la photo
            ctx.font = 'bold 100px Arial';
            ctx.fillText(`Photo ${photoId}`, canvas.width / 2, canvas.height / 2 + 50);
            
            // Timestamp pour unicité
            ctx.font = '30px Arial';
            ctx.fillText(new Date().toLocaleTimeString(), canvas.width / 2, canvas.height - 50);
            
            canvas.toBlob((blob) => {
                const file = new File([blob], `test-${format}-${photoId}-${Date.now()}.jpg`, { type: 'image/jpeg' });
                resolve(file);
            }, 'image/jpeg', 0.95);
        });
    }
    
    // Fonction pour créer une vidéo de test (fichier minimal)
    function createTestVideo(format, photoId) {
        // Créer un fichier vidéo minimal (quelques octets)
        const videoContent = new Uint8Array([0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70]);
        const blob = new Blob([videoContent], { type: 'video/mp4' });
        return new File([blob], `test-video-${format}-${photoId}-${Date.now()}.mp4`, { type: 'video/mp4' });
    }
    
    // Fonction pour attendre
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    
    // Fonction pour trouver et cliquer sur un bouton
    async function clickButton(buttonText) {
        const buttons = Array.from(document.querySelectorAll('button'));
        const button = buttons.find(btn => btn.textContent.includes(buttonText));
        if (button) {
            button.click();
            await wait(500);
            return true;
        }
        return false;
    }
    
    // Fonction pour remplir un champ
    function fillInput(selector, value) {
        const input = document.querySelector(selector);
        if (input) {
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    
    // DÉBUT DU PROCESSUS
    try {
        console.log('📝 Configuration du test:', TEST_CONFIG);
        
        // Vérifier qu'on est sur la bonne page
        if (!window.location.pathname.includes('commander')) {
            alert('⚠️ Veuillez naviguer vers /commander avant de lancer le script');
            return;
        }
        
        console.log('✅ Page /commander détectée');
        
        // Traiter chaque photo
        for (const photoConfig of TEST_CONFIG.photos) {
            console.log(`\n📸 Traitement: ${photoConfig.quantity}x ${photoConfig.format} (Photo ${photoConfig.photoId})`);
            
            // Cliquer sur le format
            await clickButton(photoConfig.format);
            await wait(1000);
            
            // Créer l'image de test
            const imageFile = await createTestImage(photoConfig.format, photoConfig.photoId, photoConfig.color);
            const videoFile = createTestVideo(photoConfig.format, photoConfig.photoId);
            
            console.log(`✅ Fichiers créés pour Photo ${photoConfig.photoId}`);
            
            // Trouver les inputs de fichier
            const photoInput = document.querySelector('input[type="file"][accept*="image"]');
            const videoInput = document.querySelector('input[type="file"][accept*="video"]');
            
            if (photoInput && videoFile) {
                // Créer un DataTransfer pour simuler l'upload
                const photoDataTransfer = new DataTransfer();
                photoDataTransfer.items.add(imageFile);
                photoInput.files = photoDataTransfer.files;
                photoInput.dispatchEvent(new Event('change', { bubbles: true }));
                
                await wait(500);
                
                const videoDataTransfer = new DataTransfer();
                videoDataTransfer.items.add(videoFile);
                videoInput.files = videoDataTransfer.files;
                videoInput.dispatchEvent(new Event('change', { bubbles: true }));
                
                await wait(500);
            }
            
            // Remplir le message et la signature
            fillInput('textarea[placeholder*="message"]', photoConfig.message);
            fillInput('input[placeholder*="signature"]', photoConfig.signature);
            
            // Ajuster la quantité
            for (let i = 1; i < photoConfig.quantity; i++) {
                await clickButton('+');
                await wait(200);
            }
            
            // Ajouter au panier
            await clickButton('Ajouter au panier');
            console.log(`✅ Ajouté au panier: ${photoConfig.quantity}x Photo ${photoConfig.photoId}`);
            
            await wait(1500);
        }
        
        console.log('\n🖼️ Ajout des cadres...');
        
        // Ajouter les cadres
        for (const [format, quantity] of Object.entries(TEST_CONFIG.cadres)) {
            console.log(`📦 Ajout de ${quantity} cadre(s) ${format}`);
            
            // Chercher la section des cadres et cliquer sur le bon format
            // Note: Cette partie dépendra de l'interface exacte de votre page
            await clickButton(`cadre ${format}`);
            await wait(500);
            
            // Ajuster la quantité
            for (let i = 1; i < quantity; i++) {
                await clickButton('+');
                await wait(200);
            }
            
            await clickButton('Ajouter au panier');
            await wait(1000);
        }
        
        console.log('\n📝 Remplissage des informations client...');
        
        // Remplir les informations client
        fillInput('input[name="email"]', TEST_CONFIG.client.email);
        fillInput('input[name="prenom"]', TEST_CONFIG.client.prenom);
        fillInput('input[name="nom"]', TEST_CONFIG.client.nom);
        fillInput('input[name="telephone"]', TEST_CONFIG.client.telephone);
        fillInput('input[name="adresse"]', TEST_CONFIG.client.adresse);
        fillInput('input[name="codePostal"]', TEST_CONFIG.client.codePostal);
        fillInput('input[name="ville"]', TEST_CONFIG.client.ville);
        
        console.log('\n✅ SCRIPT TERMINÉ AVEC SUCCÈS !');
        console.log('📊 Résumé:');
        console.log(`- ${TEST_CONFIG.photos.reduce((sum, p) => sum + p.quantity, 0)} photos ajoutées`);
        console.log(`- ${Object.values(TEST_CONFIG.cadres).reduce((sum, q) => sum + q, 0)} cadres ajoutés`);
        console.log('👉 Vous pouvez maintenant procéder au paiement de test');
        
    } catch (error) {
        console.error('❌ Erreur pendant l\'exécution du script:', error);
    }
})();