# Système de Cadres - REVIVE

## Vue d'ensemble
Le système gère deux types de cadres :
1. **Cadres intégrés aux photos** (`photo.withFrame`)
2. **Cadres vendus séparément** (`frameSelection`)

## 1. Cadres Intégrés aux Photos

### Fonctionnement
- Chaque photo peut avoir son propre cadre (`photo.withFrame = true`)
- Le cadre est sélectionné lors de l'upload/édition de la photo
- Prix inclus dans le calcul de la photo

### Prix
- Format 10×15 : Photo (9.50€) + Cadre (12.90€) = 22.40€
- Format 20×30 : Photo (18.50€) + Cadre (16.90€) = 35.40€
- Format 30×45 : Photo (24.50€) + Cadre (19.90€) = 44.40€
- Format Carré : Pas de cadre disponible

### Réductions applicables
- ✅ Réduction DUO sur la photo (2ème à -50%)
- ✅ Réduction palier sur la photo
- ❌ PAS de réduction sur le cadre lui-même
- ✅ Code promo sur le total (photo + cadre)

## 2. Cadres Vendus Séparément

### Fonctionnement
- Sélection dans `StepOptions` (étape 5)
- L'utilisateur choisit la quantité pour chaque format
- Stockés dans `frameSelection`

### Prix fixes
- Cadre 10×15 : **12.90€**
- Cadre 20×30 : **16.90€**
- Cadre 30×45 : **19.90€**

### Réductions applicables
- ❌ **PAS de réduction DUO**
- ❌ **PAS de réduction palier**
- ✅ **Code promo uniquement**

## 3. Calcul dans le Panier

### Ordre de calcul
```javascript
// 1. Photos avec leurs cadres intégrés
const subtotal = pricingData.subtotal  // Inclut photo + cadre intégré

// 2. Application des réductions sur les photos
const finalSubtotal = subtotal - duoDiscount - tierDiscount

// 3. Ajout des cadres séparés (sans réduction)
const totalBeforePromo = finalSubtotal + framesTotal + shipping

// 4. Application du code promo sur tout sauf livraison
const total = totalBeforePromo - promoDiscount
```

### Exemple de calcul
```
Photos 10×15 (x3) : 28.50€
Réduction DUO : -4.75€
Après réductions : 23.75€

Cadres séparés 10×15 (x2) : 25.80€  // 12.90 × 2, PAS de réduction
Livraison (2 cadres) : 7.95€

Sous-total : 57.50€
Code promo AMIS -40% : -19.70€  // Sur photos + cadres, pas livraison
TOTAL : 37.80€
```

## 4. Impact sur la Livraison

### Comptage des cadres
```javascript
// Cadres intégrés aux photos
const cartFrameCount = photos.filter(p => p.withFrame).length

// Cadres séparés
const optionsFrameCount = frameSelection['10x15'] + frameSelection['20x30'] + frameSelection['30x45']

// Total pour calculer la livraison
const totalFrameCount = cartFrameCount + optionsFrameCount
```

### Tarifs de livraison
- 0 cadre : 2.99€ (ou 5.90€ si photo 30×45)
- 1 cadre : 5.90€
- 2-5 cadres : 7.95€
- 6-10 cadres : 12.95€
- 10+ cadres : 25.00€

## 5. Points Clés

### ✅ Correct
- Les cadres séparés ne bénéficient d'AUCUNE réduction automatique
- Seuls les codes promo s'appliquent aux cadres séparés
- Les cadres intégrés suivent le prix de la photo pour les réductions

### ⚠️ Attention
- Ne pas confondre `photo.withFrame` et `frameSelection`
- Les réductions DUO/palier ne s'appliquent QUE sur les photos
- Le code promo s'applique sur tout SAUF la livraison

## 6. Fichiers Impliqués

- **StepOptions.tsx** : Interface de sélection des cadres séparés
- **CartSummary.tsx** : Calcul et affichage du total avec cadres
- **pricing.ts** : Logique de calcul des prix et réductions
- **CommanderWizardNew.tsx** : Gestion de l'état `frameSelection`