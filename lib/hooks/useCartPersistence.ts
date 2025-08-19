'use client'

import { useEffect, useCallback, useRef } from 'react'
import { useAuth } from '@/lib/supabase/auth-context'
import { createClient } from '@supabase/supabase-js'
import type { PhotoItem } from '@/app/commander/CommanderWizardNew'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface CartData {
  currentStep: number
  format: 'carre' | '10x15' | '20x30' | '30x45'
  withFrame: boolean
  photos: PhotoItem[]
}

export function useCartPersistence() {
  const { user } = useAuth()
  const saveTimeoutRef = useRef<NodeJS.Timeout>()
  const lastSavedDataRef = useRef<string>('')

  // Sauvegarder le panier
  const saveCart = useCallback(async (cartData: CartData) => {
    if (!user) return { error: 'Non connecté' }

    try {
      // Vérifier si les données ont changé
      const dataString = JSON.stringify(cartData)
      if (dataString === lastSavedDataRef.current) {
        return { success: true }
      }

      // Récupérer ou créer le panier actif
      let { data: existingCart, error: fetchError } = await supabase
        .from('saved_carts')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single()

      let cartId: string

      if (fetchError || !existingCart) {
        // Créer un nouveau panier
        const { data: newCart, error: createError } = await supabase
          .from('saved_carts')
          .insert({
            user_id: user.id,
            current_step: cartData.currentStep,
            cart_data: { format: cartData.format, withFrame: cartData.withFrame }
          })
          .select('id')
          .single()

        if (createError || !newCart) {
          throw new Error('Erreur création panier')
        }

        cartId = newCart.id
      } else {
        cartId = existingCart.id

        // Mettre à jour le panier existant
        await supabase
          .from('saved_carts')
          .update({
            current_step: cartData.currentStep,
            cart_data: { format: cartData.format, withFrame: cartData.withFrame },
            updated_at: new Date().toISOString()
          })
          .eq('id', cartId)
      }

      // Supprimer les anciens items
      await supabase
        .from('saved_cart_items')
        .delete()
        .eq('cart_id', cartId)

      // Insérer les nouveaux items
      if (cartData.photos.length > 0) {
        const items = cartData.photos.map((photo, index) => ({
          cart_id: cartId,
          format: photo.format,
          with_frame: photo.withFrame,
          photo_url: photo.photoPreview, // En production, uploader le fichier
          video_url: photo.videoPreview, // En production, uploader le fichier
          photo_original_name: photo.photoFile?.name,
          video_original_name: photo.videoFile?.name,
          message: photo.message,
          signature: photo.signature,
          quantity: photo.quantity,
          is_gift: photo.isGift,
          gift_first_name: photo.giftFirstName,
          gift_last_name: photo.giftLastName,
          gift_address: photo.giftAddress,
          gift_postal_code: photo.giftPostalCode,
          gift_city: photo.giftCity,
          position: index
        }))

        const { error: insertError } = await supabase
          .from('saved_cart_items')
          .insert(items)

        if (insertError) {
          console.error('Erreur sauvegarde items:', insertError)
        }
      }

      lastSavedDataRef.current = dataString
      return { success: true }
    } catch (error) {
      console.error('Erreur sauvegarde panier:', error)
      return { error: 'Erreur sauvegarde' }
    }
  }, [user])

  // Sauvegarder avec debounce
  const saveCartDebounced = useCallback((cartData: CartData) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveCart(cartData)
    }, 2000) // Sauvegarder après 2 secondes d'inactivité
  }, [saveCart])

  // Récupérer le panier sauvegardé
  const loadCart = useCallback(async () => {
    if (!user) return null

    try {
      // Récupérer le panier actif
      const { data: cart, error: cartError } = await supabase
        .from('saved_carts')
        .select(`
          *,
          saved_cart_items (*)
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single()

      if (cartError || !cart) {
        return null
      }

      // Reconstruire les données du panier
      const photos: PhotoItem[] = cart.saved_cart_items
        .sort((a: any, b: any) => a.position - b.position)
        .map((item: any) => ({
          id: item.id,
          format: item.format,
          withFrame: item.with_frame,
          photoPreview: item.photo_url,
          videoPreview: item.video_url,
          message: item.message || '',
          signature: item.signature || '',
          quantity: item.quantity,
          isGift: item.is_gift,
          giftFirstName: item.gift_first_name,
          giftLastName: item.gift_last_name,
          giftAddress: item.gift_address,
          giftPostalCode: item.gift_postal_code,
          giftCity: item.gift_city
        }))

      return {
        currentStep: cart.current_step,
        format: cart.cart_data?.format || 'carre',
        withFrame: cart.cart_data?.withFrame || false,
        photos
      }
    } catch (error) {
      console.error('Erreur chargement panier:', error)
      return null
    }
  }, [user])

  // Nettoyer à la déconnexion
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [])

  return {
    saveCart,
    saveCartDebounced,
    loadCart,
    isAuthenticated: !!user
  }
}