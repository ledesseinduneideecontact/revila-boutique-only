import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'
import { processWebhookEvent, markWebhookCompleted } from '@/lib/webhook-deduplication'
import { triggerN8NWebhook } from '@/lib/n8n-webhook'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const headersList = await headers()
    const signature = headersList.get('stripe-signature')

    if (!signature) {
      console.error('No Stripe signature found')
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event
    try {
      // Vérifier la signature du webhook
      console.log('🔐 STRIPE_WEBHOOK_SECRET configured:', !!process.env.STRIPE_WEBHOOK_SECRET)
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      )
    } catch (err) {
      console.error(`❌ Webhook signature verification failed:`, err)
      console.log('📝 Signature received:', signature)
      console.log('🔑 Secret configured:', process.env.STRIPE_WEBHOOK_SECRET?.substring(0, 10) + '...')
      return NextResponse.json({ error: 'Signature verification failed' }, { status: 400 })
    }

    console.log('Received Stripe webhook:', event.type)

    // Gérer les événements Stripe
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object, event.id)
        break
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object)
        break
      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Stripe webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

async function handlePaymentSuccess(paymentIntent: any, stripeEventId: string) {
  const orderId = paymentIntent.metadata.orderId
  let eventId: string | undefined

  try {
    console.log('🔄 Processing Stripe payment success:', paymentIntent.id)
    
    if (!orderId) {
      console.error('❌ No orderId in payment intent metadata')
      return
    }

    // 🔒 Vérification de déduplication
    const { shouldProcess, isFirstTime, eventId: webhookEventId } = await processWebhookEvent({
      orderId,
      eventType: 'stripe_webhook',
      stripeEventId
    })

    eventId = webhookEventId

    if (!shouldProcess) {
      console.log(`⚠️  Webhook Stripe déjà traité pour commande ${orderId}`)
      return
    }

    console.log(`✅ Traitement autorisé pour commande ${orderId} (première fois: ${isFirstTime})`)

    // 1. Mettre à jour le statut de la commande
    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update({ 
        order_status: 'in_production',
        payment_status: 'paid',
        payment_intent_id: paymentIntent.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)

    if (updateError) {
      console.error('❌ Error updating order status:', updateError)
      throw updateError
    }

    // 2. Déclencher N8N
    console.log('🚀 Déclenchement N8N depuis webhook Stripe')
    const n8nSuccess = await triggerN8NWebhook(orderId)
    
    // 3. Marquer comme terminé
    await markWebhookCompleted(eventId, n8nSuccess)

    console.log(`✅ Webhook Stripe traité avec succès pour commande ${orderId}`)

  } catch (error) {
    console.error('❌ Erreur traitement webhook Stripe:', error)
    
    // Marquer comme échoué si on a un eventId
    if (eventId) {
      try {
        await markWebhookCompleted(eventId, false)
      } catch (markError) {
        console.error('❌ Erreur marquage échec:', markError)
      }
    }
    
    // Ne pas faire échouer le webhook Stripe pour éviter les retries
    // Stripe va continuer à renvoyer le webhook si on retourne une erreur
  }
}

async function handlePaymentFailed(paymentIntent: any) {
  try {
    console.log('Processing payment failure:', paymentIntent.id)
    
    const orderId = paymentIntent.metadata.orderId
    if (!orderId) {
      console.error('No orderId in payment intent metadata')
      return
    }

    // Mettre à jour le statut de la commande
    await supabaseAdmin
      .from('orders')
      .update({ 
        payment_status: 'failed',
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)

    console.log('Payment failure processed for order:', orderId)
  } catch (error) {
    console.error('Error handling payment failure:', error)
  }
}