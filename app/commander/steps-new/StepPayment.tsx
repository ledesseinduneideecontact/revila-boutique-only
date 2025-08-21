'use client'

import { useState, useEffect } from 'react'
import { CreditCard, Lock, CheckCircle, Shield, Truck, ArrowLeft, Tag, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import type { CartFormat } from '../CommanderWizardNew'
import type { FrameSelection } from './StepOptions'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface StepPaymentProps {
  cart: CartFormat[]
  frameSelection?: FrameSelection
  customerInfo: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    postalCode: string
    city: string
  }
  total: number
  onBack?: () => void
}

function PaymentForm({ cart, frameSelection, customerInfo, total, onBack }: StepPaymentProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [promoCode, setPromoCode] = useState('')
  const [isPromoValid, setIsPromoValid] = useState<boolean | null>(null)
  const [promoDiscount, setPromoDiscount] = useState(0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) return

    setIsProcessing(true)
    setError(null)

    try {
      // Créer la commande et obtenir le clientSecret
      const formData = new FormData()
      
      // Ajouter les informations client
      formData.append('customerInfo', JSON.stringify(customerInfo))
      
      // Ajouter le montant total calculé avec réduction
      formData.append('total', (total - promoDiscount).toString())
      if (promoCode && isPromoValid) {
        formData.append('promoCode', promoCode)
        formData.append('promoDiscount', promoDiscount.toString())
      }
      
      // Ajouter les sélections de cadres
      if (frameSelection) {
        formData.append('frameSelection', JSON.stringify(frameSelection))
      }
      
      // Ajouter les items du panier
      console.log('📦 Cart content before sending:', cart)
      cart.forEach((format, formatIndex) => {
        format.photos.forEach((photo, photoIndex) => {
          const key = `items[${formatIndex}_${photoIndex}]`
          
          console.log(`📸 Processing item ${key}:`, {
            hasPhotoFile: !!photo.photoFile,
            hasVideoFile: !!photo.videoFile,
            photoFileSize: photo.photoFile?.size,
            videoFileSize: photo.videoFile?.size
          })
          
          if (photo.photoFile) {
            formData.append(`${key}[photo]`, photo.photoFile)
          }
          if (photo.videoFile) {
            formData.append(`${key}[video]`, photo.videoFile)
          }
          
          formData.append(`${key}[format]`, format.format)
          formData.append(`${key}[withFrame]`, photo.withFrame.toString())
          formData.append(`${key}[quantity]`, photo.quantity.toString())
          formData.append(`${key}[message]`, photo.message || '')
          formData.append(`${key}[signature]`, photo.signature || '')
          formData.append(`${key}[isGift]`, photo.isGift.toString())
          
          if (photo.isGift) {
            formData.append(`${key}[giftFirstName]`, photo.giftFirstName || '')
            formData.append(`${key}[giftLastName]`, photo.giftLastName || '')
            formData.append(`${key}[giftAddress]`, photo.giftAddress || '')
            formData.append(`${key}[giftPostalCode]`, photo.giftPostalCode || '')
            formData.append(`${key}[giftCity]`, photo.giftCity || '')
          }
        })
      })

      const response = await fetch('/api/orders/create-with-payment', {
        method: 'POST',
        body: formData
      })

      let data
      try {
        data = await response.json()
      } catch (e) {
        console.error('❌ Failed to parse response as JSON')
        data = { error: 'Erreur serveur - réponse invalide' }
      }
      
      console.log('📡 API Response:', {
        ok: response.ok,
        status: response.status,
        data: data
      })

      if (!response.ok) {
        console.error('❌ API Error details:', data)
        const errorMessage = data?.details || data?.error || `Erreur ${response.status}: ${response.statusText}`
        throw new Error(errorMessage)
      }

      // Confirmer le paiement
      const cardElement = elements.getElement(CardElement)
      if (!cardElement) throw new Error('Élément de carte non trouvé')

      const { error: stripeError } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: `${customerInfo.firstName} ${customerInfo.lastName}`,
            email: customerInfo.email,
            phone: customerInfo.phone,
            address: {
              line1: customerInfo.address,
              postal_code: customerInfo.postalCode,
              city: customerInfo.city,
              country: 'FR'
            }
          }
        }
      })

      if (stripeError) {
        throw new Error(stripeError.message)
      }

      // Rediriger vers la page de confirmation
      window.location.href = `/confirmation?orderId=${data.orderId}`

    } catch (err: any) {
      console.error('Erreur de paiement:', err)
      setError(err.message || 'Une erreur est survenue lors du paiement')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Bouton Retour */}
      {onBack && (
        <Button
          type="button"
          onClick={onBack}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux informations
        </Button>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard className="w-6 h-6 text-orange-500" />
          <h2 className="text-xl font-semibold">Paiement sécurisé</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Informations de carte
            </label>
            <div className="p-3 border border-gray-300 rounded-lg">
              <CardElement 
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Section Code Promo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Code promo ou parrainage (optionnel)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value.toUpperCase())
                    setIsPromoValid(null)
                    setPromoDiscount(0)
                  }}
                  placeholder="CODE2025"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <Button
                type="button"
                onClick={() => {
                  // Simulation de validation du code promo
                  if (promoCode) {
                    // Codes de test
                    if (promoCode === 'REVIVE10') {
                      setIsPromoValid(true)
                      setPromoDiscount(total * 0.10) // 10% de réduction
                    } else if (promoCode === 'PARRAIN20') {
                      setIsPromoValid(true)
                      setPromoDiscount(total * 0.20) // 20% de réduction
                    } else if (promoCode === 'NOEL2025') {
                      setIsPromoValid(true)
                      setPromoDiscount(5) // 5€ de réduction
                    } else {
                      setIsPromoValid(false)
                      setPromoDiscount(0)
                    }
                  }
                }}
                variant="outline"
                className="px-4"
                disabled={!promoCode || isProcessing}
              >
                Appliquer
              </Button>
            </div>
            {isPromoValid === true && (
              <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                <Check className="w-3 h-3" />
                Code promo appliqué ! Vous économisez {promoDiscount.toFixed(2)}€
              </p>
            )}
            {isPromoValid === false && (
              <p className="text-sm text-red-600 mt-1">
                Code promo invalide ou expiré
              </p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4">
            {promoDiscount > 0 && (
              <div className="space-y-2 mb-3 pb-3 border-b border-gray-200">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Sous-total</span>
                  <span className="text-gray-800">{total.toFixed(2)}€</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-green-600 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Réduction ({promoCode})
                  </span>
                  <span className="text-green-600">-{promoDiscount.toFixed(2)}€</span>
                </div>
              </div>
            )}
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg font-semibold">Total à payer</span>
              <div className="text-right">
                {promoDiscount > 0 && (
                  <span className="text-sm text-gray-400 line-through block">{total.toFixed(2)}€</span>
                )}
                <span className="text-2xl font-bold text-orange-600">{(total - promoDiscount).toFixed(2)}€</span>
              </div>
            </div>
            <p className="text-xs text-gray-600">
              Inclut la TVA et les frais de livraison
            </p>
          </div>

          <Button
            type="submit"
            disabled={!stripe || isProcessing}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-6 text-lg"
          >
            {isProcessing ? 'Traitement en cours...' : `Payer ${(total - promoDiscount).toFixed(2)}€`}
          </Button>

          <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
            <Lock className="w-4 h-4" />
            <span>Paiement 100% sécurisé par Stripe</span>
          </div>
        </div>
      </div>

      {/* Garanties simplifiées */}
      <div className="bg-gray-50 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium">Livraison 5-7 jours ouvrés</span>
          </div>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Fabriqué en France 🇫🇷</span>
        </div>

        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-gray-600" />
          <span className="text-sm font-medium">Paiement sécurisé par Stripe</span>
          <div className="flex gap-2 ml-auto">
            {/* Icônes Mastercard et Visa */}
            <svg className="h-8 w-auto" viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="48" height="32" rx="4" fill="#F5F5F5"/>
              <circle cx="19" cy="16" r="8" fill="#EB001B"/>
              <circle cx="29" cy="16" r="8" fill="#F79E1B" fillOpacity="0.8"/>
            </svg>
            <svg className="h-8 w-auto" viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="48" height="32" rx="4" fill="#1A1F71"/>
              <path d="M20 11L17 21H14L17 11H20Z" fill="white"/>
              <path d="M30 11L27 18L24 11H21L25 21H29L33 11H30Z" fill="white"/>
            </svg>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-gray-600" />
          <span className="text-sm font-medium">Qualité premium</span>
        </div>
      </div>

      {/* Badges de confiance */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="text-center space-y-3">
          <p className="text-sm font-semibold text-gray-700">Ils nous font confiance</p>
          <div className="flex justify-center items-center gap-6">
            <div className="text-xs text-gray-600">
              <div className="font-bold text-lg">🔒</div>
              <div>SSL Sécurisé</div>
            </div>
            <div className="text-xs text-gray-600">
              <div className="font-bold text-lg">💳</div>
              <div>Stripe Verified</div>
            </div>
            <div className="text-xs text-gray-600">
              <div className="font-bold text-lg">⭐</div>
              <div>4.8/5 Avis clients</div>
            </div>
            <div className="text-xs text-gray-600">
              <div className="font-bold text-lg">🇫🇷</div>
              <div>Fabriqué en France</div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

export default function StepPayment(props: StepPaymentProps) {
  return (
    <div className="max-w-2xl mx-auto">
      <Elements stripe={stripePromise}>
        <PaymentForm {...props} />
      </Elements>
    </div>
  )
}