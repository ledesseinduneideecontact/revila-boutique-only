'use client'

import { useState } from 'react'
import { Search, Package, User, MapPin, CreditCard, Calendar, CheckCircle, Clock, Truck, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface OrderDetails {
  order: {
    id: string
    order_number: string
    status: string
    created_at: string
    total_amount: number
    subtotal_amount: number
    discount_amount: number
    shipping_cost: number
    promo_code?: string
  }
  customer: {
    first_name: string
    last_name: string
    email: string
    phone?: string
    address?: string
    postal_code?: string
    city?: string
  }
  items: Array<{
    item_number: string
    categorie?: string
    unit_price: number
    photo_filename?: string
    video_filename?: string
    message_text?: string
    message_signature?: string
    cadeau?: boolean
    nom?: string
    adresse?: string
    code_postal?: string
    ville?: string
  }>
}

export default function MaCommandePage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!orderNumber.trim()) {
      setError('Veuillez entrer un numéro de commande')
      return
    }

    setLoading(true)
    setError('')
    setOrderDetails(null)

    try {
      const response = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: orderNumber.trim() })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Commande introuvable')
      }

      const data = await response.json()
      setOrderDetails(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      processing: { label: 'En traitement', color: 'bg-blue-100 text-blue-800', icon: Package },
      shipped: { label: 'Expédiée', color: 'bg-purple-100 text-purple-800', icon: Truck },
      delivered: { label: 'Livrée', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      cancelled: { label: 'Annulée', color: 'bg-red-100 text-red-800', icon: AlertCircle }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    const Icon = config.icon

    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon className="w-4 h-4" />
        {config.label}
      </span>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getItemDescription = (item: any) => {
    if (item.categorie?.startsWith('cadre-')) {
      const format = item.categorie.replace('cadre-', '')
      return `Cadre ${format.replace('x', '×')} cm`
    }
    return item.photo_filename ? 'Photo personnalisée' : 'Article'
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Suivre ma commande</h1>
          <p className="text-gray-600">Entrez votre numéro de commande pour voir les détails</p>
        </div>

        {/* Formulaire de recherche */}
        <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="REV-XXXXXXXXXXXX-XXXXXXXXX"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                disabled={loading}
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  Recherche...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Rechercher
                </span>
              )}
            </Button>
          </div>
          {error && (
            <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {error}
            </p>
          )}
        </form>

        {/* Détails de la commande */}
        {orderDetails && (
          <div className="space-y-6">
            {/* En-tête de la commande */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">
                    Commande {orderDetails.order.order_number}
                  </h2>
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(orderDetails.order.created_at)}
                  </p>
                </div>
                {getStatusBadge(orderDetails.order.status)}
              </div>

              {/* Timeline de statut */}
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      orderDetails.order.status !== 'cancelled' ? 'bg-green-500' : 'bg-gray-300'
                    }`}>
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">Commande reçue</p>
                    </div>
                  </div>
                  
                  <div className="flex-1 mx-4">
                    <div className="h-1 bg-gray-200 rounded">
                      <div className={`h-1 rounded ${
                        ['processing', 'shipped', 'delivered'].includes(orderDetails.order.status) 
                          ? 'bg-green-500 w-full' 
                          : 'bg-gray-300 w-0'
                      }`}></div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      ['processing', 'shipped', 'delivered'].includes(orderDetails.order.status)
                        ? 'bg-green-500' 
                        : 'bg-gray-300'
                    }`}>
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">En préparation</p>
                    </div>
                  </div>

                  <div className="flex-1 mx-4">
                    <div className="h-1 bg-gray-200 rounded">
                      <div className={`h-1 rounded ${
                        ['shipped', 'delivered'].includes(orderDetails.order.status)
                          ? 'bg-green-500 w-full'
                          : 'bg-gray-300 w-0'
                      }`}></div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      orderDetails.order.status === 'delivered'
                        ? 'bg-green-500'
                        : 'bg-gray-300'
                    }`}>
                      <Truck className="w-5 h-5 text-white" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">Livrée</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Informations client */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-orange-500" />
                Informations de livraison
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Nom</p>
                  <p className="font-medium">{orderDetails.customer.first_name} {orderDetails.customer.last_name}</p>
                </div>
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="font-medium">{orderDetails.customer.email}</p>
                </div>
                {orderDetails.customer.phone && (
                  <div>
                    <p className="text-gray-600">Téléphone</p>
                    <p className="font-medium">{orderDetails.customer.phone}</p>
                  </div>
                )}
                {orderDetails.customer.address && (
                  <div>
                    <p className="text-gray-600">Adresse</p>
                    <p className="font-medium">
                      {orderDetails.customer.address}<br />
                      {orderDetails.customer.postal_code} {orderDetails.customer.city}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Articles commandés */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-orange-500" />
                Articles commandés
              </h3>
              <div className="space-y-3">
                {orderDetails.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start py-3 border-b last:border-0">
                    <div className="flex-1">
                      <p className="font-medium">{getItemDescription(item)}</p>
                      {item.message_text && (
                        <p className="text-sm text-gray-600 mt-1">Message : {item.message_text}</p>
                      )}
                      {item.cadeau && item.nom && (
                        <p className="text-sm text-orange-600 mt-1">
                          🎁 Cadeau pour {item.nom}
                        </p>
                      )}
                    </div>
                    <p className="font-medium">{item.unit_price.toFixed(2)}€</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Récapitulatif des prix */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-orange-500" />
                Récapitulatif
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Sous-total</span>
                  <span>{orderDetails.order.subtotal_amount.toFixed(2)}€</span>
                </div>
                {orderDetails.order.discount_amount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Réduction {orderDetails.order.promo_code && `(${orderDetails.order.promo_code})`}</span>
                    <span>-{orderDetails.order.discount_amount.toFixed(2)}€</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Frais de livraison</span>
                  <span>{orderDetails.order.shipping_cost.toFixed(2)}€</span>
                </div>
                <div className="pt-2 border-t flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="text-orange-600">{orderDetails.order.total_amount.toFixed(2)}€</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}