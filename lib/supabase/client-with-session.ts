import { createBrowserClient } from '@supabase/ssr'

// Client Supabase amélioré avec meilleure gestion de session
export function createClientWithSession() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          // Récupérer les cookies côté client
          if (typeof document !== 'undefined') {
            const cookies = document.cookie.split('; ')
            const cookie = cookies.find(c => c.startsWith(`${name}=`))
            return cookie ? decodeURIComponent(cookie.split('=')[1]) : undefined
          }
          return undefined
        },
        set(name: string, value: string, options?: any) {
          // Définir les cookies côté client
          if (typeof document !== 'undefined') {
            let cookieString = `${name}=${encodeURIComponent(value)}`
            
            if (options?.maxAge) {
              cookieString += `; max-age=${options.maxAge}`
            }
            if (options?.path) {
              cookieString += `; path=${options.path}`
            }
            cookieString += '; samesite=lax'
            
            document.cookie = cookieString
          }
        },
        remove(name: string, options?: any) {
          // Supprimer les cookies côté client
          if (typeof document !== 'undefined') {
            document.cookie = `${name}=; max-age=0; path=${options?.path || '/'}`
          }
        }
      },
      auth: {
        // Persister la session automatiquement
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // Augmenter le temps avant rafraîchissement
        storageKey: 'supabase.auth.token',
        storage: typeof window !== 'undefined' ? window.localStorage : undefined
      }
    }
  )

  return supabase
}