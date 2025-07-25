'use client'

import { useRef } from 'react'
import { Plus, X, Copy, Image, Video, Upload } from 'lucide-react'
import { CartItem } from '@/types'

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

  console.log('🎯 CartItemBlock rendered:', { id: item.id, showMessage: item.showMessage })

  const handlePhotoDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    const file = files[0]
    if (file && file.type.startsWith('image/')) {
      onPhotoUpload(item.id, file)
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

  // Fonction dédiée pour ouvrir le file picker photo
  const openPhotoPicker = () => {
    if (photoInputRef.current) {
      // Certains navigateurs nécessitent un focus avant le click
      photoInputRef.current.focus();
      photoInputRef.current.click();
    } else {
      console.error('❌ Photo input ref is null!')
    }
  }

  return (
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
                onPhotoUpload(item.id, file)
              }
            }}
          />
          
          {item.photoPreview ? (
            <div className="relative group">
              <img
                src={item.photoPreview}
                alt="Aperçu photo"
                className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center text-white text-sm font-medium"
              >
                Changer la photo
              </button>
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
              <video
                src={item.videoPreview}
                className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                controls
              />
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

      {/* Toggle Message */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => {
            console.log('💬 Toggle message clicked! Current state:', item.showMessage)
            onUpdate(item.id, { showMessage: !item.showMessage })
          }}
          className="flex items-center gap-2 text-sm font-medium text-black hover:text-gray-900 transition-colors"
        >
          <Plus className={`h-4 w-4 transition-transform ${item.showMessage ? 'rotate-45' : ''}`} />
          {item.showMessage ? 'Masquer le message' : 'Ajouter un message personnel'}
        </button>

        {/* Message développé */}
        {item.showMessage && (
          <div className="space-y-4 p-4 bg-gray-50 rounded-xl border">
            <div>
              <label className="block mb-2 text-sm font-semibold text-gray-700">
                Message personnalisé
              </label>
              <textarea
                value={item.message}
                onChange={(e) => onUpdate(item.id, { message: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none resize-none"
                rows={3}
                placeholder="Écrivez votre message personnalisé..."
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-gray-700">Signature</label>
              <input
                type="text"
                value={item.signature}
                onChange={(e) => onUpdate(item.id, { signature: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                placeholder="Votre signature..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}