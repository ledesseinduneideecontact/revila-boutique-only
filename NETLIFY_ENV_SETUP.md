# Configuration Variables d'Environnement Netlify - Revive App V3

## Problème Identifié

L'erreur "Unexpected token 'I", "Internal E"... is not valid JSON" indique que l'API retourne une page d'erreur HTML au lieu d'une réponse JSON, probablement à cause de variables d'environnement manquantes.

## Variables d'Environnement Requises

### 1. Supabase Configuration

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 2. Stripe Configuration

```bash
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

### 3. Application Configuration

```bash
NODE_ENV=production
```

## Configuration sur Netlify

### Étape 1 : Accéder aux Variables d'Environnement

1. Connectez-vous à [Netlify](https://netlify.com)
2. Sélectionnez votre projet `revelo`
3. Allez dans **Site settings** > **Environment variables**

### Étape 2 : Ajouter les Variables

Cliquez sur **Add a variable** et ajoutez chaque variable :

#### Supabase
- **Key**: `NEXT_PUBLIC_SUPABASE_URL`
- **Value**: `https://your-project.supabase.co`

- **Key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Value**: `your_anon_key_here`

- **Key**: `SUPABASE_SERVICE_ROLE_KEY`
- **Value**: `your_service_role_key_here`

#### Stripe
- **Key**: `STRIPE_SECRET_KEY`
- **Value**: `sk_test_your_stripe_secret_key`

- **Key**: `STRIPE_WEBHOOK_SECRET`
- **Value**: `whsec_your_webhook_secret`

- **Key**: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- **Value**: `pk_test_your_publishable_key`

#### Application
- **Key**: `NODE_ENV`
- **Value**: `production`

### Étape 3 : Redéployer

1. Après avoir ajouté toutes les variables, allez dans **Deploys**
2. Cliquez sur **Trigger deploy** > **Deploy site**
3. Attendez que le déploiement se termine

## Vérification

### 1. Test de l'API

Après le déploiement, testez l'endpoint de test :

```bash
curl https://revelo.netlify.app/api/test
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

1. Allez sur `https://revelo.netlify.app/commander`
2. Remplissez le formulaire
3. Cliquez sur "Procéder au paiement"
4. Vérifiez qu'il n'y a plus d'erreur

## Où trouver vos clés

### Supabase
1. Allez sur [Supabase](https://supabase.com)
2. Sélectionnez votre projet
3. Allez dans **Settings** > **API**
4. Copiez les clés

### Stripe
1. Allez sur [Stripe Dashboard](https://dashboard.stripe.com)
2. Allez dans **Developers** > **API keys**
3. Copiez les clés (utilisez les clés de test pour le développement)

## Dépannage

### Si l'erreur persiste

1. **Vérifiez les logs** dans Netlify > **Functions** > **Logs**
2. **Testez l'endpoint** `/api/test` pour voir les variables
3. **Vérifiez** que toutes les variables sont correctement nommées
4. **Redéployez** après avoir ajouté les variables

### Erreurs courantes

- **Clés Supabase incorrectes** : Vérifiez que vous utilisez les bonnes clés
- **Clés Stripe incorrectes** : Assurez-vous d'utiliser les clés de test
- **Variables non sauvegardées** : Vérifiez que vous avez cliqué sur "Save"

## Support

Si le problème persiste après avoir configuré toutes les variables :
1. Vérifiez les logs Netlify
2. Testez l'endpoint `/api/test`
3. Consultez la console du navigateur pour les erreurs 