# Guide de Déploiement sur Railway

## Configuration Requise

### 1. Variables d'Environnement
Toutes les variables suivantes doivent être configurées dans Railway :

#### Supabase (OBLIGATOIRE)
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...
```

#### Stripe (OBLIGATOIRE)
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

#### Google Cloud Storage (OBLIGATOIRE)
```
GCS_BUCKET_NAME=revive.v3
GCS_PROJECT_ID=your-project-id
GCS_CLIENT_EMAIL=service-account@project.iam.gserviceaccount.com
GCS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
```

#### N8N Webhooks (OBLIGATOIRE)
```
N8N_WEBHOOK_NEW_ORDER_TEST=https://your-n8n/webhook/test
N8N_WEBHOOK_NEW_ORDER_PROD=https://your-n8n/webhook/prod
```

#### Railway Spécifique
```
NODE_ENV=production
PORT=${{PORT}}  # Railway fournit automatiquement le PORT
```

### 2. Configuration Stripe Webhook

Après le déploiement, configurez le webhook Stripe :

1. Allez dans Stripe Dashboard > Webhooks
2. Ajoutez un endpoint : `https://votre-app.railway.app/api/webhooks/stripe`
3. Sélectionnez l'événement : `payment_intent.succeeded`
4. Copiez le Webhook Secret et mettez-le dans `STRIPE_WEBHOOK_SECRET`

### 3. Base de Données Supabase

Exécutez ces scripts SQL dans Supabase :

1. **Structure de base** : Exécutez d'abord les scripts dans l'ordre :
   - `sql/schema.sql` (si pas déjà fait)
   - `sql/add-quantity-column.sql`
   - `sql/webhook_events.sql`
   - `sql/fix-order-integrity.sql`

2. **Vérifiez les tables** :
   - `customers`
   - `orders` (avec colonnes `_cents`)
   - `order_items` (avec colonne `quantity`)
   - `webhook_events`
   - `system_alerts`

### 4. Configuration Google Cloud Storage

1. Créez un bucket nommé `revive.v3`
2. Configurez CORS pour permettre les uploads :
```json
[
  {
    "origin": ["*"],
    "method": ["GET", "POST", "PUT", "DELETE"],
    "responseHeader": ["*"],
    "maxAgeSeconds": 3600
  }
]
```
3. Créez un compte de service avec les permissions Storage Admin
4. Générez une clé privée JSON et utilisez-la pour `GCS_PRIVATE_KEY`

## Déploiement

### Option 1 : Via GitHub (Recommandé)

1. Connectez votre repo GitHub à Railway
2. Railway détectera automatiquement Next.js
3. Les builds se déclencheront automatiquement à chaque push

### Option 2 : Via Railway CLI

```bash
# Installer Railway CLI
npm i -g @railway/cli

# Se connecter
railway login

# Créer un nouveau projet
railway init

# Déployer
railway up
```

## Vérifications Post-Déploiement

1. **Test de santé** :
   ```bash
   curl https://votre-app.railway.app/api/health
   ```

2. **Test d'intégrité** :
   ```bash
   curl https://votre-app.railway.app/api/orders/check-integrity?checkAll=true
   ```

3. **Vérifier les logs** :
   - Dans Railway Dashboard > Logs
   - Cherchez les erreurs de configuration

4. **Test de commande** :
   - Créez une commande test avec carte Stripe test : 4242 4242 4242 4242
   - Vérifiez que les `order_items` sont créés
   - Vérifiez que le webhook N8N est déclenché

## Monitoring

### Routes de diagnostic disponibles :

- `GET /api/orders/check-integrity?orderId=xxx` - Vérifier une commande
- `GET /api/orders/check-integrity?checkAll=true` - Audit des 24 dernières heures
- `POST /api/orders/check-integrity` - Corriger une commande problématique

### Alertes critiques à surveiller :

- "Commande payée mais sans articles" dans `system_alerts`
- Statut `error` ou `paid_but_incomplete` dans `orders`

## Rollback si Problème

Si le déploiement cause des problèmes :

1. Railway permet de revenir à un déploiement précédent en un clic
2. Dans Railway Dashboard > Deployments > Cliquez sur un déploiement stable > "Redeploy"

## Support

En cas de problème :
- Vérifiez d'abord les logs Railway
- Consultez la table `system_alerts` dans Supabase
- Utilisez la route `/api/orders/check-integrity` pour diagnostiquer

## Notes Importantes

- **JAMAIS** de variables sensibles dans le code
- **TOUJOURS** utiliser les variables d'environnement Railway
- **VÉRIFIER** que `.env.local` n'est pas dans le repo Git
- **TESTER** avec Stripe en mode test avant de passer en production