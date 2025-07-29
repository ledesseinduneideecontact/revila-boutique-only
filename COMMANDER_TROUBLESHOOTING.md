# Dépannage Page Commander - Revive App V3

## Problème Identifié

**Erreur** : "Unexpected token 'I", "Internal E"... is not valid JSON"

**Cause** : L'API `/api/orders/create-with-payment` retourne une page d'erreur HTML au lieu d'une réponse JSON.

## Solutions Appliquées

### 1. ✅ Endpoint de test créé

Créé `/api/orders/test-create` pour tester l'API sans les dépendances complexes.

### 2. ✅ Gestion d'erreur améliorée

Ajouté une vérification des variables d'environnement dans l'API.

### 3. ✅ Endpoint temporaire configuré

Modifié temporairement le formulaire pour utiliser l'endpoint de test.

## Vérifications à faire

### 1. Variables d'environnement

Vérifiez que ces variables sont configurées :

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 2. Test de l'endpoint

Testez l'endpoint de test :

```bash
curl http://localhost:3004/api/orders/test-create
```

### 3. Logs de l'application

Vérifiez les logs dans la console du navigateur et du serveur.

## Étapes de résolution

### Étape 1 : Tester l'endpoint de test

1. Démarrez l'application : `npm run dev`
2. Testez l'endpoint : `curl http://localhost:3004/api/orders/test-create`
3. Vérifiez que vous obtenez une réponse JSON

### Étape 2 : Tester le formulaire

1. Allez sur `/commander`
2. Remplissez le formulaire
3. Cliquez sur "Procéder au paiement"
4. Vérifiez que l'endpoint de test fonctionne

### Étape 3 : Corriger l'endpoint principal

Une fois que l'endpoint de test fonctionne, nous pourrons identifier le problème dans l'endpoint principal.

## Problèmes courants

### 1. Variables d'environnement manquantes

**Symptôme** : Erreur 500 ou réponse HTML
**Solution** : Vérifier toutes les variables d'environnement

### 2. Problème de connexion Supabase

**Symptôme** : Erreur de base de données
**Solution** : Vérifier les clés Supabase

### 3. Problème de connexion Stripe

**Symptôme** : Erreur lors de la création du PaymentIntent
**Solution** : Vérifier les clés Stripe

## Debug

### 1. Console du navigateur

Ouvrez la console (F12) et regardez les erreurs réseau.

### 2. Logs du serveur

Dans le terminal où vous avez lancé `npm run dev`, regardez les logs.

### 3. Test manuel

Testez l'API directement avec curl ou Postman.

## Prochaines étapes

1. **Tester** l'endpoint de test
2. **Vérifier** les variables d'environnement
3. **Identifier** le problème dans l'endpoint principal
4. **Corriger** l'endpoint principal
5. **Remettre** l'endpoint original dans le formulaire 