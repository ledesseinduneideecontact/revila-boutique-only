'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, Plus, Check, Lock, Star, Image, Video, MessageSquare, Copy } from 'lucide-react'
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
  const [isProcessing, setIsProcessing] = useState(false)

  const addToCart = () => {
    console.log('🔘 addToCart clicked!')
    if (cartItems.length >= 5) {
      alert('Vous ne pouvez pas commander plus de 5 photos')
      return
    }

    const newItem: CartItem = {
      id: Date.now().toString(),
      photoFile: null,
      videoFile: null,
      photoPreview: '',
      videoPreview: '',
      message: '',
      signature: '',
      showMessage: false,
    }
    setCartItems([...cartItems, newItem])
    console.log('✅ Item added, new length:', cartItems.length + 1)
  }

  const removeFromCart = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id))
  }

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCartItems(cartItems.map(item => 
      item.id === id ? { ...item, ...updates } : item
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
    
    const total = subtotal - promoDiscount
    return Math.max(0, total)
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

    if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email || 
        !customerInfo.address || !customerInfo.postalCode || !customerInfo.city) {
      alert('Veuillez remplir tous les champs obligatoires')
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('🔄 handleSubmit called')
    
    if (!validateForm()) {
      console.log('❌ Validation failed')
      return
    }

    setIsProcessing(true)

    try {
      const total = calculateTotal()
      const formData = new FormData()
      
      formData.append('customerInfo', JSON.stringify(customerInfo))
      formData.append('total', total.toString())
      formData.append('promoCode', promoApplied ? promoCode.toUpperCase() : '')
      formData.append('promoDiscount', promoDiscount.toString())
      
      cartItems.forEach((item, index) => {
        formData.append(`items[${index}][photo]`, item.photoFile)
        formData.append(`items[${index}][video]`, item.videoFile)
        formData.append(`items[${index}][message]`, item.message || '')
        formData.append(`items[${index}][signature]`, item.signature || '')
      })

      if (total <= 0) {
        formData.set('total', '0.01')
      }

      const response = await fetch('/api/orders/create-with-payment', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.details || 'Erreur lors de la création de la commande')
      }

      const { clientSecret, orderId, orderNumber, filesUploaded } = await response.json()

      sessionStorage.setItem('paymentData', JSON.stringify({
        clientSecret,
        orderId,
        orderNumber,
        customerInfo,
        total: total <= 0 ? 0.01 : total,
        filesUploaded
      }))
      
      router.push('/panier')

    } catch (error) {
      console.error('❌ Erreur création commande:', error)
      alert(`Erreur lors de la création de la commande:\n${error.message}`)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header moderne */}
      <header className="bg-white py-8 shadow-xl border-b border-border-light">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl font-black text-accent-primary tracking-tight">
              REVELO
            </h1>
            <p className="text-text-secondary mt-3 font-semibold text-lg">Photos magiques qui prennent vie</p>
          </div>
        </div>
      </header>

      <div className="container mx-auto max-w-5xl px-4 py-12">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section Photos */}
          <Card className="border border-border-light shadow-light bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-text-white py-8 shadow-lg">
              <CardTitle className="text-2xl font-bold flex items-center gap-3">
                <Star className="w-6 h-6" />
                Vos photos magiques
              </CardTitle>
              <p className="text-text-white/80 mt-2">Ajoutez jusqu'à 5 photos avec leurs vidéos correspondantes</p>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              
              {/* Affichage des items */}
              {cartItems.map((item, index) => (
                <CartItemComponent 
                  key={item.id} 
                  item={item} 
                  index={index}
                  onPhotoUpload={handlePhotoUpload}
                  onVideoUpload={handleVideoUpload}
                  onUpdate={updateCartItem}
                  onRemove={removeFromCart}
                />
              ))}

              {/* Bouton d'ajout */}
              {cartItems.length < 5 && (
                <div 
                  onClick={addToCart}
                  className="w-full py-8 border-2 border-dashed border-orange-400 text-orange-600 hover:border-orange-500 hover:bg-orange-50 rounded-2xl transition-all duration-300 flex items-center justify-center font-medium cursor-pointer"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  Ajouter une photo magique
                </div>
              )}
              
            </CardContent>
          </Card>

          {/* Section Informations */}
          <Card className="border border-border-light shadow-light bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 text-text-white py-8 shadow-lg">
              <CardTitle className="text-2xl font-bold flex items-center gap-3">
                <MessageSquare className="w-6 h-6" />
                Vos informations
              </CardTitle>
              <p className="text-text-white/80 mt-2">Pour la livraison de vos photos magiques</p>
            </CardHeader>
            <CardContent className="p-8 space-y-6 bg-white/50 backdrop-blur-sm">
              <div className="grid md:grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="Prénom *"
                  value={customerInfo.firstName}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, firstName: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                  required
                />
                <input
                  type="text"
                  placeholder="Nom *"
                  value={customerInfo.lastName}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, lastName: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <input
                  type="email"
                  placeholder="Email *"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                  required
                />
                <input
                  type="tel"
                  placeholder="Téléphone"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                />
              </div>

              <input
                type="text"
                placeholder="Adresse *"
                value={customerInfo.address}
                onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                required
              />

              <div className="grid md:grid-cols-3 gap-6">
                <input
                  type="text"
                  placeholder="Code postal *"
                  value={customerInfo.postalCode}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, postalCode: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                  required
                />
                <input
                  type="text"
                  placeholder="Ville *"
                  value={customerInfo.city}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, city: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                  required
                />
                <input
                  type="text"
                  placeholder="Pays *"
                  value={customerInfo.country}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, country: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Section Récapitulatif */}
          <Card className="border border-border-light shadow-light bg-gradient-to-br from-green-50 to-green-100 rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-text-white py-8 shadow-lg">
              <CardTitle className="text-2xl font-bold flex items-center gap-3">
                <Check className="w-6 h-6" />
                Récapitulatif de votre commande
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 bg-white/50 backdrop-blur-sm">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-border-light">
                  <span className="font-medium text-text-primary">{cartItems.length} photo(s) magique(s)</span>
                  <span className="font-semibold text-text-primary">
                    {cartItems.length > 0 ? 
                      `${(PRICING.photos[cartItems.length as keyof typeof PRICING.photos] || 8.50) * cartItems.length}€` 
                      : '0€'
                    }
                  </span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-border-light">
                  <span className="font-medium text-text-primary">Livraison</span>
                  <span className="font-semibold text-text-primary">
                    {cartItems.length > 0 ? `${PRICING.shipping}€` : '0€'}
                  </span>
                </div>

                <div className="bg-section-recap rounded-2xl p-6 text-text-white">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold">Total</span>
                    <div className="text-right">
                      <span className="text-3xl font-bold">
                        {calculateTotal().toFixed(2)}€
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bouton Final */}
          <div className="text-center space-y-6">
            <Button 
              type="submit" 
              size="lg" 
              disabled={isProcessing}
              className="w-full max-w-md py-6 text-lg font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-2xl shadow-light hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              {isProcessing ? (
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Création de la commande...
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5" />
                  Procéder au paiement - {calculateTotal().toFixed(2)}€
                </div>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Composant pour chaque item du panier
