// Configuration complète des prix et coûts

// Prix de base HT (avant réduction)
export const BASE_PRICES_HT = {
  photos: {
    carre: 7.50,    // 9€ TTC / 1.20 = 7.50€ HT
    '10x15': 7.92,  // 9.50€ TTC / 1.20 = 7.92€ HT
    '20x30': 20.75, // 24.90€ TTC / 1.20 = 20.75€ HT
    '30x45': 33.25  // 39.90€ TTC / 1.20 = 33.25€ HT
  },
  frames: {
    '10x15': 15.00,  // 18€ TTC / 1.20 = 15€ HT
    '20x30': 29.17,  // 35€ TTC / 1.20 = 29.17€ HT
    '30x45': 45.83,  // 55€ TTC / 1.20 = 45.83€ HT
    multi: 13.33     // 16€ TTC / 1.20 = 13.33€ HT
  }
} as const

// Prix TTC (avec TVA 20%)
export const BASE_PRICES_TTC = {
  photos: {
    carre: 9.00,
    '10x15': 9.50,
    '20x30': 24.90,
    '30x45': 39.90
  },
  frames: {
    '10x15': 18.00,
    '20x30': 35.00,
    '30x45': 55.00,
    multi: 16.00
  }
} as const

// Coûts de production
export const PRODUCTION_COSTS = {
  photos: {
    carre: 0.40,
    '10x15': 0.23,
    '20x30': 7.10,
    '30x45': 9.10
  },
  nfc: {
    chip: 0.20,
    label: 0.25,
    addressLabel: 0.025
  },
  frames: {
    '10x15': 2.27,
    '20x30': 3.59,
    '30x45': 9.78,
    multi: 6.00
  }
} as const

// Paliers de réduction
export const DISCOUNT_TIERS = {
  duo: 0.50,      // 2ème photo à -50%
  tier1: 0.15,    // 5-9 unités: -15%
  tier2: 0.25,    // 10-49 unités: -25%
  tier3: 0.35,    // 50-99 unités: -35%
  tier4: 0.45     // 100+ unités: -45%
} as const

// Frais de livraison
export const SHIPPING_COSTS = {
  fixed: 2.99,
  letter: {
    under20g: 1.59,
    under100g: 3.00
  },
  parcel: {
    base: 1.20,
    under500g: 7.35,
    under750g: 8.65,
    under1kg: 9.40,
    under2kg: 10.70
  }
} as const

// Poids des éléments (en grammes)
export const ITEM_WEIGHTS = {
  photos: {
    carre: 5,
    '10x15': 5,
    '20x30': 25,
    '30x45': 40
  },
  nfc: {
    chip: 2,
    label: 1
  },
  frames: {
    '10x15': 200,
    '20x30': 500,
    '30x45': 800,
    multi: 150
  }
} as const

// Types
export type PhotoFormat = keyof typeof BASE_PRICES_TTC.photos
export type FrameFormat = keyof typeof BASE_PRICES_TTC.frames

export interface CartItemPricing {
  format: PhotoFormat
  withFrame: boolean
  quantity: number
  basePrice: number
  discountedPrice: number
  framePrice?: number
  isGift?: boolean  // Ajout pour identifier les photos cadeaux
}

/**
 * Calcule le prix d'un groupe d'articles du même format
 * Applique l'offre "2ème à -50%" UNIQUEMENT sur la 2ème photo (sur photo + cadre)
 */
