# Configuration Stripe - REVIVE App

## Vue d'ensemble du système de paiement

Le système de paiement REVIVE est maintenant complètement intégré avec :

1. **Upload de fichiers** + **création de commande** + **PaymentIntent Stripe** dans une seule API
2. **Webhook Stripe** qui met à jour le statut de paiement automatiquement
3. **Webhook N8N** déclenché après paiement réussi avec tous les détails de la commande

## Configuration requise

### 1. Webhook Stripe

Pour que le système fonctionne en production, vous devez configurer un webhook Stripe :

1. Aller dans [Stripe Dashboard > Webhooks](https://dashboard.stripe.com/webhooks)
2. Cliquer sur "Add endpoint"
3. URL de l'endpoint : `https://votre-domaine.com/api/webhooks/stripe`
4. Sélectionner les événements :
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copier le **Signing secret** (commence par `whsec_...`)
6. Ajouter dans `.env.local` :
   ```
   STRIPE_WEBHOOK_SECRET=whsec_votre_signing_secret_ici
   ```

### 2. Variables d'environnement complètes

```env
# STRIPE
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_... # ou pk_live_... en prod
STRIPE_SECRET_KEY=sk_test_... # ou sk_live_... en prod
STRIPE_WEBHOOK_SECRET=whsec_... # Secret du webhook depuis Stripe Dashboard

# N8N WEBHOOKS
N8N_WEBHOOK_NEW_ORDER_TEST=https://votre-n8n.com/webhook-test/...
N8N_WEBHOOK_NEW_ORDER_PROD=https://votre-n8n.com/webhook/...
```

## Flux de paiement

### 1. Commande gratuite (bouton "Valider la commande")
```
/api/orders/validate-with-files
├── Upload fichiers → Supabase Storage
├── Créer customer/order/order_items
├── Statut: in_production/free
└── Webhook N8N avec status: "validated_with_files"
```

### 2. Commande payante (bouton "Procéder au paiement")
```
/api/orders/create-with-payment
├── Upload fichiers → Supabase Storage
├── Créer customer/order/order_items
├── Créer PaymentIntent Stripe
├── Statut: received/pending
└── Retourner clientSecret pour Stripe.js

Frontend Stripe.js
├── confirmCardPayment()
└── Redirection confirmation

Webhook Stripe /api/webhooks/stripe
├── Événement: payment_intent.succeeded
├── Mettre à jour: in_production/paid
└── Webhook N8N avec status: "paid"
```

## Organisation des fichiers

Les fichiers sont organisés dans Supabase Storage :
- **Bucket photos** : `orders/REV-timestamp-hash/photo.jpg`
- **Bucket videos** : `orders/REV-timestamp-hash/video.mp4`

## Données du webhook N8N

Le webhook N8N reçoit **uniquement l'ID de la commande** :

```json
{
  "orderId": "64f5f080-ad11-4c00-b6d0-6479aa9fef31"
}
```

N8N peut ensuite récupérer toutes les informations nécessaires en interrogeant la base de données avec cet ID.

## Sécurité

✅ **Calculs côté serveur** : Les montants sont calculés sur le serveur
✅ **Vérification signature** : Les webhooks Stripe sont vérifiés avec le signing secret
✅ **Métadonnées PaymentIntent** : L'ID de commande est stocké dans les métadonnées Stripe
✅ **Statuts cohérents** : Les statuts de commande suivent le schéma de base de données

## Test

Le système est prêt à être testé avec les cartes de test Stripe :
- **Succès** : 4242 4242 4242 4242
- **Échec** : 4000 0000 0000 0002

Les fichiers sont uploadés et les webhooks fonctionnent correctement.