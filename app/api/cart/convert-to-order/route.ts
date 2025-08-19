import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const body = await request.json()
    const { 
      savedCartId, 
      customerId, 
      paymentIntentId, 
      totalAmount,
      shippingAmount = 6.50 
    } = body

    if (!savedCartId || !customerId || !paymentIntentId || !totalAmount) {
      return NextResponse.json(
        { error: 'Données manquantes' },
        { status: 400 }
      )
    }

    // Appeler la fonction SQL pour convertir le panier en commande
    const { data, error } = await supabase
      .rpc('convert_saved_cart_to_order', {
        p_saved_cart_id: savedCartId,
        p_customer_id: customerId,
        p_payment_intent_id: paymentIntentId,
        p_total_amount: totalAmount,
        p_shipping_amount: shippingAmount
      })

    if (error) {
      console.error('Erreur conversion panier:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la conversion du panier' },
        { status: 500 }
      )
    }

    // Récupérer les détails de la commande créée
    const { data: orderDetails, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        customers (
          email,
          first_name,
          last_name
        ),
        order_items (*)
      `)
      .eq('id', data)
      .single()

    if (orderError) {
      console.error('Erreur récupération commande:', orderError)
      return NextResponse.json({
        success: true,
        orderId: data,
        message: 'Commande créée mais détails non disponibles'
      })
    }

    return NextResponse.json({
      success: true,
      orderId: data,
      orderNumber: orderDetails.order_number,
      orderDetails: orderDetails,
      message: 'Panier converti en commande avec succès'
    })

  } catch (error) {
    console.error('Erreur conversion panier:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}