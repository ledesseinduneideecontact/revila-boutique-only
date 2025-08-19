'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function AuthCallbackPage() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Attendre un peu pour que Supabase finalise la vérification
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // D'abord, essayer de récupérer la session depuis Supabase
        // Car Supabase peut avoir déjà créé la session via le verify endpoint
        const { data: { session: existingSession } } = await supabase.auth.getSession()
        
        if (existingSession) {
          console.log('Session already exists from Supabase verify')
          toast.success('Email vérifié avec succès ! Bienvenue sur REVIVE !')
          
          // Déterminer le type depuis l'URL ou la session
          const searchParams = new URLSearchParams(window.location.search)
          const hashParams = new URLSearchParams(window.location.hash.substring(1))
          const type = hashParams.get('type') || searchParams.get('type')
          
          if (type === 'recovery') {
            router.push('/auth/reset-password')
          } else if (type === 'signup') {
            // Pour signup, aller au profil ou commander avec message de bienvenue
            router.push('/commander?welcome=true')
          } else {
            router.push('/commander')
          }
          return
        }
      
      // Si pas de session existante, essayer de la créer avec les paramètres
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      const searchParams = new URLSearchParams(window.location.search)
      
      // Les paramètres peuvent être dans le hash OU dans les query params
      const access_token = hashParams.get('access_token') || searchParams.get('access_token')
      const refresh_token = hashParams.get('refresh_token') || searchParams.get('refresh_token')
      const type = hashParams.get('type') || searchParams.get('type')
      const code = searchParams.get('code')
      const error = hashParams.get('error') || searchParams.get('error')
      const error_description = hashParams.get('error_description') || searchParams.get('error_description')

      console.log('Auth callback received:', {
        access_token: access_token ? 'present' : 'absent',
        refresh_token: refresh_token ? 'present' : 'absent',
        type,
        code,
        error,
        url: window.location.href
      })

      // Si erreur
      if (error) {
        console.error('Auth error:', error, error_description)
        
        if (error === 'access_denied' && error_description?.includes('expired')) {
          // Rediriger vers la page de demande avec message
          router.push('/auth/reset-request?error=expired')
          toast.error('Le lien a expiré. Veuillez demander un nouveau lien.')
        } else if (error === 'access_denied') {
          // Lien déjà utilisé ou invalide
          router.push('/auth/reset-request?error=invalid')
          toast.error('Le lien est invalide ou a déjà été utilisé.')
        } else {
          router.push('/?error=auth&message=' + encodeURIComponent(error_description || 'Erreur d\'authentification'))
        }
        return
      }

      // Si on a un code OAuth (pour certains types d'auth)
      if (code) {
        try {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (!error) {
            console.log('Session created from code')
            
            // Si c'est une récupération, aller à reset-password
            if (type === 'recovery') {
              router.push('/auth/reset-password')
            } else {
              router.push('/commander')
            }
            return
          }
        } catch (err) {
          console.error('Code exchange error:', err)
        }
      }

      // Si on a des tokens directement (magic link, recovery)
      if (access_token && refresh_token) {
        try {
          // Créer la session avec les tokens
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token
          })

          if (!error && data.session) {
            console.log('Session created successfully')
            
            // Redirection selon le type
            if (type === 'recovery' || type === 'email_change') {
              toast.success('Connexion réussie ! Vous pouvez maintenant changer votre mot de passe.')
              router.push('/auth/reset-password')
            } else if (type === 'signup') {
              router.push('/commander?welcome=true')
            } else {
              // Magic link ou connexion normale
              router.push('/commander')
            }
          } else {
            console.error('Session creation error:', error)
            router.push('/?error=session')
          }
        } catch (err) {
          console.error('Session error:', err)
          router.push('/?error=auth')
        }
      } else {
        // Dernière tentative : rafraîchir et vérifier la session
        console.log('No tokens found, refreshing session...')
        await supabase.auth.refreshSession()
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session) {
          console.log('Session found after refresh')
          toast.success('Connexion réussie !')
          if (type === 'recovery') {
            router.push('/auth/reset-password')
          } else if (type === 'signup') {
            router.push('/commander?welcome=true')
          } else {
            router.push('/commander')
          }
        } else {
          console.log('No authentication method succeeded')
          // Si c'est une vérification d'email, informer l'utilisateur
          if (window.location.search.includes('type=signup')) {
            toast.error('La vérification a échoué. Veuillez vous reconnecter.')
            router.push('/test-auth')
          } else {
            router.push('/?error=no_session')
          }
        }
      }
      } catch (error) {
        console.error('Callback error:', error)
        toast.error('Une erreur est survenue. Veuillez vous reconnecter.')
        router.push('/test-auth')
      }
    }

    handleCallback()
  }, [router, supabase])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-orange-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Authentification en cours...</h2>
        <p className="text-gray-500 mt-2">Veuillez patienter</p>
      </div>
    </div>
  )
}