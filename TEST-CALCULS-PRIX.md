# Tests de Vérification des Calculs de Prix

## 1. Prix de Base (SANS réduction)
✅ **10×10** : 7.50€
✅ **10×15** : 9.50€
✅ **20×30** : 18.50€
✅ **30×45** : 24.50€

## 2. Test Offre DUO (2ème photo à -50%)

### Exemple 1 : 2 photos 10×15
- 1ère photo : 9.50€ (100%)
- 2ème photo : 4.75€ (50%)
- **Total attendu** : 14.25€
- **Formule** : 9.50 + (9.50 × 0.50) = 14.25€ ✅

### Exemple 2 : 3 photos 10×15
- 1ère photo : 9.50€
- 2ème photo : 4.75€ (50%)
- 3ème photo : 9.50€
- **Total attendu** : 23.75€ ✅

### Exemple 3 : 4 photos 10×15
- 1ère photo : 9.50€
- 2ème photo : 4.75€ (50%)
- 3ème photo : 9.50€
- 4ème photo : 9.50€
- **Total attendu** : 33.25€ ✅

## 3. Paliers de Réduction (après DUO)

### Test 5 photos 10×15 (-15%)
- Sous-total : 5 × 9.50€ = 47.50€
- Après DUO (2ème à -50%) : 42.75€
- Réduction -15% : 42.75€ × 0.85 = **36.34€** ✅

### Test 10 photos 10×15 (-25%)
- Sous-total : 10 × 9.50€ = 95€
- Après DUO : 90.25€
- Réduction -25% : 90.25€ × 0.75 = **67.69€** ✅

### Test 50 photos 10×15 (-35%)
- Sous-total : 50 × 9.50€ = 475€
- Après DUO : 470.25€
- Réduction -35% : 470.25€ × 0.65 = **305.66€** ✅

### Test 100 photos 10×15 (-45%)
- Sous-total : 100 × 9.50€ = 950€
- Après DUO : 945.25€
- Réduction -45% : 945.25€ × 0.55 = **519.89€** ✅

## 4. Cadres (SANS réduction DUO ni palier)

### Prix fixes
✅ **Cadre 10×15** : 12.90€
✅ **Cadre 20×30** : 16.90€
✅ **Cadre 30×45** : 19.90€

### Test : 5 photos 10×15 avec cadres
- Photos : 5 × 9.50€ = 47.50€
- Après DUO : 42.75€
- Après palier -15% : 36.34€
- **Cadres : 5 × 12.90€ = 64.50€** (pas de réduction)
- **Total : 36.34€ + 64.50€ = 100.84€** ✅

## 5. Code Promo (sur tout sauf livraison)

### Test AMIS (-40%) sur commande de 100€
- Sous-total avec cadres : 100€
- Réduction AMIS -40% : 40€
- **Total après promo : 60€** ✅
- Livraison : 6.50€ (non réduite)
- **Total final : 66.50€** ✅

## 6. Ordre de Calcul Complet

### Exemple : 10 photos 10×15 avec 5 cadres + code AMIS
1. **Photos** : 10 × 9.50€ = 95€
2. **Après DUO** : 90.25€ (2ème à -50%)
3. **Après palier -25%** : 67.69€
4. **Cadres** : 5 × 12.90€ = 64.50€ (pas de réduction)
5. **Sous-total** : 67.69€ + 64.50€ = 132.19€
6. **Code AMIS -40%** : 132.19€ × 0.60 = 79.31€
7. **Livraison** : 7.95€ (2-5 cadres)
8. **TOTAL FINAL** : 87.26€ ✅

## 7. Vérification dans le Code

### pricing.ts
- ✅ Prix de base corrects
- ✅ Fonction DUO applique -50% sur 2ème photo uniquement
- ✅ Paliers corrects (5/10/50/100)
- ✅ Cadres exclus des réductions DUO et paliers
- ✅ Ordre de calcul correct

### CartSummary.tsx
- ✅ Code AMIS ajouté (-40%)
- ✅ Affichage correct des réductions
- ✅ Code promo dans le panier (pas dans paiement)
- ✅ Total calculé correctement

## 8. Points de Contrôle

✅ **Prix TTC** : Tous les prix sont bien en TTC
✅ **DUO** : S'applique uniquement sur la 2ème photo identique
✅ **Paliers** : S'appliquent après DUO, uniquement sur les photos
✅ **Cadres** : Jamais de réduction (sauf code promo)
✅ **Code promo** : S'applique sur tout sauf livraison
✅ **Livraison** : Jamais de réduction, ajoutée à la fin

## Formule Récapitulative

```
TOTAL = (Photos_après_DUO_et_paliers + Cadres_sans_réduction) × (1 - Code_promo%) + Livraison
```