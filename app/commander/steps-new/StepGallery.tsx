'use client'

import { useState, useRef, useEffect } from 'react'
import { Plus, Minus, Gift, User, Copy, Trash2, Info, Play, MessageSquare, X, Edit, Tag, TrendingUp, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ConfirmationModal from './ConfirmationModal'
import type { PhotoItem } from '../CommanderWizardNew'
import { calculateOrderPricing, getPhotoPrice, CartItemPricing, PhotoFormat, DISCOUNT_TIERS } from '@/lib/pricing'
import { useAuthPrompt } from '@/lib/hooks/useAuthPrompt'
import AuthModal from '@/components/auth/AuthModal'

interface StepGalleryProps {
  photos: PhotoItem[]
  format: 'carre' | '10x15' | '20x30' | '30x45'
  withFrame: boolean
  onUpdate: (photos: PhotoItem[]) => void
  onNext: () => void
  onAddPhoto: () => void
}

interface EditModalProps {
  photo: PhotoItem | null
  isOpen: boolean
  onClose: () => void
  onSave: (updates: Partial<PhotoItem>) => void
}

interface PreviewModalProps {
  photo: PhotoItem | null
  isOpen: boolean
  onClose: () => void
}

interface GiftModalProps {
  photo: PhotoItem
  isOpen: boolean
  onClose: () => void
  onSave: (giftInfo: Partial<PhotoItem>) => void
}

function GiftModal({ photo, isOpen, onClose, onSave }: GiftModalProps) {
  const [firstName, setFirstName] = useState(photo?.giftFirstName || '')
  const [lastName, setLastName] = useState(photo?.giftLastName || '')
  const [address, setAddress] = useState(photo?.giftAddress || '')
  const [postalCode, setPostalCode] = useState(photo?.giftPostalCode || '')
  const [city, setCity] = useState(photo?.giftCity || '')

  const handleSave = () => {
    onSave({
      isGift: true,
      giftFirstName: firstName,
      giftLastName: lastName,
      giftAddress: address,
      giftPostalCode: postalCode,
      giftCity: city
    })
    onClose()
  }

  if (!isOpen || !photo) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-4">Adresse de livraison du cadeau</h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2 border rounded-lg"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code postal</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-orange-500 hover:bg-orange-600"
              disabled={!firstName || !lastName || !address || !postalCode || !city}
            >
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function EditModal({ photo, isOpen, onClose, onSave }: EditModalProps) {
  const [message, setMessage] = useState('')
  const [signature, setSignature] = useState('')
  const videoInputRef = useRef<HTMLInputElement>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState('')

  useEffect(() => {
    if (photo) {
      setMessage(photo.message || '')
      setSignature(photo.signature || '')
      setVideoPreview(photo.videoPreview || '')
    }
  }, [photo])

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file)
      setVideoPreview(URL.createObjectURL(file))
    }
  }

  const handleSave = () => {
    onSave({
      message,
      signature,
      videoFile: videoFile || photo?.videoFile,
      videoPreview: videoPreview || photo?.videoPreview
    })
    onClose()
  }

  if (!isOpen || !photo) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-semibold">Modifier la photo</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Aperçu de la photo */}
          <div className="mb-4">
            <img
              src={photo.photoPreview}
              alt="Aperçu"
              className="w-full h-48 object-contain bg-gray-100 rounded-lg"
            />
          </div>

          {/* Vidéo */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vidéo associée
            </label>
            {videoPreview ? (
              <div className="space-y-2">
                <video
                  src={videoPreview}
                  controls
                  className="w-full h-32 object-contain bg-gray-100 rounded-lg"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => videoInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                  >
                    Changer la vidéo
                  </Button>
                  <Button
                    onClick={() => {
                      setVideoFile(null)
                      setVideoPreview('')
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={() => videoInputRef.current?.click()}
                variant="outline"
                size="sm"
              >
                Ajouter une vidéo
              </Button>
            )}
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={handleVideoChange}
            />
          </div>

          {/* Message */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message personnalisé
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Votre message..."
              className="w-full p-3 border border-gray-300 rounded-lg resize-none"
              rows={3}
              maxLength={150}
            />
            <p className="text-xs text-gray-500 mt-1">{message.length}/150 caractères</p>
          </div>

          {/* Signature */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Signature
            </label>
            <input
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Votre nom..."
              className="w-full p-3 border border-gray-300 rounded-lg"
              maxLength={50}
            />
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button onClick={handleSave} className="bg-orange-500 hover:bg-orange-600">
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PreviewModal({ photo, isOpen, onClose }: PreviewModalProps) {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)

  if (!isOpen || !photo) return null

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-semibold">Aperçu de votre création</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Photo preview */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Photo</h4>
              <div className="relative bg-gray-100 rounded-lg overflow-hidden">
                {photo.photoPreview && (
                  <img
                    src={photo.photoPreview}
                    alt="Photo preview"
                    className="w-full h-auto"
                  />
                )}
                {photo.videoPreview && !isVideoPlaying && (
                  <button
                    onClick={() => setIsVideoPlaying(true)}
                    className="absolute inset-0 bg-black/30 flex items-center justify-center hover:bg-black/40 transition-colors"
                  >
                    <div className="bg-white rounded-full p-4">
                      <Play className="w-8 h-8 text-gray-700" />
                    </div>
                  </button>
                )}
              </div>
            </div>
            
            {/* Video preview */}
            {photo.videoPreview && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Vidéo associée</h4>
                <div className="relative bg-gray-100 rounded-lg overflow-hidden">
                  {isVideoPlaying ? (
                    <video
                      src={photo.videoPreview}
                      controls
                      autoPlay
                      className="w-full h-auto"
                      onEnded={() => setIsVideoPlaying(false)}
                    />
                  ) : (
                    <div className="aspect-video flex items-center justify-center">
                      <button
                        onClick={() => setIsVideoPlaying(true)}
                        className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                      >
                        <Play className="w-5 h-5" />
                        Lire la vidéo
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* Message preview */}
          {(photo.message || photo.signature) && (
            <div className="mt-6 p-4 bg-pink-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-pink-500" />
                Message personnalisé
              </h4>
              {photo.message && (
                <p className="text-gray-800 italic mb-2">"{photo.message}"</p>
              )}
              {photo.signature && (
                <p className="text-gray-600 text-sm">- {photo.signature}</p>
              )}
            </div>
          )}
          
          {/* Format info */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
            <p>Format: <strong>{photo.format} cm</strong> {photo.withFrame ? 'avec cadre noir' : 'sans cadre'}</p>
            <p>Quantité: <strong>{photo.quantity}</strong></p>
            {photo.isGift && (
              <p className="text-purple-600 mt-1">
                <Gift className="w-4 h-4 inline mr-1" />
                Envoi cadeau à {photo.giftFirstName} {photo.giftLastName}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function StepGallery({ photos, format, withFrame, onUpdate, onNext, onAddPhoto }: StepGalleryProps) {
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null)
  const [showGiftModal, setShowGiftModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [previewPhoto, setPreviewPhoto] = useState<PhotoItem | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editPhoto, setEditPhoto] = useState<PhotoItem | null>(null)
  
  // Hook pour le popup d'authentification
  const { shouldShowAuthPrompt, dismissAuthPrompt } = useAuthPrompt(photos.length)

  const updateQuantity = (id: string, delta: number) => {
    const updated = photos.map(photo => 
      photo.id === id 
        ? { ...photo, quantity: Math.max(1, photo.quantity + delta) }
        : photo
    )
    onUpdate(updated)
  }

  const duplicatePhoto = (id: string) => {
    const photo = photos.find(p => p.id === id)
    if (!photo) return
    
    const duplicate = {
      ...photo,
      id: `photo-${Date.now()}`,
      quantity: 1,
      isGift: false,
      giftFirstName: '',
      giftLastName: '',
      giftAddress: '',
      giftPostalCode: '',
      giftCity: ''
    }
    
    onUpdate([...photos, duplicate])
  }

  const deletePhoto = (id: string) => {
    setPhotoToDelete(id)
    setShowDeleteModal(true)
  }

  const confirmDeletePhoto = () => {
    if (photoToDelete) {
      onUpdate(photos.filter(p => p.id !== photoToDelete))
      setPhotoToDelete(null)
    }
    setShowDeleteModal(false)
  }

  const cancelDeletePhoto = () => {
    setPhotoToDelete(null)
    setShowDeleteModal(false)
  }

  const toggleGift = (id: string) => {
    const photo = photos.find(p => p.id === id)
    if (!photo) return

    if (!photo.isGift) {
      setSelectedPhotoId(id)
      setShowGiftModal(true)
    } else {
      const updated = photos.map(p => 
        p.id === id 
          ? { 
              ...p, 
              isGift: false,
              giftFirstName: '',
              giftLastName: '',
              giftAddress: '',
              giftPostalCode: '',
              giftCity: ''
            }
          : p
      )
      onUpdate(updated)
    }
  }

  const handleGiftSave = (giftInfo: Partial<PhotoItem>) => {
    const updated = photos.map(p => 
      p.id === selectedPhotoId 
        ? { ...p, ...giftInfo }
        : p
    )
    onUpdate(updated)
  }

  const handleEditSave = (updates: Partial<PhotoItem>) => {
    const updated = photos.map(p => 
      p.id === editPhoto?.id 
        ? { ...p, ...updates }
        : p
    )
    onUpdate(updated)
  }

  const addNewPhoto = () => {
    // Retourner à l'étape d'upload pour ajouter une nouvelle photo
    onAddPhoto()
  }

  const countForMe = photos.reduce((acc, p) => acc + (p.isGift ? 0 : p.quantity), 0)
  const countGift = photos.reduce((acc, p) => acc + (p.isGift ? p.quantity : 0), 0)
  
  // Calculer le prix total temporaire et les réductions
  const prepareCartItems = (): CartItemPricing[] => {
    const items: CartItemPricing[] = []
    
    photos.forEach(photo => {
      const priceInfo = getPhotoPrice(format as PhotoFormat, withFrame)
      items.push({
        format: format as PhotoFormat,
        withFrame: withFrame,
        quantity: photo.quantity,
        basePrice: priceInfo.photoPrice,
        discountedPrice: priceInfo.photoPrice,
        framePrice: priceInfo.framePrice,
        isGift: photo.isGift  // Ajout de l'information cadeau
      })
    })
    
    return items
  }
  
  const pricingData = calculateOrderPricing(prepareCartItems())
  const totalPhotos = countForMe + countGift
  
  // Déterminer le prochain palier
  const getNextTier = () => {
    const tiers = [2, 5, 10, 50, 100]
    for (const tier of tiers) {
      if (totalPhotos < tier) {
        return tier
      }
    }
    return null
  }
  
  const nextTier = getNextTier()
  const photosToNextTier = nextTier ? nextTier - totalPhotos : 0
  
  // Obtenir le pourcentage de réduction du prochain palier
  const getNextTierDiscount = () => {
    if (!nextTier) return 0
    if (nextTier === 2) return 50 // Offre duo
    if (nextTier === 5) return 15 // Tier 1
    if (nextTier === 10) return 25 // Tier 2
    if (nextTier === 50) return 35 // Tier 3
    if (nextTier === 100) return 45 // Tier 4
    return 0
  }
  
  const nextTierDiscount = getNextTierDiscount()

  return (
    <div className="space-y-6">
      {/* Titre de la galerie avec le format */}
      <div className="text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
          Galerie • Format {format === 'carre' ? '10×10 cm Polaroid' : format.replace('x', '×') + ' cm'}
        </h2>
        {withFrame && format !== 'carre' && (
          <p className="text-gray-600 mt-1">avec cadre noir</p>
        )}
      </div>

      {/* Galerie de photos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div key={photo.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Preview with photo and video indicator */}
            <div 
              className={`relative group cursor-pointer ${format === 'carre' ? 'bg-white p-3 pb-8' : 'aspect-square bg-gray-100'}`}
              onClick={() => {
                setPreviewPhoto(photo)
                setShowPreviewModal(true)
              }}
            >
              {photo.photoPreview && (
                <>
                  {format === 'carre' ? (
                    // Style Polaroid pour le format carré
                    <div className="aspect-square bg-gray-100">
                      <img 
                        src={photo.photoPreview} 
                        alt="Photo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    // Style normal pour les autres formats
                    <img 
                      src={photo.photoPreview} 
                      alt="Photo"
                      className="w-full h-full object-cover"
                    />
                  )}
                  
                  {/* Click overlay - Shows eye icon persistently */}
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center pointer-events-none">
                    <div className="bg-white/80 backdrop-blur-sm rounded-full p-2 shadow-lg">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-700">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    </div>
                  </div>
                  
                  {/* Message indicator */}
                  {photo.message && (
                    <div className="absolute bottom-2 left-2 bg-white/90 rounded-full p-1.5">
                      <MessageSquare className="w-4 h-4 text-pink-500" />
                    </div>
                  )}
                </>
              )}
              
              {/* Badge cadeau */}
              {photo.isGift && (
                <div className="absolute top-2 right-2 bg-purple-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                  Cadeau
                </div>
              )}
            </div>

            {/* Infos et contrôles */}
            <div className="p-4 space-y-3">
              {/* Message si présent */}
              {photo.message && (
                <div className="text-xs text-gray-600 italic">
                  "{photo.message}"
                  {photo.signature && <span className="block mt-1">- {photo.signature}</span>}
                </div>
              )}

              {/* Quantité */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Quantité :</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(photo.id, -1)}
                    className="w-8 h-8 rounded-full border hover:bg-gray-100 flex items-center justify-center"
                    disabled={photo.quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-semibold">{photo.quantity}</span>
                  <button
                    onClick={() => updateQuantity(photo.id, 1)}
                    className="w-8 h-8 rounded-full border hover:bg-gray-100 flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  onClick={() => toggleGift(photo.id)}
                  variant={photo.isGift ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                >
                  {photo.isGift ? <Gift className="w-4 h-4 mr-1" /> : <User className="w-4 h-4 mr-1" />}
                  {photo.isGift ? 'Cadeau' : 'Pour moi'}
                </Button>
                <Button
                  onClick={() => {
                    setEditPhoto(photo)
                    setShowEditModal(true)
                  }}
                  variant="outline"
                  size="sm"
                  title="Modifier"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => duplicatePhoto(photo.id)}
                  variant="outline"
                  size="sm"
                  title="Dupliquer"
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => deletePhoto(photo.id)}
                  variant="outline"
                  size="sm"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              {/* Adresse cadeau si applicable */}
              {photo.isGift && photo.giftFirstName && (
                <div className="text-xs text-gray-600 bg-purple-50 p-2 rounded">
                  <p className="font-semibold">Livraison à :</p>
                  <p>{photo.giftFirstName} {photo.giftLastName}</p>
                  <p>{photo.giftAddress}</p>
                  <p>{photo.giftPostalCode} {photo.giftCity}</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Bouton ajouter une photo avec offre Duo */}
        <button
          onClick={addNewPhoto}
          className={`bg-white rounded-xl shadow-lg overflow-hidden border-2 border-dashed transition-all min-h-[300px] flex flex-col items-center justify-center gap-3 ${
            totalPhotos === 1 
              ? 'border-orange-400 bg-gradient-to-br from-orange-50 to-yellow-50 hover:from-orange-100 hover:to-yellow-100' 
              : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50'
          }`}
        >
          {totalPhotos === 1 ? (
            <>
              <Tag className="w-10 h-10 text-orange-600" />
              <div className="text-center px-4">
                <p className="font-bold text-orange-900 text-lg">-50% sur la 2ème photo !</p>
                <p className="text-sm text-orange-700 mt-1">Ajoutez une photo du même format pour bénéficier de l'offre Duo</p>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Plus className="w-5 h-5 text-orange-600" />
                <span className="text-orange-800 font-medium">Ajouter maintenant</span>
              </div>
              <span className="text-xs text-gray-600 mt-1">Format {format} cm {withFrame ? 'avec cadre' : 'sans cadre'}</span>
            </>
          ) : (
            <>
              <Plus className="w-12 h-12 text-gray-400" />
              <span className="text-gray-600 font-medium">Ajouter une photo</span>
              <span className="text-xs text-gray-500">Format {format} cm {withFrame ? 'avec cadre' : 'sans cadre'}</span>
            </>
          )}
        </button>
      </div>

      {/* Résumé en bas avec prix */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="space-y-4">
          {/* Récapitulatif des quantités */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-gray-600" />
              <span>
                <strong>{countForMe}</strong> photo{countForMe !== 1 ? 's' : ''} pour moi
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-purple-600" />
              <span>
                <strong>{countGift}</strong> photo{countGift !== 1 ? 's' : ''} cadeau
              </span>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Sparkles className="w-5 h-5 text-yellow-600" />
              <span className="font-semibold">
                Total : {totalPhotos} photo{totalPhotos !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          
          {/* Prix - uniquement le sous-total */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-lg">Sous-total</span>
              <span className="font-bold text-xl text-orange-600">
                {pricingData.subtotal.toFixed(2)}€
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1 text-right">hors frais de livraison</p>
            
            {(pricingData.duoDiscount > 0 || pricingData.tierDiscount > 0) && (
              <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-2 text-center">
                <span className="text-green-700 font-semibold text-sm">
                  {pricingData.duoDiscount > 0 && pricingData.tierDiscount > 0 
                    ? `Offre Duo + ${pricingData.appliedTier} appliquées !`
                    : pricingData.duoDiscount > 0 
                    ? `Offre Duo appliquée !`
                    : `${pricingData.appliedTier} appliquée !`
                  }
                </span>
              </div>
            )}
          </div>
          
          {/* Bouton continuer */}
          <Button
            onClick={onNext}
            className="w-full bg-orange-500 hover:bg-orange-600 py-3"
            disabled={photos.length === 0}
          >
            Continuer vers le récapitulatif
          </Button>
        </div>
      </div>
      
      {/* Bannière de progression vers le prochain palier (sauf pour le palier 2 qui a déjà sa pub) */}
      {nextTier && photosToNextTier > 0 && nextTier > 2 && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-purple-900">
                Plus que {photosToNextTier} photo{photosToNextTier > 1 ? 's' : ''} pour atteindre le palier {nextTier} photos !
              </p>
              <p className="text-sm text-purple-700 mt-1">
                Bénéficiez de <span className="font-bold">-{nextTierDiscount}%</span> de réduction sur votre commande
              </p>
              {/* Barre de progression */}
              <div className="mt-2 bg-purple-100 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-500"
                  style={{ width: `${(totalPhotos / nextTier) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Information sur les frais de livraison */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-semibold mb-2">Frais de livraison :</p>
            <ul className="space-y-1">
              <li>• <strong>Pour vous :</strong> Minimum 2,99€ (ajusté selon le poids)</li>
              <li>• <strong>Cadeau :</strong> 2€ par photo cadeau</li>
              <li className="text-xs italic">Note : Si toutes les photos sont en cadeau (sauf s'il n'y en a qu'une), pas de frais de base.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal cadeau */}
      <GiftModal
        photo={photos.find(p => p.id === selectedPhotoId)!}
        isOpen={showGiftModal}
        onClose={() => setShowGiftModal(false)}
        onSave={handleGiftSave}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Confirmation de suppression"
        message="Êtes-vous sûr de vouloir supprimer cette photo ?"
        onConfirm={confirmDeletePhoto}
        onCancel={cancelDeletePhoto}
        confirmText="Supprimer"
        cancelText="Annuler"
        confirmVariant="destructive"
      />
      
      {/* Modal de prévisualisation */}
      <PreviewModal
        photo={previewPhoto}
        isOpen={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false)
          setPreviewPhoto(null)
        }}
      />
      
      {/* Modal d'édition */}
      <EditModal
        photo={editPhoto}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setEditPhoto(null)
        }}
        onSave={handleEditSave}
      />
      
      {/* Modal d'authentification */}
      <AuthModal
        isOpen={shouldShowAuthPrompt}
        onClose={dismissAuthPrompt}
        message="Créez un compte pour sauvegarder votre panier et reprendre votre commande plus tard !"
      />
    </div>
  )
}