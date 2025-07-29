# Configuration Rapide Vercel - Revive App V3

## 🚨 Problème Actuel

L'erreur "Unexpected token 'R', "Request En"... is not valid JSON" indique que les variables d'environnement ne sont pas configurées sur Vercel.

## 🔧 Solution Rapide

### Étape 1 : Diagnostic

Testez l'endpoint de diagnostic pour voir quelles variables manquent :

```bash
curl https://revelo-ledesseinduneideecontacts-projects.vercel.app/api/debug-env
```

### Étape 2 : Configuration Vercel

1. Allez sur [Vercel Dashboard](https://vercel.com/dashboard)
2. Sélectionnez votre projet `revelo`
3. Allez dans **Settings** > **Environment Variables**
4. Ajoutez ces variables :

#### Variables Supabase
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

#### Variables Stripe
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

#### Variable Application
```
NODE_ENV=production
```

### Étape 3 : Redéploiement

1. Après avoir ajouté les variables, allez dans **Deployments**
2. Cliquez sur **Redeploy** sur le dernier déploiement
3. Attendez que le déploiement se termine

### Étape 4 : Vérification

1. Testez l'endpoint de diagnostic :
```bash
curl https://revelo-ledesseinduneideecontacts-projects.vercel.app/api/debug-env
```

2. Vous devriez voir :
```json
{
  "summary": {
    "totalVariables": 6,
    "missingVariables": 0,
    "dummyVariables": 0,
    "validVariables": 6
  }
}
```

3. Testez le formulaire de commande

## 📍 Où trouver vos clés

### Supabase
1. [Supabase Dashboard](https://supabase.com/dashboard)
2. Sélectionnez votre projet
3. **Settings** > **API**
4. Copiez les clés

### Stripe
1. [Stripe Dashboard](https://dashboard.stripe.com)
2. **Developers** > **API keys**
3. Copiez les clés de test

## 🚨 Si le problème persiste

1. **Vérifiez les logs** dans Vercel > **Functions**
2. **Testez l'endpoint** `/api/debug-env`
3. **Vérifiez** que toutes les variables sont correctement nommées
4. **Redéployez** après avoir ajouté les variables

## ✅ Résultat attendu

Une fois les variables configurées, le formulaire de commande devrait fonctionner sans erreur ! 