import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const token = requestUrl.searchParams.get('token')
  const type = requestUrl.searchParams.get('type')
  
  console.log('Verify endpoint called:', { token: token ? 'present' : 'absent', type })
  
  if (!token || !type) {
    return NextResponse.redirect(new URL('/test-auth?error=missing_params', requestUrl.origin))
  }
  
  const supabase = await createClient()
  
  try {
    // Vérifier le token
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: type as any,
    })
    
    if (error) {
      console.error('Verify OTP error:', error)
      return NextResponse.redirect(new URL('/test-auth?error=verification_failed', requestUrl.origin))
    }
    
    // Si succès, créer la session
    if (data.session) {
      console.log('Session created from verification')
      
      // Rediriger selon le type
      if (type === 'signup' || type === 'email') {
        return NextResponse.redirect(new URL('/commander?welcome=true', requestUrl.origin))
      } else if (type === 'recovery') {
        return NextResponse.redirect(new URL('/auth/reset-password', requestUrl.origin))
      } else {
        return NextResponse.redirect(new URL('/commander', requestUrl.origin))
      }
    }
    
    // Si pas de session mais pas d'erreur non plus
    return NextResponse.redirect(new URL('/test-auth?verified=true', requestUrl.origin))
    
  } catch (err) {
    console.error('Verification error:', err)
    return NextResponse.redirect(new URL('/test-auth?error=server_error', requestUrl.origin))
  }
}