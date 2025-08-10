'use client'

import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import { X, Check, RotateCw } from 'lucide-react'

interface PhotoCropperProps {
  imageSrc: string
  onCropComplete: (croppedImage: File, meta: { orientation: 'portrait' | 'landscape' }) => void
  onCancel: () => void
  initialOrientation?: 'portrait' | 'landscape'
}

interface Point {
  x: number
  y: number
}

interface Area {
  x: number
  y: number
  width: number
  height: number
}

export default function PhotoCropper({ imageSrc, onCropComplete, onCancel, initialOrientation = 'portrait' }: PhotoCropperProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // Ratio pour format photo 10cm x 15cm (portrait) ou 15x10 (paysage)
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(initialOrientation)
  const PHOTO_ASPECT_RATIO = orientation === 'portrait' ? 2 / 3 : 3 / 2

  const onCropCompleteCallback = useCallback(
    (croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels)
    },
    []
  )

  const createCroppedImage = useCallback(async () => {
    if (!croppedAreaPixels) return

    setIsProcessing(true)
    
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const image = new Image()

      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = reject
        image.src = imageSrc
      })

      // Calculer les dimensions finales en respectant le ratio et la qualité d'impression
      // Dimension cible: côté long ~1800px (≈ 15cm @ 300DPI), respecte l'orientation
      const longSide = 1800
      const targetWidth = orientation === 'portrait' ? Math.round(longSide * (2/3)) : longSide
      const targetHeight = orientation === 'portrait' ? longSide : Math.round(longSide * (2/3))
      
      canvas.width = targetWidth
      canvas.height = targetHeight

      if (ctx) {
        // Appliquer la rotation si nécessaire
        if (rotation !== 0) {
          ctx.translate(canvas.width / 2, canvas.height / 2)
          ctx.rotate((rotation * Math.PI) / 180)
          ctx.translate(-canvas.width / 2, -canvas.height / 2)
        }

        // Dessiner l'image recadrée en préservant les proportions
        ctx.drawImage(
          image,
          croppedAreaPixels.x,
          croppedAreaPixels.y,
          croppedAreaPixels.width,
          croppedAreaPixels.height,
          0,
          0,
          targetWidth,
          targetHeight
        )
      }

      // Convertir en File
      canvas.toBlob((blob) => {
        if (blob) {
          const croppedFile = new File([blob], 'cropped-photo.jpg', {
            type: 'image/jpeg',
            lastModified: Date.now(),
          })
          onCropComplete(croppedFile, { orientation })
        }
        setIsProcessing(false)
      }, 'image/jpeg', 0.9)

    } catch (error) {
      console.error('Erreur lors du recadrage:', error)
      setIsProcessing(false)
    }
  }, [croppedAreaPixels, imageSrc, rotation, onCropComplete])

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-4 md:p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4 md:mb-6">
          <div>
            <h3 className="text-lg md:text-xl font-bold text-gray-800">Recadrer votre photo</h3>
            <p className="text-xs md:text-sm text-gray-600">Format d'impression 10×15 ou 15×10</p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full p-2 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zone de recadrage */}
        <div className="relative h-64 md:h-96 bg-gray-100 rounded-lg overflow-hidden mb-4 md:mb-6">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={PHOTO_ASPECT_RATIO}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropCompleteCallback}
            showGrid={false}
            style={{
              containerStyle: {
                width: '100%',
                height: '100%',
                backgroundColor: 'transparent',
              },
            }}
          />
        </div>

        {/* Contrôles */}
        <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
          {/* Orientation */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <span className="text-xs md:text-sm font-medium text-gray-700">Orientation:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`px-2 md:px-3 py-1 rounded border text-xs md:text-sm ${orientation==='portrait' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
              >
                10×15 (portrait)
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`px-2 md:px-3 py-1 rounded border text-xs md:text-sm ${orientation==='landscape' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
              >
                15×10 (paysage)
              </button>
            </div>
          </div>
          
          {/* Zoom */}
          <div>
            <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
              Zoom: {Math.round(zoom * 100)}%
            </label>
            <input
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Rotation */}
          <div className="flex items-center gap-2 md:gap-4">
            <label className="text-xs md:text-sm font-medium text-gray-700 whitespace-nowrap">
              Rotation: {rotation}°
            </label>
            <input
              type="range"
              min={0}
              max={360}
              step={90}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <button
              onClick={() => setRotation((prev) => (prev + 90) % 360)}
              className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full p-1 md:p-2 transition-colors"
              title="Rotation 90°"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 md:gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 md:px-6 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors font-medium text-sm md:text-base"
          >
            Annuler
          </button>
          <button
            onClick={createCroppedImage}
            disabled={isProcessing || !croppedAreaPixels}
            className="px-4 md:px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors font-medium flex items-center gap-2 text-sm md:text-base"
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="hidden sm:inline">Traitement...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Valider le recadrage</span>
                <span className="sm:hidden">Valider</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
} 