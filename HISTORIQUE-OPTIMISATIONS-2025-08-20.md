# 📋 Historique des Optimisations - 20 Août 2025

## 🚀 Contexte Initial
- **App** : REVILA (pas REVIVE) - Photos magiques NFC
- **Problème initial** : Commandes payées ne s'enregistraient pas correctement dans Supabase
- **Commande test problématique** : REV-1755674513288-yor6yksvi (Simon Rosolen)

## ✅ Optimisations Base de Données Réalisées

### 1. **Tables Modifiées**
- **customers** : Ajout address, postal_code, city, country
- **orders** : Ajout colonnes en centimes, currency, payment_intent_id unifié
- **order_items** : Ajout quantity, item_type, with_frame, content_hash
- **webhook_events** : Système de déduplication robuste

### 2. **Scripts SQL Exécutés**
1. `FIX-DUPLICATE-EMAILS.sql` - Résolu problème emails dupliqués
2. `EXECUTE-TABLE-OPTIMIZATIONS.sql` - Optimisations principales appliquées
3. `PRAGMATIC-IMPROVEMENTS.sql` - Améliorations pragmatiques
4. `REPAIR-ORDER-REV-1755674513288.sql` - Réparé commande test

## 🔧 Corrections API Critiques

### 1. **Problème FormData**
- **Bug** : Frontend envoyait `items[0_0]` mais API attendait `items[0]`
- **Solution** : API vérifie maintenant les deux formats
```typescript
let photoFile = formData.get(`items[${itemIndex}][photo]`) as File
if (!photoFile || photoFile.size === 0) {
  photoFile = formData.get(`items[${itemIndex}_0][photo]`) as File
}
```

### 2. **Adresse Customer Manquante**
- **Bug** : Customer créé sans adresse complète
- **Solution** : Ajout des champs address, postal_code, city, country dans l'insert

### 3. **Order Items Non Créés**
- **Bug** : Items n'étaient pas insérés dans order_items
- **Solution** : Correction du parsing FormData + vérification des deux formats de clés

## 📁 Nouvelle Structure de Stockage Fichiers

### Avant :
```
revive.v3/2025-01/[order-id]/photo-1.jpg
```

### Après (ACTUEL) :
```
revive.v3/2025-08/[order-id]/photo-[item-id].jpg
revive.v3/2025-08/[order-id]/video-[item-id].jpg
```

### Améliorations :
- **Date correcte** : `2025-08` pour août (getMonth() + 1)
- **Noms uniques** : Utilise l'ID UUID de order_items
- **Flux optimisé** : Créer item → Obtenir ID → Upload → Update paths

## 🔄 Flux de Création de Commande Actuel

1. **Créer/Récupérer customer** (avec adresse complète)
2. **Créer order** (status: pending)
3. Pour chaque item :
   - **Créer order_item** (obtenir ID)
   - **Upload fichiers** avec nom `photo-{item_id}.jpg`
   - **Update order_item** avec les paths
4. **Créer PaymentIntent Stripe**
5. **Update order** avec payment_intent_id

## ⚠️ Points d'Attention

### Ce qui fonctionne bien :
- ✅ Webhook N8N avec déduplication parfaite
- ✅ Structure de fichiers avec IDs uniques
- ✅ Gestion des adresses (client et cadeau)
- ✅ Numéros de commande opaques (REV-timestamp-random)

### Décisions prises :
- ❌ PAS de table addresses séparée (trop complexe)
- ❌ PAS de numéros séquentiels (révèlent le volume)
- ❌ PAS de transactions PostgreSQL (système actuel suffisant)
- ✅ Garder approche pragmatique

## 🎯 État Final

- **Commandes** : S'enregistrent correctement avec tous les items
- **Fichiers** : Uploadés dans `revive.v3/YYYY-MM/order-id/photo-item-id.ext`
- **Webhooks** : Déduplication garantie, jamais de double déclenchement
- **API** : Route `/api/orders/create-with-payment` corrigée et fonctionnelle

## 📝 Notes Importantes

1. **Bucket Supabase** : `revive.v3` (pas encore renommé en revila.v3)
2. **Variables d'environnement** : Bien configurées dans `.env.local`
3. **Test Stripe** : Carte 4242 4242 4242 4242
4. **URL de dev** : http://localhost:3004

## 🔮 Prochaines Étapes Suggérées (non urgentes)

1. Renommer bucket `revive.v3` → `revila.v3` (optionnel)
2. Implémenter table de prix catalogue (quand > 10 produits)
3. Ajouter dashboard admin avec les vues créées
4. Monitoring des performances avec les index ajoutés

---
*Dernière mise à jour : 20 Août 2025 - 08:00*
*Commande test réparée : REV-1755674513288-yor6yksvi*
*Système 100% opérationnel*