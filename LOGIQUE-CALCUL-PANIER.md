# Logique de Calcul du Panier - REVIVE

## Vue d'ensemble
Le système de calcul du panier applique plusieurs niveaux de prix et de réductions pour optimiser l'expérience client.

## 1. Prix de Base des Photos

### Sans Cadre
- **Carré 10×10 cm** : 7.50€
- **10×15 cm** : 9.50€  
- **20×30 cm** : 18.50€
- **30×45 cm** : 24.50€

### Avec Cadre  
- **Carré 10×10 cm** : 7.50€ (pas de cadre disponible)
- **10×15 cm** : 22.40€ (9.50€ + 12.90€ de cadre)
- **20×30 cm** : 35.40€ (18.50€ + 16.90€ de cadre)
- **30×45 cm** : 44.40€ (24.50€ + 19.90€ de cadre)

## 2. Réductions Automatiques

### Offre Duo
- **Condition** : 2 photos identiques (même format, même cadre)
- **Réduction** : -50% sur la 2ème photo
- **Exemple** : 2 photos 10×15 = 9.50€ + 4.75€ = 14.25€

### Réductions par Volume
- **4-7 photos** : -10% sur le sous-total
- **8-14 photos** : -15% sur le sous-total  
- **15+ photos** : -20% sur le sous-total

### Ordre d'Application
1. Prix de base × quantité
2. Application de l'Offre Duo si applicable
3. Application de la réduction volume sur le total après Duo

## 3. Frais de Livraison

### Règles de Base
- **Sans cadre** : 2.99€
- **Avec cadre** : 6.50€
- **Photo 30×45** : +3€ (format grand)
- **Cadeau supplémentaire** : +2€ par adresse

### Calcul
```javascript
function calculateShippingCost(frameCount, hasLargePhoto) {
  let shipping = frameCount > 0 ? 6.50 : 2.99
  if (hasLargePhoto) shipping += 3
  return shipping
}
```

## 4. Code Promo (NOUVEAU)

### Emplacement
- Maintenant dans `CartSummary` (étape 6) au lieu de `StepPayment`
- L'utilisateur voit immédiatement l'impact sur le prix total

### Codes de Test
- **REVIVE10** : -10% sur le total
- **PARRAIN20** : -20% sur le total
- **NOEL2025** : -5€ fixe

### Application
- S'applique APRÈS toutes les autres réductions
- Sur le total incluant la livraison et les cadres

## 5. Calcul Final

### Ordre de Calcul
1. **Sous-total photos** = Σ(prix unitaire × quantité)
2. **Application Offre Duo** si applicable
3. **Application réduction volume** sur le sous-total après Duo
4. **Ajout des cadres** (depuis StepOptions)
5. **Ajout livraison** calculée selon les règles
6. **Application code promo** sur le total final
7. **Total à payer** = Total - code promo

### Exemple de Calcul
```
4 photos 10×15 sans cadre : 9.50€ × 4 = 38€
Offre Duo (2 paires) : -9.50€
Sous-total après Duo : 28.50€
Réduction 4-7 photos (-10%) : -2.85€
Sous-total après réductions : 25.65€
Livraison (sans cadre) : 2.99€
Total avant promo : 28.64€
Code REVIVE10 (-10%) : -2.86€
TOTAL FINAL : 25.78€
```

## 6. Modifications Récentes

### Déplacement du Code Promo
- **Avant** : Dans `StepPayment` (étape 8)
- **Maintenant** : Dans `CartSummary` (étape 6)
- **Avantage** : Transparence totale sur le prix avant paiement

### Fichiers Modifiés
1. `CartSummary.tsx` : Ajout de la section code promo
2. `CommanderWizardNew.tsx` : Gestion de l'état promo
3. `StepPayment.tsx` : Suppression du code promo, réception via props

## 7. Points d'Attention

### Problèmes Potentiels
- Les réductions s'empilent (Duo + Volume + Promo)
- Vérifier que le total ne devienne pas négatif
- Les frais de livraison peuvent augmenter significativement avec les cadeaux

### Recommandations
- Limiter l'empilement des réductions
- Définir un montant minimum de commande
- Clarifier les conditions de chaque réduction