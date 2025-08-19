import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Récupérer la session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      return NextResponse.json({
        success: false,
        error: 'Session error',
        details: sessionError.message
      }, { status: 500 })
    }
    
    if (!session) {
      return NextResponse.json({
        success: false,
        message: 'No session found',
        suggestion: 'User needs to login first',
        debug: {
          cookies_checked: true,
          session_exists: false
        }
      }, { status: 401 })
    }
    
    // Vérifier le profil utilisateur
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()
    
    return NextResponse.json({
      success: true,
      session: {
        user_id: session.user.id,
        email: session.user.email,
        email_confirmed: session.user.email_confirmed_at ? true : false,
        created_at: session.user.created_at,
        session_expires: session.expires_at
      },
      profile: profile || null,
      profile_error: profileError?.message || null,
      debug: {
        has_session: true,
        has_profile: !!profile,
        auth_provider: session.user.app_metadata?.provider || 'email'
      }
    })
    
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Server error',
      details: error.message
    }, { status: 500 })
  }
}