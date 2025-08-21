# Test de Calcul Exact - Sans Arrondi

## Test 1 : 1 Photo 10×15 avec Cadre

### Données
- 1 photo 10×15 avec cadre (`photo.withFrame = true`)
- Pas de cadres supplémentaires

### Calcul Exact
```
Photo 10×15 : 9.50€
Cadre 10×15 : 12.90€
Sous-total : 9.50 + 12.90 = 22.40€
Livraison (1 cadre) : 5.90€
TOTAL : 22.40 + 5.90 = 28.30€
```

### Vérification dans le code
```javascript
// CommanderWizardNew.tsx (CORRIGÉ)
const priceInfo = getPhotoPrice('10x15', true)
// Retourne : { photoPrice: 9.50, framePrice: 12.90, total: 22.40 }

items.push({
  basePrice: 9.50,      // Photo seule
  framePrice: 12.90,    // Cadre
  withFrame: true,
  quantity: 1
})

// pricing.ts
originalSubtotal = 9.50 + 12.90 = 22.40€
duoDiscount = 0€ (1 seule photo)
tierDiscount = 0€ (< 5 photos)
frameCount = 1
shipping = 5.90€ (1 cadre)
total = 22.40 + 5.90 = 28.30€
```

## Test 2 : 3 Photos 10×15 sans Cadre

### Calcul Exact
```
3 × 9.50€ = 28.50€
Réduction DUO (2ème à -50%) : -4.75€
Sous-total après DUO : 23.75€
Palier : 0€ (< 5 photos)
Livraison (sans cadre) : 2.99€
TOTAL : 23.75 + 2.99 = 26.74€
```

## Test 3 : 5 Photos 10×15 sans Cadre

### Calcul Exact
```
5 × 9.50€ = 47.50€
Réduction DUO (2ème à -50%) : -4.75€
Sous-total après DUO : 42.75€
Palier 5+ (-15%) : 42.75 × 0.15 = -6.4125€
Sous-total après palier : 42.75 - 6.4125 = 36.3375€
Livraison (sans cadre) : 2.99€
TOTAL : 36.3375 + 2.99 = 39.3275€
```

## Test 4 : 2 Photos 20×30 avec Cadres

### Calcul Exact
```
Photos : 2 × 18.50€ = 37.00€
Réduction DUO : -9.25€ (2ème à -50%)
Après DUO : 27.75€
Cadres : 2 × 16.90€ = 33.80€ (PAS de réduction)
Sous-total : 27.75 + 33.80 = 61.55€
Livraison (2 cadres) : 7.95€
TOTAL : 61.55 + 7.95 = 69.50€
```

## Résolution des Problèmes

### Problème Identifié
Dans `CommanderWizardNew.tsx`, le code utilisait `format.withFrame` au lieu de `photo.withFrame`, causant des erreurs de calcul.

### Solution Appliquée
```javascript
// AVANT (incorrect)
const basePrice = PRICES[format.format][format.withFrame ? 'withFrame' : 'withoutFrame']

// APRÈS (correct)
const priceInfo = getPhotoPrice(format.format, photo.withFrame)
```

### Points de Vigilance
1. **Pas d'arrondi** dans les calculs intermédiaires
2. **Cadres** : jamais de réduction DUO ni palier
3. **Livraison** : jamais de réduction
4. **Code promo** : s'applique sur tout SAUF livraison

## Formule Finale Sans Arrondi

```
TOTAL = (Photos_après_DUO - Palier_photos) + Cadres_sans_réduction + Livraison - Code_promo
```

Où :
- Photos_après_DUO = Prix photos avec réduction DUO (2ème à -50%)
- Palier_photos = Réduction palier sur photos seulement
- Cadres_sans_réduction = Prix total des cadres (jamais de réduction)
- Livraison = Selon nombre de cadres et format
- Code_promo = % sur (photos + cadres) mais PAS sur livraison