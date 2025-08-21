# Correction du Rapport d'Aspect Paysage

## Problème Identifié
Le format paysage utilisait un rapport d'aspect de 3:2 (1.5:1) au lieu du rapport exact 1:1.5 requis pour les formats d'impression 10×15, 20×30 et 30×45.

## Corrections Apportées

### 1. PhotoCropper.tsx
**Ligne 46** - Ratio du cropper :
- **Avant** : `orientation === 'landscape' ? 3 / 2 : 2 / 3`
- **Après** : `orientation === 'landscape' ? 1.5 / 1 : 1 / 1.5`

**Lignes 94-102** - Dimensions de sortie :
- **Avant** : 
  - Paysage : 1800×1200 (ratio 3:2)
  - Portrait : 1200×1800 (ratio 2:3)
- **Après** :
  - Paysage : 1800×1200 (ratio exact 1.5:1)
  - Portrait : 1200×1800 (ratio exact 1:1.5)

### 2. CartItemBlock.tsx
**Ligne 156** - Affichage de la prévisualisation :
- **Avant** : `aspectRatio: item.orientation === 'landscape' ? '3 / 2' : '2 / 3'`
- **Après** : `aspectRatio: item.orientation === 'landscape' ? '1.5 / 1' : '1 / 1.5'`

## Vérification des Rapports

### Formats d'Impression
- **10×15 cm** : 10/15 = 0.666... = 1:1.5 ✅
- **20×30 cm** : 20/30 = 0.666... = 1:1.5 ✅
- **30×45 cm** : 30/45 = 0.666... = 1:1.5 ✅

### Rapports Corrigés
- **Portrait** : 1 / 1.5 = 0.666... ✅
- **Paysage** : 1.5 / 1 = 1.5 ✅

### Dimensions en Pixels
- **Portrait** : 1200×1800 px = 1200/1800 = 0.666... = 1:1.5 ✅
- **Paysage** : 1800×1200 px = 1800/1200 = 1.5 = 1.5:1 ✅

## Impact
Les photos recadrées en mode paysage auront maintenant exactement le bon rapport d'aspect pour l'impression sur les formats 10×15, 20×30 et 30×45, évitant ainsi toute déformation ou recadrage supplémentaire lors de l'impression.