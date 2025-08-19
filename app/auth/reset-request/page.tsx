'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Mail, ArrowLeft, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function ResetRequestPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`
      })

      if (error) {
        // Même si erreur, l'email est souvent envoyé
        if (error.message.includes('Error sending')) {
          setSuccess(true)
        } else {
          setError(error.message)
        }
      } else {
        setSuccess(true)
      }
    } catch (err: any) {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8">
          <div className="text-center">
            <Mail className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Email envoyé !</h2>
            <div className="space-y-4 text-left">
              <Alert className="border-orange-200 bg-orange-50">
                <AlertDescription className="text-sm">
                  <strong>Instructions :</strong><br/>
                  1. Vérifiez votre boîte de réception (et les spams)<br/>
                  2. Cliquez sur le lien dans l\'email<br/>
                  3. Vous pourrez alors changer votre mot de passe
                </AlertDescription>
              </Alert>
              <Alert className="border-blue-200 bg-blue-50">
                <AlertDescription className="text-sm">
                  <strong>Problème avec le lien ?</strong><br/>
                  Si le lien ne fonctionne pas, essayez :<br/>
                  • Copier/coller l\'URL au lieu de cliquer<br/>
                  • Demander un nouveau lien (attendre 60 secondes)<br/>
                  • Utiliser la connexion normale si vous connaissez votre mot de passe
                </AlertDescription>
              </Alert>
            </div>
            <Button
              onClick={() => router.push('/commander')}
              className="mt-6 w-full"
              variant="outline"
            >
              Retour à l\'accueil
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8">
        <button
          onClick={() => router.push('/commander')}
          className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Retour
        </button>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Réinitialiser le mot de passe
          </h1>
          <p className="text-gray-600 mt-2">
            Entrez votre email pour recevoir un lien de réinitialisation
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleResetRequest} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
                autoFocus
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-orange-500 hover:bg-orange-600"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Envoi en cours...
              </>
            ) : (
              'Envoyer le lien de réinitialisation'
            )}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-sm text-gray-600">
            Vous vous souvenez de votre mot de passe ?
          </p>
          <Button
            onClick={() => router.push('/test-auth')}
            variant="link"
            className="text-orange-600"
          >
            Se connecter
          </Button>
        </div>
      </Card>
    </div>
  )
}