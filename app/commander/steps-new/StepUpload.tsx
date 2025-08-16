'use client'

import { useState, useRef } from 'react'
import { Upload, Image as ImageIcon, Video, MessageSquare, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PhotoItem } from '../CommanderWizardNew'

interface StepUploadProps {
  format: '10x15' | '20x30' | '30x45'
  withFrame: boolean
  onComplete: (photo: PhotoItem) => void
}

export default function StepUpload({ format, withFrame, onComplete }: StepUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string>('')
  const [videoPreview, setVideoPreview] = useState<string>('')
  const [message, setMessage] = useState('')
  const [signature, setSignature] = useState('')
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
    } else if (file.type.startsWith('video/')) {
      setVideoFile(file)
      setVideoPreview(URL.createObjectURL(file))
    }
  }

  const handleValidate = () => {
    if (!photoFile) return

    const photo: PhotoItem = {
      id: `photo-${Date.now()}`,
      format,
      withFrame,
      photoFile,
      videoFile: videoFile || undefined,
      photoPreview,
      videoPreview: videoPreview || undefined,
      message,
      signature,
      quantity: 1,
      isGift: false
    }

    onComplete(photo)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Zone d'upload photo */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-orange-500" />
          Votre photo
        </h3>

        {!photoPreview ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive ? 'border-orange-500 bg-orange-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 mb-2">Glissez votre photo ici ou</p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
            >
              Choisir une photo
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <p className="text-xs text-gray-500 mt-4">
              Formats acceptés : JPEG, PNG, WebP (max 10 MB)
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <img
              src={photoPreview}
              alt="Aperçu"
              className="w-full h-64 object-contain rounded-lg bg-gray-100"
            />
            <Button
              onClick={() => {
                setPhotoFile(null)
                setPhotoPreview('')
              }}
              variant="outline"
              className="w-full"
            >
              Changer la photo
            </Button>
          </div>
        )}
      </div>

      {/* Zone d'upload vidéo (optionnel) */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Video className="w-5 h-5 text-purple-500" />
          Vidéo associée (optionnel)
        </h3>

        {!videoPreview ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <Button
              onClick={() => videoInputRef.current?.click()}
              variant="outline"
              size="sm"
            >
              Ajouter une vidéo
            </Button>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <p className="text-xs text-gray-500 mt-2">
              MP4, WebM, MOV (max 50 MB)
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <video
              src={videoPreview}
              controls
              className="w-full h-40 object-contain rounded-lg bg-gray-100"
            />
            <Button
              onClick={() => {
                setVideoFile(null)
                setVideoPreview('')
              }}
              variant="outline"
              size="sm"
              className="w-full"
            >
              Supprimer la vidéo
            </Button>
          </div>
        )}
      </div>

      {/* Message personnalisé (optionnel) */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-pink-500" />
          Message personnalisé (optionnel)
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Votre message d'amour, de tendresse..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              rows={3}
              maxLength={150}
            />
            <p className="text-xs text-gray-500 mt-1">
              {message.length}/150 caractères
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Signature (optionnel)
            </label>
            <input
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Votre nom..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              maxLength={50}
            />
          </div>
        </div>
      </div>

      {/* Bouton de validation */}
      <Button
        onClick={handleValidate}
        disabled={!photoFile}
        className="w-full bg-orange-500 hover:bg-orange-600 text-white py-6 text-lg"
      >
        Valider et continuer
      </Button>
    </div>
  )
}