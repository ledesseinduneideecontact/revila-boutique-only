# 🚀 Déploiement Railway - Version Finale

Guide complet pour déployer l'application Revive App v3 sur Railway avec toutes les corrections.

## ✅ Corrections apportées

### 🔧 **Gestion des Payment Intents**
- ✅ Validation des payment intents avant paiement
- ✅ Gestion d'erreur améliorée pour les payment intents expirés
- ✅ Endpoint de validation `/api/orders/validate-payment-intent/[paymentIntentId]`
- ✅ Nettoyage automatique des données de session en cas d'erreur

### 🐳 **Configuration Docker optimisée**
- ✅ Dockerfile avec gestion d'erreur Stripe améliorée
- ✅ Variables d'environnement complètes
- ✅ Healthcheck configuré
- ✅ Restart policy optimisé

### 📊 **Endpoints de diagnostic**
- ✅ `/api/health` - Vérification de santé
- ✅ `/api/debug-env` - Diagnostic des variables d'environnement
- ✅ `/api/debug-stripe` - Test de connexion Stripe
- ✅ `/api/debug-payment-intent/[id]` - Validation d'un payment intent spécifique

## 🚀 **Étapes de déploiement**

### 1. **Préparer le repository**
```bash
# Vérifier que tous les fichiers sont commités
git add .
git commit -m "🚀 Version finale - Corrections Stripe et Railway"
git push origin main
```

### 2. **Déployer sur Railway**

1. **Aller sur [Railway.app](https://railway.app)**
2. **Cliquer sur "New Project"**
3. **Choisir "Deploy from GitHub repo"**
4. **Sélectionner votre repository `revelo`**
5. **Railway détectera automatiquement :**
   - `Dockerfile` pour le build
   - `railway.json` pour la configuration
   - Port 3000 pour l'exposition

### 3. **Configurer les variables d'environnement**

Dans Railway > Settings > Variables, ajouter :

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://zpczpnfrzvrivacifacu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpwY3pwbmZyenZyaXZhY2lmYWN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyNjk2NTIsImV4cCI6MjA2Njg0NTY1Mn0.EAkdDd4OJpgyrZYH5Pz7XiHcEMsHx5u0AM8FQuZdZlk
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpwY3pwbmZyenZyaXZhY2lmYWN1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MTI2OTY1MiwiZXhwIjoyMDY2ODQ1NjUyfQ.-Zo4x2o4I6DKyCZ2Tw2Ici3KWYK4WvXVz8FevQDewhw

# Stripe
STRIPE_SECRET_KEY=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
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_51RmHywJUSulGi8fbGMtdHfbQQrAtj7AE0qroen2L2XJUAr0sr3im7tTpvLOUJejh4q6Fe0t413PLDQmZdJhS3gAt00QJ2AqWhe

# N8N Webhooks
N8N_WEBHOOK_NEW_ORDER_PROD=https://primary-production-be41.up.railway.app/webhook/4b18ffa4-6a37-4694-b45f-7fec78b22092
N8N_WEBHOOK_NEW_ORDER_TEST=https://primary-production-be41.up.railway.app/webhook-test/4b18ffa4-6a37-4694-b45f-7fec78b22092

# Application
NODE_ENV=production
PORT=3000
HOSTNAME=0.0.0.0
```

### 4. **Vérifier le déploiement**

1. **Attendre que le build se termine** (2-3 minutes)
2. **Vérifier les logs** dans Railway > Deployments
3. **Tester l'endpoint de santé :**
   ```bash
   curl https://votre-app.railway.app/api/health
   ```

### 5. **Tests de validation**

1. **Test de santé :** `https://votre-app.railway.app/api/health`
2. **Test Stripe :** `https://votre-app.railway.app/api/debug-stripe`
3. **Test environnement :** `https://votre-app.railway.app/api/debug-env`
4. **Test N8N :** `https://votre-app.railway.app/test-n8n`

## 🔧 **Résolution des problèmes**

### **Erreur "No such payment_intent"**
- ✅ **Corrigé** : Validation automatique des payment intents
- ✅ **Corrigé** : Nettoyage des données de session expirées
- ✅ **Corrigé** : Messages d'erreur explicites

### **Timeout N8N**
- ✅ **Corrigé** : Timeout augmenté à 60 secondes
- ✅ **Corrigé** : Page de test N8N disponible
- ✅ **Corrigé** : Gestion d'erreur améliorée

### **Variables d'environnement manquantes**
- ✅ **Corrigé** : Vérification automatique au démarrage
- ✅ **Corrigé** : Messages d'erreur détaillés
- ✅ **Corrigé** : Endpoint de diagnostic

## 📊 **Monitoring**

### **Logs Railway**
- Accéder aux logs : Railway > Deployments > Latest > Logs
- Surveiller les erreurs Stripe et N8N
- Vérifier les performances

### **Métriques importantes**
- Temps de réponse des API
- Taux de succès des paiements
- Erreurs de webhook N8N
- Utilisation des ressources

## 🎯 **URLs importantes**

- **Application :** `https://votre-app.railway.app`
- **Page de commande :** `https://votre-app.railway.app/commander`
- **Test N8N :** `https://votre-app.railway.app/test-n8n`
- **Diagnostic :** `https://votre-app.railway.app/api/debug-env`

## ✅ **Checklist de validation**

- [ ] Build Railway réussi
- [ ] Variables d'environnement configurées
- [ ] Endpoint `/api/health` répond
- [ ] Test Stripe fonctionne
- [ ] Page de commande accessible
- [ ] Paiement test réussi
- [ ] Webhook N8N fonctionne
- [ ] Logs sans erreur critique

## 🚀 **Déploiement automatique**

Une fois configuré, Railway déploiera automatiquement à chaque push sur la branche `main`.

**Votre application est maintenant prête pour la production !** 🎉 