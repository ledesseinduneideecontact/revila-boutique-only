# Debug Calcul : 1 Photo 10×15 avec Cadre

## Données d'entrée
- 1 photo 10×15 avec cadre (`photo.withFrame = true`)
- Pas de cadres supplémentaires dans frameSelection

## Calcul attendu
- Photo 10×15 : 9.50€
- Cadre 10×15 : 12.90€
- Livraison (1 cadre) : 5.90€
- **TOTAL** : 9.50 + 12.90 + 5.90 = **28.30€**

## Problème observé
- Total affiché : 28.30€ (ou 28.3€)
- Différence : 0€ ou 0.40€ selon l'affichage

## Analyse du code

### Dans CartSummary.tsx (prepareCartItems)
```javascript
const priceInfo = getPhotoPrice(format.format, photo.withFrame)
// Retourne : { photoPrice: 9.50, framePrice: 12.90, total: 22.40 }

items.push({
  basePrice: priceInfo.photoPrice,     // 9.50€ (photo seule)
  framePrice: priceInfo.framePrice,     // 12.90€ (cadre)
  withFrame: true,
  ...
})
```

### Dans pricing.ts (calculateOrderPricing)
```javascript
// Prix original
const originalSubtotal = items.reduce((sum, item) => {
  const photoPrice = item.basePrice * item.quantity  // 9.50 × 1 = 9.50€
  const framePrice = item.framePrice * item.quantity  // 12.90 × 1 = 12.90€
  return sum + photoPrice + framePrice  // 9.50 + 12.90 = 22.40€
}, 0)

// Cadres pour la livraison
const frameCount = items.filter(item => item.withFrame).length  // 1
const shipping = calculateShippingCost(1, false)  // 5.90€

// Total
total = 22.40 + 5.90 = 28.30€ ✅
```

## Vérification des cadres supplémentaires

### frameSelection (StepOptions)
- Si `frameSelection['10x15'] = 0` : pas de cadres supplémentaires
- `framesTotal = 0€`

### Total final dans CartSummary
```javascript
const finalSubtotal = subtotal - duoDiscount - tierDiscount  // 22.40 - 0 - 0 = 22.40€
const totalBeforePromo = finalSubtotal + framesTotal + shipping  // 22.40 + 0 + 5.90 = 28.30€
```

## Conclusion
Le calcul semble correct : **28.30€**

Si vous voyez 28.3€, c'est juste l'affichage sans le zéro final.
Si vous voyez une différence, vérifiez :
1. Qu'il n'y a pas de cadres dans frameSelection
2. Que la photo a bien `withFrame: true`
3. Qu'il n'y a pas d'autres éléments dans le panier