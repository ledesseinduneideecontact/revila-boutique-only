# 🎯 Migration des Codes Promo vers Supabase

## 📋 Changements effectués (03/09/2025)

### 1. **Nouvelle architecture**
- ✅ Création table `promo_codes` dans Supabase
- ✅ Validation dynamique via API `/api/promo/validate`
- ✅ Suppression des codes hardcodés
- ✅ Gestion des dates de validité
- ✅ Compteur d'utilisation (préparé pour le futur)

### 2. **Fichiers modifiés**

#### Backend
- `app/api/orders/create-with-payment/route.ts` - Validation async via Supabase
- `app/api/orders/create-with-payment-optimized/route.ts` - Validation async via Supabase
- `app/api/promo/validate/route.ts` - **NOUVEAU** - Endpoint de validation

#### Frontend
- `app/commander/steps-new/CartSummary.tsx` - Appel API pour validation
- Ajout d'un état de chargement pendant la validation

#### Database
- `sql/create-promo-codes-table.sql` - Script de création de la table

### 3. **Structure de la table `promo_codes`**

```sql
CREATE TABLE public.promo_codes (
  id uuid PRIMARY KEY,
  code varchar(50) UNIQUE NOT NULL,
  discount_percentage integer NOT NULL,
  start_date timestamp with time zone NOT NULL,
  end_date timestamp with time zone,
  is_active boolean DEFAULT true,
  usage_count integer DEFAULT 0,
  max_usage integer, -- NULL = illimité
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);
```

## 🚀 Instructions de déploiement

### Étape 1: Exécuter le script SQL dans Supabase

1. Aller dans Supabase Dashboard
2. SQL Editor
3. Copier/coller le contenu de `sql/create-promo-codes-table.sql`
4. Exécuter le script

### Étape 2: Vérifier les codes promo

Les codes suivants sont automatiquement insérés :
- `PETITEFLEUR` - 10%
- `REVIVE10` - 10%
- `PARRAIN20` - 20%
- `NOEL` / `NOEL2025` - 15% (jusqu'au 15/01/2025)
- `BWVIDEO` - 5%
- `STUDIO69` - 5%
- `SERGUEY` - 5%

### Étape 3: Déployer l'application

Le déploiement sur Vercel se fait automatiquement après le push GitHub.

## ✨ Avantages de cette migration

1. **Gestion dynamique** : Ajouter/modifier des codes sans redéployer
2. **Dates de validité** : Codes automatiquement expirés
3. **Limite d'utilisation** : Possibilité de limiter le nombre d'utilisations
4. **Traçabilité** : Compteur d'utilisation pour analytics
5. **Performance** : Validation côté serveur avec cache possible
6. **Sécurité** : Validation centralisée côté serveur

## 🔧 Gestion des codes promo

### Ajouter un nouveau code
```sql
INSERT INTO promo_codes (code, discount_percentage, start_date, end_date)
VALUES ('SUMMER2025', 20, '2025-06-01', '2025-08-31');
```

### Désactiver un code
```sql
UPDATE promo_codes 
SET is_active = false 
WHERE code = 'SUMMER2025';
```

### Voir les codes actifs
```sql
SELECT code, discount_percentage, start_date, end_date 
FROM promo_codes 
WHERE is_active = true 
  AND start_date <= NOW() 
  AND (end_date IS NULL OR end_date > NOW());
```

## 📊 API Response Format

```json
{
  "isValid": true,
  "discount": 0.10,  // 10% = 0.10
  "message": "Code promo REVIVE10 valide - 10% de réduction"
}
```

## ⚠️ Notes importantes

- Les codes sont insensibles à la casse
- La validation se fait toujours côté serveur
- Le frontend fait un appel API pour validation immédiate (UX)
- En cas d'erreur API, le code est refusé mais la commande continue
- Les montants de réduction sont toujours recalculés côté serveur