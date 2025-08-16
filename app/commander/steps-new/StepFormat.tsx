'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check } from 'lucide-react'

interface StepFormatProps {
  onSelect: (format: '10x15' | '20x30' | '30x45', withFrame: boolean) => void
}

const formats = [
  { size: '10x15', width: 15, height: 10, scale: 0.5 },
  { size: '20x30', width: 30, height: 20, scale: 0.75 },
  { size: '30x45', width: 45, height: 30, scale: 1 }
]

const prices = {
  '10x15': { withoutFrame: 9.50, withFrame: 19.50 },
  '20x30': { withoutFrame: 15.90, withFrame: 30.00 },
  '30x45': { withoutFrame: 22.90, withFrame: 40.00 }
}

export default function StepFormat({ onSelect }: StepFormatProps) {
  const [selected, setSelected] = useState<{ format: string, withFrame: boolean } | null>(null)

  const handleSelect = (format: '10x15' | '20x30' | '30x45', withFrame: boolean) => {
    setSelected({ format, withFrame })
    setTimeout(() => onSelect(format, withFrame), 300) // Petit délai pour voir la sélection
  }

  return (
    <div className="space-y-8">
      {/* Grille de sélection - Mobile: 2 colonnes x 3 lignes, Desktop: 2 lignes x 3 colonnes */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {/* Sur mobile: colonne 1 (sans cadre), sur desktop: ligne 1 */}
        {formats.map((format) => (
          <button
            key={`${format.size}-sans`}
            onClick={() => handleSelect(format.size as '10x15' | '20x30' | '30x45', false)}
            className={`relative bg-white rounded-xl shadow-lg overflow-visible transition-all hover:shadow-xl hover:scale-105 ${
              selected?.format === format.size && !selected.withFrame ? 'ring-4 ring-orange-500' : ''
            }`}
          >
            {/* Badge sélection */}
            {selected?.format === format.size && !selected.withFrame && (
              <div className="absolute top-2 right-2 z-10 bg-orange-500 rounded-full p-1">
                <Check className="w-5 h-5 text-white" />
              </div>
            )}

            {/* Image avec dimensions variables */}
            <div className="py-10 px-10 md:py-12 md:px-12 flex items-center justify-center bg-gradient-to-b from-gray-50 to-white overflow-visible">
              <div className="relative" style={{ transform: `scale(${format.scale})` }}>
                <img
                  src="/image-montagne.webp"
                  alt={`Format ${format.size}`}
                  className="w-32 h-auto object-cover"
                />
                
                {/* Cotations - texte horizontal (largeur) */}
                <div className="absolute left-0 right-0 text-center" style={{ top: `${-20/format.scale}px` }}>
                  <span className="text-gray-600" style={{ fontSize: `${12/format.scale}px` }}>
                    {format.width} cm
                  </span>
                </div>
                
                {/* Cotations - texte vertical (hauteur) */}
                <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${-30/format.scale}px` }}>
                  <span className="text-gray-600 inline-block -rotate-90" style={{ fontSize: `${12/format.scale}px` }}>
                    {format.height} cm
                  </span>
                </div>
              </div>
            </div>

            {/* Informations */}
            <div className="p-4 border-t bg-blue-50">
              <h3 className="font-semibold text-gray-900">{format.size} cm</h3>
              <p className="text-sm text-blue-700 mt-1">Sans cadre</p>
              <p className="text-lg font-bold text-orange-600 mt-2">
                {prices[format.size as keyof typeof prices].withoutFrame.toFixed(2)}€
              </p>
            </div>
          </button>
        ))}

        {/* Sur mobile: colonne 2 (avec cadre), sur desktop: ligne 2 */}
        {formats.map((format) => (
          <button
            key={`${format.size}-avec`}
            onClick={() => handleSelect(format.size as '10x15' | '20x30' | '30x45', true)}
            className={`relative bg-white rounded-xl shadow-lg overflow-visible transition-all hover:shadow-xl hover:scale-105 ${
              selected?.format === format.size && selected.withFrame ? 'ring-4 ring-orange-500' : ''
            }`}
          >
            {/* Badge sélection */}
            {selected?.format === format.size && selected.withFrame && (
              <div className="absolute top-2 right-2 z-10 bg-orange-500 rounded-full p-1">
                <Check className="w-5 h-5 text-white" />
              </div>
            )}

            {/* Image avec cadre */}
            <div className="py-12 px-12 md:py-14 md:px-14 flex items-center justify-center bg-gradient-to-b from-gray-100 to-white overflow-visible">
              <div className="relative" style={{ transform: `scale(${format.scale})` }}>
                {/* Cadre noir avec angles droits */}
                <div className="p-2 bg-gradient-to-br from-gray-900 to-black shadow-xl">
                  <img
                    src="/image-montagne.webp"
                    alt={`Format ${format.size} avec cadre`}
                    className="w-32 h-auto object-cover"
                  />
                </div>
                
                {/* Cotations - texte horizontal (largeur) */}
                <div className="absolute left-0 right-0 text-center" style={{ top: `${-20/format.scale}px` }}>
                  <span className="text-gray-600" style={{ fontSize: `${12/format.scale}px` }}>
                    {format.width} cm
                  </span>
                </div>
                
                {/* Cotations - texte vertical (hauteur) */}
                <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${-30/format.scale}px` }}>
                  <span className="text-gray-600 inline-block -rotate-90" style={{ fontSize: `${12/format.scale}px` }}>
                    {format.height} cm
                  </span>
                </div>
              </div>
            </div>

            {/* Informations */}
            <div className="p-4 border-t bg-purple-50">
              <h3 className="font-semibold text-gray-900">{format.size} cm</h3>
              <p className="text-sm text-purple-700 mt-1">Avec cadre noir</p>
              <p className="text-lg font-bold text-orange-600 mt-2">
                {prices[format.size as keyof typeof prices].withFrame.toFixed(2)}€
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Information supplémentaire */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
        <p className="text-sm text-blue-700">
          <strong>💡 Astuce :</strong> Les photos avec cadre sont prêtes à offrir ou à accrocher directement !
        </p>
      </div>
    </div>
  )
}