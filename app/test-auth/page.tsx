'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/supabase/auth-context'
import AuthModal from '@/components/auth/AuthModal'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { User, LogIn, LogOut, Save, ShoppingCart, Package } from 'lucide-react'
import { toast } from 'sonner'

export default function TestAuthPage() {
  const { user, signOut } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)

  const testSaveCart = async () => {
    if (!user) {
      toast.error('Vous devez être connecté pour tester la sauvegarde')
      return
    }

    try {
      const testCartData = {
        items: [
          {
            format: '10x15',
            withFrame: true,
            quantity: 2,
            photoUrl: 'https://test.com/photo1.jpg',
            message: 'Message de test',
            signature: 'Jean',
            price: 27.50
          }
        ],
        totalAmount: 61.50,
        wizardState: { currentStep: 3 },
        format: '10x15',
        shipping: { hasFramedPhotos: true, giftCount: 0 }
      }

      const response = await fetch('/api/cart/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartData: testCartData })
      })

      const result = await response.json()
      setTestResult(result)
      
      if (response.ok) {
        toast.success('Test de sauvegarde réussi!')
      } else {
        toast.error('Erreur lors du test de sauvegarde')
      }
    } catch (error) {
      console.error('Erreur test:', error)
      toast.error('Erreur lors du test')
    }
  }

  const testLoadCart = async () => {
    if (!user) {
      toast.error('Vous devez être connecté pour tester le chargement')
      return
    }

    try {
      const response = await fetch('/api/cart/save')
      const result = await response.json()
      setTestResult(result)
      
      if (response.ok && result.savedCart) {
        toast.success('Panier chargé avec succès!')
      } else {
        toast.info('Aucun panier sauvegardé trouvé')
      }
    } catch (error) {
      console.error('Erreur test:', error)
      toast.error('Erreur lors du test')
    }
  }

  const testOrderHistory = async () => {
    if (!user) {
      toast.error('Vous devez être connecté pour tester l\'historique')
      return
    }

    try {
      const response = await fetch('/api/user/order-history')
      const result = await response.json()
      setTestResult(result)
      
      if (response.ok) {
        toast.success(`${result.totalOrders} commande(s) trouvée(s)`)
      } else {
        toast.error('Erreur lors de la récupération de l\'historique')
      }
    } catch (error) {
      console.error('Erreur test:', error)
      toast.error('Erreur lors du test')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Test du Système d'Authentification</h1>
        
        {/* État de connexion */}
        <Card className="p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${user ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <div>
                <p className="font-semibold">État de connexion</p>
                <p className="text-sm text-gray-600">
                  {user ? `Connecté: ${user.email}` : 'Non connecté'}
                </p>
              </div>
            </div>
            {user ? (
              <Button 
                variant="outline"
                onClick={signOut}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            ) : (
              <Button 
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white"
              >
                <LogIn className="w-4 h-4" />
                Se connecter
              </Button>
            )}
          </div>
        </Card>

        {/* Tests disponibles */}
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Tests disponibles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={testSaveCart}
              disabled={!user}
              className="flex items-center gap-2"
              variant="outline"
            >
              <Save className="w-4 h-4" />
              Tester sauvegarde panier
            </Button>
            
            <Button
              onClick={testLoadCart}
              disabled={!user}
              className="flex items-center gap-2"
              variant="outline"
            >
              <ShoppingCart className="w-4 h-4" />
              Tester chargement panier
            </Button>
            
            <Button
              onClick={testOrderHistory}
              disabled={!user}
              className="flex items-center gap-2"
              variant="outline"
            >
              <Package className="w-4 h-4" />
              Tester historique
            </Button>
          </div>
        </Card>

        {/* Résultats des tests */}
        {testResult && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Résultat du test</h2>
            <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </Card>
        )}

        {/* Liens utiles */}
        <Card className="p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Liens utiles</h2>
          <div className="flex gap-4">
            <Button
              variant="link"
              onClick={() => window.location.href = '/commander'}
              className="text-orange-600"
            >
              → Commander
            </Button>
            <Button
              variant="link"
              onClick={() => window.location.href = '/profile'}
              className="text-orange-600"
            >
              → Mon Profil
            </Button>
          </div>
        </Card>
      </div>

      {/* Modal d'authentification */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setShowAuthModal(false)
          toast.success('Connexion réussie!')
        }}
      />
    </div>
  )
}