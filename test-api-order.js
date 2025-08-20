const fs = require('fs');
const path = require('path');

// Créer une vraie image de test
function createTestImage() {
  // Créer un buffer PNG simple (1x1 pixel rouge)
  const pngData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
    0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
    0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
    0x54, 0x08, 0x99, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
    0x00, 0x00, 0x03, 0x00, 0x01, 0x9E, 0xB3, 0x61,
    0x8C, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
    0x44, 0xAE, 0x42, 0x60, 0x82
  ]);
  return new File([pngData], 'test-photo.png', { type: 'image/png' });
}

// Créer une vraie vidéo de test (MP4 minimal)
function createTestVideo() {
  // MP4 minimal valide
  const mp4Data = Buffer.from([
    0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, // ftyp box
    0x69, 0x73, 0x6F, 0x6D, 0x00, 0x00, 0x02, 0x00,
    0x69, 0x73, 0x6F, 0x6D, 0x69, 0x73, 0x6F, 0x32,
    0x61, 0x76, 0x63, 0x31, 0x6D, 0x70, 0x34, 0x31,
    0x00, 0x00, 0x00, 0x08, 0x66, 0x72, 0x65, 0x65, // free box
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x6D, 0x64, 0x61, 0x74 // mdat box
  ]);
  return new File([mp4Data], 'test-video.mp4', { type: 'video/mp4' });
}

async function testOrderCreation() {
  console.log('🧪 Début du test de création de commande...\n');
  
  // Créer les données du formulaire
  const formData = new FormData();
  
  // Informations client
  const customerInfo = {
    firstName: 'Test',
    lastName: 'Client',
    email: 'test@example.com',
    phone: '0612345678',
    address: '123 Rue du Test',
    postalCode: '75001',
    city: 'Paris',
    country: 'France'
  };
  
  formData.append('customerInfo', JSON.stringify(customerInfo));
  formData.append('total', '10.49'); // 7.50€ (photo 10x15) + 2.99€ (livraison)
  
  // Ajouter un item de test
  const photoFile = createTestImage();
  const videoFile = createTestVideo();
  
  formData.append('items[0][photo]', photoFile);
  formData.append('items[0][video]', videoFile);
  formData.append('items[0][message]', 'Message de test');
  formData.append('items[0][signature]', 'Signature test');
  formData.append('items[0][photoSize]', '10x15');
  formData.append('items[0][withFrame]', 'false');
  
  try {
    console.log('📤 Envoi de la requête à l\'API...');
    const response = await fetch('http://localhost:3002/api/orders/create-with-payment', {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Commande créée avec succès !\n');
      console.log('📊 Détails de la réponse :');
      console.log('- Order ID:', data.orderId);
      console.log('- Order Number:', data.orderNumber);
      console.log('- Client Secret:', data.clientSecret ? '✓ Présent' : '✗ Manquant');
      console.log('- Files Uploaded:', data.filesUploaded);
      console.log('\n💳 Stripe PaymentIntent créé avec succès');
      console.log('🔗 URL de paiement: http://localhost:3002/panier');
    } else {
      console.error('❌ Erreur lors de la création de la commande:');
      console.error('Status:', response.status);
      console.error('Erreur:', data.error);
      console.error('Détails:', data.details);
    }
  } catch (error) {
    console.error('❌ Erreur réseau ou serveur:');
    console.error(error.message);
  }
}

// Exécuter le test
testOrderCreation();