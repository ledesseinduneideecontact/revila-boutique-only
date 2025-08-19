'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ShoppingCart, Package, Camera, Image, Sparkles, User, CreditCard, CheckCircle, Save, LogIn, UserCircle, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import StepFormat from './steps-new/StepFormat'
import StepUpload from './steps-new/StepUpload'
import StepGallery from './steps-new/StepGallery'
import StepContinueOrCheckout from './steps-new/StepContinueOrCheckout'
import CartSummary from './steps-new/CartSummary'
import StepCustomerInfo from './steps-new/StepCustomerInfo'
import StepPayment from './steps-new/StepPayment'
import { useCartPersistence } from '@/lib/hooks/useCartPersistence'
import { useAuth } from '@/lib/supabase/auth-context'
import AuthModal from '@/components/auth/AuthModal'
import { toast } from 'sonner'

export interface PhotoItem {
  id: string
  format: 'carre' | '10x15' | '20x30' | '30x45'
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
  format: 'carre' | '10x15' | '20x30' | '30x45'
  withFrame: boolean
  photos: PhotoItem[]
}

const PRICES = {
  'carre': { withoutFrame: 9.00, withFrame: 9.00 }, // Pas de cadre pour le carré
  '10x15': { withoutFrame: 9.50, withFrame: 27.50 },
  '20x30': { withoutFrame: 24.90, withFrame: 59.90 },
  '30x45': { withoutFrame: 39.90, withFrame: 94.90 }
}

const SHIPPING_PRICES = {
  withoutFrame: 2.99,
  withFrame: 6.50,
  perGift: 2.00
}

const STEPS = [
  { id: 1, title: 'Format', icon: Package, description: 'Choisissez la taille' },
  { id: 2, title: 'Upload', icon: Camera, description: 'Ajoutez vos médias' },
  { id: 3, title: 'Galerie', icon: Image, description: 'Gérez vos photos' },
  { id: 4, title: 'Continuer', icon: Sparkles, description: 'Continuer ou payer' },
  { id: 5, title: 'Panier', icon: ShoppingCart, description: 'Récapitulatif' },
  { id: 6, title: 'Infos', icon: User, description: 'Vos coordonnées' },
  { id: 7, title: 'Paiement', icon: CreditCard, description: 'Finalisez' }
]

