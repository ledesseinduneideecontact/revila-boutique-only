import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { stripe } from '@/lib/stripe'

// Fonction de validation du code promo
function validatePromoCode(code: string | null): { isValid: boolean; discount: number; message: string } {
  if (!code) {
    return { isValid: false, discount: 0, message: 'Aucun code promo fourni' }
  }
  
  const upperCode = code.trim().toUpperCase()
  
  if (upperCode === 'NOEL') {
    return { isValid: true, discount: 0.15, message: 'Code promo NOEL valide - 15% de réduction' }
  }
  
  return { isValid: false, discount: 0, message: 'Code promo invalide' }
}

export async function POST(request: NextRequest) {
  console.log('🚀 Starting order creation with payment...')
  console.log('📋 Request headers:', Object.fromEntries(request.headers.entries()))
  
  try {
    // Vérifier que les variables d'environnement sont présentes
    const missingVars = []
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missingVars.push('NEXT_PUBLIC_SUPABASE_URL')
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missingVars.push('SUPABASE_SERVICE_ROLE_KEY')
    if (!process.env.STRIPE_SECRET_KEY) missingVars.push('STRIPE_SECRET_KEY')
    
    if (missingVars.length > 0) {
      console.error('❌ Missing environment variables:', missingVars)
      return NextResponse.json(
        { 
          error: 'Configuration manquante', 
          details: `Variables d'environnement manquantes: ${missingVars.join(', ')}`,
          missingVars,
          help: 'Configurez ces variables dans Vercel > Settings > Environment Variables'
        },
        { status: 500 }
      )
    }

    // Vérifier que les variables ne sont pas des valeurs factices
    if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://dummy.supabase.co') {
      console.error('❌ Using dummy Supabase URL')
      return NextResponse.json(
        { 
          error: 'Configuration invalide', 
          details: 'URL Supabase factice détectée. Configurez les vraies variables d\'environnement.'
        },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    console.log('📦 FormData received, keys:', Array.from(formData.keys()))
    
    // Récupérer les données du formulaire
    const customerInfoStr = formData.get('customerInfo') as string
    const totalStr = formData.get('total') as string
    const promoCode = formData.get('promoCode') as string | null
    const promoDiscountStr = formData.get('promoDiscount') as string
    
    console.log('📊 Form data parsed:', {
      hasCustomerInfo: !!customerInfoStr,
      total: totalStr,
      hasPromoCode: !!promoCode,
      promoDiscount: promoDiscountStr
    })
    
    if (!customerInfoStr || !totalStr) {
      console.error('❌ Missing required data:', { customerInfoStr: !!customerInfoStr, totalStr: !!totalStr })
      return NextResponse.json(
        { error: 'Données manquantes', details: 'customerInfo ou total manquant' },
        { status: 400 }
      )
    }
    
    const customerInfo = JSON.parse(customerInfoStr)
    const total = parseFloat(totalStr)
    const promoDiscount = promoDiscountStr ? parseFloat(promoDiscountStr) : 0

    // Validation du code promo côté serveur
    const promoValidation = validatePromoCode(promoCode)
    console.log('🎄 Promo code validation:', promoValidation)
    
    if (promoCode && !promoValidation.isValid) {
      return NextResponse.json(
        { error: 'Code promo invalide', details: promoValidation.message },
        { status: 400 }
      )
    }

    if (total <= 0) {
      throw new Error('Le montant doit être supérieur à 0€ pour un paiement')
    }

    // Vérifier si le client existe déjà (même nom, prénom, email et téléphone)
    console.log('🔍 Checking if customer exists:', customerInfo)
    const { data: existingCustomer } = await supabaseAdmin
      .from('customers')
      .select()
      .eq('email', customerInfo.email)
      .eq('first_name', customerInfo.firstName)
      .eq('last_name', customerInfo.lastName)
      .eq('phone', customerInfo.phone || '')
      .single()

    let customer
    if (existingCustomer) {
      console.log('✅ Customer already exists:', existingCustomer.id)
      customer = existingCustomer
    } else {
      console.log('📝 Creating new customer:', customerInfo)
      const { data: newCustomer, error: customerError } = await supabaseAdmin
        .from('customers')
        .insert({
          first_name: customerInfo.firstName,
          last_name: customerInfo.lastName,
          email: customerInfo.email,
          phone: customerInfo.phone || null,
          is_guest: true // Marquer comme guest car pas de compte utilisateur
        })
        .select()
        .single()

      if (customerError) {
        console.error('❌ Customer creation error:', customerError)
        throw customerError
      }
      console.log('✅ Customer created:', newCustomer.id)
      customer = newCustomer
    }

    // Générer un numéro de commande unique
    const orderNumber = `REV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Calculer les montants
    const shippingAmount = 2.99
    const subtotalAmount = Math.max(0, total - shippingAmount)
    const discountAmount = promoDiscount || 0
    
    // Créer la commande
    console.log('📦 Creating order:', orderNumber)
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: customer.id,
        shipping_address: customerInfo.address,
        shipping_postal_code: customerInfo.postalCode,
        shipping_city: customerInfo.city,
        shipping_country: customerInfo.country,
        subtotal_amount: subtotalAmount,
        shipping_amount: shippingAmount,
        discount_amount: discountAmount,
        total_amount: total,
        discount_code: promoCode,
        order_status: 'received',
        payment_status: 'pending',
        payment_intent_id: null,
      })
      .select()
      .single()

    if (orderError) {
      console.error('❌ Order creation error:', orderError)
      throw orderError
    }
    console.log('✅ Order created:', order.id, order.order_number)

    // Traiter et stocker les fichiers uploadés
    const cartItems = []
    let itemIndex = 0
    let photoCounter = 1
    let videoCounter = 1
    
    // Créer le chemin de base avec l'année-mois et l'ID de commande
    const now = new Date()
    const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const basePath = `${yearMonth}/${order.id}`
    
    console.log(`🔍 Début du traitement des items de commande...`)
    
    while (true) {
      console.log(`🔍 Vérification item index ${itemIndex}...`)
      
      const photoFile = formData.get(`items[${itemIndex}][photo]`) as File
      const videoFile = formData.get(`items[${itemIndex}][video]`) as File
      const message = formData.get(`items[${itemIndex}][message]`) as string
      const signature = formData.get(`items[${itemIndex}][signature]`) as string
      const giftAddress = formData.get(`items[${itemIndex}][adresse]`) as string
      const giftFirstName = formData.get(`items[${itemIndex}][giftFirstName]`) as string
      const giftLastName = formData.get(`items[${itemIndex}][giftLastName]`) as string
      const giftPostalCode = formData.get(`items[${itemIndex}][giftPostalCode]`) as string
      const giftCity = formData.get(`items[${itemIndex}][giftCity]`) as string
      const photoSize = formData.get(`items[${itemIndex}][photoSize]`) as string || '10x15'
      const withFrame = formData.get(`items[${itemIndex}][withFrame]`) === 'true'
      
      console.log(`📋 Item ${itemIndex} data:`, {
        hasPhoto: !!photoFile && photoFile.size > 0,
        hasVideo: !!videoFile && videoFile.size > 0,
        hasMessage: !!message,
        hasSignature: !!signature,
        photoSize: photoFile?.size || 0,
        videoSize: videoFile?.size || 0,
        photoName: photoFile?.name || 'none',
        videoName: videoFile?.name || 'none'
      })
      
      // Vérification uniquement des fichiers obligatoires
      if (!photoFile || !videoFile || photoFile.size === 0 || videoFile.size === 0) {
        console.log(`⚠️  Arrêt boucle à l'index ${itemIndex} - fichiers manquants ou vides`)
        break // Plus d'items
      }
      
      // Message et signature peuvent être vides
      console.log(`✅ Item ${itemIndex} valid - processing files...`)
      
      const position = itemIndex + 1
      
      // Créer les noms de fichiers avec compteurs séparés pour photos et vidéos
      const photoExt = photoFile.name.split('.').pop()
      const videoExt = videoFile.name.split('.').pop()
      const photoFileName = `photo-${photoCounter}.${photoExt}`
      const videoFileName = `video-${videoCounter}.${videoExt}`
      
      // Chemins finaux dans le bucket revive.v3
      const photoPath = `${basePath}/${photoFileName}`
      const videoPath = `${basePath}/${videoFileName}`
      
      // Construire l'adresse cadeau utilisée pour stockage:
      // - si giftAddress fourni pour l'item → l'utiliser
      // - sinon, fallback sur l'adresse acheteur (adresse de commande)
      const giftAddressText = (giftAddress && giftAddress.trim() !== '')
        ? giftAddress
        : [
            customerInfo.firstName || customerInfo.lastName
              ? `Destinataire: ${[customerInfo.firstName, customerInfo.lastName].filter(Boolean).join(' ')}`
              : null,
            customerInfo.address || null,
            [customerInfo.postalCode || null, customerInfo.city || null].filter(Boolean).join(' '),
            customerInfo.country || null
          ].filter(Boolean).join('\n') || null

      try {
        // Upload photo dans le bucket revive.v3
        const { error: photoUploadError } = await supabaseAdmin.storage
          .from('revive.v3')
          .upload(photoPath, photoFile, {
            cacheControl: '3600',
            upsert: true
          })
        
        if (photoUploadError) {
          console.error('Photo upload error:', photoUploadError)
          throw new Error(`Erreur upload photo ${position}: ${photoUploadError.message}`)
        }
        
        // Upload vidéo dans le bucket revive.v3
        const { error: videoUploadError } = await supabaseAdmin.storage
          .from('revive.v3')
          .upload(videoPath, videoFile, {
            cacheControl: '3600',
            upsert: true
          })
        
        if (videoUploadError) {
          console.error('Video upload error:', videoUploadError)
          throw new Error(`Erreur upload vidéo ${position}: ${videoUploadError.message}`)
        }
        
        // Créer l'enregistrement de l'item de commande
        console.log(`📸 Creating order item ${position}...`)
        // Déterminer si c'est un cadeau et les informations d'adresse
        const isGift = Boolean(giftFirstName || giftLastName || giftAddress || giftPostalCode || giftCity)
        const recipientName = isGift 
          ? `${giftFirstName || ''} ${giftLastName || ''}`.trim()
          : `${customerInfo.firstName} ${customerInfo.lastName}`.trim()
        const recipientAddress = isGift ? giftAddress : customerInfo.address
        const recipientPostalCode = isGift ? giftPostalCode : customerInfo.postalCode
        const recipientCity = isGift ? giftCity : customerInfo.city

        const { error: itemError } = await supabaseAdmin
          .from('order_items')
          .insert({
            order_id: order.id,
            item_number: position,
            photo_gcs_url: photoPath,
            video_gcs_url: videoPath,
            photo_filename: photoFileName,
            video_filename: videoFileName,
            photo_size_bytes: photoFile.size,
            video_size_bytes: videoFile.size,
            photo_mime_type: photoFile.type,
            video_mime_type: videoFile.type,
            message_text: message?.trim() || null,
            message_signature: signature?.trim() || null,
            unit_price: subtotalAmount / (itemIndex + 1),
            gcs_upload_status: 'uploaded',
            cadeau: isGift,
            nom: recipientName || null,
            adresse: recipientAddress || null,
            code_postal: recipientPostalCode || null,
            ville: recipientCity || null,
            format: photoSize,
            with_frame: withFrame,
          })
        
        if (itemError) {
          console.error(`❌ Order item ${position} creation error:`, itemError)
          const message = (itemError as any)?.message || 'Insert order_items error'
          const details = (itemError as any)?.details || ''
          throw new Error(`Order item insert failed: ${message} ${details}`)
        }
        console.log(`✅ Order item ${position} created`)
          
        cartItems.push({
          photo: photoFileName,
          video: videoFileName,
          message: message || '',
          signature: signature || ''
        })
        
        // Incrémenter les compteurs
        photoCounter++
        videoCounter++
        
      } catch (uploadError) {
        console.error(`Upload error for item ${position}:`, uploadError)
        // Si l'upload échoue, supprimer la commande créée
        await supabaseAdmin
          .from('orders')
          .delete()
          .eq('id', order.id)
        throw uploadError
      }
      
      itemIndex++
    }

    // Créer le PaymentIntent Stripe avec gestion d'erreur améliorée
    let paymentIntent
    try {
      console.log('💳 Creating Stripe PaymentIntent for amount:', total)
      
      paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(total * 100), // Montant en centimes
        currency: 'eur',
        metadata: {
          orderId: order.id,
          orderNumber: order.order_number,
          itemCount: cartItems.length.toString(),
          customerEmail: customerInfo.email,
          timestamp: new Date().toISOString()
        },
        receipt_email: customerInfo.email,
        description: `Commande ${order.order_number} - ${cartItems.length} item(s)`,
      })

      console.log('✅ PaymentIntent created:', paymentIntent.id)

    } catch (stripeError: any) {
      console.error('❌ Stripe PaymentIntent creation failed:', stripeError)
      
      // Supprimer la commande si le payment intent échoue
      await supabaseAdmin
        .from('orders')
        .delete()
        .eq('id', order.id)
      
      return NextResponse.json({
        error: 'Erreur de création du paiement',
        details: stripeError.message,
        stripe_error_type: stripeError.type,
        orderId: order.id,
        orderNumber: order.order_number
      }, { status: 500 })
    }

    // Mettre à jour la commande avec l'ID du PaymentIntent
    try {
      await supabaseAdmin
        .from('orders')
        .update({ 
          payment_intent_id: paymentIntent.id,
          payment_status: 'pending'
        })
        .eq('id', order.id)

      console.log('✅ Order updated with PaymentIntent ID')

    } catch (updateError) {
      console.error('❌ Failed to update order with PaymentIntent ID:', updateError)
      
      // Annuler le payment intent si la mise à jour échoue
      try {
        await stripe.paymentIntents.cancel(paymentIntent.id)
        console.log('✅ PaymentIntent cancelled due to order update failure')
      } catch (cancelError) {
        console.error('❌ Failed to cancel PaymentIntent:', cancelError)
      }
      
      return NextResponse.json({
        error: 'Erreur de mise à jour de la commande',
        details: updateError instanceof Error ? updateError.message : 'Unknown error'
      }, { status: 500 })
    }

    console.log('🎉 Order created successfully:', {
      orderId: order.id,
      orderNumber: order.order_number,
      filesUploaded: cartItems.length,
      paymentIntentId: paymentIntent.id
    })

    return NextResponse.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      orderId: order.id,
      orderNumber: order.order_number,
      filesUploaded: cartItems.length,
    })
  } catch (error: any) {
    console.error('Error creating order with payment:', error)
    return NextResponse.json(
      { 
        error: 'Erreur lors de la création de la commande avec paiement',
        details: error?.message || 'Unknown error'
      },
      { status: 500 }
    )
  }
}