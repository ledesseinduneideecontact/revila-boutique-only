import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { currentPassword, newPassword } = await request.json()
    
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Mot de passe actuel et nouveau requis' },
        { status: 400 }
      )
    }
    
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Le nouveau mot de passe doit contenir au moins 8 caractères' },
        { status: 400 }
      )
    }
    
    const supabase = await createClient()
    
    // Vérifier la session actuelle
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Session invalide. Veuillez vous reconnecter.' },
        { status: 401 }
      )
    }
    
    // Vérifier l'ancien mot de passe en tentant une connexion
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: session.user.email!,
      password: currentPassword
    })
    
    if (signInError) {
      return NextResponse.json(
        { error: 'Mot de passe actuel incorrect' },
        { status: 400 }
      )
    }
    
    // Maintenant changer le mot de passe
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword
    })
    
    if (updateError) {
      console.error('Erreur changement mot de passe:', updateError)
      
      // Si c'est une erreur de session, essayer avec admin API
      if (updateError.message?.includes('session') || updateError.message?.includes('Auth')) {
        // Utiliser le service role pour forcer le changement
        const serviceSupabase = await createClient()
        
        const { error: adminError } = await serviceSupabase.auth.admin.updateUserById(
          session.user.id,
          { password: newPassword }
        )
        
        if (adminError) {
          console.error('Admin update error:', adminError)
          return NextResponse.json(
            { error: 'Impossible de changer le mot de passe. Veuillez réessayer.' },
            { status: 500 }
          )
        }
        
        return NextResponse.json({ 
          success: true,
          message: 'Mot de passe changé avec succès (admin)' 
        })
      }
      
      return NextResponse.json(
        { error: updateError.message || 'Erreur lors du changement de mot de passe' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({ 
      success: true,
      message: 'Mot de passe changé avec succès !' 
    })
    
  } catch (error: any) {
    console.error('API change password error:', error)
    return NextResponse.json(
      { error: error.message || 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}