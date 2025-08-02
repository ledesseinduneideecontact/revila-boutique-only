# 🔧 Débogage Stripe sur Railway

## Erreurs détectées
- `net::ERR_BLOCKED_BY_CLIENT` pour r.stripe.com
- `Failed to fetch` pour https://r.stripe.com/b
- `404` pour api.stripe.com

## 🔍 Diagnostic

### 1. Vérification des variables d'environnement Railway

**Variables REQUISES :**
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_51RmHywJUSulGi8fbGMtdHfbQQrAtj7AE0qroen2L2XJUAr0sr3im7tTpvLOUJejh4q6Fe0t413PLDQmZdJhS3gAt00QJ2AqWhe
STRIPE_SECRET_KEY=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
STRIPE_WEBHOOK_SECRET=whsec_votre_webhook_secret
```

### 2. Test de diagnostic

Accédez à votre app Railway et testez :
```
https://votre-app.railway.app/api/debug-stripe
```

### 3. Vérification des clés Stripe

**Problème probable :** Vous utilisez des clés **LIVE** sur Railway, mais :
- Les clés live peuvent être bloquées par certains navigateurs
- Railway peut avoir des restrictions sur les domaines autorisés

## 🛠️ Solutions

### Solution 1 : Utiliser des clés TEST sur Railway
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

### Solution 2 : Vérifier la configuration Stripe
1. Allez sur https://dashboard.stripe.com/settings/account
2. Vérifiez que votre domaine Railway est autorisé
3. Vérifiez que les webhooks sont configurés

### Solution 3 : Test local avec Docker
```bash
# Test local pour vérifier que les clés fonctionnent
curl http://localhost:3000/api/debug-stripe
```

## 🚨 Actions immédiates

1. **Vérifiez vos variables Railway** - Assurez-vous qu'elles sont exactement les mêmes que localement
2. **Testez l'endpoint de diagnostic** - `/api/debug-stripe`
3. **Considérez passer en mode TEST** pour Railway
4. **Vérifiez les logs Railway** pour plus de détails sur les erreurs serveur

## 📝 Note importante

Les erreurs `ERR_BLOCKED_BY_CLIENT` suggèrent que :
- Un bloqueur de publicités bloque Stripe
- Les clés Stripe sont invalides
- Le domaine Railway n'est pas autorisé dans Stripe 