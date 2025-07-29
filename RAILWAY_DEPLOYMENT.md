# Déploiement Railway - Revive App V3

## Prérequis

- Compte Railway créé
- Variables d'environnement configurées
- Repository Git connecté à Railway

## Configuration Railway

### 1. Connexion du Repository

1. Connectez-vous à [Railway](https://railway.app)
2. Cliquez sur "New Project"
3. Sélectionnez "Deploy from GitHub repo"
4. Choisissez votre repository `revive-app-v3`

### 2. Configuration des Variables d'Environnement

Dans l'interface Railway, allez dans l'onglet "Variables" et ajoutez :

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Application Configuration
NODE_ENV=production
PORT=3000
HOSTNAME=0.0.0.0
```

### 3. Configuration du Build

Railway détectera automatiquement le `Dockerfile` et le `railway.json`. 

**Fichiers importants :**
- `Dockerfile` : Configuration Docker optimisée pour Railway
- `railway.json` : Configuration spécifique Railway
- `.dockerignore` : Optimisation du build

### 4. Déploiement

1. Railway va automatiquement détecter les changements dans votre repository
2. Le build se lancera automatiquement
3. L'application sera déployée sur l'URL fournie par Railway

## Vérification du Déploiement

### 1. Health Check

Railway vérifiera automatiquement l'endpoint de santé :
```
GET https://your-app.railway.app/api/health
```

### 2. Logs

Dans l'interface Railway :
- Onglet "Deployments" pour voir l'historique
- Onglet "Logs" pour voir les logs en temps réel

### 3. Variables d'Environnement

Vérifiez que toutes les variables sont correctement configurées :
- Onglet "Variables" dans Railway
- Les variables commençant par `NEXT_PUBLIC_` sont accessibles côté client

## Dépannage

### Problèmes Courants

1. **Build échoue** :
   - Vérifiez les logs de build dans Railway
   - Assurez-vous que toutes les dépendances sont dans `package.json`
   - Vérifiez que le `Dockerfile` est correct

2. **Application ne démarre pas** :
   - Vérifiez les logs de runtime
   - Assurez-vous que le port 3000 est exposé
   - Vérifiez les variables d'environnement

3. **Variables d'environnement manquantes** :
   - Vérifiez l'onglet "Variables" dans Railway
   - Assurez-vous que les variables sont correctement nommées

4. **Erreurs de base de données** :
   - Vérifiez la connexion Supabase
   - Assurez-vous que les clés API sont correctes

### Commandes Utiles

```bash
# Voir les logs en local (si vous avez Railway CLI)
railway logs

# Voir les variables d'environnement
railway variables

# Redéployer manuellement
railway up
```

## Optimisations

### 1. Performance

- L'application utilise Next.js 15 avec optimisations automatiques
- Les images sont servies via le dossier `public`
- Le build est optimisé avec multi-stage Docker

### 2. Sécurité

- L'application tourne avec un utilisateur non-root
- Les variables sensibles sont gérées par Railway
- Les clés API ne sont pas exposées côté client

### 3. Monitoring

- Health check automatique sur `/api/health`
- Logs centralisés dans Railway
- Métriques de performance disponibles

## Mise à Jour

Pour mettre à jour l'application :

1. Poussez vos changements sur GitHub
2. Railway détectera automatiquement les changements
3. Un nouveau déploiement se lancera
4. L'ancienne version sera remplacée automatiquement

## Support

En cas de problème :
1. Vérifiez les logs dans Railway
2. Consultez la documentation Railway
3. Vérifiez que votre configuration correspond à ce guide 