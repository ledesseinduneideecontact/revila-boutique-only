'use client'

import { useRef, useState } from 'react'
import { Plus, X, Copy, Image, Video, Upload, Crop, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'
import { CartItem } from '@/types'
import PhotoCropper from '@/components/PhotoCropper'

interface CartItemBlockProps {
  item: CartItem
  index: number
  onPhotoUpload: (id: string, file: File) => void
  onVideoUpload: (id: string, file: File) => void
  onUpdate: (id: string, updates: Partial<CartItem>) => void
  onRemove: (id: string) => void
  onDuplicate: (id: string) => void
}

export default function CartItemBlock({
  item,
  index,
  onPhotoUpload,
  onVideoUpload,
  onUpdate,
  onRemove,
  onDuplicate
}: CartItemBlockProps) {
  const photoInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  
  // États pour le recadrage
  const [showCropper, setShowCropper] = useState(false)
  const [originalImageSrc, setOriginalImageSrc] = useState<string>('')

  console.log('🎯 CartItemBlock rendered:', { id: item.id, showMessage: item.showMessage })

  const handlePhotoDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    const file = files[0]
    if (file && file.type.startsWith('image/')) {
      handlePhotoSelection(file)
    }
  }

  const handleVideoDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    const file = files[0]
    if (file && file.type.startsWith('video/')) {
      onVideoUpload(item.id, file)
    }
  }

  // Nouvelle fonction pour gérer la sélection de photo
  const handlePhotoSelection = (file: File) => {
    const url = URL.createObjectURL(file)
    setOriginalImageSrc(url)
    setShowCropper(true)
  }

  // Fonction dédiée pour ouvrir le file picker photo
  const openPhotoPicker = () => {
    if (photoInputRef.current) {
      photoInputRef.current.focus();
      photoInputRef.current.click();
    } else {
      console.error('❌ Photo input ref is null!')
    }
  }

  // Gérer la validation du recadrage
  const handleCropComplete = (croppedFile: File) => {
    onPhotoUpload(item.id, croppedFile)
    setShowCropper(false)
    URL.revokeObjectURL(originalImageSrc) // Nettoyer l'URL temporaire
  }

  // Gérer l'annulation du recadrage
  const handleCropCancel = () => {
    setShowCropper(false)
    URL.revokeObjectURL(originalImageSrc) // Nettoyer l'URL temporaire
  }

  return (
    <>
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 space-y-6 border border-orange-200 shadow-sm">
        
        {/* Header avec numéro et boutons */}
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-lg text-gray-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
              {index + 1}
            </span>
            Photo magique #{index + 1}
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDuplicate(item.id)}
              className="text-orange-500 hover:text-orange-700 hover:bg-orange-50 rounded-full p-2 transition-colors"
              title="Dupliquer ce bloc"
            >
              <Copy className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-2 transition-colors"
              title="Supprimer ce bloc"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Upload Photo et Vidéo côte à côte */}
        <div className="grid grid-cols-2 gap-6">
          
          {/* Photo Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">📸 Photo</label>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                console.log('📸 Photo input changed!', e.target.files)
                const file = e.target.files?.[0]
                if (file) {
                  console.log('📸 Photo file selected:', file.name)
                  handlePhotoSelection(file)
                }
              }}
            />
            
            {item.photoPreview ? (
              <div className="relative group">
                <div className="w-full h-32 bg-gray-50 rounded-lg border-2 border-gray-200 overflow-hidden flex items-center justify-center">
                  <img
                    src={item.photoPreview}
                    alt="Aperçu photo"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded text-xs font-medium hover:bg-white/30 transition-colors"
                  >
                    Changer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.photoPreview) {
                        setOriginalImageSrc(item.photoPreview)
                        setShowCropper(true)
                      }
                    }}
                    className="bg-blue-500/80 backdrop-blur-sm text-white px-3 py-1 rounded text-xs font-medium hover:bg-blue-600/80 transition-colors flex items-center gap-1"
                  >
                    <Crop className="w-3 h-3" />
                    Recadrer
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDrop={handlePhotoDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={openPhotoPicker}
                className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-colors cursor-pointer flex flex-col items-center justify-center text-gray-600"
              >
                <Image className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Glissez votre photo ici</span>
                <span className="text-xs text-gray-500">ou cliquez pour parcourir</span>
                <span className="text-xs text-blue-600 mt-1">Format 10cm × 15cm</span>
              </div>
            )}
          </div>

          {/* Video Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">🎬 Vidéo</label>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                console.log('🎬 Video input changed!', e.target.files)
                const file = e.target.files?.[0]
                if (file) {
                  console.log('🎬 Video file selected:', file.name)
                  onVideoUpload(item.id, file)
                }
              }}
            />
            
            {item.videoPreview ? (
              <div className="relative group">
                <div className="w-full h-32 bg-gray-50 rounded-lg border-2 border-gray-200 overflow-hidden flex items-center justify-center">
                  <video
                    src={item.videoPreview}
                    className="max-w-full max-h-full object-contain"
                    controls
                  />
                </div>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="absolute top-2 right-2 bg-black/70 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onDrop={handleVideoDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => {
                  console.log('🎬 Video zone clicked!', videoInputRef.current)
                  if (videoInputRef.current) {
                    videoInputRef.current.click()
                  } else {
                    console.error('❌ Video input ref is null!')
                  }
                }}
                className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-colors cursor-pointer flex flex-col items-center justify-center text-gray-600"
              >
                <Video className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Glissez votre vidéo ici</span>
                <span className="text-xs text-gray-500">ou cliquez pour parcourir</span>
              </div>
            )}
          </div>
        </div>

        {/* Section Message personnalisé */}
        <div className="border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={() => onUpdate(item.id, { showMessage: !item.showMessage })}
            className="flex items-center justify-between w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-700">+ Message personnalisé</span>
            </div>
            {item.showMessage ? (
              <ChevronUp className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            )}
          </button>

          {item.showMessage && (
            <div className="mt-4 space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message personnalisé
                </label>
                <textarea
                  value={item.message}
                  onChange={(e) => onUpdate(item.id, { message: e.target.value })}
                  placeholder="Écrivez votre message personnalisé ici..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {item.message.length}/500 caractères
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Signature
                </label>
                <input
                  type="text"
                  value={item.signature}
                  onChange={(e) => onUpdate(item.id, { signature: e.target.value })}
                  placeholder="Votre signature..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  maxLength={100}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {item.signature.length}/100 caractères
                </p>
              </div>

              <div className="text-xs text-gray-600 bg-white p-3 rounded border">
                <strong>💡 Astuce :</strong> Ces informations seront imprimées au dos de votre photo magique. 
                Utilisez des caractères simples pour une meilleure lisibilité.
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Modal de recadrage */}
      {showCropper && (
        <PhotoCropper
          imageSrc={originalImageSrc}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
    </>
  )
}