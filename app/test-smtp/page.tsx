'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Mail, CheckCircle, XCircle, Loader2 } from 'lucide-react'

export default function TestSMTPPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const testSMTP = async () => {
    if (!email) {
      setResult({ error: 'Veuillez entrer un email' })
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/test/smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({ error: 'Erreur lors du test', details: error })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Test Configuration SMTP</h1>
        
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Configuration SMTP Gmail</h2>
          <div className="bg-gray-100 p-4 rounded-lg mb-4">
            <p className="text-sm font-mono">
              Host: smtp.gmail.com<br />
              Port: 587<br />
              Username: [votre-email@revila.fr]<br />
              Password: [Mot de passe du compte]<br />
              Sender email: noreply@revila.fr<br />
              Sender name: REVILA
            </p>
          </div>
          <p className="text-sm text-gray-600">
            Configurez ces paramètres dans Supabase Dashboard → Project Settings → Auth → SMTP Settings
          </p>
        </Card>

        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Tester l'envoi d'email</h2>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="test@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button
              onClick={testSMTP}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Test en cours...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" />
                  Tester SMTP
                </>
              )}
            </Button>
          </div>
        </Card>

        {result && (
          <Card className="p-6">
            <div className="flex items-start gap-3">
              {result.success ? (
                <>
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-green-700">Succès !</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Email envoyé avec succès à {email}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Vérifiez votre boîte de réception (et les spams)
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-red-700">Erreur</h3>
                    <p className="text-sm text-gray-600 mt-1">{result.error}</p>
                    {result.details && (
                      <details className="mt-3">
                        <summary className="text-xs text-gray-500 cursor-pointer">
                          Détails techniques
                        </summary>
                        <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
                          {JSON.stringify(result.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </>
              )}
            </div>
          </Card>
        )}

        <Card className="p-6 mt-6">
          <h3 className="font-semibold mb-2">🔍 Vérifications à faire :</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>✓ SMTP configuré dans Supabase Dashboard</li>
            <li>✓ Email sender = adresse de votre domaine (@revila.fr)</li>
            <li>✓ Authentification SMTP activée avec bon username/password</li>
            <li>✓ Port 587 avec TLS activé</li>
            <li>✓ Pas de restriction IP (ou IP Supabase autorisée)</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}