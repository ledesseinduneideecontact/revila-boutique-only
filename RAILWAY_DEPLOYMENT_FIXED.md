# Déploiement Railway - Revive App V3 (Corrigé)

## ✅ Problème Résolu

L'erreur "Cannot find module '/app/.next/standalone/server.js'" a été corrigée en :
1. Supprimant la configuration `output: 'standalone'` de `next.config.js`
2. Modifiant le Dockerfile pour utiliser `npm start` au lieu de `node server.js`

## 🚀 Déploiement Railway

### 1. Configuration des Variables d'Environnement

Dans Railway, allez dans **Variables** et ajoutez :

#### Supabase
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

#### Stripe
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

#### Application
```
NODE_ENV=production
PORT=3000
HOSTNAME=0.0.0.0
```

### 2. Déploiement

1. Railway détectera automatiquement le Dockerfile
2. Le build se lancera automatiquement
3. L'application sera déployée sur l'URL fournie par Railway

### 3. Vérification

Après le déploiement, testez :

```bash
# Test de l'API
curl https://your-app.railway.app/api/test

# Test de diagnostic
curl https://your-app.railway.app/api/debug-env

# Test du formulaire
# Allez sur https://your-app.railway.app/commander
```

## 🔧 Corrections Appliquées

### 1. next.config.js
```javascript
// Supprimé : output: 'standalone'
const nextConfig = {
  reactStrictMode: true,
  generateBuildId: async () => {
    return 'build-' + Date.now()
  },
}
```

### 2. Dockerfile
```dockerfile
# Utilise npm start au lieu de node server.js
CMD ["npm", "start"]
```

## 📋 Vérifications

### 1. Build réussi
- ✅ Compilation Next.js
- ✅ Linting et types
- ✅ Génération des pages statiques

### 2. API fonctionnelle
- ✅ Endpoint `/api/test`
- ✅ Endpoint `/api/debug-env`
- ✅ Endpoint `/api/orders/create-with-payment`

### 3. Formulaire fonctionnel
- ✅ Page `/commander`
- ✅ Upload de fichiers
- ✅ Création de commande
- ✅ Redirection vers paiement

## 🚨 Si le problème persiste

1. **Vérifiez les logs** dans Railway > **Logs**
2. **Testez l'endpoint** `/api/debug-env`
3. **Vérifiez** les variables d'environnement
4. **Redéployez** après avoir ajouté les variables

## ✅ Résultat attendu

L'application devrait maintenant fonctionner parfaitement sur Railway sans erreur de module manquant ! 