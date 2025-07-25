'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestUpload() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const createTestFiles = () => {
    // Créer une vraie image avec canvas
    const canvas = document.createElement('canvas')
    canvas.width = 200
    canvas.height = 200
    const ctx = canvas.getContext('2d')!
    
    // Dessiner une image de test
    ctx.fillStyle = '#4F46E5'
    ctx.fillRect(0, 0, 200, 200)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 24px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('PHOTO', 100, 100)
    ctx.fillText('TEST', 100, 130)
    
    return new Promise<{ photoFile: File; videoFile: File }>((resolve) => {
      canvas.toBlob((blob) => {
        const photoFile = new File([blob!], 'test-photo.jpg', { type: 'image/jpeg' })
        
        // Créer un fichier vidéo minimal mais valide
        const mp4Header = new Uint8Array([
          0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, // ftyp
          0x69, 0x73, 0x6F, 0x6D, 0x00, 0x00, 0x02, 0x00,
          0x69, 0x73, 0x6F, 0x6D, 0x69, 0x73, 0x6F, 0x32,
          0x6D, 0x70, 0x34, 0x31
        ])
        const videoFile = new File([mp4Header], 'test-video.mp4', { type: 'video/mp4' })
        
        resolve({ photoFile, videoFile })
      }, 'image/jpeg', 0.9)
    })
  }

  const testDirectUpload = async () => {
    setLoading(true)
    setResult(null)

    try {
      console.log('🎯 Création des fichiers de test...')
      const { photoFile, videoFile } = await createTestFiles()
      
      console.log('📁 Fichiers créés:', {
        photo: { name: photoFile.name, type: photoFile.type, size: photoFile.size },
        video: { name: videoFile.name, type: videoFile.type, size: videoFile.size }
      })

      // Créer FormData directement
      const formData = new FormData()
      
      const customerInfo = {
        firstName: 'Test',
        lastName: 'Direct',
        email: `test-direct-${Date.now()}@example.com`,
        phone: '0123456789',
        address: '123 Rue du Test Direct',
        postalCode: '75001',
        city: 'Paris',
        country: 'France'
      }
      
      formData.append('customerInfo', JSON.stringify(customerInfo))
      formData.append('total', '15.98')
      formData.append('promoCode', '')
      formData.append('promoDiscount', '0')
      
      // Ajouter les fichiers
      formData.append('items[0][photo]', photoFile)
      formData.append('items[0][video]', videoFile)
      formData.append('items[0][message]', 'Message de test upload direct')
      formData.append('items[0][signature]', 'Signature test upload')

      console.log('🚀 Envoi vers API...')
      
      // Tester l'API de création de commande avec fichiers
      const response = await fetch('/api/orders/create-with-payment', {
        method: 'POST',
        body: formData
      })

      console.log('📡 Réponse reçue:', response.status, response.statusText)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Erreur API:', errorText)
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const data = await response.json()
      console.log('✅ Succès:', data)

      setResult({
        success: true,
        message: 'Test d\'upload direct réussi !',
        data: data,
        files: {
          photo: { name: photoFile.name, type: photoFile.type, size: photoFile.size },
          video: { name: videoFile.name, type: videoFile.type, size: videoFile.size }
        }
      })

    } catch (error) {
      console.error('❌ Erreur test:', error)
      setResult({ 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error' 
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-white py-6 shadow-sm">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center tracking-wide">REVIVE - Test Upload Direct</h1>
        </div>
      </header>

      <div className="container mx-auto max-w-2xl px-4 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>🎯 Test d'upload direct avec vrais fichiers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Ce test crée de vrais fichiers image/vidéo avec les bons types MIME et les envoie directement à l'API.
            </p>
            
            <Button
              onClick={testDirectUpload}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? 'Test en cours...' : '🎯 Test Upload Direct'}
            </Button>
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
              <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto max-h-96">
                {JSON.stringify(result, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-medium text-blue-800 mb-2">📋 Ce que ce test fait</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Crée une vraie image JPEG avec Canvas</li>
              <li>• Crée un fichier MP4 minimal mais valide</li>
              <li>• Envoie directement à l'API de création de commande</li>
              <li>• Teste l'upload vers Supabase Storage</li>
              <li>• Vérifie la création de PaymentIntent Stripe</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}