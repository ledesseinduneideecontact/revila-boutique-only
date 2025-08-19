# Configuration Supabase pour l'authentification

## 🔧 URLs de redirection à configurer dans Supabase

Allez dans **Dashboard Supabase > Authentication > URL Configuration** et ajoutez ces URLs :

### Redirect URLs (URLs autorisées)
```
http://localhost:3004/**
http://localhost:3004/auth/callback
http://localhost:3004/auth/reset-password
http://localhost:3004/api/auth/verify
```

### Site URL
```
http://localhost:3004
```

## 📧 Templates d'emails à personnaliser

### 1. Email de confirmation (Confirm signup)
Dans **Dashboard > Authentication > Email Templates > Confirm signup** :

**Subject** : Confirmez votre inscription sur REVIVE
**Redirect URL** : `{{ .SiteURL }}/auth/callback?type=signup`

### 2. Reset password
Dans **Dashboard > Authentication > Email Templates > Reset password** :

**Subject** : Réinitialisez votre mot de passe REVIVE
**Redirect URL** : `{{ .SiteURL }}/auth/callback?type=recovery`

### 3. Magic Link
Dans **Dashboard > Authentication > Email Templates > Magic Link** :

**Subject** : Votre lien de connexion REVIVE
**Redirect URL** : `{{ .SiteURL }}/auth/callback?type=magiclink`

## ⚙️ Paramètres d'authentification

Dans **Dashboard > Authentication > Settings** :

### General Settings
- ✅ **Enable Email Signup** : ON
- ✅ **Enable Email Confirmations** : ON (ou OFF pour dev)
- ✅ **Enable Magic Link** : ON

### Email Settings
- **Minimum password length** : 8
- **Email OTP expiry** : 3600 (1 heure)
- **Magic Link validity** : 3600 (1 heure)

### Security Settings
- ✅ **Enable captcha protection** : OFF (pour dev)
- ✅ **Enable rate limiting** : ON

## 🐛 Problèmes courants et solutions

### "error=no_session" après vérification email

**Problème** : L'utilisateur clique sur le lien de vérification mais arrive sur une page d'erreur.

**Solutions** :
1. Vérifier que les URLs de redirection sont bien configurées dans Supabase
2. S'assurer que le callback attend suffisamment (1 seconde) pour que Supabase finalise
3. Utiliser la route `/auth/callback` qui gère mieux les sessions

### Email non reçu

**Problème** : L'email de confirmation n'arrive pas.

**Solutions** :
1. Vérifier les spams
2. Vérifier la configuration SMTP dans Supabase
3. Désactiver temporairement la confirmation email pour le dev

### Lien expiré

**Problème** : "Email link is invalid or has expired"

**Solutions** :
1. Le lien expire après 1 heure
2. Le lien ne peut être utilisé qu'une fois
3. Les scanners de sécurité email peuvent consommer le lien

## 📝 Checklist de configuration

- [ ] URLs de redirection ajoutées dans Supabase
- [ ] Site URL configurée
- [ ] Templates d'emails personnalisés
- [ ] SMTP configuré (optionnel)
- [ ] Confirmation email activée/désactivée selon l'environnement
- [ ] Rate limiting configuré

## 🚀 Test du flux complet

1. Créer un compte sur `/test-auth`
2. Recevoir l'email de confirmation
3. Cliquer sur le lien
4. Vérifier l'arrivée sur `/commander?welcome=true`
5. Tester le logout puis login
6. Tester le mot de passe oublié
7. Vérifier la réception de l'email de reset
8. Cliquer et changer le mot de passe