# CLAUDE.md

## ⚠️ IMPORTANT - GESTION DES IMAGES

### Règle critique pour les images
**Les images doivent TOUJOURS être dans le dossier `public/` pour être accessibles via les URLs dans le code.**

- ❌ **ERREUR COURANTE** : Utiliser des images depuis `frontend-pictures/` directement
- ✅ **SOLUTION** : Copier les images dans `public/frontend-pictures/` avant de les référencer

Exemple :
```bash
# Pour utiliser une image située dans frontend-pictures/
cp "frontend-pictures/mariage/mon-image.png" "public/frontend-pictures/mariage/"

# Puis dans le code, utiliser :
url(/frontend-pictures/mariage/mon-image.png)
```

## 📞 LIENS IMPORTANTS

### Calendly
- **URL de réservation** : https://calendly.com/contact-revila/30min
- **Durée** : 30 minutes
- **Usage** : Prise de rendez-vous pour les options Prestige (mariages)

## ⚠️ RÈGLE CRITIQUE - NE JAMAIS MODIFIER SANS PERMISSION

**INTERDICTION ABSOLUE** : Ne JAMAIS faire de changements majeurs ou revenir à des versions antérieures sans autorisation explicite de l'utilisateur. Toujours demander confirmation avant de :
- Changer de branche Git
- Réinitialiser des fichiers
- Modifier massivement le code existant
- Revenir à une version précédente

Cette règle est PRIORITAIRE sur toute autre instruction.

## 🎯 REVIVE - Photos Magiques NFC

**Principe** : Photos imprimées avec puce NFC → Smartphone posé dessus → Vidéo s'ouvre automatiquement

**Flux Principal** : COMMANDE CLIENT = upload files + message + coordonnées + paiement → consigner commande dans Supabase + envoyer ID commande à webhook N8N

## 🚀 Quick Start

```bash
npm install        # Installer les dépendances
npm run dev        # Lancer sur http://localhost:3002
npm run lint       # Vérifier le code
```

## 🛠️ Stack Technique

