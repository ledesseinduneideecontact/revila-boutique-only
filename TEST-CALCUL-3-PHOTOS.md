# Test de Calcul : 3 Photos 10×15

## Données d'entrée
- **3 photos 10×15** sans cadre
- Prix unitaire : 9.50€

## Calcul détaillé

### 1. Sous-total initial
3 × 9.50€ = **28.50€**

### 2. Réduction DUO (2ème photo à -50%)
- 1ère photo : 9.50€ (100%)
- 2ème photo : 4.75€ (50%)
- 3ème photo : 9.50€ (100%)
- **Total après DUO** : 9.50 + 4.75 + 9.50 = **23.75€**
- **Montant de la réduction DUO** : 28.50 - 23.75 = **4.75€**

### 3. Palier de réduction
- 3 photos < 5 photos
- **Pas de palier appliqué** : 0€

### 4. Sous-total après réductions
23.75€ - 0€ = **23.75€**

### 5. Cadres
- Aucun cadre sélectionné : **0€**

### 6. Livraison
- Photos sans cadre : **2.99€**

### 7. Total avant code promo
23.75€ + 0€ + 2.99€ = **26.74€**

## Vérification du code

### Avant correction
- `finalSubtotal = pricingData.total - pricingData.shipping`
- Problème : `pricingData.total` incluait déjà la livraison
- Résultat incorrect : 18.79€

### Après correction  
- `finalSubtotal = subtotal - pricingData.duoDiscount - pricingData.tierDiscount`
- Calcul : 28.50 - 4.75 - 0 = **23.75€** ✅
- Total : 23.75 + 0 + 2.99 = **26.74€** ✅

## Résumé
Le calcul est maintenant correct :
- **Sous-total** : 28.50€
- **Réduction DUO** : -4.75€
- **Sous-total après réductions** : 23.75€
- **Livraison** : 2.99€
- **TOTAL** : 26.74€