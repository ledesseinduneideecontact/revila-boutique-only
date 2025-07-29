# Dépannage Netlify - Revive App V3

## Problème Identifié

**Erreur** : "Failed to execute 'json' on 'Response': Unexpected end of JSON input"

**Cause probable** : L'API retourne une réponse vide ou malformée sur Netlify.

## Solutions Appliquées

### 1. ✅ Gestion d'erreur améliorée côté client

Dans `app/commander/page.tsx`, nous avons ajouté une vérification du contenu de la réponse avant de parser le JSON :

```javascript
// Vérifier si la réponse contient du contenu avant de parser le JSON
const responseText = await response.text()
if (!responseText) {
  throw new Error('Réponse vide du serveur')
}

let responseData
try {
  responseData = JSON.parse(responseText)
} catch (e) {
  throw new Error('Réponse invalide du serveur')
}
```

### 2. ✅ Logs de debug ajoutés

Dans `app/api/orders/create-with-payment/route.ts`, nous avons ajouté des logs détaillés pour identifier le problème :

```javascript
console.log('🚀 Starting order creation with payment...')
console.log('📋 Request headers:', Object.fromEntries(request.headers.entries()))
console.log('📦 FormData received, keys:', Array.from(formData.keys()))
```

### 3. ✅ Endpoint de test créé

Endpoint `/api/test` pour vérifier que l'API fonctionne sur Netlify.

## Vérifications à faire sur Netlify

### 1. Variables d'environnement

Vérifiez que toutes ces variables sont configurées dans Netlify :

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# Stripe
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

# Application
NODE_ENV=production
```

### 2. Test de l'API

Après déploiement, testez l'endpoint de test :

```bash
curl https://your-app.netlify.app/api/test
```

### 3. Logs de build

Vérifiez les logs de build dans Netlify pour voir s'il y a des erreurs.

## Problèmes Courants sur Netlify

### 1. Variables d'environnement manquantes

**Symptôme** : API retourne une réponse vide
**Solution** : Vérifier toutes les variables dans l'interface Netlify

### 2. Problème de CORS

**Symptôme** : Erreur CORS dans la console
**Solution** : Le fichier `netlify.toml` configure déjà les headers CORS

### 3. Problème de build

**Symptôme** : Build échoue
**Solution** : Vérifier les logs de build dans Netlify

## Debug en Production

### 1. Console du navigateur

Ouvrez la console du navigateur et regardez les erreurs réseau.

### 2. Logs Netlify

Dans l'interface Netlify, allez dans "Functions" pour voir les logs des API.

### 3. Test manuel

Testez l'API directement :

```bash
curl -X POST https://your-app.netlify.app/api/test \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

## Configuration Netlify

Le fichier `netlify.toml` configure :

- Build command : `npm run build`
- Publish directory : `.next`
- Node version : 18
- Redirects pour les API
- Headers CORS

## Prochaines étapes

1. **Redéployer** l'application sur Netlify
2. **Tester** l'endpoint `/api/test`
3. **Vérifier** les variables d'environnement
4. **Consulter** les logs de build et de fonction
5. **Tester** le processus de commande complet

## Contact

Si le problème persiste, vérifiez :
- Les logs de build Netlify
- Les logs de fonction Netlify
- La console du navigateur
- Les variables d'environnement 