'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// Créer des fichiers de test avec les bons types MIME
const createTestPhotoFile = () => {
  // Créer un canvas pour générer une vraie image
  const canvas = document.createElement('canvas')
  canvas.width = 100
  canvas.height = 100
  const ctx = canvas.getContext('2d')!
  
  // Dessiner quelque chose
  ctx.fillStyle = '#FF6B6B'
  ctx.fillRect(0, 0, 100, 100)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '16px Arial'
  ctx.fillText('TEST', 30, 55)
  
  // Convertir en blob puis en File
  return new Promise<File>((resolve) => {
    canvas.toBlob((blob) => {
      resolve(new File([blob!], 'test-photo.jpg', { type: 'image/jpeg' }))
    }, 'image/jpeg', 0.8)
  })
}

const createTestVideoFile = () => {
  // Créer un fichier vidéo minimal (header MP4)
  const mp4Header = new Uint8Array([
    0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, // ftyp box
    0x69, 0x73, 0x6F, 0x6D, 0x00, 0x00, 0x02, 0x00,
    0x69, 0x73, 0x6F, 0x6D, 0x69, 0x73, 0x6F, 0x32,
    0x6D, 0x70, 0x34, 0x31, 0x00, 0x00, 0x00, 0x08
  ])
  return new File([mp4Header], 'test-video.mp4', { type: 'video/mp4' })
}

// Simuler des données de test
let testCartItems: any[] = []

const testCustomerInfo = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  phone: '0123456789',
  address: '123 Rue du Test',
  postalCode: '75001',
  city: 'Paris',
  country: 'France'
}

export default function TestCheckout() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const testPaymentFlow = async () => {
    setLoading(true)
    setResult(null)

    try {
      // Créer des fichiers de test avec les bons types MIME
      const photoFile = await createTestPhotoFile()
      const videoFile = createTestVideoFile()

      const testCartItemsWithFiles = [
        {
          id: '1',
          photoFile: photoFile,
          videoFile: videoFile,
          photoPreview: URL.createObjectURL(photoFile),
          videoPreview: URL.createObjectURL(videoFile),
          message: 'Message de test automatique',
          signature: 'Signature test'
        }
      ]

      // Simuler les données dans le sessionStorage
      sessionStorage.setItem('cartItems', JSON.stringify(testCartItemsWithFiles))
      sessionStorage.setItem('customerInfo', JSON.stringify(testCustomerInfo))

      // Rediriger vers la page de paiement
      window.location.href = '/panier'
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const testAPIDirectly = async () => {
    setLoading(true)
    setResult(null)

    try {
      // Tester l'API de paiement rapide
      const response = await fetch('/api/test-payment-quick', {
        method: 'POST'
      })
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-white py-6 shadow-sm">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center tracking-wide">REVIVE - Test Checkout</h1>
        </div>
      </header>

      <div className="container mx-auto max-w-2xl px-4 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>🧪 Test du système de paiement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Choisissez un test à effectuer :
            </p>
            
            <div className="grid gap-4">
              <Button
                onClick={testPaymentFlow}
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? 'Test en cours...' : '🎯 Test Frontend (avec Stripe.js)'}
              </Button>
              <p className="text-xs text-gray-500">
                Teste le formulaire de paiement complet avec détection de bloqueur
              </p>

              <Button
                onClick={testAPIDirectly}
                disabled={loading}
                variant="outline"
                className="w-full"
                size="lg"
              >
                {loading ? 'Test en cours...' : '⚙️ Test Backend (API directe)'}
              </Button>
              <p className="text-xs text-gray-500">
                Teste l'API de paiement directement sans interface utilisateur
              </p>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card>
            <CardHeader>
              <CardTitle>
                {result.success ? '✅ Résultat du test' : '❌ Erreur du test'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-medium text-blue-800 mb-2">📋 Informations de test</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>Carte test Stripe :</strong> 4242 4242 4242 4242</li>
              <li>• <strong>Date d'expiration :</strong> N'importe quelle date future</li>
              <li>• <strong>CVC :</strong> N'importe quel code à 3 chiffres</li>
              <li>• <strong>Nom :</strong> N'importe quel nom</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}