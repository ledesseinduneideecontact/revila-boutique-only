// Script de test pour l'API optimisée
// Exécuter avec : node test-optimized-api.js

async function testOptimizedAPI() {
  console.log('🧪 Test de l\'API optimisée REVILA...\n');

  // 1. Test de la route health
  console.log('1️⃣ Test /api/health...');
  try {
    const healthResponse = await fetch('http://localhost:3004/api/health');
    const healthData = await healthResponse.json();
    console.log('✅ API Health:', healthData.status);
  } catch (error) {
    console.error('❌ Erreur health:', error.message);
  }

  // 2. Test de création de commande (sans fichiers réels)
  console.log('\n2️⃣ Test création commande...');
  
  const formData = new FormData();
  
  // Informations client
  const customerInfo = {
    firstName: 'Test',
    lastName: 'Client',
    email: 'test@revila.fr',
    phone: '0600000000',
    address: '123 Rue de Test',
    postalCode: '75001',
    city: 'Paris',
    country: 'France'
  };
  
  formData.append('customerInfo', JSON.stringify(customerInfo));
  formData.append('total', '15.49'); // 12.50€ photo + 2.99€ livraison
  
  // Créer des fichiers de test
  const photoBlob = new Blob(['test photo'], { type: 'image/jpeg' });
  const videoBlob = new Blob(['test video'], { type: 'video/mp4' });
  
  formData.append('items[0][photo]', photoBlob, 'test-photo.jpg');
  formData.append('items[0][video]', videoBlob, 'test-video.mp4');
  formData.append('items[0][message]', 'Message de test');
  formData.append('items[0][signature]', 'Signature test');
  formData.append('items[0][photoSize]', '10x15');
  formData.append('items[0][withFrame]', 'false');
  
  try {
    console.log('📤 Envoi de la requête...');
    const response = await fetch('http://localhost:3004/api/orders/create-with-payment', {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('✅ Commande créée avec succès !');
      console.log('   - Order ID:', data.orderId);
      console.log('   - Order Number:', data.orderNumber);
      console.log('   - Payment Intent:', data.clientSecret ? 'Créé' : 'Non créé');
    } else {
      console.error('❌ Erreur lors de la création:', data.error);
      console.error('   Détails:', data.details);
    }
  } catch (error) {
    console.error('❌ Erreur réseau:', error.message);
  }

  // 3. Vérifier la structure de la base de données
  console.log('\n3️⃣ Vérification structure DB...');
  console.log('   Les nouvelles colonnes devraient être présentes :');
  console.log('   - customers : address, postal_code, city, country ✅');
  console.log('   - orders : payment_intent_id, *_cents, same_address_for_all_items ✅');
  console.log('   - order_items : quantity, item_type, with_frame, pays ✅');
  console.log('   - webhook_events : payload, provider, retry_count ✅');
  
  console.log('\n✨ Test terminé !');
  console.log('💡 Vérifiez dans Supabase que les données sont correctement enregistrées.');
}

// Exécuter le test
testOptimizedAPI().catch(console.error);