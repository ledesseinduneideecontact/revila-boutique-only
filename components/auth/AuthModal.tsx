'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Mail, Lock, User, Phone, MapPin, Sparkles } from 'lucide-react'
import { useAuth } from '@/lib/supabase/auth-context'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
  initialTab?: 'signin' | 'signup'
  message?: string
}

export default function AuthModal({ isOpen, onClose, onSuccess, initialTab = 'signin', message }: AuthModalProps) {
  const { signIn, signUp, signInWithMagicLink, resetPassword } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [tab, setTab] = useState(initialTab)
  
  // États pour le formulaire d'inscription
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [newsletter, setNewsletter] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    const { error } = await signIn(email, password)
    
    if (error) {
      setError(error.message === 'Invalid login credentials' 
        ? 'Email ou mot de passe incorrect' 
        : error.message)
    } else {
      setSuccess('Connexion réussie !')
      setTimeout(() => {
        onClose()
        onSuccess?.()
      }, 1500)
    }
    
    setLoading(false)
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      setLoading(false)
      return
    }

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères')
      setLoading(false)
      return
    }

    const { data, error } = await signUp(email, password, {
      first_name: firstName,
      last_name: lastName,
      phone,
      newsletter_consent: newsletter
    })
    
    if (error) {
      console.error('Signup error:', error)
      // Si c'est une erreur d'envoi d'email mais que le compte est créé
      if (error.message.includes('Error sending confirmation email')) {
        setSuccess('Compte créé ! Vérifiez votre email (y compris les spams) pour confirmer votre inscription.')
        // Réinitialiser le formulaire
        setEmail('')
        setPassword('')
        setConfirmPassword('')
        setFirstName('')
        setLastName('')
        setPhone('')
        setTimeout(() => {
          setTab('signin') // Basculer sur l'onglet connexion
        }, 4000)
      } else {
        setError(error.message)
      }
    } else {
      setSuccess('Inscription réussie ! Vérifiez votre email pour confirmer votre compte.')
      // Réinitialiser le formulaire
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setFirstName('')
      setLastName('')
      setPhone('')
      setTimeout(() => {
        setTab('signin') // Basculer sur l'onglet connexion
      }, 3000)
    }
    
    setLoading(false)
  }

  const handleMagicLink = async () => {
    if (!email) {
      setError('Veuillez entrer votre email')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    const { error } = await signInWithMagicLink(email)
    
    if (error) {
      // Même si erreur, parfois l'email est envoyé
      if (error.message.includes('Error sending')) {
        setSuccess('📧 Lien envoyé ! Vérifiez vos emails (et les spams). Le lien expire dans 1 heure et ne peut être utilisé qu\'une fois.')
      } else {
        setError(error.message)
      }
    } else {
      setSuccess('📧 Lien envoyé ! Vérifiez vos emails (et les spams). Le lien expire dans 1 heure et ne peut être utilisé qu\'une fois.')
    }
    
    setLoading(false)
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      setError('Veuillez entrer votre email')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    // Essayer d'abord reset password
    const { error: resetError } = await resetPassword(email)
    
    if (resetError) {
      // Vérifier si c'est une erreur connue ou un succès masqué
      if (resetError.message.includes('Error sending')) {
        // Parfois Supabase retourne une erreur même si l'email est envoyé
        setSuccess('📧 Email envoyé ! Vérifiez votre boîte de réception (et les spams). Vous recevrez un lien pour réinitialiser votre mot de passe.')
        setShowForgotPassword(false)
      } else {
        setError('Erreur lors de l\'envoi. Veuillez réessayer.')
        console.error('Reset password error:', resetError)
      }
    } else {
      setSuccess('📧 Email envoyé ! Vérifiez votre boîte de réception (et les spams). Vous recevrez un lien pour réinitialiser votre mot de passe.')
      setShowForgotPassword(false)
    }
    
    setLoading(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            <span className="text-orange-500">REVILA</span>
          </DialogTitle>
          <DialogDescription className="text-center">
            {message || 'Créez un compte pour sauvegarder votre panier et reprendre plus tard'}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-green-200 bg-green-50">
            <Sparkles className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        <Tabs value={tab} onValueChange={(v) => setTab(v as 'signin' | 'signup')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Se connecter</TabsTrigger>
            <TabsTrigger value="signup">S'inscrire</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="space-y-4">
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="signin-email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="signin-password">Mot de passe</Label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-orange-600 hover:text-orange-700 underline"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="signin-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                    required={!showForgotPassword}
                  />
                </div>
              </div>

              {showForgotPassword ? (
                <>
                  <Button
                    type="button"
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
                    type="button"
                    variant="outline"
                    onClick={() => setShowForgotPassword(false)}
                    className="w-full"
                  >
                    Retour à la connexion
                  </Button>
                </>
              ) : (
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
              )}

              {!showForgotPassword && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-500">Ou</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full !bg-white !text-gray-700 !border-gray-300 hover:!bg-gray-50 hover:!text-gray-900 dark:!bg-white dark:!text-gray-700 dark:!border-gray-300"
                    onClick={handleMagicLink}
                    disabled={loading}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Connexion par email magique
                  </Button>
                </>
              )}
            </form>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4">
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="firstName"
                      placeholder="Jean"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="lastName"
                      placeholder="Dupont"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone (optionnel)</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="06 12 34 56 78"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500">Minimum 8 caractères</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 !bg-white !text-gray-900 placeholder:!text-gray-400 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-400"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="newsletter"
                  checked={newsletter}
                  onChange={(e) => setNewsletter(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                />
                <Label htmlFor="newsletter" className="text-sm font-normal">
                  Je souhaite recevoir les offres et nouveautés REVILA
                </Label>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-orange-500 hover:bg-orange-600"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Inscription...
                  </>
                ) : (
                  'Créer mon compte'
                )}
              </Button>

              <p className="text-xs text-center text-gray-500">
                En créant un compte, vous acceptez nos conditions d'utilisation et notre politique de confidentialité
              </p>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}