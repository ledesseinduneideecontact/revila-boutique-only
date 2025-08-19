'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientWithSession } from '@/lib/supabase/client-with-session'
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function AuthCallbackV2Page() {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [debugInfo, setDebugInfo] = useState<any>({})

  useEffect(() => {
    const handleCallback = async () => {
      const supabase = createClientWithSession()
      
      // Récupérer tous les paramètres possibles
      const urlParams = new URLSearchParams(window.location.search)
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      
      const debugData = {
        url: window.location.href,
        search: window.location.search,
        hash: window.location.hash,
        hasCode: urlParams.get('code') ? 'yes' : 'no',
        hasToken: hashParams.get('access_token') ? 'yes' : 'no',
        type: hashParams.get('type') || urlParams.get('type') || 'unknown'
      }
      
      setDebugInfo(debugData)
      console.log('Callback Debug:', debugData)
      
      // Attendre un peu pour la synchronisation Supabase
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      try {
        // 1. D'abord vérifier si on a déjà une session
        const { data: { session: existingSession }, error: sessionError } = await supabase.auth.getSession()
        
        if (existingSession) {
          console.log('✅ Session trouvée:', existingSession.user.email)
          setStatus('success')
          setMessage('Connexion réussie ! Redirection...')
          toast.success('Email vérifié avec succès !')
          
          setTimeout(() => {
            const type = debugData.type
            if (type === 'recovery') {
              router.push('/auth/reset-password')
            } else if (type === 'signup') {
              router.push('/commander?welcome=true')
            } else {
              router.push('/commander')
            }
          }, 1500)
          return
        }
        
        // 2. Si on a un code, l'échanger contre une session
        const code = urlParams.get('code')
        if (code) {
          console.log('Code trouvé, échange en cours...')
          const { data, error } = await supabase.auth.exchangeCodeForSession(code)
          
          if (!error && data.session) {
            console.log('✅ Session créée depuis le code')
            setStatus('success')
            setMessage('Connexion réussie ! Redirection...')
            toast.success('Authentification réussie !')
            
            setTimeout(() => {
              router.push('/commander')
            }, 1500)
            return
          } else if (error) {
            console.error('Erreur échange code:', error)
          }
        }
        
        // 3. Si on a des tokens dans le hash, créer la session
        const access_token = hashParams.get('access_token')
        const refresh_token = hashParams.get('refresh_token')
        
        if (access_token && refresh_token) {
          console.log('Tokens trouvés, création session...')
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token
          })
          
          if (!error && data.session) {
            console.log('✅ Session créée depuis les tokens')
            setStatus('success')
            setMessage('Connexion réussie ! Redirection...')
            toast.success('Authentification réussie !')
            
            setTimeout(() => {
              const type = debugData.type
              if (type === 'recovery') {
                router.push('/auth/reset-password')
              } else {
                router.push('/commander')
              }
            }, 1500)
            return
          } else if (error) {
            console.error('Erreur création session:', error)
          }
        }
        
        // 4. Dernière tentative : forcer le rafraîchissement
        console.log('Tentative de rafraîchissement...')
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession()
        
        if (refreshData.session) {
          console.log('✅ Session trouvée après rafraîchissement')
          setStatus('success')
          setMessage('Connexion réussie ! Redirection...')
          
          setTimeout(() => {
            router.push('/commander')
          }, 1500)
          return
        }
        
        // Si rien n'a fonctionné
        throw new Error('Impossible de créer la session')
        
      } catch (error: any) {
        console.error('❌ Erreur callback:', error)
        setStatus('error')
        setMessage(error.message || 'Erreur lors de la vérification')
        
        // Afficher les options à l'utilisateur
        setTimeout(() => {
          toast.error('La vérification a échoué. Veuillez vous reconnecter.')
        }, 500)
      }
    }
    
    handleCallback()
  }, [router])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8">
        {status === 'loading' && (
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-orange-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">Vérification en cours...</h2>
            <p className="text-gray-500 mt-2">Veuillez patienter</p>
            
            {/* Debug info en dev */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-4 p-3 bg-gray-100 rounded text-xs text-left">
                <strong>Debug Info:</strong>
                <pre className="mt-1 overflow-auto">
                  {JSON.stringify(debugInfo, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
        
        {status === 'success' && (
          <div className="text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">{message}</h2>
          </div>
        )}
        
        {status === 'error' && (
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">Erreur de vérification</h2>
            <p className="text-gray-500 mt-2 mb-6">{message}</p>
            
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/test-auth')}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                Se reconnecter
              </Button>
              
              <Button
                onClick={() => router.push('/forgot-password')}
                variant="outline"
                className="w-full"
              >
                Mot de passe oublié ?
              </Button>
              
              {/* Debug info en dev */}
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-4 p-3 bg-red-50 rounded text-xs text-left">
                  <strong>Debug Info:</strong>
                  <pre className="mt-1 overflow-auto text-red-700">
                    {JSON.stringify(debugInfo, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}