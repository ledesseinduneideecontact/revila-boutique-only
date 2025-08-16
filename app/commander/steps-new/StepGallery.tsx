'use client'

import { useState } from 'react'
import { Plus, Minus, Gift, User, Copy, Trash2, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PhotoItem } from '../CommanderWizardNew'

interface StepGalleryProps {
  photos: PhotoItem[]
  format: '10x15' | '20x30' | '30x45'
  withFrame: boolean
  onUpdate: (photos: PhotoItem[]) => void
  onNext: () => void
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

export default function StepGallery({ photos, format, withFrame, onUpdate, onNext }: StepGalleryProps) {
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null)
  const [showGiftModal, setShowGiftModal] = useState(false)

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
    onUpdate(photos.filter(p => p.id !== id))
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

  const addNewPhoto = () => {
    // Rediriger vers l'étape d'upload pour ajouter une nouvelle photo
    window.history.back()
  }

  const countForMe = photos.reduce((acc, p) => acc + (p.isGift ? 0 : p.quantity), 0)
  const countGift = photos.reduce((acc, p) => acc + (p.isGift ? p.quantity : 0), 0)

  return (
    <div className="space-y-6">
      {/* Information sur les frais de livraison */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-semibold mb-2">Frais de livraison :</p>
            <ul className="space-y-1">
              <li>• <strong>Pour moi :</strong> Un seul frais de livraison ({withFrame ? '6,50€' : '2,99€'}) pour toutes vos photos</li>
              <li>• <strong>Cadeau :</strong> 2€ de frais par envoi cadeau (en plus des frais de base)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Galerie de photos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div key={photo.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Image */}
            <div className="aspect-square relative bg-gray-100">
              {photo.photoPreview && (
                <img 
                  src={photo.photoPreview} 
                  alt="Photo"
                  className="w-full h-full object-cover"
                />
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
                  onClick={() => duplicatePhoto(photo.id)}
                  variant="outline"
                  size="sm"
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => deletePhoto(photo.id)}
                  variant="outline"
                  size="sm"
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

        {/* Bouton ajouter une photo */}
        <button
          onClick={addNewPhoto}
          className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-dashed border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition-all min-h-[300px] flex flex-col items-center justify-center gap-3"
        >
          <Plus className="w-12 h-12 text-gray-400" />
          <span className="text-gray-600 font-medium">Ajouter une photo</span>
          <span className="text-xs text-gray-500">Format {format} cm {withFrame ? 'avec cadre' : 'sans cadre'}</span>
        </button>
      </div>

      {/* Résumé en bas */}
      <div className="bg-gray-100 rounded-lg p-4 flex justify-between items-center">
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-gray-600" />
            <span className="text-sm">
              <strong>{countForMe}</strong> photo{countForMe !== 1 ? 's' : ''} pour moi
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-purple-600" />
            <span className="text-sm">
              <strong>{countGift}</strong> photo{countGift !== 1 ? 's' : ''} cadeau
            </span>
          </div>
        </div>
        
        <Button
          onClick={onNext}
          className="bg-orange-500 hover:bg-orange-600"
          disabled={photos.length === 0}
        >
          Continuer
        </Button>
      </div>

      {/* Modal cadeau */}
      <GiftModal
        photo={photos.find(p => p.id === selectedPhotoId)!}
        isOpen={showGiftModal}
        onClose={() => setShowGiftModal(false)}
        onSave={handleGiftSave}
      />
    </div>
  )
}