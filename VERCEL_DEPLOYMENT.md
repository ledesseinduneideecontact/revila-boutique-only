# Déploiement Vercel - Revive App V3

## ✅ Problème Résolu

L'erreur TypeScript a été corrigée. Le build fonctionne maintenant parfaitement.

## Configuration Vercel

### 1. Variables d'Environnement

Dans l'interface Vercel, allez dans **Settings** > **Environment Variables** et ajoutez :

#### Supabase
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

#### Stripe
```bash
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

#### Application
```bash
NODE_ENV=production
```

### 2. Configuration du Build

Vercel détectera automatiquement Next.js et utilisera :
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 3. Déploiement

1. Connectez votre repository GitHub à Vercel
2. Vercel détectera automatiquement Next.js
3. Configurez les variables d'environnement
4. Déployez !

## Vérification

### 1. Test de l'API

Après le déploiement, testez :

```bash
curl https://your-app.vercel.app/api/test
```

Vous devriez voir :
```json
{
  "status": "ok",
  "message": "API is working",
  "hasSupabaseUrl": true,
  "hasStripeKey": true
}
```

### 2. Test du Formulaire

1. Allez sur `https://your-app.vercel.app/commander`
2. Remplissez le formulaire
3. Cliquez sur "Procéder au paiement"
4. Vérifiez qu'il n'y a plus d'erreur

## Avantages Vercel

- **Performance** : CDN global et edge functions
- **Automatique** : Déploiement automatique à chaque push
- **Preview** : Déploiements de preview pour les PR
- **Analytics** : Métriques de performance intégrées
- **Edge Functions** : API routes optimisées

## Dépannage

### Si l'erreur persiste

1. **Vérifiez les logs** dans Vercel > **Functions**
2. **Testez l'endpoint** `/api/test`
3. **Vérifiez** les variables d'environnement
4. **Redéployez** après avoir ajouté les variables

### Erreurs courantes

- **Variables manquantes** : Vérifiez toutes les variables d'environnement
- **Build échoue** : Vérifiez les logs de build
- **API ne fonctionne pas** : Vérifiez les logs de fonction

## Support

Vercel offre un excellent support et une documentation détaillée :
- [Documentation Vercel](https://vercel.com/docs)
- [Next.js sur Vercel](https://vercel.com/docs/functions/serverless-functions/runtimes/nodejs)
- [Variables d'environnement](https://vercel.com/docs/projects/environment-variables) 