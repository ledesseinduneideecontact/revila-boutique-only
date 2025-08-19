# 📋 SYSTÈME D'AUTHENTIFICATION REVIVE - DOCUMENTATION COMPLÈTE

## 🎯 Vue d'ensemble

Le système d'authentification REVIVE utilise **Supabase Auth** avec une approche **email + mot de passe classique**.

### Architecture actuelle
- **Frontend**: Next.js 15 + React Context API
- **Backend**: Supabase Auth + PostgreSQL
- **Email**: SMTP Google Workspace configuré
- **Stockage session**: JWT tokens côté client

## 📁 Structure des fichiers

### Composants principaux
```
lib/supabase/
├── auth-context.tsx       # Context React pour l'authentification
├── client.ts              # Client Supabase côté client
└── server.ts              # Client Supabase côté serveur

components/auth/
└── AuthModal.tsx          # Modal de connexion/inscription

app/auth/
├── callback/page.tsx      # Gestion des callbacks (magic links, reset)
├── reset-password/page.tsx # Page changement mot de passe après reset
├── reset-request/page.tsx  # Demande de reset password
└── confirm-reset/page.tsx  # Confirmation reset

app/
├── test-auth/page.tsx     # Page de test authentification
└── profile/page.tsx       # Profil utilisateur avec changement mdp
```

### Scripts SQL importants
```
sql/
├── 🚨 fix-all-auth-issues.sql     # UTILISER EN PRIORITÉ - Fix complet
├── fix-signup-database-error.sql  # Fix erreur "Database error saving new user"
├── fix-user-profiles-trigger.sql  # Trigger création profil auto
├── fix-rls-permissions.sql        # Permissions Row Level Security
└── auth-and-saved-carts.sql      # Structure complète auth + paniers
```

## 🔴 Erreurs rencontrées et solutions

### 1. "Database error saving new user"
**Cause**: Le trigger PostgreSQL qui crée automatiquement le profil utilisateur échoue, souvent à cause d'un conflit avec la table `customers` ou des colonnes manquantes.

**Solution COMPLÈTE**:
```sql
-- Exécuter dans Supabase SQL Editor
-- Fichier: sql/fix-all-auth-issues.sql (UTILISER CELUI-CI EN PRIORITÉ)

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (
    id, email, first_name, last_name, phone, newsletter_consent
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE((NEW.raw_user_meta_data->>'newsletter_consent')::boolean, false)
  )
  ON CONFLICT (id) DO UPDATE SET
    first_name = COALESCE(user_profiles.first_name, EXCLUDED.first_name),
    last_name = COALESCE(user_profiles.last_name, EXCLUDED.last_name),
    updated_at = NOW();
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Ne pas faire échouer l'inscription si erreur profil
    RAISE WARNING 'Erreur création profil: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2. "Email link is invalid or has expired"
**Cause**: Les liens dans les emails expirent après 1 heure ou sont consommés par les scanners de sécurité email.

**Solution**: 
- Créer une page callback qui gère les hash fragments
- Implémenter un fallback avec changement de mot de passe depuis le profil

### 3. Port mismatch (3012 vs 3004)
**Cause**: `.env.local` avait le mauvais port configuré.

**Solution**:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3004
PORT=3004
```

### 4. "Error sending confirmation email"
**Cause**: SMTP non configuré ou mal configuré dans Supabase.

**Solution partielle**: Le compte est créé malgré l'erreur, l'utilisateur peut se connecter.

### 5. "Auth session missing!" lors du changement de mot de passe
**Cause**: La session Supabase n'est pas correctement maintenue lors de l'appel à `updateUser`.

**Solution**: Utiliser une route API dédiée qui gère la session côté serveur.
```typescript
// Route API: /api/user/change-password
// Vérifie l'ancien mot de passe puis met à jour le nouveau
```

## ⚙️ Configuration Supabase requise

### 1. Authentication Settings
```
Dashboard Supabase > Authentication > Configuration

✅ Email Auth: Activé
✅ Confirm email: Activé (recommandé) ou Désactivé pour dev
✅ Secure email change: Activé
✅ Secure password change: Activé

Redirect URLs:
- http://localhost:3004/auth/callback
- http://localhost:3004/auth/reset-password
- http://localhost:3004/**
```