function CartItemComponent({ 
  item, 
  index, 
  onPhotoUpload, 
  onVideoUpload, 
  onUpdate, 
  onRemove 
}: {
  item: CartItem
  index: number
  onPhotoUpload: (id: string, file: File) => void
  onVideoUpload: (id: string, file: File) => void
  onUpdate: (id: string, updates: Partial<CartItem>) => void
  onRemove: (id: string) => void
}) {
  const photoInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 space-y-6 border border-orange-200 shadow-sm">
      <div className="flex justify-between items-center">
        <h4 className="font-bold text-lg text-text-primary flex items-center gap-2">
          <span className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
            {index + 1}
          </span>
          Photo magique #{index + 1}
        </h4>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(item.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Photo Upload */}
        <div className="space-y-3">
          <h5 className="font-semibold text-gray-800 flex items-center gap-2">
            <Image className="w-5 h-5 text-orange-500" />
            Photo à imprimer
          </h5>
          
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onPhotoUpload(item.id, file)
            }}
          />
          
          {item.photoPreview ? (
            <div className="relative group">
              <img
                src={item.photoPreview}
                alt="Aperçu photo"
                className="w-full h-56 object-cover rounded-2xl shadow-lg border-2 border-orange-200"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="bg-white text-gray-800 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Changer la photo
                </button>
              </div>
              <div className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                ✓ Photo ajoutée
              </div>
            </div>
          ) : (
            <div 
              onClick={() => photoInputRef.current?.click()}
              className="border-3 border-dashed border-orange-300 rounded-2xl p-8 text-center hover:border-orange-500 hover:bg-orange-50 transition-all duration-300 cursor-pointer bg-gradient-to-br from-orange-25 to-orange-50 h-56 flex flex-col items-center justify-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <Image className="w-8 h-8 text-orange-500" />
              </div>
              <p className="text-lg font-semibold text-gray-800 mb-2">Ajouter une photo</p>
              <p className="text-sm text-gray-600 mb-3">JPG, PNG, WebP jusqu'à 10MB</p>
              <div className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors">
                Parcourir les fichiers
              </div>
            </div>
          )}
        </div>

        {/* Video Upload */}
        <div className="space-y-3">
          <h5 className="font-semibold text-gray-800 flex items-center gap-2">
            <Video className="w-5 h-5 text-orange-500" />
            Vidéo à associer
          </h5>
          
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onVideoUpload(item.id, file)
            }}
          />
          
          {item.videoPreview ? (
            <div className="relative group">
              <video
                src={item.videoPreview}
                className="w-full h-56 object-cover rounded-2xl shadow-lg border-2 border-orange-200"
                controls
                poster=""
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl flex items-center justify-center pointer-events-none">
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="bg-white text-gray-800 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center gap-2 pointer-events-auto"
                >
                  <Upload className="w-4 h-4" />
                  Changer la vidéo
                </button>
              </div>
              <div className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                ✓ Vidéo ajoutée
              </div>
            </div>
          ) : (
            <div 
              onClick={() => videoInputRef.current?.click()}
              className="border-3 border-dashed border-orange-300 rounded-2xl p-8 text-center hover:border-orange-500 hover:bg-orange-50 transition-all duration-300 cursor-pointer bg-gradient-to-br from-orange-25 to-orange-50 h-56 flex flex-col items-center justify-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <Video className="w-8 h-8 text-orange-500" />
              </div>
              <p className="text-lg font-semibold text-gray-800 mb-2">Ajouter une vidéo</p>
              <p className="text-sm text-gray-600 mb-3">MP4, WebM jusqu'à 50MB</p>
              <div className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors">
                Parcourir les fichiers
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Message Section */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onUpdate(item.id, { showMessage: !item.showMessage })}
          className="flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors"
        >
          <Plus className={`h-4 w-4 transition-transform ${item.showMessage ? 'rotate-45' : ''}`} />
          {item.showMessage ? 'Masquer le message' : 'Ajouter un message personnel'}
        </button>

        {item.showMessage && (
          <div className="space-y-4 p-6 bg-white rounded-xl border border-border-light shadow-light">
            <div>
              <label className="block mb-3 text-sm font-semibold text-text-primary">
                Message personnalisé
              </label>
              <textarea
                value={item.message}
                onChange={(e) => onUpdate(item.id, { message: e.target.value })}
                className="w-full p-4 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300 resize-none"
                rows={3}
                placeholder="Écrivez votre message personnalisé..."
              />
            </div>

            <div>
              <label className="block mb-3 text-sm font-semibold text-text-primary">Signature</label>
              <input
                type="text"
                value={item.signature}
                onChange={(e) => onUpdate(item.id, { signature: e.target.value })}
                className="w-full p-4 border-2 border-border-light rounded-xl focus:border-accent-primary focus:outline-none transition-all duration-300"
                placeholder="Votre signature..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}