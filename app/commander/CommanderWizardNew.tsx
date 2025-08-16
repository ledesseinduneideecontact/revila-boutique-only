'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import StepFormat from './steps-new/StepFormat'
import StepUpload from './steps-new/StepUpload'
import StepGallery from './steps-new/StepGallery'
import StepContinueOrCheckout from './steps-new/StepContinueOrCheckout'
import CartSummary from './steps-new/CartSummary'
import StepCustomerInfo from './steps-new/StepCustomerInfo'
import StepPayment from './steps-new/StepPayment'

export interface PhotoItem {
  id: string
  format: '10x15' | '20x30' | '30x45'
  withFrame: boolean
  photoFile?: File
  videoFile?: File
  photoPreview?: string
  videoPreview?: string
  message: string
  signature: string
  quantity: number
  isGift: boolean
  giftFirstName?: string
  giftLastName?: string
  giftAddress?: string
  giftPostalCode?: string
  giftCity?: string
}

export interface CartFormat {
  format: '10x15' | '20x30' | '30x45'
  withFrame: boolean
  photos: PhotoItem[]
}

const PRICES = {
  '10x15': { withoutFrame: 9.50, withFrame: 19.50 },
  '20x30': { withoutFrame: 15.90, withFrame: 30.00 },
  '30x45': { withoutFrame: 22.90, withFrame: 40.00 }
}

const SHIPPING_PRICES = {
  withoutFrame: 2.99,
  withFrame: 6.50,
  perGift: 2.00
}

export default function CommanderWizardNew() {
  const [currentStep, setCurrentStep] = useState(1)
  const [cart, setCart] = useState<CartFormat[]>([])
  const [currentFormat, setCurrentFormat] = useState<{ format: '10x15' | '20x30' | '30x45', withFrame: boolean } | null>(null)
  const [currentPhotos, setCurrentPhotos] = useState<PhotoItem[]>([])
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    postalCode: '',
    city: ''
  })

  // Charger depuis sessionStorage
  useEffect(() => {
    const savedCart = sessionStorage.getItem('cart')
    const savedCustomerInfo = sessionStorage.getItem('customerInfo')
    
    // Note: Les fichiers File ne peuvent pas être stockés dans sessionStorage
    // On ne sauvegarde que les métadonnées
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        // Filtrer les propriétés non sérialisables
        const cleanCart = parsedCart.map((format: any) => ({
          ...format,
          photos: format.photos.map((photo: any) => ({
            ...photo,
            photoFile: undefined,
            videoFile: undefined
          }))
        }))
        setCart(cleanCart)
      } catch (e) {
        console.error('Erreur lors du chargement du panier:', e)
      }
    }
    if (savedCustomerInfo) setCustomerInfo(JSON.parse(savedCustomerInfo))
  }, [])

  // Sauvegarder dans sessionStorage (sans les fichiers)
  useEffect(() => {
    // Créer une version sérialisable du panier
    const serializableCart = cart.map(format => ({
      ...format,
      photos: format.photos.map(photo => ({
        ...photo,
        photoFile: undefined,
        videoFile: undefined
      }))
    }))
    sessionStorage.setItem('cart', JSON.stringify(serializableCart))
  }, [cart])

  useEffect(() => {
    sessionStorage.setItem('customerInfo', JSON.stringify(customerInfo))
  }, [customerInfo])

  const handleFormatSelect = (format: '10x15' | '20x30' | '30x45', withFrame: boolean) => {
    setCurrentFormat({ format, withFrame })
    setCurrentPhotos([])
    setCurrentStep(2)
  }

  const handlePhotoUpload = (photo: PhotoItem) => {
    setCurrentPhotos([photo])
    setCurrentStep(3)
  }

  const handleGalleryUpdate = (photos: PhotoItem[]) => {
    setCurrentPhotos(photos)
  }

  const handleAddToCart = () => {
    if (currentFormat && currentPhotos.length > 0) {
      const newCartItem: CartFormat = {
        format: currentFormat.format,
        withFrame: currentFormat.withFrame,
        photos: currentPhotos
      }
      setCart([...cart, newCartItem])
      setCurrentFormat(null)
      setCurrentPhotos([])
    }
  }

  const handleContinueShopping = () => {
    handleAddToCart()
    setCurrentStep(1)
  }

  const handleProceedToCheckout = () => {
    handleAddToCart()
    setCurrentStep(5) // Aller au récapitulatif du panier
  }

  const handleCustomerInfoComplete = (info: typeof customerInfo) => {
    setCustomerInfo(info)
    setCurrentStep(7) // Aller au paiement
  }

  const calculateTotal = () => {
    let total = 0
    let hasFramedPhotos = false
    let giftCount = 0

    cart.forEach(format => {
      const price = PRICES[format.format][format.withFrame ? 'withFrame' : 'withoutFrame']
      format.photos.forEach(photo => {
        total += price * photo.quantity
        if (photo.isGift) giftCount += photo.quantity
      })
      if (format.withFrame) hasFramedPhotos = true
    })

    // Ajouter les frais de livraison
    const baseShipping = hasFramedPhotos ? SHIPPING_PRICES.withFrame : SHIPPING_PRICES.withoutFrame
    const giftShipping = giftCount * SHIPPING_PRICES.perGift
    total += baseShipping + giftShipping

    return total
  }

  const getStepTitle = () => {
    switch(currentStep) {
      case 1: return "Choisissez votre format"
      case 2: return "Ajoutez votre photo"
      case 3: return "Personnalisez votre commande"
      case 4: return "Que souhaitez-vous faire ?"
      case 5: return "Votre panier"
      case 6: return "Vos informations"
      case 7: return "Paiement"
      default: return ""
    }
  }

  const canGoBack = currentStep > 1 && currentStep !== 5 && currentStep !== 6 && currentStep !== 7

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header avec panier */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {canGoBack && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Retour
                </Button>
              )}
              <h1 className="text-xl font-semibold text-gray-900">
                {getStepTitle()}
              </h1>
            </div>
            
            {/* Icône panier */}
            <button
              onClick={() => setCurrentStep(5)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.reduce((acc, format) => acc + format.photos.length, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {currentStep === 1 && (
          <StepFormat onSelect={handleFormatSelect} />
        )}
        
        {currentStep === 2 && currentFormat && (
          <StepUpload 
            format={currentFormat.format}
            withFrame={currentFormat.withFrame}
            onComplete={handlePhotoUpload}
          />
        )}
        
        {currentStep === 3 && (
          <StepGallery
            photos={currentPhotos}
            format={currentFormat?.format || '10x15'}
            withFrame={currentFormat?.withFrame || false}
            onUpdate={handleGalleryUpdate}
            onNext={() => setCurrentStep(4)}
          />
        )}
        
        {currentStep === 4 && (
          <StepContinueOrCheckout
            onContinue={handleContinueShopping}
            onCheckout={handleProceedToCheckout}
          />
        )}
        
        {currentStep === 5 && (
          <CartSummary
            cart={cart}
            onUpdateCart={setCart}
            onProceedToInfo={() => setCurrentStep(6)}
            onContinueShopping={() => setCurrentStep(1)}
          />
        )}
        
        {currentStep === 6 && (
          <StepCustomerInfo
            customerInfo={customerInfo}
            onComplete={handleCustomerInfoComplete}
          />
        )}
        
        {currentStep === 7 && (
          <StepPayment
            cart={cart}
            customerInfo={customerInfo}
            total={calculateTotal()}
          />
        )}
      </div>
    </div>
  )
}