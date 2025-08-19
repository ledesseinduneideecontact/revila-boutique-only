import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { cartData } = body

    if (!cartData || !cartData.items || cartData.items.length === 0) {
      return NextResponse.json(
        { error: 'Panier vide' },
        { status: 400 }
      )
    }

    // Désactiver les anciens paniers actifs de l'utilisateur
    await supabase
      .from('saved_carts')
      .update({ is_active: false })
      .eq('user_id', user.id)
      .eq('is_active', true)

    // Créer un nouveau panier sauvegardé
    const { data: savedCart, error: cartError } = await supabase
      .from('saved_carts')
      .insert({
        user_id: user.id,
        total_amount: cartData.totalAmount || 0,
        wizard_state: cartData.wizardState || {},
        metadata: {
          format: cartData.format,
          shipping: cartData.shipping,
          lastSaved: new Date().toISOString()
        },
        is_active: true
      })
      .select()
      .single()

    if (cartError) {
      console.error('Erreur création saved_cart:', cartError)
      return NextResponse.json(
        { error: 'Erreur lors de la sauvegarde du panier' },
        { status: 500 }
      )
    }

    // Sauvegarder les items du panier
    const itemsToInsert = cartData.items.map((item: any, index: number) => ({
      cart_id: savedCart.id,
      position: index,
      format: item.format,
      with_frame: item.withFrame || false,
      quantity: item.quantity || 1,
      photo_url: item.photoUrl || item.photo_url,
      video_url: item.videoUrl || item.video_url,
      photo_original_name: item.photoFileName || item.photo_filename,
      video_original_name: item.videoFileName || item.video_filename,
      message: item.message || item.message_text,
      signature: item.signature || item.message_signature,
      is_gift: item.isGift || item.cadeau || false,
      gift_first_name: item.giftFirstName || item.nom?.split(' ')[0],
      gift_last_name: item.giftLastName || item.nom?.split(' ').slice(1).join(' '),
      gift_address: item.giftAddress || item.adresse,
      gift_postal_code: item.giftPostalCode || item.code_postal,
      gift_city: item.giftCity || item.ville,
      price: item.price || item.unit_price
    }))

    const { error: itemsError } = await supabase
      .from('saved_cart_items')
      .insert(itemsToInsert)

    if (itemsError) {
      console.error('Erreur sauvegarde items:', itemsError)
      // Supprimer le panier créé si les items échouent
      await supabase
        .from('saved_carts')
        .delete()
        .eq('id', savedCart.id)
      
      return NextResponse.json(
        { error: 'Erreur lors de la sauvegarde des items' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      savedCartId: savedCart.id,
      message: 'Panier sauvegardé avec succès'
    })

  } catch (error) {
    console.error('Erreur sauvegarde panier:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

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

    // Récupérer le panier actif avec ses items
    const { data: savedCart, error: cartError } = await supabase
      .from('saved_carts')
      .select(`
        *,
        saved_cart_items (*)
      `)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .single()

    if (cartError) {
      if (cartError.code === 'PGRST116') {
        // Pas de panier actif
        return NextResponse.json({
          savedCart: null,
          message: 'Aucun panier sauvegardé'
        })
      }
      console.error('Erreur récupération panier:', cartError)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération du panier' },
        { status: 500 }
      )
    }

    // Formater les données pour le frontend
    const formattedCart = {
      id: savedCart.id,
      totalAmount: savedCart.total_amount,
      wizardState: savedCart.wizard_state,
      metadata: savedCart.metadata,
      items: savedCart.saved_cart_items.map((item: any) => ({
        format: item.format,
        withFrame: item.with_frame,
        quantity: item.quantity,
        photoUrl: item.photo_url,
        videoUrl: item.video_url,
        photoFileName: item.photo_original_name,
        videoFileName: item.video_original_name,
        message: item.message,
        signature: item.signature,
        isGift: item.is_gift,
        giftFirstName: item.gift_first_name,
        giftLastName: item.gift_last_name,
        giftAddress: item.gift_address,
        giftPostalCode: item.gift_postal_code,
        giftCity: item.gift_city,
        price: item.price
      })),
      lastSaved: savedCart.updated_at
    }

    return NextResponse.json({
      savedCart: formattedCart,
      message: 'Panier récupéré avec succès'
    })

  } catch (error) {
    console.error('Erreur récupération panier:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}