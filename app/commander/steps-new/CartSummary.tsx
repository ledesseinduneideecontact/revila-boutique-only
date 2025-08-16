'use client'

import { Trash2, Plus, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CartFormat } from '../CommanderWizardNew'

interface CartSummaryProps {
  cart: CartFormat[]
  onUpdateCart: (cart: CartFormat[]) => void
  onProceedToInfo: () => void
  onContinueShopping: () => void
}

const PRICES = {
  '10x15': { withoutFrame: 9.50, withFrame: 19.50 },
  '20x30': { withoutFrame: 15.90, withFrame: 30.00 },
  '30x45': { withoutFrame: 22.90, withFrame: 40.00 }
}

const SHIPPING_PRICES = {
  withoutFrame: 2.99,
  withFrame: 6.50,
  perGift: 2.00
}

export default function CartSummary({ cart, onUpdateCart, onProceedToInfo, onContinueShopping }: CartSummaryProps) {
  const removeFormat = (index: number) => {
    const newCart = cart.filter((_, i) => i !== index)
    onUpdateCart(newCart)
  }

  const calculateFormatTotal = (format: CartFormat) => {
    const price = PRICES[format.format][format.withFrame ? 'withFrame' : 'withoutFrame']
    return format.photos.reduce((acc, photo) => acc + (price * photo.quantity), 0)
  }

  const calculateSubtotal = () => {
    return cart.reduce((acc, format) => acc + calculateFormatTotal(format), 0)
  }

  const calculateShipping = () => {
    let hasFramedPhotos = false
    let giftCount = 0

    cart.forEach(format => {
      if (format.withFrame) hasFramedPhotos = true
      format.photos.forEach(photo => {
        if (photo.isGift) giftCount += photo.quantity
      })
    })

    const baseShipping = hasFramedPhotos ? SHIPPING_PRICES.withFrame : SHIPPING_PRICES.withoutFrame
    const giftShipping = giftCount * SHIPPING_PRICES.perGift
    
    return { base: baseShipping, gift: giftShipping, total: baseShipping + giftShipping }
  }

  const shipping = calculateShipping()
  const subtotal = calculateSubtotal()
  const total = subtotal + shipping.total

  // Grouper les photos par destination
  const groupPhotosByDestination = (format: CartFormat) => {
    const forMe: typeof format.photos = []
    const gifts: { [key: string]: typeof format.photos } = {}

    format.photos.forEach(photo => {
      if (!photo.isGift) {
        forMe.push(photo)
      } else {
        const key = `${photo.giftFirstName}_${photo.giftLastName}_${photo.giftAddress}`
        if (!gifts[key]) gifts[key] = []
        gifts[key].push(photo)
      }
    })

    return { forMe, gifts }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Votre panier est vide</h2>
          <p className="text-gray-600 mb-6">Ajoutez des photos pour commencer</p>
          <Button onClick={onContinueShopping} className="bg-orange-500 hover:bg-orange-600">
            Commencer mes achats
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Version Desktop */}
      <div className="hidden md:block">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4">Format</th>
                <th className="text-left p-4">Photos</th>
                <th className="text-left p-4">Destination</th>
                <th className="text-right p-4">Prix</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {cart.map((format, formatIndex) => {
                const { forMe, gifts } = groupPhotosByDestination(format)
                const rowCount = (forMe.length > 0 ? 1 : 0) + Object.keys(gifts).length
                
                return (
                  <>
                    {/* Photos pour moi */}
                    {forMe.length > 0 && (
                      <tr key={`${formatIndex}-forme`} className="border-b">
                        <td className="p-4" rowSpan={rowCount}>
                          <div className="font-semibold">{format.format} cm</div>
                          <div className="text-sm text-gray-600">
                            {format.withFrame ? 'Avec cadre' : 'Sans cadre'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2 flex-wrap">
                            {forMe.map((photo) => (
                              <div key={photo.id} className="relative">
                                <img 
                                  src={photo.photoPreview} 
                                  alt=""
                                  className="w-16 h-16 object-cover rounded"
                                />
                                {photo.quantity > 1 && (
                                  <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                    {photo.quantity}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-sm text-gray-600">Pour moi</span>
                        </td>
                        <td className="p-4 text-right" rowSpan={rowCount}>
                          <div className="font-semibold">
                            {calculateFormatTotal(format).toFixed(2)}€
                          </div>
                        </td>
                        <td className="p-4" rowSpan={rowCount}>
                          <button
                            onClick={() => removeFormat(formatIndex)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    )}
                    
                    {/* Photos cadeaux */}
                    {Object.entries(gifts).map(([key, giftPhotos], giftIndex) => {
                      const firstPhoto = giftPhotos[0]
                      return (
                        <tr key={`${formatIndex}-gift-${giftIndex}`} className="border-b">
                          {forMe.length === 0 && giftIndex === 0 && (
                            <>
                              <td className="p-4" rowSpan={Object.keys(gifts).length}>
                                <div className="font-semibold">{format.format} cm</div>
                                <div className="text-sm text-gray-600">
                                  {format.withFrame ? 'Avec cadre' : 'Sans cadre'}
                                </div>
                              </td>
                            </>
                          )}
                          <td className="p-4">
                            <div className="flex gap-2 flex-wrap">
                              {giftPhotos.map((photo) => (
                                <div key={photo.id} className="relative">
                                  <img 
                                    src={photo.photoPreview} 
                                    alt=""
                                    className="w-16 h-16 object-cover rounded"
                                  />
                                  {photo.quantity > 1 && (
                                    <span className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                      {photo.quantity}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              <div className="font-medium text-purple-600">Cadeau pour :</div>
                              <div>{firstPhoto.giftFirstName} {firstPhoto.giftLastName}</div>
                              <div className="text-gray-600">
                                {firstPhoto.giftAddress}<br />
                                {firstPhoto.giftPostalCode} {firstPhoto.giftCity}
                              </div>
                            </div>
                          </td>
                          {forMe.length === 0 && giftIndex === 0 && (
                            <>
                              <td className="p-4 text-right" rowSpan={Object.keys(gifts).length}>
                                <div className="font-semibold">
                                  {calculateFormatTotal(format).toFixed(2)}€
                                </div>
                              </td>
                              <td className="p-4" rowSpan={Object.keys(gifts).length}>
                                <button
                                  onClick={() => removeFormat(formatIndex)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </td>
                            </>
                          )}
                        </tr>
                      )
                    })}
                  </>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Version Mobile */}
      <div className="md:hidden space-y-4">
        {cart.map((format, formatIndex) => {
          const { forMe, gifts } = groupPhotosByDestination(format)
          
          return (
            <div key={formatIndex} className="bg-white rounded-xl shadow-lg p-4">
              {/* Format */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-semibold">{format.format} cm</div>
                  <div className="text-sm text-gray-600">
                    {format.withFrame ? 'Avec cadre' : 'Sans cadre'}
                  </div>
                </div>
                <button
                  onClick={() => removeFormat(formatIndex)}
                  className="text-red-500"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Photos et destinations */}
              <div className="space-y-3">
                {forMe.length > 0 && (
                  <div className="flex gap-4 pb-3 border-b">
                    <div className="flex gap-2 flex-wrap flex-1">
                      {forMe.map((photo) => (
                        <div key={photo.id} className="relative">
                          <img 
                            src={photo.photoPreview} 
                            alt=""
                            className="w-12 h-12 object-cover rounded"
                          />
                          {photo.quantity > 1 && (
                            <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                              {photo.quantity}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="text-sm text-gray-600">Pour moi</div>
                  </div>
                )}

                {Object.entries(gifts).map(([key, giftPhotos]) => {
                  const firstPhoto = giftPhotos[0]
                  return (
                    <div key={key} className="flex gap-4 pb-3 border-b">
                      <div className="flex gap-2 flex-wrap flex-1">
                        {giftPhotos.map((photo) => (
                          <div key={photo.id} className="relative">
                            <img 
                              src={photo.photoPreview} 
                              alt=""
                              className="w-12 h-12 object-cover rounded"
                            />
                            {photo.quantity > 1 && (
                              <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                                {photo.quantity}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="text-xs">
                        <div className="font-medium text-purple-600">Cadeau</div>
                        <div>{firstPhoto.giftFirstName} {firstPhoto.giftLastName}</div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Prix */}
              <div className="mt-3 pt-3 border-t text-right">
                <span className="font-semibold text-lg">
                  {calculateFormatTotal(format).toFixed(2)}€
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Récapitulatif des prix */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="space-y-3">
          <div className="flex justify-between">
            <span>Sous-total</span>
            <span className="font-semibold">{subtotal.toFixed(2)}€</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Frais de livraison</span>
            <span>{shipping.base.toFixed(2)}€</span>
          </div>
          {shipping.gift > 0 && (
            <div className="flex justify-between text-sm text-gray-600">
              <span>Frais cadeaux</span>
              <span>{shipping.gift.toFixed(2)}€</span>
            </div>
          )}
          <div className="pt-3 border-t flex justify-between text-xl font-bold">
            <span>Total</span>
            <span className="text-orange-600">{total.toFixed(2)}€</span>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button 
            onClick={onContinueShopping}
            variant="outline"
            className="flex-1"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter d'autres photos
          </Button>
          <Button 
            onClick={onProceedToInfo}
            className="flex-1 bg-orange-500 hover:bg-orange-600"
          >
            Continuer vers le paiement
          </Button>
        </div>
      </div>
    </div>
  )
}