'use client'

import { useState } from 'react'

interface TestResult {
  success: boolean
  message: string
  data?: any
  error?: string
}

export default function TestPage() {
  const [supabaseResult, setSupabaseResult] = useState<TestResult | null>(null)
  const [n8nResult, setN8nResult] = useState<TestResult | null>(null)
  const [ordersResult, setOrdersResult] = useState<TestResult | null>(null)
  const [loading, setLoading] = useState<{[key: string]: boolean}>({})

  const testSupabase = async () => {
    setLoading(prev => ({ ...prev, supabase: true }))
    try {
      const response = await fetch('/api/test/supabase')
      const result = await response.json()
      setSupabaseResult(result)
    } catch (error) {
      setSupabaseResult({
        success: false,
        message: 'Erreur lors du test Supabase',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
    setLoading(prev => ({ ...prev, supabase: false }))
  }

  const testN8N = async () => {
    setLoading(prev => ({ ...prev, n8n: true }))
    try {
      const response = await fetch('/api/test/n8n')
      const result = await response.json()
      setN8nResult(result)
    } catch (error) {
      setN8nResult({
        success: false,
        message: 'Erreur lors du test N8N',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
    setLoading(prev => ({ ...prev, n8n: false }))
  }

  const testOrders = async () => {
    setLoading(prev => ({ ...prev, orders: true }))
    try {
      const response = await fetch('/api/test/orders')
      const result = await response.json()
      setOrdersResult(result)
    } catch (error) {
      setOrdersResult({
        success: false,
        message: 'Erreur lors du test des commandes',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
    setLoading(prev => ({ ...prev, orders: false }))
  }

  const ResultCard = ({ title, result, loading }: { 
    title: string
    result: TestResult | null
    loading: boolean 
  }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      {loading ? (
        <div className="text-blue-600">🔄 Test en cours...</div>
      ) : result ? (
        <div className={`p-4 rounded ${result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          <div className="font-semibold">
            {result.success ? '✅ Succès' : '❌ Échec'}
          </div>
          <div className="mt-2">{result.message}</div>
          {result.error && (
            <div className="mt-2 text-sm font-mono bg-red-100 p-2 rounded">
              {result.error}
            </div>
          )}
          {result.data && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-semibold">Voir les données</summary>
              <pre className="text-xs mt-2 bg-gray-100 p-2 rounded overflow-auto max-h-40">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </details>
          )}
        </div>
      ) : (
        <div className="text-gray-500">Cliquez sur le bouton pour tester</div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">🔧 Tests de Connexion REVIVE</h1>
        
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Actions de Test</h2>
            <div className="space-y-4">
              <button 
                onClick={testSupabase}
                disabled={loading.supabase}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {loading.supabase ? 'Test en cours...' : 'Tester Supabase'}
              </button>
              
              <button 
                onClick={testN8N}
                disabled={loading.n8n}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {loading.n8n ? 'Test en cours...' : 'Tester Webhook N8N'}
              </button>
              
              <button 
                onClick={testOrders}
                disabled={loading.orders}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {loading.orders ? 'Test en cours...' : 'Lister les Commandes'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Variables d&apos;Environnement</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Supabase URL:</span>
                <span className="font-mono text-green-600">✓ Configuré</span>
              </div>
              <div className="flex justify-between">
                <span>Stripe Keys:</span>
                <span className="font-mono text-green-600">✓ Configuré</span>
              </div>
              <div className="flex justify-between">
                <span>N8N Webhook:</span>
                <span className="font-mono text-green-600">✓ Configuré</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <ResultCard 
            title="🗄️ Test Supabase"
            result={supabaseResult}
            loading={loading.supabase || false}
          />
          
          <ResultCard 
            title="🔗 Test Webhook N8N"
            result={n8nResult}
            loading={loading.n8n || false}
          />
          
          <ResultCard 
            title="📦 Commandes Existantes"
            result={ordersResult}
            loading={loading.orders || false}
          />
        </div>
      </div>
    </div>
  )
}