function calculateDuoDiscount(items: CartItemPricing[]): CartItemPricing[] {
  // Grouper par format et type (avec/sans cadre)
  const groupedByFormat = items.reduce((acc, item) => {
    const key = `${item.format}-${item.withFrame}`
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {} as Record<string, CartItemPricing[]>)

  // Appliquer la réduction duo pour chaque groupe
  const processed: CartItemPricing[] = []
  
  Object.values(groupedByFormat).forEach(group => {
    let count = 0
    group.forEach(item => {
      for (let i = 0; i < item.quantity; i++) {
        count++
        // La réduction s'applique UNIQUEMENT sur la 2ème photo (count === 2)
        const isSecondPhoto = count === 2
        const discount = isSecondPhoto ? DISCOUNT_TIERS.duo : 0
        
        // La réduction s'applique sur le prix total (photo + cadre)
        const totalPrice = item.basePrice + (item.framePrice || 0)
        const discountedTotal = totalPrice * (1 - discount)
        
        // Si avec cadre, on distribue la réduction proportionnellement
        let discountedPhotoPrice = item.basePrice
        let discountedFramePrice = item.framePrice
        
        if (item.withFrame && item.framePrice) {
          const photoRatio = item.basePrice / totalPrice
          discountedPhotoPrice = discountedTotal * photoRatio
          discountedFramePrice = discountedTotal - discountedPhotoPrice
        } else {
          discountedPhotoPrice = discountedTotal
        }
        
        processed.push({
          ...item,
          quantity: 1,
          discountedPrice: discountedPhotoPrice,
          framePrice: discountedFramePrice
        })
      }
    })
  })

  return processed
}

/**
 * Calcule le palier de réduction en fonction de la quantité totale
 */
function getTierDiscount(totalQuantity: number): number {
  if (totalQuantity >= 100) return DISCOUNT_TIERS.tier4
  if (totalQuantity >= 50) return DISCOUNT_TIERS.tier3
  if (totalQuantity >= 10) return DISCOUNT_TIERS.tier2
  if (totalQuantity >= 5) return DISCOUNT_TIERS.tier1
  return 0
}

/**
 * Calcule le prix total d'une commande avec toutes les réductions
 */
export function calculateOrderPricing(items: CartItemPricing[]): {
  items: CartItemPricing[]
  subtotal: number
  duoDiscount: number
  tierDiscount: number
  shipping: number
  total: number
  totalQuantity: number
  appliedTier: string
  totalWeight: number
  shippingDetails: string
} {
  // Étape 1: Appliquer l'offre duo (2ème à -50%)
  const itemsWithDuo = calculateDuoDiscount(items)
  
  // Calculer le sous-total après offre duo (photos + cadres)
  const subtotalAfterDuo = itemsWithDuo.reduce((sum, item) => {
    const photoPrice = item.discountedPrice * item.quantity
    const framePrice = item.withFrame && item.framePrice ? item.framePrice * item.quantity : 0
    return sum + photoPrice + framePrice
  }, 0)
  
  // Calculer le prix original (sans réductions)
  const originalSubtotal = items.reduce((sum, item) => {
    const photoPrice = item.basePrice * item.quantity
    const framePrice = item.withFrame && item.framePrice ? item.framePrice * item.quantity : 0
    return sum + photoPrice + framePrice
  }, 0)
  
  // Étape 2: Appliquer le palier de réduction sur TOUT (photos + cadres)
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)
  const tierDiscountRate = getTierDiscount(totalQuantity)
  const tierDiscountAmount = subtotalAfterDuo * tierDiscountRate
  
  // Étape 3: Calculer les frais de livraison avec les nouvelles règles
  const hasFrames = items.some(item => item.withFrame)
  const totalWeight = calculateTotalWeight(items)
  
  // Compter les photos pour moi et en cadeau
  const photosForMe = items.filter(item => !item.isGift).reduce((sum, item) => sum + item.quantity, 0)
  const photosAsGift = items.filter(item => item.isGift).reduce((sum, item) => sum + item.quantity, 0)
  
  // Calculer les frais de livraison selon les nouvelles règles
  let shipping = 0
  
  if (photosAsGift === 0) {
    // Cas 1: Toutes les photos sont pour moi -> livraison standard basée sur le poids
    shipping = Math.max(2.99, calculateShippingCost(totalWeight, hasFrames))
  } else if (photosForMe === 0) {
    // Cas 2: Toutes les photos sont en cadeau
    if (photosAsGift === 1) {
      // Un seul cadeau -> on facture comme une livraison normale (anti-triche)
      shipping = Math.max(2.99, calculateShippingCost(totalWeight, hasFrames))
    } else {
      // Plusieurs cadeaux -> 2€ par cadeau, pas de frais de base
      shipping = photosAsGift * 2.00
    }
  } else {
    // Cas 3: Mix de photos pour moi et cadeaux
    const baseShipping = Math.max(2.99, calculateShippingCost(totalWeight, hasFrames))
    const giftShipping = photosAsGift * 2.00
    shipping = baseShipping + giftShipping
  }
  
  // Déterminer le type de livraison
  let shippingDetails = ''
  if (hasFrames || totalWeight > 100) {
    // Avec cadres ou poids > 100g = colis obligatoire
    if (totalWeight <= 500) {
      shippingDetails = `Colis ≤500g (${totalWeight}g)`
    } else if (totalWeight <= 750) {
      shippingDetails = `Colis ≤750g (${totalWeight}g)`
    } else if (totalWeight <= 1000) {
      shippingDetails = `Colis ≤1kg (${totalWeight}g)`
    } else {
      shippingDetails = `Colis ≤2kg (${totalWeight}g)`
    }
  } else {
    // Sans cadre et léger = lettre possible
    if (totalWeight <= 20) {
      shippingDetails = `Lettre ≤20g (${totalWeight}g)`
    } else if (totalWeight <= 100) {
      shippingDetails = `Lettre ≤100g (${totalWeight}g)`
    }
  }
  
  // Calculer le total final
  const finalSubtotal = subtotalAfterDuo - tierDiscountAmount
  
  // Déterminer le palier appliqué
  let appliedTier = 'Aucun'
  if (totalQuantity >= 100) appliedTier = '100+ unités (-45%)'
  else if (totalQuantity >= 50) appliedTier = '50-99 unités (-35%)'
  else if (totalQuantity >= 10) appliedTier = '10-49 unités (-25%)'
  else if (totalQuantity >= 5) appliedTier = '5-9 unités (-15%)'
  else if (totalQuantity === 2) appliedTier = '2 unités (2ème à -50%)'
  
  return {
    items: itemsWithDuo,
    subtotal: originalSubtotal,
    duoDiscount: originalSubtotal - subtotalAfterDuo,
    tierDiscount: tierDiscountAmount,
    shipping,
    total: finalSubtotal + shipping,
    totalQuantity,
    appliedTier,
    totalWeight,
    shippingDetails
  }
}

