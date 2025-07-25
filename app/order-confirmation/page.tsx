'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

interface OrderData {
  order_number: string
  total_amount: number
  customer_name: string
  items_count: number
}

export default function OrderConfirmationPage() {
  const searchParams = useSearchParams()
  const [orderData, setOrderData] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [webhookSent, setWebhookSent] = useState(false)

  useEffect(() => {
    const processPayment = async () => {
      try {
        const sessionId = searchParams.get('session_id')
        
        if (!sessionId) {
          throw new Error('Session ID manquant dans l\'URL')
        }

        console.log('🔍 Processing payment confirmation for session:', sessionId)

        // Étape 1: Récupérer les données de la session Stripe
        const stripeResponse = await fetch(`/api/stripe/session/${sessionId}`)
        if (!stripeResponse.ok) {
          throw new Error('Erreur lors de la récupération de la session Stripe')
        }

        const stripeData = await stripeResponse.json()
        const paymentIntentId = stripeData.payment_intent

        if (!paymentIntentId) {
          throw new Error('Payment Intent ID non trouvé dans la session')
        }

        console.log('💳 Payment Intent ID:', paymentIntentId)

        // Étape 2: Récupérer les données de la commande depuis Supabase
        const orderResponse = await fetch(`/api/orders/by-payment-intent/${paymentIntentId}`)
        if (!orderResponse.ok) {
          throw new Error('Commande non trouvée')
        }

        const orderData = await orderResponse.json()
        console.log('📦 Order data:', orderData)

        setOrderData({
          order_number: orderData.order_number,
          total_amount: orderData.total_amount,
          customer_name: `${orderData.customers.first_name} ${orderData.customers.last_name}`,
          items_count: orderData.order_items?.length || 0
        })

        // Étape 3: Envoyer le webhook N8N avec order_number
        const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL
        if (webhookUrl) {
          try {
            console.log('🔗 Sending webhook to N8N:', { order_number: orderData.order_number })
            
            const webhookResponse = await fetch(webhookUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                order_number: orderData.order_number
              })
            })

            if (webhookResponse.ok) {
              console.log('✅ Webhook N8N envoyé avec succès')
              setWebhookSent(true)
            } else {
              console.warn('⚠️ Webhook N8N a échoué:', webhookResponse.status)
            }
          } catch (webhookError) {
            console.error('❌ Erreur webhook N8N:', webhookError)
          }
        } else {
          console.warn('⚠️ URL webhook N8N non configurée')
        }

      } catch (error) {
        console.error('Error processing payment confirmation:', error)
        setError(error instanceof Error ? error.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    processPayment()
  }, [searchParams])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg font-medium text-gray-900">
            Confirmation de votre commande en cours...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow p-6">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">❌</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Erreur de confirmation
            </h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.href = '/commander'}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded"
            >
              Retourner à la commande
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">🔍</div>
          <p className="text-lg text-gray-600">Commande non trouvée</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header Success */}
          <div className="text-center mb-8">
            <div className="text-green-500 text-6xl mb-4">✅</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Commande confirmée !
            </h1>
            <p className="text-lg text-gray-600">
              Merci pour votre commande, elle est en cours de traitement.
            </p>
          </div>

          {/* Order Details */}
          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Détails de la commande
            </h2>
            
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Numéro de commande :</span>
                <span className="font-mono text-lg font-bold text-blue-600">
                  {orderData.order_number}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Client :</span>
                <span className="font-medium">{orderData.customer_name}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Nombre d'articles :</span>
                <span className="font-medium">{orderData.items_count}</span>
              </div>
              
              <div className="flex justify-between text-lg">
                <span className="font-semibold text-gray-900">Total payé :</span>
                <span className="font-bold text-green-600">
                  {orderData.total_amount.toFixed(2)} €
                </span>
              </div>
            </div>
          </div>

          {/* Webhook Status */}
          <div className="border-t border-gray-200 pt-6 mt-6">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-600">Status de traitement :</span>
              <div className="flex items-center">
                {webhookSent ? (
                  <>
                    <span className="text-green-500 mr-2">✅</span>
                    <span className="text-green-600 font-medium">Envoyé à la production</span>
                  </>
                ) : (
                  <>
                    <span className="text-yellow-500 mr-2">⏳</span>
                    <span className="text-yellow-600 font-medium">En attente</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="border-t border-gray-200 pt-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Prochaines étapes
            </h3>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">📧</span>
                Vous recevrez un email de confirmation sous peu
              </li>
              <li className="flex items-start">
                <span className="text-purple-500 mr-2">🏭</span>
                Votre commande sera traitée dans les prochaines 24h
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">📦</span>
                Expédition prévue sous 3-5 jours ouvrés
              </li>
            </ul>
          </div>

          {/* Action Button */}
          <div className="text-center mt-8">
            <button
              onClick={() => window.location.href = '/'}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}