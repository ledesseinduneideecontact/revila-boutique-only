import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Vérifier l'authentification
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    // Récupérer l'historique des commandes via la fonction SQL
    const { data: orderHistory, error: historyError } = await supabase
      .rpc('get_user_order_history', {
        p_user_id: user.id
      })

    if (historyError) {
      console.error('Erreur récupération historique:', historyError)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de l\'historique' },
        { status: 500 }
      )
    }

    // Récupérer aussi le profil utilisateur
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    return NextResponse.json({
      success: true,
      orders: orderHistory || [],
      profile: profile,
      totalOrders: orderHistory?.length || 0
    })

  } catch (error) {
    console.error('Erreur historique commandes:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}