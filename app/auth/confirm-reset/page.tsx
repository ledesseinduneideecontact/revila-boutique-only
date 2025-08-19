'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Key, Loader2, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function ConfirmResetPage() {
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const supabase = createClient()
  const emailParam = searchParams.get('email')
  const tokenParam = searchParams.get('token')
  const typeParam = searchParams.get('type')

  useEffect(() => {
    // Si on a un token dans l'URL, le pré-remplir
    if (tokenParam) {
      setToken(tokenParam)
    }
  }, [tokenParam])

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!token || token.length !== 6) {
      setError('Veuillez entrer le code à 6 chiffres reçu par email')
      return
    }

    if (!emailParam) {
      setError('Email manquant. Veuillez demander un nouveau lien.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Vérifier le token OTP
      const { data, error } = await supabase.auth.verifyOtp({
        email: emailParam,
        token: token,
        type: 'recovery'
      })

      if (error) {
        if (error.message.includes('expired')) {
          setError('Le code a expiré. Veuillez demander un nouveau code.')
        } else {
          setError('Code invalide. Vérifiez et réessayez.')
        }
        console.error('OTP verification error:', error)
      } else if (data.session) {
        setSuccess(true)
        toast.success('Code vérifié ! Redirection...')
        
        // Rediriger vers la page de changement de mot de passe
        setTimeout(() => {
          router.push('/auth/reset-password')
        }, 1500)
      }
    } catch (err: any) {
      setError('Une erreur est survenue. Veuillez réessayer.')
      console.error('Erreur verification OTP:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fonction pour confirmer directement si on a tous les paramètres
  const handleDirectConfirm = async () => {
    if (tokenParam && emailParam && typeParam === 'recovery') {
      setLoading(true)
      
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: emailParam,
          token: tokenParam,
          type: 'recovery'
        })

        if (!error && data.session) {
          setSuccess(true)
          toast.success('Authentification réussie ! Redirection...')
          setTimeout(() => {
            router.push('/auth/reset-password')
          }, 1500)
        } else {
          // Si échec, afficher le formulaire manuel
          setError('Le lien a expiré ou est invalide. Entrez le code manuellement.')
        }
      } catch (err) {
        setError('Erreur de vérification. Entrez le code manuellement.')
      } finally {
        setLoading(false)
      }
    }
  }

  // Essayer la confirmation directe au chargement
  useEffect(() => {
    if (tokenParam && emailParam && typeParam === 'recovery') {
      handleDirectConfirm()
    }
  }, [])

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Code vérifié !</h2>
          <p className="text-gray-600">
            Redirection vers la page de changement de mot de passe...
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8">
        <div className="text-center mb-6">
          <Key className="w-12 h-12 text-orange-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">
            Vérification du code
          </h1>
          <p className="text-gray-600 mt-2">
            Entrez le code à 6 chiffres reçu par email
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleVerifyToken} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token">Code de vérification</Label>
            <Input
              id="token"
              type="text"
              placeholder="123456"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="text-center text-2xl font-mono tracking-widest"
              maxLength={6}
              pattern="[0-9]{6}"
              required
              autoFocus
            />
            <p className="text-xs text-gray-500 text-center">
              Le code se trouve dans votre email
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-orange-500 hover:bg-orange-600"
            disabled={loading || token.length !== 6}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Vérification...
              </>
            ) : (
              'Vérifier le code'
            )}
          </Button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <button
            onClick={() => router.push('/commander')}
            className="text-sm text-gray-600 hover:text-gray-700 underline block"
          >
            Retour à l'accueil
          </button>
          <button
            onClick={() => {
              router.push('/commander')
              toast.info('Cliquez sur "Mot de passe oublié" pour recevoir un nouveau code')
            }}
            className="text-sm text-orange-600 hover:text-orange-700 underline block"
          >
            Demander un nouveau code
          </button>
        </div>
      </Card>
    </div>
  )
}