### 2. SMTP Configuration
```
Dashboard > Project Settings > Auth > SMTP Settings

Host: smtp.gmail.com
Port: 587
Username: [votre-email@domaine.com]
Password: [app-password-google]
Sender email: [votre-email@domaine.com]
Sender name: REVIVE
```

### 3. Email Templates
Les templates par défaut fonctionnent, mais peuvent être personnalisés dans:
`Dashboard > Authentication > Email Templates`

## 🚀 Flux d'authentification

### 1. Inscription (Sign Up)
```mermaid
Client → AuthModal → supabase.auth.signUp() → Trigger DB → Email confirmation → Login
```

### 2. Connexion (Sign In)
```mermaid
Client → AuthModal → supabase.auth.signInWithPassword() → Session JWT → Redirect
```

### 3. Reset Password
```mermaid
Client → reset-request → Email avec lien → callback/page → reset-password → Update
```

### 4. Changement mot de passe (depuis profil)
```mermaid
Profile → Vérifier ancien mdp → supabase.auth.updateUser() → Success
```

## 🔧 Variables d'environnement

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://[project-ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3004
PORT=3004
```

## 📝 Checklist de mise en place

### Pour une nouvelle installation:

1. **Base de données**
   - [ ] Créer projet Supabase
   - [ ] Exécuter `sql/fix-signup-database-error.sql`
   - [ ] Vérifier table `user_profiles` créée

2. **Configuration Supabase**
   - [ ] Activer Email Auth
   - [ ] Configurer SMTP (optionnel mais recommandé)
   - [ ] Ajouter Redirect URLs
   - [ ] Désactiver confirmation email si pas de SMTP

3. **Variables d'environnement**
   - [ ] Copier `.env.local.example` vers `.env.local`
   - [ ] Remplir les clés Supabase
   - [ ] Vérifier PORT=3004

4. **Test**
   - [ ] Lancer `npm run dev`
   - [ ] Tester inscription sur `/test-auth`
   - [ ] Vérifier création profil dans Supabase
   - [ ] Tester connexion
   - [ ] Tester changement mdp depuis `/profile`

## 🐛 Debug et monitoring

### Routes de test disponibles
- `/api/test/check-db` - Vérifier connexion DB
- `/api/test/smtp` - Tester envoi email
- `/test-auth` - Interface test complète
- `/profile` - Voir profil et changer mdp

### Logs importants à surveiller
```javascript
// Dans la console navigateur
console.log('Auth callback received:', {...})
console.log('Session created successfully')
console.log('Auth error:', error)

// Dans les logs serveur
"Database error saving new user"
"Error sending confirmation email"
```

## 💡 Recommandations

### Pour la production
1. **Activer la confirmation email** - Plus sécurisé
2. **Configurer un vrai domaine** dans les Redirect URLs
3. **Personnaliser les templates email** avec votre branding
4. **Activer 2FA** pour les comptes sensibles
5. **Monitorer les échecs de connexion** pour détecter les attaques

### Pour le développement
1. **Désactiver temporairement la confirmation email** si pas de SMTP
2. **Utiliser des emails de test** (test+1@example.com, test+2@example.com)
3. **Vider régulièrement** la table auth.users en dev
4. **Garder les logs activés** pour debug

## 🔄 Processus de résolution des problèmes

1. **Vérifier les logs** navigateur + serveur
2. **Tester la route** `/api/test/check-db`
3. **Vérifier dans Supabase** Dashboard > Authentication > Users
4. **Exécuter le script SQL** approprié si nécessaire
5. **Redémarrer le serveur** Next.js après changements .env

## 📌 Notes importantes

- **Les objets File ne peuvent pas être sérialisés** - Upload direct via FormData
- **Les liens magic/reset expirent après 1h** - Prévoir message utilisateur
- **RLS policies critiques** - Sans elles, pas d'accès aux données
- **Trigger PostgreSQL sensible** - Une erreur = échec inscription

## 🆘 Support et ressources

- [Documentation Supabase Auth](https://supabase.com/docs/guides/auth)
- [Next.js Auth Patterns](https://nextjs.org/docs/app/building-your-application/authentication)
- Fichiers SQL dans `/sql/` pour tous les fix
- Route de test `/test-auth` pour debug rapide

---

*Document créé le 18/01/2025 - À mettre à jour selon évolutions*