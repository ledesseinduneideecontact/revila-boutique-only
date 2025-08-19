'use client'

import { useState, useEffect } from 'react'
import { CreditCard, Lock, CheckCircle } from 'lucide-react'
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
}

function PaymentForm({ cart, frameSelection, customerInfo, total }: StepPaymentProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      
      // Ajouter le montant total calculé
      formData.append('total', total.toString())
      
      // Ajouter les sélections de cadres
      if (frameSelection) {
        formData.append('frameSelection', JSON.stringify(frameSelection))
      }
      
      // Ajouter les items du panier
      cart.forEach((format, formatIndex) => {
        format.photos.forEach((photo, photoIndex) => {
          const key = `items[${formatIndex}_${photoIndex}]`
          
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

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création de la commande')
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

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg font-semibold">Total à payer</span>
              <span className="text-2xl font-bold text-orange-600">{total.toFixed(2)}€</span>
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
            {isProcessing ? 'Traitement en cours...' : `Payer ${total.toFixed(2)}€`}
          </Button>

          <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
            <Lock className="w-4 h-4" />
            <span>Paiement 100% sécurisé par Stripe</span>
          </div>
        </div>
      </div>

      {/* Informations supplémentaires */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-semibold mb-1">Garanties REVIVE :</p>
            <ul className="space-y-1">
              <li>✓ Photos imprimées en haute qualité</li>
              <li>✓ Puce NFC intégrée et testée</li>
              <li>✓ Livraison suivie sous 5-7 jours</li>
              <li>✓ Service client disponible</li>
            </ul>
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