export default function CommanderWizardNew() {
  const [currentStep, setCurrentStep] = useState(1)
  const [cart, setCart] = useState<CartFormat[]>([])
  const [currentFormat, setCurrentFormat] = useState<{ format: 'carre' | '10x15' | '20x30' | '30x45', withFrame: boolean } | null>(null)
  const [currentPhotos, setCurrentPhotos] = useState<PhotoItem[]>([])
  const [editingFormatIndex, setEditingFormatIndex] = useState<number | null>(null)
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    postalCode: '',
    city: ''
  })
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Hooks pour authentification et persistance
  const { user } = useAuth()
  const { saveCartDebounced, loadCart, isAuthenticated } = useCartPersistence()

  // Charger depuis sessionStorage ou localStorage
  useEffect(() => {
    // Vérifier si on a un paramètre email dans l'URL
    const urlParams = new URLSearchParams(window.location.search)
    const emailParam = urlParams.get('email')
    
    if (emailParam) {
      // Essayer de charger depuis localStorage avec l'email
      const savedCartData = localStorage.getItem(`cart_${emailParam}`)
      if (savedCartData) {
        try {
          const data = JSON.parse(savedCartData)
          setCart(data.cart)
          setCustomerInfo(prev => ({ ...prev, email: data.email }))
          // Afficher un message de succès
          console.log('Panier restauré pour', emailParam)
          return
        } catch (err) {
          console.error('Erreur lors de la restauration du panier', err)
        }
      }
    }
    
    // Sinon charger depuis sessionStorage comme avant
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

  // Charger le panier sauvegardé pour les utilisateurs connectés
  useEffect(() => {
    if (isAuthenticated && cart.length === 0) {
      loadCart().then(savedCart => {
        if (savedCart) {
          // Convertir le format du panier sauvegardé
          const restoredCart: CartFormat[] = []
          savedCart.photos.forEach(photo => {
            const existingFormat = restoredCart.find(
              f => f.format === photo.format && f.withFrame === photo.withFrame
            )
            if (existingFormat) {
              existingFormat.photos.push(photo)
            } else {
              restoredCart.push({
                format: photo.format,
                withFrame: photo.withFrame,
                photos: [photo]
              })
            }
          })
          if (restoredCart.length > 0) {
            setCart(restoredCart)
            setCurrentStep(savedCart.currentStep || 1)
          }
        }
      })
    }
  }, [isAuthenticated, loadCart])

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
    
    // Sauvegarder aussi dans Supabase si connecté
    if (isAuthenticated && currentPhotos.length > 0) {
      const allPhotos = cart.flatMap(f => f.photos)
      saveCartDebounced({
        currentStep,
        format: currentFormat?.format || 'carre',
        withFrame: currentFormat?.withFrame || false,
        photos: allPhotos
      })
    }
  }, [cart, currentStep, currentFormat, currentPhotos, isAuthenticated, saveCartDebounced])

  useEffect(() => {
    sessionStorage.setItem('customerInfo', JSON.stringify(customerInfo))
  }, [customerInfo])

  const handleFormatSelect = (format: 'carre' | '10x15' | '20x30' | '30x45', withFrame: boolean) => {
    // Vérifier si ce format existe déjà dans le panier
    const existingFormatIndex = cart.findIndex(
      item => item.format === format && item.withFrame === withFrame
    )
    
    if (existingFormatIndex !== -1) {
      // Le format existe déjà, charger la galerie existante
      const existingFormat = cart[existingFormatIndex]
      setCurrentFormat({ format, withFrame })
      setCurrentPhotos(existingFormat.photos)
      setEditingFormatIndex(existingFormatIndex)
      // Aller à l'upload pour ajouter une nouvelle photo
      setCurrentStep(2)
    } else {
      // Nouveau format
      setCurrentFormat({ format, withFrame })
      setCurrentPhotos([])
      setCurrentStep(2)
    }
  }

  const handlePhotoUpload = (photo: PhotoItem) => {
    // Ajouter la nouvelle photo aux photos existantes au lieu de remplacer
    setCurrentPhotos([...currentPhotos, photo])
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
      
      if (editingFormatIndex !== null) {
        // Si on édite, on remplace le format existant
        const newCart = [...cart]
        newCart[editingFormatIndex] = newCartItem
        setCart(newCart)
        setEditingFormatIndex(null)
      } else {
        // Sinon on ajoute au panier
        setCart([...cart, newCartItem])
      }
      
      setCurrentFormat(null)
      setCurrentPhotos([])
    }
  }

  // Fonction pour annuler l'édition et restaurer les photos originales
  const cancelEdit = () => {
    if (editingFormatIndex !== null) {
      // Réinitialiser l'état d'édition
      setEditingFormatIndex(null)
      setCurrentFormat(null)
      setCurrentPhotos([])
    }
  }

  const handleContinueShopping = () => {
    handleAddToCart()
    // Réinitialiser l'état d'édition si on continue le shopping
    setEditingFormatIndex(null)
    setCurrentStep(1)
  }

  const handleProceedToCheckout = () => {
    handleAddToCart()
    // Réinitialiser l'état d'édition avant d'aller au panier
    setEditingFormatIndex(null)
    setCurrentStep(5) // Aller au récapitulatif du panier
  }

  const handleEditFormat = (formatIndex: number) => {
    const formatToEdit = cart[formatIndex]
    if (formatToEdit) {
      // Charger le format et les photos à éditer
      setCurrentFormat({ format: formatToEdit.format, withFrame: formatToEdit.withFrame })
      setCurrentPhotos(formatToEdit.photos)
      setEditingFormatIndex(formatIndex)
      // NE PAS retirer du panier - on le garde jusqu'à validation
      // Aller à la galerie
      setCurrentStep(3)
    }
  }

  const handleCustomerInfoComplete = (info: typeof customerInfo) => {
    setCustomerInfo(info)
    setCurrentStep(7) // Aller au paiement
  }

  const handleSaveCart = async () => {
    if (!isAuthenticated || cart.length === 0) return
    
    setIsSaving(true)
    try {
      // Préparer les données du panier
      const allPhotos = cart.flatMap(f => f.photos)
      const totalAmount = calculateTotal()
      
      const cartData = {
        items: allPhotos.map(photo => ({
          format: photo.format,
          withFrame: photo.withFrame,
          quantity: photo.quantity,
          photoUrl: photo.photoPreview,
          videoUrl: photo.videoPreview,
          photoFileName: photo.photoFile?.name,
          videoFileName: photo.videoFile?.name,
          message: photo.message,
          signature: photo.signature,
          isGift: photo.isGift,
          giftFirstName: photo.giftFirstName,
          giftLastName: photo.giftLastName,
          giftAddress: photo.giftAddress,
          giftPostalCode: photo.giftPostalCode,
          giftCity: photo.giftCity,
          price: PRICES[photo.format][photo.withFrame ? 'withFrame' : 'withoutFrame']
        })),
        totalAmount,
        wizardState: {
          currentStep,
          currentFormat,
          editingFormatIndex
        },
        format: currentFormat?.format,
        shipping: {
          hasFramedPhotos: cart.some(f => f.withFrame),
          giftCount: allPhotos.filter(p => p.isGift).reduce((acc, p) => acc + p.quantity, 0)
        }
      }
      
      const response = await fetch('/api/cart/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartData })
      })
      
      if (response.ok) {
        toast.success('Panier sauvegardé avec succès')
      } else {
        throw new Error('Erreur de sauvegarde')
      }
    } catch (error) {
      console.error('Erreur sauvegarde:', error)
      toast.error('Erreur lors de la sauvegarde du panier')
    } finally {
      setIsSaving(false)
    }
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
            
            <div className="flex items-center gap-3">
              {/* Bouton de sauvegarde/connexion */}
              {(cart.length > 0 || currentPhotos.length > 0) && (
                <>
                  {isAuthenticated ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Sauvegarder les photos actuelles avant de sauvegarder
                        if (currentPhotos.length > 0 && currentFormat) {
                          handleAddToCart()
                        }
                        handleSaveCart()
                      }}
                      disabled={isSaving}
                      className="flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Sauvegarde...' : 'Sauvegarder'}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAuthModal(true)}
                      className="flex items-center gap-2 text-orange-600 border-orange-200 hover:bg-orange-50"
                    >
                      <Save className="w-4 h-4" />
                      Sauvegarder
                    </Button>
                  )}
                </>
              )}
              
              {/* Avatar utilisateur */}
              {user && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full">
                  <UserCircle className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-700 max-w-[150px] truncate">
                    {user.email}
                  </span>
                </div>
              )}
              
              {/* Icône panier */}
              <button
                onClick={() => {
                  // Si on est en mode édition, on sauvegarde avant d'aller au panier
                  if (editingFormatIndex !== null && currentPhotos.length > 0) {
                    handleAddToCart()
                  }
                  setCurrentStep(5)
                }}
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
          
          {/* Icônes de progression */}
          <div className="hidden md:flex items-center justify-center mt-4 space-x-2">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              const isActive = step.id === currentStep
              const isCompleted = step.id < currentStep
              
              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => {
                      if (step.id < currentStep || (step.id === 5 && cart.length > 0)) {
                        // Si on est en mode édition et qu'on va au panier, sauvegarder
                        if (step.id === 5 && editingFormatIndex !== null && currentPhotos.length > 0) {
                          handleAddToCart()
                        }
                        setCurrentStep(step.id)
                      }
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-orange-100 text-orange-600'
                        : isCompleted
                        ? 'bg-green-50 text-green-600 hover:bg-green-100'
                        : 'bg-gray-50 text-gray-400'
                    } ${
                      (step.id < currentStep || (step.id === 5 && cart.length > 0)) ? 'cursor-pointer' : 'cursor-not-allowed'
                    }`}
                    disabled={!(step.id < currentStep || (step.id === 5 && cart.length > 0))}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{step.title}</span>
                    {isCompleted && <CheckCircle className="w-4 h-4 ml-1" />}
                  </button>
                  {index < STEPS.length - 1 && (
                    <ChevronRight className="w-4 h-4 mx-1 text-gray-300" />
                  )}
                </div>
              )
            })}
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
            onAddPhoto={() => setCurrentStep(2)}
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
            onContinueShopping={() => {
              // Réinitialiser l'état lors du retour au shopping depuis le panier
              setCurrentFormat(null)
              setCurrentPhotos([])
              setEditingFormatIndex(null)
              setCurrentStep(1)
            }}
            onEditFormat={handleEditFormat}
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
      
      {/* Modal d'authentification */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setShowAuthModal(false)
          // Sauvegarder automatiquement après connexion
          setTimeout(() => {
            // Si on a des photos en cours, les ajouter au panier d'abord
            if (currentPhotos.length > 0 && currentFormat) {
              handleAddToCart()
            }
            // Puis sauvegarder le panier
            if (cart.length > 0 || currentPhotos.length > 0) {
              handleSaveCart()
              toast.success('Connecté ! Votre panier est sauvegardé automatiquement.')
            } else {
              toast.success('Connecté avec succès !')
            }
          }, 500)
        }}
        message="Connectez-vous pour sauvegarder votre panier et le retrouver plus tard"
      />
    </div>
  )
}