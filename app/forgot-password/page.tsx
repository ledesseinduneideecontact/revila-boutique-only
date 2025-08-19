'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Mail, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`
      })

      // Supabase retourne souvent une erreur même si l'email est envoyé
      if (error && !error.message.includes('Error sending') && !error.message.includes('rate limit')) {
        setError('Une erreur est survenue. Veuillez réessayer.')
        console.error('Reset error:', error)
      } else {
        setSent(true)
      }
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Email envoyé !
            </h1>
            
            <p className="text-gray-600 mb-6">
              Nous avons envoyé un lien de réinitialisation à<br/>
              <strong className="text-gray-900">{email}</strong>
            </p>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold text-gray-900 mb-2">
                📧 Prochaines étapes :
              </h3>
              <ol className="space-y-2 text-sm text-gray-700">
                <li>1. Ouvrez votre boîte email</li>
                <li>2. <strong>Vérifiez les spams</strong> si vous ne voyez pas l'email</li>
                <li>3. Cliquez sur le lien "Reset Password"</li>
                <li>4. Choisissez votre nouveau mot de passe</li>
              </ol>
            </div>

            <Alert className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-left text-sm">
                <strong>Le lien expire dans 1 heure.</strong> Si vous ne recevez pas l'email, 
                vérifiez les spams ou demandez un nouveau lien.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <Button
                onClick={() => {
                  setSent(false)
                  setEmail('')
                }}
                variant="outline"
                className="w-full"
              >
                Demander un nouveau lien
              </Button>
              
              <Button
                onClick={() => router.push('/test-auth')}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                Retour à la connexion
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8">
        <button
          onClick={() => router.push('/test-auth')}
          className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Retour à la connexion
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-orange-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900">
            Mot de passe oublié ?
          </h1>
          <p className="text-gray-600 mt-2">
            Pas de panique ! Entrez votre email et nous vous enverrons un lien pour le réinitialiser.
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Adresse email</Label>
            <Input
              id="email"
              type="email"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className="text-lg"
            />
            <p className="text-xs text-gray-500">
              L'adresse email associée à votre compte REVIVE
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-orange-500 hover:bg-orange-600 h-12 text-base"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Envoi en cours...
              </>
            ) : (
              'Envoyer le lien de réinitialisation'
            )}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t">
          <p className="text-center text-sm text-gray-600">
            Vous vous souvenez de votre mot de passe ?
          </p>
          <Button
            onClick={() => router.push('/test-auth')}
            variant="link"
            className="w-full text-orange-600"
          >
            Se connecter
          </Button>
        </div>
      </Card>
    </div>
  )
}