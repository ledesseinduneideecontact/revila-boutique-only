'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

export default function TestUrls() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const testOrderRetrieval = async () => {
    setLoading(true)
    try {
      // Récupérer l'ID de commande depuis sessionStorage ou utiliser un ID de test
      const currentOrderId = sessionStorage.getItem('currentOrderId')
      const testOrderId = currentOrderId || prompt('Entrez un ID de commande à tester:')
      
      if (!testOrderId) {
        setResult({ error: 'Aucun ID de commande fourni' })
        setLoading(false)
        return
      }
      
      const response = await fetch(`/api/orders/${testOrderId}`)
      const data = await response.json()
      
      setResult({
        success: response.ok,
        data,
        generatedUrls: data.order_items?.map((item: any) => ({
          originalPhoto: item.photo_gcs_url,
          originalVideo: item.video_gcs_url,
          builtPhotoUrl: item.photo_gcs_url?.startsWith('http') 
            ? item.photo_gcs_url 
            : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/revive.v3/${item.photo_gcs_url}`,
          builtVideoUrl: item.video_gcs_url?.startsWith('http') 
            ? item.video_gcs_url 
            : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/revive.v3/${item.video_gcs_url}`,
        }))
      })
    } catch (error) {
      setResult({ error: error.message })
    }
    setLoading(false)
  }

  const testUrlAccess = async (url: string) => {
    try {
      const response = await fetch(url, { method: 'HEAD' })
      return { url, accessible: response.ok, status: response.status }
    } catch (error) {
      return { url, accessible: false, error: error.message }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Test URLs Restoration</h1>
        
        <div className="space-y-6">
          <Button onClick={testOrderRetrieval} disabled={loading}>
            {loading ? 'Testing...' : 'Test Order Retrieval'}
          </Button>

          {result && (
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-semibold mb-4">Résultat du Test</h2>
              
              {result.error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                  <strong>Erreur:</strong> {result.error}
                </div>
              )}

              {result.success && (
                <div className="space-y-4">
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                    <strong>✅ Commande récupérée avec succès</strong>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">Informations client:</h3>
                    <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                      {JSON.stringify(result.data.customers, null, 2)}
                    </pre>
                  </div>

                  {result.generatedUrls && (
                    <div>
                      <h3 className="font-semibold mb-2">URLs générées:</h3>
                      {result.generatedUrls.map((item: any, index: number) => (
                        <div key={index} className="bg-gray-100 p-4 rounded mb-4">
                          <h4 className="font-medium mb-2">Item #{index + 1}</h4>
                          
                          <div className="space-y-2 text-sm">
                            <div>
                              <strong>Photo (chemin stocké):</strong> 
                              <code className="ml-2 bg-yellow-200 px-2 py-1 rounded">{item.originalPhoto}</code>
                            </div>
                            <div>
                              <strong>Photo (URL construite):</strong> 
                              <div className="mt-1">
                                <code className="bg-blue-200 px-2 py-1 rounded break-all">{item.builtPhotoUrl}</code>
                                <Button 
                                  size="sm" 
                                  className="ml-2"
                                  onClick={() => window.open(item.builtPhotoUrl, '_blank')}
                                >
                                  Tester
                                </Button>
                              </div>
                            </div>
                            
                            <div>
                              <strong>Vidéo (chemin stocké):</strong> 
                              <code className="ml-2 bg-yellow-200 px-2 py-1 rounded">{item.originalVideo}</code>
                            </div>
                            <div>
                              <strong>Vidéo (URL construite):</strong> 
                              <div className="mt-1">
                                <code className="bg-blue-200 px-2 py-1 rounded break-all">{item.builtVideoUrl}</code>
                                <Button 
                                  size="sm" 
                                  className="ml-2"
                                  onClick={() => window.open(item.builtVideoUrl, '_blank')}
                                >
                                  Tester
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Preview des fichiers */}
                          <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                              <h5 className="font-medium mb-2">Preview Photo:</h5>
                              <img 
                                src={item.builtPhotoUrl} 
                                alt="Preview" 
                                className="w-full h-32 object-cover rounded"
                                onError={(e) => {
                                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2ZmYyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjY2NjIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+RXJyZXVyPC90ZXh0Pjwvc3ZnPg=='
                                }}
                              />
                            </div>
                            <div>
                              <h5 className="font-medium mb-2">Preview Vidéo:</h5>
                              <video 
                                src={item.builtVideoUrl} 
                                className="w-full h-32 object-cover rounded"
                                controls
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none'
                                  const errorDiv = document.createElement('div')
                                  errorDiv.textContent = 'Erreur de chargement vidéo'
                                  errorDiv.className = 'w-full h-32 bg-red-100 rounded flex items-center justify-center text-red-600'
                                  e.currentTarget.parentNode?.appendChild(errorDiv)
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-6">
                <h3 className="font-semibold mb-2">Données brutes:</h3>
                <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto max-h-96">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}