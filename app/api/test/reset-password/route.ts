import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()
    
    if (!email) {
      return NextResponse.json(
        { error: 'Email requis' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    
    // Tester l'envoi d'un email de réinitialisation
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3004'}/auth/callback?type=recovery`
    })

    if (error) {
      console.error('Erreur reset password:', error)
      
      // Vérifier si c'est un problème de rate limit
      if (error.message.includes('rate limit')) {
        return NextResponse.json({
          success: false,
          error: 'Trop de tentatives. Veuillez attendre 60 secondes.',
          details: error
        })
      }
      
      // Vérifier si l'utilisateur existe
      if (error.message.includes('User not found')) {
        return NextResponse.json({
          success: false,
          error: 'Aucun compte associé à cet email',
          details: error
        })
      }
      
      return NextResponse.json({
        success: false,
        error: error.message,
        details: error,
        hint: 'Vérifiez que SMTP est configuré dans Supabase'
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Email de réinitialisation envoyé !',
      data,
      note: 'Vérifiez votre boîte de réception (et les spams)'
    })

  } catch (error: any) {
    console.error('Erreur test reset password:', error)
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Route de test reset password',
    usage: 'POST /api/test/reset-password avec { "email": "test@example.com" }',
    notes: [
      '1. SMTP doit être configuré dans Supabase',
      '2. Email doit correspondre à un compte existant',
      '3. Limite: 1 email par minute par adresse'
    ]
  })
}