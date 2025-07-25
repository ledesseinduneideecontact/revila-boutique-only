'use client'

import { useState } from 'react'

interface WebhookTestResult {
  success: boolean
  message: string
  data?: any
  error?: string
  status?: number
  responseTime?: number
}

export default function TestWebhookPage() {
  const [result, setResult] = useState<WebhookTestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [customOrderId, setCustomOrderId] = useState('')

  const testWebhook = async (orderId?: string) => {
    setLoading(true)
    const startTime = Date.now()
    
    try {
      const payload = {
        orderId: orderId || `test-${Date.now()}`,
        test: true,
        timestamp: new Date().toISOString()
      }

      console.log('🔗 Testing webhook with payload:', payload)

      const response = await fetch('/api/test/n8n', {
        method: 'GET'
      })
      
      const result = await response.json()
      const responseTime = Date.now() - startTime

      setResult({
        ...result,
        responseTime
      })
    } catch (error) {
      const responseTime = Date.now() - startTime
      setResult({
        success: false,
        message: 'Erreur lors du test webhook',
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime
      })
    }
    setLoading(false)
  }

  const testDirectWebhook = async () => {
    setLoading(true)
    const startTime = Date.now()
    
    try {
      const webhookUrl = 'https://primary-production-be41.up.railway.app/webhook/4b18ffa4-6a37-4694-b45f-7fec78b22092'
      
      // Générer un UUID valide pour le test ou utiliser le customOrderId
      const generateUUID = () => {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          const r = Math.random() * 16 | 0
          const v = c == 'x' ? r : (r & 0x3 | 0x8)
          return v.toString(16)
        })
      }
      
      const testOrderId = customOrderId || generateUUID()
      
      // Payload identique à celui envoyé par le webhook Stripe
      const payload = {
        orderId: testOrderId
      }

      console.log('🎯 Testing webhook directly:', { webhookUrl, payload })

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'REVIVE-Test/1.0'
        },
        body: JSON.stringify(payload)
      })

      const responseTime = Date.now() - startTime
      let responseData

      try {
        const responseText = await response.text()
        responseData = responseText ? JSON.parse(responseText) : null
      } catch {
        responseData = await response.text()
      }

      setResult({
        success: response.ok,
        message: response.ok 
          ? `✅ Webhook direct répond ! Status: ${response.status}` 
          : `❌ Webhook direct erreur: ${response.status} ${response.statusText}`,
        status: response.status,
        responseTime,
        data: {
          webhookUrl,
          payload,
          response: responseData,
          headers: Object.fromEntries(response.headers.entries())
        }
      })
    } catch (error) {
      const responseTime = Date.now() - startTime
      setResult({
        success: false,
        message: '💥 Erreur réseau - webhook inaccessible',
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime
      })
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">🔗 Test Webhook N8N</h1>
        
        {/* Configuration actuelle */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Configuration Actuelle</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold">Environnement:</span>
              <code className="ml-2 bg-gray-100 px-2 py-1 rounded">development</code>
            </div>
            <div>
              <span className="font-semibold">URL Test:</span>
              <code className="ml-2 bg-blue-100 px-2 py-1 rounded text-xs break-all">
                https://primary-production-be41.up.railway.app/webhook/4b18ffa4-6a37-4694-b45f-7fec78b22092
              </code>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Tests</h2>
          
          <div className="space-y-4">
            {/* Custom Order ID */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Order ID personnalisé (optionnel):
              </label>
              <input
                type="text"
                value={customOrderId}
                onChange={(e) => setCustomOrderId(e.target.value)}
                placeholder="ex: test-commande-123"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>

            {/* Test buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => testWebhook(customOrderId)}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {loading ? '🔄 Test via API...' : '🔗 Test via API /test/n8n'}
              </button>
              
              <button 
                onClick={testDirectWebhook}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {loading ? '🔄 Test direct...' : '🎯 Test Direct Webhook'}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Résultat du Test</h2>
            
            <div className={`p-4 rounded-lg mb-4 ${
              result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`font-semibold ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                  {result.success ? '✅ Succès' : '❌ Échec'}
                </span>
                {result.responseTime && (
                  <span className="text-sm text-gray-600">
                    {result.responseTime}ms
                  </span>
                )}
              </div>
              
              <div className={result.success ? 'text-green-700' : 'text-red-700'}>
                {result.message}
              </div>
              
              {result.status && (
                <div className="text-sm mt-2">
                  <span className="font-semibold">Status HTTP:</span> {result.status}
                </div>
              )}
              
              {result.error && (
                <div className="mt-2 p-3 bg-red-100 border border-red-300 rounded text-red-800 text-sm">
                  <span className="font-semibold">Erreur:</span> {result.error}
                </div>
              )}
            </div>

            {result.data && (
              <details className="mt-4">
                <summary className="cursor-pointer font-semibold text-gray-700 hover:text-gray-900">
                  📊 Détails Techniques
                </summary>
                <pre className="mt-3 bg-gray-100 p-4 rounded-lg text-xs overflow-auto max-h-96 border">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Comment utiliser cette page:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Test via API</strong>: Utilise l'endpoint interne /api/test/n8n</li>
            <li>• <strong>Test Direct</strong>: Appelle directement l'URL N8N (plus précis)</li>
            <li>• Entrez un Order ID personnalisé pour tester avec vos données</li>
            <li>• Vérifiez les détails techniques pour diagnostiquer les problèmes</li>
          </ul>
        </div>
      </div>
    </div>
  )
}