import { NextRequest, NextResponse } from 'next/server'
import { processWebhookEvent, markWebhookCompleted } from '@/lib/webhook-deduplication'
import { triggerN8NWebhook } from '@/lib/n8n-webhook'

/**
 * Route de confirmation alternative (backup du webhook Stripe)
 * Utilisée par la page /confirmation si le webhook Stripe a échoué
 */
export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json()

    if (!orderId) {
      console.error('❌ Order ID manquant dans la requête de confirmation')
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 })
    }

    console.log(`🔄 Traitement route de confirmation pour commande ${orderId}`)

    // 🔒 Vérification de déduplication
    const { shouldProcess, isFirstTime, eventId } = await processWebhookEvent({
      orderId,
      eventType: 'confirm_route'
    })

    if (!shouldProcess) {
      console.log(`⚠️  Route de confirmation déjà traitée pour commande ${orderId}`)
      return NextResponse.json({ 
        message: 'Already processed',
        duplicate: true,
        isFirstTime 
      })
    }

    console.log(`✅ Traitement autorisé pour commande ${orderId} (première fois: ${isFirstTime})`)

    // Déclencher N8N
    console.log('🚀 Déclenchement N8N depuis route de confirmation')
    const n8nSuccess = await triggerN8NWebhook(orderId)
    
    if (!n8nSuccess) {
      console.warn(`⚠️  Échec N8N pour commande ${orderId} depuis route de confirmation`)
    }
    
    // Marquer comme terminé (même si N8N a échoué, pour éviter les boucles)
    await markWebhookCompleted(eventId, n8nSuccess)

    console.log(`✅ Route de confirmation traitée pour commande ${orderId}`)
    
    return NextResponse.json({ 
      message: 'Confirmation processed successfully',
      isFirstTime,
      n8nTriggered: n8nSuccess
    })

  } catch (error) {
    console.error('❌ Erreur route de confirmation:', error)
    return NextResponse.json({ 
      error: 'Processing failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}