- **Frontend**: Next.js 15 + TypeScript + Tailwind + shadcn/ui
- **Backend**: Next.js API Routes + Supabase + Stripe
- **Stockage**: Supabase Storage (buckets: `photos`, `videos`)
- **Webhooks**: N8N (reçoit uniquement l'ID de commande)

## 💳 Flux de Commande

1. **`/commander`** : Client upload photos/vidéos + messages + coordonnées
2. **API** : Création dans Supabase (customer → order → upload files → order_items)
3. **`/panier`** : Paiement Stripe avec PaymentIntent
4. **`/confirmation`** : Après paiement → Webhook N8N automatique (order_number)
5. **`/admin`** : Gestion des commandes

## 🔗 Webhook N8N - Système de Déduplication Avancé ✅

### 🎯 **État Actuel (OPÉRATIONNEL)**

**Architecture Robuste** : Système de déduplication atomique avec PostgreSQL
**Double Sécurité** : Webhook Stripe + Route de confirmation avec déduplication
**Garantie** : **UN SEUL** déclenchement N8N par commande
**Résilience** : Si un webhook échoue, l'autre reprend automatiquement

### 📊 **Flux de Déclenchement**

```mermaid
graph TD
    A[Paiement Réussi] --> B[Webhook Stripe]
    A --> C[Page Confirmation]
    
    B --> D[webhook-deduplication.ts]
    C --> E[/api/orders/confirm]
    E --> D
    
    D --> F{Premier webhook?}
    F -->|Oui| G[Créer webhook_event]
    F -->|Non| H[Ignorer - Déjà traité]
    
    G --> I[Déclencher N8N]
    I --> J[Marquer completed]
```

### 🛡️ **Déduplication Technique**

**Table** : `webhook_events` avec contraintes uniques PostgreSQL
**Clés** : `(order_id, event_type)` + `stripe_event_id` unique
**États** : `pending` → `processing` → `completed/failed`
**Retry** : Automatique après 5min si échec

### 🚀 **Déclenchements Actuels**

1. **Webhook Stripe** (`payment_intent.succeeded`)
   - Type : `stripe_webhook`
   - Payload : `{"order_number": "REV-xxx", "timestamp": "...", "source": "revive-app"}`
   - URL : `N8N_WEBHOOK_NEW_ORDER_PROD` ou `N8N_WEBHOOK_NEW_ORDER_TEST`

2. **Route Confirmation** (`/api/orders/confirm`)
   - Type : `confirm_route`
   - Déclenchement : Page `/confirmation` (backup si Stripe échoue)
   - Même payload que Stripe

### ✅ **Garanties du Système**

- ✅ **Déduplication parfaite** : Jamais de double déclenchement
- ✅ **Résilience totale** : Si Stripe échoue, confirmation prend le relais
- ✅ **Logs détaillés** : Diagnostic complet dans `lib/n8n-webhook.ts`
- ✅ **Performance** : Détection instantanée des doublons
- ✅ **Monitoring** : Table `webhook_events` trace tous les événements

## ⚙️ Configuration

### Variables d'environnement
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=whsec_... # ⚠️ OBLIGATOIRE pour les webhooks

# N8N
N8N_WEBHOOK_NEW_ORDER_TEST=...
N8N_WEBHOOK_NEW_ORDER_PROD=...
```

### Limites
- 📸 Photos: 10MB max (JPEG, PNG, WebP)
- 🎥 Vidéos: 50MB max (MP4, WebM, QuickTime)
- 📦 Maximum 5 photos par commande

## 🎯 Points Clés

### Architecture
- Upload direct via FormData (pas de sérialisation des fichiers)
- Commande créée AVANT le paiement (statut: pending)
- Webhook Stripe met à jour le statut après paiement
- N8N reçoit `{"order_number": "REV-xxx"}` avec déduplication garantie

### Test Stripe
```
Carte de test: 4242 4242 4242 4242
Date: Toute date future
CVC: N'importe quel 3 chiffres
```

## Bonnes pratiques - Gestion des fichiers

### ❌ ERREUR COMMUNE : Sérialisation des objets File
```javascript
// MAUVAIS : Les objets File ne peuvent pas être sérialisés en JSON
const cartItems = [{ photoFile: fileObject, ... }]
sessionStorage.setItem('cartItems', JSON.stringify(cartItems)) // ❌ fileObject devient {}
```

### ✅ SOLUTION : Upload direct sans sérialisation
```javascript
// BON : Créer FormData et envoyer directement
const formData = new FormData()
formData.append('items[0][photo]', fileObject) // ✅ File object intact

fetch('/api/orders/create-with-payment', {
  method: 'POST',
  body: formData // ✅ FormData préserve les fichiers
})
```

### Architecture corrigée

**AVANT (problématique) :**
```
/commander → sessionStorage (sérialisation ❌) → /panier → API
```

**APRÈS (fonctionnel) :**
```
/commander → API directe (FormData ✅) → /panier (confirmation uniquement)
```

### Règles importantes

1. **Fichiers → FormData IMMÉDIATEMENT** : Ne jamais stocker les objets File
2. **Upload → Base → Paiement** : Upload les fichiers dès la validation du formulaire
3. **SessionStorage → Données simples uniquement** : clientSecret, orderId, etc.
4. **Types MIME corrects** : Utiliser de vrais fichiers pour les tests

### Test des fichiers

```javascript
// ✅ BON : Créer une vraie image de test
const canvas = document.createElement('canvas')
canvas.width = 100
canvas.height = 100
const ctx = canvas.getContext('2d')
ctx.fillStyle = '#FF0000'
ctx.fillRect(0, 0, 100, 100)

canvas.toBlob((blob) => {
  const file = new File([blob], 'test.jpg', { type: 'image/jpeg' })
  // File a le bon type MIME
})

// ❌ MAUVAIS : Fichier texte déguisé
const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
// Type MIME menteur, sera rejeté par Supabase
```

## 💰 CONVERSION DES PRIX EN CENTIMES (21/08/2025)

### 🎯 Problème identifié
- Les prix étaient stockés en euros dans Supabase (9.50, 28.30, etc.)
- Stripe requiert les montants en centimes (950, 2830, etc.)
- Le code multipliait par 100 à chaque fois → risque d'erreurs d'arrondi

### ✅ Solution implémentée
**Création de nouvelles colonnes `_cents` dans Supabase :**

#### Tables modifiées
- **orders** : `total_cents`, `subtotal_cents`, `shipping_cents`, `discount_cents`
- **order_items** : `unit_price_cents`, `line_total_cents`

#### Script SQL exécuté
```sql
-- Supprimer le trigger problématique
DROP TRIGGER IF EXISTS recalculate_order_totals_trigger ON order_items;
DROP FUNCTION IF EXISTS recalculate_order_totals() CASCADE;

-- Ajouter les colonnes _cents
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS subtotal_cents INTEGER,
ADD COLUMN IF NOT EXISTS total_cents INTEGER,
ADD COLUMN IF NOT EXISTS shipping_cents INTEGER,
ADD COLUMN IF NOT EXISTS discount_cents INTEGER;

ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS unit_price_cents INTEGER,
ADD COLUMN IF NOT EXISTS line_total_cents INTEGER;

-- Remplir avec les valeurs converties
UPDATE orders 
SET 
    subtotal_cents = ROUND(subtotal_amount * 100)::INTEGER,
    total_cents = ROUND(total_amount * 100)::INTEGER,
    shipping_cents = ROUND(shipping_cost * 100)::INTEGER,
    discount_cents = ROUND(discount_amount * 100)::INTEGER;

UPDATE order_items 
SET 
    unit_price_cents = ROUND(unit_price * 100)::INTEGER,
    line_total_cents = ROUND(unit_price * 100)::INTEGER;
```

### 📦 Modifications du code TypeScript

#### `/api/orders/create-with-payment/route.ts`
- Ajout des colonnes `_cents` lors de la création de commande
- Récupération de `total_cents` depuis la DB pour Stripe
- Plus de calculs `* 100` à répétition

```typescript
// Création de la commande avec colonnes _cents
const { data: order } = await supabaseAdmin
  .from('orders')
  .insert({
    // colonnes existantes...
    subtotal_cents: Math.round(subtotalAmount * 100),
    total_cents: Math.round(total * 100),
    shipping_cents: Math.round(shippingCost * 100),
    discount_cents: Math.round(discountAmount * 100),
  })

// Utilisation pour Stripe
const { data: orderWithCents } = await supabaseAdmin
  .from('orders')
  .select('total_cents')
  .eq('id', order.id)
  .single()

paymentIntent = await stripe.paymentIntents.create({
  amount: orderWithCents?.total_cents || Math.round(total * 100),
  // ...
})
```

### 🎉 Résultats
- ✅ Conversion réussie : 8 commandes converties
- ✅ Cohérence DB/Stripe garantie
- ✅ Anciennes colonnes intactes (rétrocompatibilité)
- ✅ Moyenne des commandes : 24.00€ (2400 centimes)

## 🔧 Système de Déduplication des Webhooks

### 📁 **Fichiers Clés**

1. **`sql/webhook_events.sql`** - Schéma de la table de tracking
2. **`lib/webhook-deduplication.ts`** - Logique atomique de déduplication
3. **`lib/n8n-webhook.ts`** - Fonction centralisée N8N avec diagnostics
4. **`app/api/webhooks/stripe/route.ts`** - Webhook Stripe sécurisé
5. **`app/api/orders/confirm/route.ts`** - Route de confirmation backup

### 🧪 **Routes de Test et Debug**

```bash
# Test N8N simple (comme avant)
POST /api/test/n8n-simple
Body: {"order_number": "REV-test-001"}

# Test N8N complet avec DB
POST /api/test/n8n-direct  
Body: {"orderId": "uuid", "orderNumber": "REV-xxx"}

# Vérification données Supabase
GET /api/debug/verify-data?orderId=uuid

# Test route de confirmation
POST /api/orders/confirm
Body: {"orderId": "uuid"}
```

### 📊 **Monitoring**

**Table `webhook_events`** :
- `order_id` + `event_type` : Clé de déduplication
- `status` : `pending` → `processing` → `completed/failed`
- `n8n_triggered_at` : Timestamp du succès N8N
- `stripe_event_id` : Prévention des replay attacks Stripe

**Logs à surveiller** :
- `✅ Premier webhook [type] pour commande [id]` = Premier traitement
- `⚠️ Webhook [type] déjà traité` = Déduplication effective
- `✅ === SUCCÈS N8N ===` = N8N déclenché avec succès
- `❌ === ÉCHEC N8N ===` = Problème N8N à investiguer

## 📦 Sauvegarde du Panier dans Supabase

### IMPORTANT : Système optimisé avec colonne `quantity` (22/08/2025)

#### Structure de sauvegarde par catégorie :

1. **Photos avec impression** (categorie: "photo-FORMAT")
   - `item_number` : Position dans la commande (001, 002, etc.)
   - `categorie` : "photo-10x10", "photo-10x15", "photo-20x30", ou "photo-30x45"
   - `quantity` : Nombre de copies identiques (défini par boutons +/- dans galerie)
   - `photo_gcs_url` : URL de la photo uploadée
   - `video_gcs_url` : URL de la vidéo associée (si présente)
   - `unit_price` : Prix pour 1 photo
   - `unit_price_cents` : Prix unitaire en centimes
   - `line_total_cents` : Prix total (unit_price_cents × quantity)
   - `message_text` : Message personnalisé
   - `message_signature` : Signature du message
   - `cadeau` : Si c'est un cadeau
   - `nom`, `adresse`, `code_postal`, `ville` : Adresse spécifique si cadeau
   - `pays` : 'France' par défaut

2. **Cadres vendus séparément** (categorie: "cadre-FORMAT")
   - `item_number` : Position dans la commande
   - `categorie` : "cadre-10x15", "cadre-20x30", ou "cadre-30x45"
   - `quantity` : Nombre de cadres (une seule ligne par format)
   - `unit_price` : Prix unitaire du cadre (12.90€, 16.90€, ou 19.90€)
   - `unit_price_cents` : Prix en centimes
   - `line_total_cents` : Prix total (unit_price_cents × quantity)
   - `gcs_upload_status` : "not_applicable" (pas de fichiers)
   - Champs photo/video : NULL

3. **Futures catégories possibles** :
   - `categorie` : "accessoire-xxx" pour des accessoires
   - `categorie` : "service-xxx" pour des services additionnels

### Règles de sauvegarde optimisées :
- **Photos identiques** : Une seule ligne avec `quantity` > 1
- **Cadres par format** : Une seule ligne par format avec `quantity`
- **Adresses de livraison** : 
  - Articles normaux → adresse du client (formulaire Informations)
  - Articles cadeau → adresse spécifique du cadeau (champs gift*)
- **Prix** : Toujours calculer `line_total_cents = unit_price_cents × quantity`

### Exemple de commande optimisée :
```
order_items:
├── 001: photo-10x15 (qty: 4) - 4 copies de la même photo
├── 002: photo-20x30 (qty: 1) - 1 photo grand format
├── 003: photo-10x15 (qty: 2) cadeau avec adresse spécifique
├── 004: cadre-10x15 (qty: 3) - 3 cadres 10x15
└── 005: cadre-20x30 (qty: 1) - 1 cadre 20x30
```

### Apprentissages clés (22/08/2025) :
- La colonne `quantity` doit exister dans la table `order_items`
- Le frontend envoie déjà la quantité via les boutons +/-
- Les adresses cadeau utilisent `giftAddress` (pas `adresse`)
- Optimisation : 1 ligne par produit identique au lieu de lignes multiples

Cette structure permet :
- Traçabilité complète de chaque élément
- Calcul précis des prix et réductions
- Gestion facile des retours/échanges partiels
- Analytics détaillées par type de produit