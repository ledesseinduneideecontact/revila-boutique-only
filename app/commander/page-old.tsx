'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CartItem, PRICING } from '@/types'

export default function Commander() {
  const router = useRouter()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    postalCode: '',
    city: '',
    country: 'France',
  })
  const [promoCode, setPromoCode] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [promoDiscount, setPromoDiscount] = useState(0)

  const addToCart = () => {
    if (cartItems.length >= 5) {
      alert('Vous ne pouvez pas commander plus de 5 photos')
      return
    }

    const newItem: CartItem = {
      id: Date.now().toString(),
      photoFile: null as any,
      videoFile: null as any,
      photoPreview: '',
      videoPreview: '',
      message: '',
      signature: '',
      showMessage: false,
    }
    setCartItems([...cartItems, newItem])
  }

  const removeFromCart = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id))
  }

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    // Nettoyer les ";" des messages et signatures
    if (updates.message) {
      updates.message = updates.message.replace(/;/g, '')
    }
    if (updates.signature) {
      updates.signature = updates.signature.replace(/;/g, '')
    }
    
    setCartItems(cartItems.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ))
  }

  const toggleMessage = (id: string) => {
    setCartItems(cartItems.map(item => 
      item.id === id ? { ...item, showMessage: !item.showMessage } : item
    ))
  }

  const handlePhotoUpload = (id: string, file: File) => {
    const url = URL.createObjectURL(file)
    updateCartItem(id, { photoFile: file, photoPreview: url })
  }

  const handleVideoUpload = (id: string, file: File) => {
    const url = URL.createObjectURL(file)
    updateCartItem(id, { videoFile: file, videoPreview: url })
  }

  const calculateTotal = () => {
    const photoCount = cartItems.length
    if (photoCount === 0) return 0

    const photoPrice = PRICING.photos[photoCount as keyof typeof PRICING.photos] || 8.50
    const subtotal = (photoPrice * photoCount) + PRICING.shipping
    
    // Appliquer la réduction
    const total = subtotal - promoDiscount
    return Math.max(0, total) // Minimum 0€
  }

  const applyPromoCode = () => {
    const validCodes = {
      'TEST': 100,     // 100% de réduction - prix 1€ minimum
      'TEST2024': 100, // 100% de réduction
      'DEMO': 50,      // 50% de réduction
    }

    const code = promoCode.toUpperCase()
    if (validCodes[code as keyof typeof validCodes]) {
      const discountPercent = validCodes[code as keyof typeof validCodes]
      const photoCount = cartItems.length
      const photoPrice = PRICING.photos[photoCount as keyof typeof PRICING.photos] || 8.50
      const subtotal = (photoPrice * photoCount) + PRICING.shipping
      
      const discount = (subtotal * discountPercent) / 100
      setPromoDiscount(discount)
      setPromoApplied(true)
      alert(`Code promo appliqué ! Réduction de ${discountPercent}%`)
    } else {
      alert('Code promo invalide')
      setPromoCode('')
    }
  }

  const removePromoCode = () => {
    setPromoCode('')
    setPromoApplied(false)
    setPromoDiscount(0)
  }


  const validateForm = () => {
    if (cartItems.length === 0) {
      alert('Veuillez ajouter au moins une photo')
      return false
    }

    const incompleteItems = cartItems.filter(
      item => !item.photoFile || !item.videoFile
    )
    if (incompleteItems.length > 0) {
      alert('Veuillez ajouter une photo et une vidéo pour chaque élément')
      return false
    }

    // Validation des informations client
    if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email || 
        !customerInfo.address || !customerInfo.postalCode || !customerInfo.city) {
      alert('Veuillez remplir tous les champs obligatoires')
      return false
    }

    return true
  }

  const [isProcessing, setIsProcessing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsProcessing(true)

    try {
      // Créer FormData pour envoyer fichiers + données directement
      const formData = new FormData()
      
      // Ajouter les informations client
      formData.append('customerInfo', JSON.stringify(customerInfo))
      formData.append('total', calculateTotal().toString())
      formData.append('promoCode', promoApplied ? promoCode.toUpperCase() : '')
      formData.append('promoDiscount', promoDiscount.toString())
      
      // Ajouter chaque item avec ses fichiers
      cartItems.forEach((item, index) => {
        formData.append(`items[${index}][photo]`, item.photoFile)
        formData.append(`items[${index}][video]`, item.videoFile)
        formData.append(`items[${index}][message]`, item.message || '')
        formData.append(`items[${index}][signature]`, item.signature || '')
      })

      console.log('🚀 Envoi vers API de création de commande...')

      // Créer la commande avec fichiers et PaymentIntent
      const response = await fetch('/api/orders/create-with-payment', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.details || 'Erreur lors de la création de la commande')
      }

      const { clientSecret, orderId, orderNumber, filesUploaded } = await response.json()

      console.log('✅ Commande créée:', { orderNumber, filesUploaded })

      // Stocker les données pour la page de paiement
      sessionStorage.setItem('paymentData', JSON.stringify({
        clientSecret,
        orderId,
        orderNumber,
        customerInfo,
        total: calculateTotal(),
        filesUploaded
      }))
      
      // Rediriger vers la page de paiement Stripe
      router.push('/panier')

    } catch (error) {
      console.error('❌ Erreur création commande:', error)
      alert(`Erreur: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }


  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white py-6 shadow-sm">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center tracking-wide">REVIVE</h1>
        </div>
      </header>

      <div className="container mx-auto max-w-4xl px-4 py-8">
        <h2 className="text-3xl font-bold mb-8">Commander vos photos magiques</h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Photos */}
          <Card>
            <CardHeader>
              <CardTitle>Vos photos magiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {cartItems.map((item, index) => (
                <div key={item.id} className="border rounded-medium p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold">Photo {index + 1}</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 text-sm font-medium">Photo</label>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handlePhotoUpload(item.id, file)
                        }}
                        className="block w-full text-sm text-gray-900 border border-gray-300 rounded-soft cursor-pointer bg-gray-50 focus:outline-none"
                      />
                      {item.photoPreview && (
                        <img
                          src={item.photoPreview}
                          alt="Aperçu"
                          className="mt-2 w-full h-32 object-cover rounded-soft"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium">Vidéo</label>
                      <input
                        type="file"
                        accept="video/*"
                        required
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleVideoUpload(item.id, file)
                        }}
                        className="block w-full text-sm text-gray-900 border border-gray-300 rounded-soft cursor-pointer bg-gray-50 focus:outline-none"
                      />
                      {item.videoPreview && (
                        <video
                          src={item.videoPreview}
                          className="mt-2 w-full h-32 object-cover rounded-soft"
                          controls
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Bouton pour toggle le message */}
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleMessage(item.id)}
                        className="flex items-center gap-2 text-sm font-medium text-orange hover:text-orange-dark transition-colors"
                      >
                        <Plus className={`h-4 w-4 transition-transform ${item.showMessage ? 'rotate-45' : ''}`} />
                        {item.showMessage ? 'Masquer le message' : 'Ajouter un message à cette photo'}
                      </button>
                    </div>

                    {/* Section message (conditionellement affichée) */}
                    {item.showMessage && (
                      <div className="space-y-4 p-4 bg-gray-50 rounded-soft border">
                        <div>
                          <label className="block mb-2 text-sm font-medium">
                            Message personnalisé
                          </label>
                          <textarea
                            value={item.message}
                            onChange={(e) => updateCartItem(item.id, { message: e.target.value })}
                            className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                            rows={3}
                            placeholder="Votre message..."
                          />
                        </div>

                        <div>
                          <label className="block mb-2 text-sm font-medium">Signature</label>
                          <input
                            type="text"
                            value={item.signature}
                            onChange={(e) => updateCartItem(item.id, { signature: e.target.value })}
                            className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                            placeholder="Votre signature..."
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {cartItems.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={addToCart}
                  className="w-full"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter une photo
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle>Vos informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Prénom</label>
                  <input
                    type="text"
                    required
                    value={customerInfo.firstName}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, firstName: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium">Nom</label>
                  <input
                    type="text"
                    required
                    value={customerInfo.lastName}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, lastName: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Email</label>
                  <input
                    type="email"
                    required
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium">Téléphone</label>
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">Adresse</label>
                <input
                  type="text"
                  required
                  value={customerInfo.address}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Code postal</label>
                  <input
                    type="text"
                    required
                    value={customerInfo.postalCode}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, postalCode: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium">Ville</label>
                  <input
                    type="text"
                    required
                    value={customerInfo.city}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, city: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium">Pays</label>
                  <input
                    type="text"
                    required
                    value={customerInfo.country}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, country: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Récapitulatif */}
          <Card>
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>{cartItems.length} photo(s)</span>
                    <span>
                      {cartItems.length > 0 ? 
                        `${(PRICING.photos[cartItems.length as keyof typeof PRICING.photos] || 8.50) * cartItems.length}€` 
                        : '0€'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Livraison</span>
                    <span>{cartItems.length > 0 ? `${PRICING.shipping}€` : '0€'}</span>
                  </div>
                  
                  {/* Section Code Promo */}
                  <div className="pt-2 border-t">
                    {!promoApplied ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Code promo (ex: TEST2024)"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="flex-1 p-2 border border-gray-300 rounded-soft text-sm focus:border-orange focus:outline-none"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={applyPromoCode}
                          disabled={!promoCode || cartItems.length === 0}
                        >
                          Appliquer
                        </Button>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center">
                        <span className="text-green-600 font-medium">
                          Code promo appliqué
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-green-600">-{promoDiscount.toFixed(2)}€</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={removePromoCode}
                            className="text-red-600 hover:text-red-700"
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span className={calculateTotal() === 0 ? 'text-green-600' : ''}>
                      {calculateTotal().toFixed(2)}€
                      {calculateTotal() === 0 && ' (Gratuit!)'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Finalisation */}
          <Card className="bg-gray-50">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Finaliser votre commande</h3>
              <Button type="submit" size="lg" className="w-full" disabled={isProcessing}>
                {isProcessing ? 'Création de la commande...' : `Procéder au paiement - ${calculateTotal().toFixed(2)}€`}
              </Button>
              <p className="text-sm text-gray-600 mt-2 text-center">
                Paiement sécurisé avec Stripe
              </p>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  )
}