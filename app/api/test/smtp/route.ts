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
    
    // Tester l'envoi d'un lien magique (plus simple pour tester SMTP)
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false, // Ne pas créer d'utilisateur, juste tester l'envoi
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3004'}/auth/callback`
      }
    })

    if (error) {
      console.error('Erreur SMTP:', error)
      return NextResponse.json({
        success: false,
        error: error.message,
        details: error
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Email envoyé avec succès !',
      data
    })

  } catch (error) {
    console.error('Erreur test SMTP:', error)
    return NextResponse.json(
      { error: 'Erreur serveur', details: error },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Route de test SMTP',
    usage: 'POST /api/test/smtp avec { "email": "test@example.com" }',
    note: 'Configure SMTP dans Supabase Dashboard > Project Settings > Auth > SMTP Settings'
  })
}