/**
 * Fonction helper pour obtenir le prix d'une photo avec son format
 */
export function getPhotoPrice(format: PhotoFormat, withFrame: boolean = false): {
  photoPrice: number
  framePrice?: number
  total: number
} {
  const photoPrice = BASE_PRICES_TTC.photos[format]
  const framePrice = withFrame && format !== 'carre' ? BASE_PRICES_TTC.frames[format as keyof typeof BASE_PRICES_TTC.frames] : undefined
  
  return {
    photoPrice,
    framePrice,
    total: photoPrice + (framePrice || 0)
  }
}

/**
 * Fonction pour calculer le poids total d'une commande
 */
export function calculateTotalWeight(items: { format: PhotoFormat, withFrame: boolean, quantity: number }[]): number {
  return items.reduce((total, item) => {
    const photoWeight = ITEM_WEIGHTS.photos[item.format] * item.quantity
    const nfcWeight = (ITEM_WEIGHTS.nfc.chip + ITEM_WEIGHTS.nfc.label) * item.quantity
    const frameWeight = item.withFrame && item.format !== 'carre' 
      ? ITEM_WEIGHTS.frames[item.format as keyof typeof ITEM_WEIGHTS.frames] * item.quantity 
      : 0
    
    return total + photoWeight + nfcWeight + frameWeight
  }, 0)
}

/**
 * Détermine les frais de livraison en fonction du poids
 * Pour les cadres, on force le mode colis (ne rentre pas dans une lettre)
 */
export function calculateShippingCost(weightInGrams: number, hasFrames: boolean = false): number {
  // Si il y a des cadres, c'est forcément un colis
  if (hasFrames || weightInGrams > 100) {
    if (weightInGrams <= 500) {
      return SHIPPING_COSTS.parcel.under500g
    } else if (weightInGrams <= 750) {
      return SHIPPING_COSTS.parcel.under750g
    } else if (weightInGrams <= 1000) {
      return SHIPPING_COSTS.parcel.under1kg
    } else {
      return SHIPPING_COSTS.parcel.under2kg
    }
  }
  
  // Pour les photos seules (sans cadre)
  if (weightInGrams <= 20) {
    return SHIPPING_COSTS.letter.under20g
  } else if (weightInGrams <= 100) {
    return SHIPPING_COSTS.letter.under100g
  } else {
    // Au-delà de 100g, c'est un colis
    return SHIPPING_COSTS.parcel.under500g
  }
}