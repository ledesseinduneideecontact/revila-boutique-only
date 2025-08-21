# Pages de Test Désactivées

## Date : 21/08/2025

Les pages de test suivantes ont été désactivées pour la production en renommant leurs dossiers avec l'extension `.disabled` :

### Pages désactivées :

1. **test-stripe** → `test-stripe.disabled`
   - Ancienne route : `/test-stripe`
   - Fonction : Interface de test des paiements Stripe
   - Statut : ❌ DÉSACTIVÉE

2. **test-prix** → `test-prix.disabled`
   - Ancienne route : `/test-prix`
   - Fonction : Calculateur de prix pour tests
   - Statut : ❌ DÉSACTIVÉE

3. **test-gcs** → `test-gcs.disabled`
   - Ancienne route : `/test-gcs`
   - Fonction : Test d'upload Google Cloud Storage
   - Statut : ❌ DÉSACTIVÉE

4. **test-n8n** → `test-n8n.disabled`
   - Ancienne route : `/test-n8n`
   - Fonction : Test des webhooks N8N
   - Statut : ❌ DÉSACTIVÉE

## Pour réactiver une page de test :

```bash
# Exemple pour réactiver test-stripe
mv app/test-stripe.disabled app/test-stripe
```

## Pages publiques actives :

✅ `/` - Page d'accueil
✅ `/commander` - Wizard de commande
✅ `/confirmation` - Confirmation de paiement
✅ `/tuto` - Tutoriel d'utilisation
✅ `/mariage` - Offres mariage
✅ `/mentions-legales` - Mentions légales
✅ `/panier` - Panier (ancienne version)

## Pages protégées :

🔐 `/admin` - Dashboard administration
🔐 `/admin/commande/[id]` - Détails commande

## Note de sécurité

Ces pages de test contenaient des fonctionnalités de debug et de test qui ne doivent pas être accessibles en production. Elles ont été désactivées pour :
- Éviter les accès non autorisés
- Protéger les clés API
- Empêcher les manipulations de test en production
- Sécuriser l'application

En développement local, vous pouvez les réactiver temporairement si nécessaire.