'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function ConfirmationContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order') || searchParams.get('orderId') // Support both params
  const isValidated = searchParams.get('validated') === 'true'
  const [orderNumber, setOrderNumber] = useState<string>('')
  const [webhookSent, setWebhookSent] = useState(false)

  useEffect(() => {
    if (orderId) {
      // Récupérer le vrai numéro de commande depuis l'API
      fetch(`/api/orders/${orderId}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.order_number) {
            setOrderNumber(data.order_number)
            
            // 🔒 Utiliser la route de confirmation sécurisée (avec déduplication)
            if (!webhookSent) {
              console.log('🔗 Déclenchement webhook sécurisé via /api/orders/confirm pour:', orderId)
              
              fetch('/api/orders/confirm', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  orderId: orderId
                })
              })
              .then(response => response.json())
              .then(result => {
                if (result.n8nTriggered) {
                  console.log('✅ Webhook N8N envoyé avec succès via route sécurisée')
                  console.log(`   Première fois: ${result.isFirstTime}`)
                  setWebhookSent(true)
                } else if (result.duplicate) {
                  console.log('ℹ️  Webhook déjà traité (dédupliqué)')
                  setWebhookSent(true)
                } else {
                  console.warn('⚠️ Webhook N8N a échoué via route sécurisée')
                }
              })
              .catch(error => {
                console.error('❌ Erreur route de confirmation sécurisée:', error)
              })
            }
          }
        })
        .catch(err => {
          console.error('Erreur lors de la récupération du numéro de commande:', err)
          // Fallback en cas d'erreur
          setOrderNumber('REV-ERROR')
        })
    }
  }, [orderId, webhookSent])

  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <Card className="text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-3xl">
            {isValidated ? 'Commande validée !' : 'Commande confirmée !'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-lg">
            {isValidated 
              ? 'Votre commande a été validée avec succès. Vos photos magiques sont en cours de préparation.'
              : 'Merci pour votre commande. Vos photos magiques sont en cours de préparation.'
            }
          </p>
          
          {orderNumber && (
            <div className="bg-gray-50 p-4 rounded-medium">
              <p className="text-sm text-gray-600">Numéro de commande</p>
              <p className="text-xl font-bold">{orderNumber}</p>
            </div>
          )}

          <div className="space-y-4">
            <p className="text-gray-700">
              Vous recevrez un email de confirmation avec les détails de votre commande.
            </p>
            <p className="text-gray-700">
              Vos photos magiques seront livrées dans un délai de 5 à 7 jours ouvrés.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <Button asChild variant="outline">
              <Link href="/">Retour à l'accueil</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/commander">Nouvelle commande</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Confirmation() {
  useEffect(() => {
    sessionStorage.removeItem('commanderConfig');
  }, []);
  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white py-6 shadow-sm">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center tracking-wide">REVIVE</h1>
        </div>
      </header>

      <Suspense fallback={
        <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
          <div>Chargement...</div>
        </div>
      }>
        <ConfirmationContent />
      </Suspense>
    </div>
  )
}