'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Mail, Lock, ArrowLeft, Loader2, Info } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function TestForgotPasswordPage() {
  const [step, setStep] = useState<'login' | 'forgot'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      toast.error('Email ou mot de passe incorrect')
    } else {
      toast.success('Connexion réussie !')
      router.push('/profile')
    }
    
    setLoading(false)
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      toast.error('Veuillez entrer votre email d\'abord')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?type=recovery`
    })

    if (error && !error.message.includes('Error sending')) {
      toast.error('Erreur lors de l\'envoi')
    } else {
      setSuccess(true)
      toast.success('Email envoyé ! Vérifiez votre boîte de réception (et les spams)')
    }
    
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8">
          <div className="text-center">
            <Mail className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Email envoyé !</h2>
            
            <Alert className="mb-4 text-left">
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Instructions :</strong>
                <ol className="mt-2 space-y-1 text-sm">
                  <li>1. Ouvrez votre boîte email</li>
                  <li>2. Cherchez l'email de REVIVE (vérifiez les spams)</li>
                  <li>3. Cliquez sur le lien dans l'email</li>
                  <li>4. Choisissez votre nouveau mot de passe</li>
                </ol>
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <Button
                onClick={() => setSuccess(false)}
                variant="outline"
                className="w-full"
              >
                Renvoyer l'email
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8">
        <button
          onClick={() => router.push('/commander')}
          className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Retour
        </button>

        {step === 'login' ? (
          <>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Connexion</h1>
              <p className="text-gray-600 mt-2">
                Connectez-vous ou réinitialisez votre mot de passe
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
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
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Mot de passe</Label>
                  <button
                    type="button"
                    onClick={() => setStep('forgot')}
                    className="text-sm text-orange-600 hover:text-orange-700 underline"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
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
                    Connexion...
                  </>
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>
          </>
        ) : (
          <>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">
                Réinitialiser le mot de passe
              </h1>
              <p className="text-gray-600 mt-2">
                Nous allons vous envoyer un lien par email
              </p>
            </div>

            <Alert className="mb-4">
              <Info className="h-4 w-4" />
              <AlertDescription>
                L'email <strong>{email}</strong> sera utilisé pour la réinitialisation.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <Button 
                onClick={handleForgotPassword}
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

              <Button
                onClick={() => setStep('login')}
                variant="outline"
                className="w-full"
              >
                Retour à la connexion
              </Button>
            </div>
          </>
        )}

        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-sm text-gray-600">
            Pas encore de compte ?
          </p>
          <Button
            onClick={() => router.push('/test-auth')}
            variant="link"
            className="text-orange-600"
          >
            Créer un compte
          </Button>
        </div>
      </Card>
    </div>
  )
}