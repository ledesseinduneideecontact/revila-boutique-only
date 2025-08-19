# 🔄 SUPPRESSION DU SYSTÈME D'AUTHENTIFICATION - RÉSUMÉ

## ✅ CE QUI A ÉTÉ FAIT

### 1. **Sauvegarde Git**
- Commit complet avant suppression : `"Sauvegarde système authentification complet avant suppression"`
- Tous les fichiers auth sont dans l'historique Git si besoin

### 2. **Fichiers supprimés**
```
✅ /app/auth/                    (tout le dossier)
✅ /app/test-auth/
✅ /app/test-forgot-password/
✅ /app/forgot-password/
✅ /app/profile/
✅ /app/test-smtp/
✅ /components/auth/AuthModal.tsx
✅ /lib/supabase/auth-context.tsx
✅ /lib/hooks/useAuthPrompt.ts
✅ /lib/hooks/useCartPersistence.ts
✅ /app/api/auth/
✅ /app/api/user/
✅ /app/api/cart/save/
✅ /app/api/cart/convert-to-order/
✅ /app/api/test/smtp, session, check-db, reset-password
```

### 3. **Fichiers modifiés**
- ✅ `/app/commander/CommanderWizardNew.tsx` - Supprimé tous les boutons de connexion et références auth
- ✅ `/app/commander/steps-new/StepGallery.tsx` - Supprimé les imports et modals auth
- ✅ `/app/layout.tsx` - Supprimé AuthProvider
- ✅ `/app/api/orders/create-with-payment/route.ts` - Modifié pour réutiliser les customers existants

### 4. **Fichiers conservés**
- ✅ `/lib/supabase/client.ts` et `server.ts` - Pour accès à la base de données
- ✅ Toute la logique de commande et paiement

## 🎯 NOUVEAU FONCTIONNEMENT

### Création de commande (sans compte)
1. **Client remplit ses informations** : nom, prénom, email, téléphone
2. **Système vérifie** si un customer existe avec EXACTEMENT les mêmes infos
3. **Si existe** : réutilise le customer_id
4. **Si n'existe pas** : crée un nouveau customer avec `is_guest: true`
5. **Commande créée** avec le customer_id (nouveau ou existant)

### Code modifié dans `/api/orders/create-with-payment/route.ts`
```typescript
// Vérifier si le client existe déjà (même nom, prénom, email et téléphone)
const { data: existingCustomer } = await supabaseAdmin
  .from('customers')
  .select()
  .eq('email', customerInfo.email)
  .eq('first_name', customerInfo.firstName)
  .eq('last_name', customerInfo.lastName)
  .eq('phone', customerInfo.phone || '')
  .single()

let customer
if (existingCustomer) {
  customer = existingCustomer // Réutilise
} else {
  // Crée nouveau avec is_guest: true
}
```

## ⚠️ POINTS D'ATTENTION

### Ce qui NE fonctionne PLUS :
- ❌ Connexion/inscription par email
- ❌ Sauvegarde de panier
- ❌ Profil utilisateur
- ❌ Historique de commandes personnalisé
- ❌ Mot de passe oublié

### Ce qui fonctionne TOUJOURS :
- ✅ Création de commande
- ✅ Upload de photos/vidéos
- ✅ Paiement Stripe
- ✅ Stockage Supabase
- ✅ Réutilisation automatique des customers existants

## 🔧 CONFIGURATION REQUISE

### Variables d'environnement
Toujours nécessaires dans `.env.local` :
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
```

### Base de données
Tables toujours utilisées :
- `customers` (avec champ `is_guest`)
- `orders`
- `order_items`

## 📝 POUR RESTAURER L'AUTH

Si besoin de restaurer le système d'authentification :
```bash
git log --oneline | grep "Sauvegarde système authentification"
git checkout [commit_hash] -- app/auth components/auth lib/supabase/auth-context.tsx lib/hooks
```

## 🚀 PROCHAINES ÉTAPES POSSIBLES

1. **Système de tracking** : Permettre de suivre une commande avec email + numéro
2. **Email de confirmation** : Envoyer un récap après commande (sans compte)
3. **Cookies** : Sauvegarder les infos client dans un cookie pour pré-remplir
4. **Guest checkout amélioré** : Option "se souvenir de moi" avec localStorage

---

*Document créé le 19/01/2025 après suppression complète du système d'authentification*