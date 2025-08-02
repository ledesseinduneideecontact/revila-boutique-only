'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Gift, Users, Heart, Calendar, Briefcase, PartyPopper, Camera, Smartphone, ChevronDown, Plus, Minus, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function TutoPage() {
  const [phoneType, setPhoneType] = useState<string | null>(null)
  const [showIphoneList, setShowIphoneList] = useState(false)

  const applePhones = [
    { name: 'iPhone 7 / 7 Plus', year: '2016', background: false, app: true, notes: 'Lecteur NFC via Centre de contrôle' },
    { name: 'iPhone 8 / 8 Plus', year: '2017', background: false, app: true, notes: 'Idem iPhone 7' },
    { name: 'iPhone X', year: '2017', background: false, app: true, notes: 'Pas de background scanning' },
    { name: 'iPhone XR', year: '2018', background: true, app: false, notes: 'Première génération lecture auto' },
    { name: 'iPhone XS / XS Max', year: '2018', background: true, app: false, notes: '' },
    { name: 'iPhone 11 (toute la gamme)', year: '2019', background: true, app: false, notes: '' },
    { name: 'iPhone SE (2ᵉ gén.)', year: '2020', background: true, app: false, notes: 'Basé sur A13' },
    { name: 'iPhone 12 mini/12/12 Pro/12 Pro Max', year: '2020', background: true, app: false, notes: '' },
    { name: 'iPhone 13 mini/13/13 Pro/13 Pro Max', year: '2021', background: true, app: false, notes: '' },
    { name: 'iPhone SE (3ᵉ gén.)', year: '2022', background: true, app: false, notes: '' },
    { name: 'iPhone 14 / 14 Plus / 14 Pro / 14 Pro Max', year: '2022', background: true, app: false, notes: '' },
    { name: 'iPhone 15 famille', year: '2023', background: true, app: false, notes: '' },
    { name: 'iPhone 16 famille', year: '2024', background: true, app: false, notes: '' }
  ]

  const androidPhones = [
    { brand: 'Samsung', models: 'Galaxy S2 → S25, Note 2 → Note 20 Ultra, Z Flip/Fold, séries A/M/F, XCover, Tab Active/Pro' },
    { brand: 'Google', models: 'Nexus S/4/5/6/7/9/10/5X/6P, Pixel 1 → 9, Pixel a (3a/4a/5a/6a/7a/8a)' },
    { brand: 'OnePlus', models: 'One, 3/3T, 5/5T, 6/6T, 7/7 Pro/T, 8 → 13 séries (CE/Pro/Ultra)' },
    { brand: 'Xiaomi/Redmi/POCO', models: 'Mi 3 → 14 Pro, Mi Mix 1 → 4/Fold 1 → 3, 11/12/13 familles, Black Shark 4 → 5 Pro, Redmi K20/K30/K40/K60, Redmi Note 8T/9/10X Pro, Poco X3 NFC' },
    { brand: 'Huawei/Honor', models: 'Ascend P2/P7 → Mate 50 Pro, Mate 8 → 40 Pro+, P9 → P60, Nova 5T → Nova 12, Honor 8 → Magic 4/5 et séries View/X/V' },
    { brand: 'Sony', models: 'Xperia Z → Z5 Premium, XA → XA2/Ultra, XZ → XZ3, Xperia 1 (I → V), Xperia 5 (I → V), Xperia 10 (I → V)' },
    { brand: 'LG', models: 'Optimus L5/L7/L9 II, G2 → G8X ThinQ, V10 → V60 ThinQ, Velvet, Wing, Q 6 → Q92, K 10/40/61/92' },
    { brand: 'Motorola/Lenovo', models: 'Moto X/X30/X40, Moto G (2014) → G 86, Moto E4 → E13, Edge (20/30/40/60 Pro), Razr 2019/5G, ThinkPhone, Legion Phone Duel' },
    { brand: 'OPPO/Realme/vivo', models: 'OPPO Find X → X7, Reno 2 → 10 Pro, Ace 2, K 5–10 Pro, Realme GT/9/10/11 Pro+, vivo X51 5G, X Fold → X Fold 3 Pro, iQOO Neo → 10' },
    { brand: 'ASUS', models: 'Zenfone 4 → 10, ROG Phone 1 → 7 Ultimate, Padfone 2/Infinity' },
    { brand: 'Nokia (HMD)', models: '3 → 9 PureView, XR 20/21, X 10/20/30, G 11/20/60/300, Lumia gamme NFC (610 → 950 XL)' },
    { brand: 'Autres marques', models: 'Acer Liquid/CloudMobile, Alcatel Idol/1–5/V, BlackBerry KEYone → Key 2 LE, ZTE Axon 7 → 50 Ultra, Sharp Aquos, Meizu 16s → 18s Pro, Wiko View (2 → 3 Pro), Sunmi M2 Max, TCL 10/20' }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header moderne avec navigation */}
      <header className="bg-white py-6 shadow-xl border-b border-border-light">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Logo REVILA à gauche */}
            <div className="flex-shrink-0">
              <Link href="/">
                <h1 className="text-4xl font-black text-accent-primary tracking-tight">
                  REVILA
                </h1>
              </Link>
            </div>
            
            {/* Navigation centrée */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link 
                href="/#principe"
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                Principe
              </Link>
              <Link 
                href="/#comment-ca-marche"
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                Comment ça marche
              </Link>
              <Link 
                href="/tuto"
                className="text-orange-500 font-medium transition-colors"
              >
                Tuto
              </Link>
              <Link 
                href="/#faq"
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                FAQ
              </Link>
            </nav>
            
            {/* Bouton Commander à droite */}
            <div className="flex-shrink-0">
              <Button asChild className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-2 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <Link href="/commander">
                  Commander
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Section Méthode pas à pas */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-4xl text-center">
          <h3 className="text-4xl font-bold text-gray-900 mb-4">
            Notre méthode pas à pas
          </h3>
          <p className="text-xl text-gray-600 mb-8">
            Selon votre marque et modèle de téléphone
          </p>
          
          <div className="aspect-video max-w-3xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/pb2mCS0OgAI"
              title="Méthode pas à pas REVILA"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            ></iframe>
          </div>
        </div>
      </section>

      {/* Section Compatibilité téléphones */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-4xl font-bold text-center text-gray-900 mb-12">
            Tuto démarrage
          </h3>
          
          {/* Toggle Apple/Android */}
          <div className="flex justify-center mb-8">
            <div className="bg-gray-200 rounded-full p-1 flex">
              <button
                onClick={() => setPhoneType(phoneType === 'apple' ? null : 'apple')}
                className={`px-6 py-3 rounded-full font-semibold transition-all ${
                  phoneType === 'apple' 
                    ? 'bg-white shadow-md text-gray-900' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="mr-2">🍎</span> Apple
              </button>
              <button
                onClick={() => setPhoneType(phoneType === 'android' ? null : 'android')}
                className={`px-6 py-3 rounded-full font-semibold transition-all ${
                  phoneType === 'android' 
                    ? 'bg-white shadow-md text-gray-900' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="mr-2">🤖</span> Android
              </button>
            </div>
          </div>

          {/* Contenu selon le type de téléphone */}
          {phoneType === 'apple' && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
              {/* Guide pas-à-pas pour iPhone */}
              <div className="mb-8">
                <h4 className="text-2xl font-bold text-gray-900 mb-6">Guide pas-à-pas pour iPhone</h4>
                
                {/* Étape 1: Localiser l'antenne NFC */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">1</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Localiser l'antenne NFC</h5>
                      <p className="text-gray-700">L'antenne NFC se trouve derrière la caméra FaceTime, en haut du dos de votre iPhone (iPhone 7 et suivants).</p>
                    </div>
                  </div>
                </div>

                {/* Étape 2: Activer la lecture NFC */}
                <div className="mb-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-green-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">2</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Activer la lecture NFC</h5>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700"><strong>iPhone XS/XR et ultérieurs :</strong> NFC automatique (pas d'app requise)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-orange-600" />
                          <span className="text-gray-700"><strong>iPhone 7/8/X :</strong> Réglages → Centre de contrôle → ajouter "Lecteur de tags NFC"</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Étape 3: Utiliser les photos */}
                <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">3</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Utiliser vos photos magiques</h5>
                      <p className="text-gray-700">Posez simplement votre iPhone sur la photo. La vidéo s'ouvrira automatiquement dans votre navigateur.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Liste des iPhones compatibles */}
              <div className="border-t pt-6">
                <button
                  onClick={() => setShowIphoneList(!showIphoneList)}
                  className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-semibold text-gray-900">Voir la liste complète des iPhones compatibles</span>
                  <ChevronDown className={`w-5 h-5 text-gray-600 transition-transform ${showIphoneList ? 'rotate-180' : ''}`} />
                </button>
                
                {showIphoneList && (
                  <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                    {applePhones.map((phone, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-start gap-3">
                          <Smartphone className="w-5 h-5 text-green-500 mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">{phone.name}</span>
                              <span className="text-sm text-gray-500">({phone.year})</span>
                            </div>
                            <div className="flex items-center gap-4 mt-1">
                              {phone.background && (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Lecture auto</span>
                              )}
                              {phone.app && (
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">App requise</span>
                              )}
                            </div>
                            {phone.notes && (
                              <p className="text-xs text-gray-600 mt-1">{phone.notes}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {phoneType === 'android' && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
              {/* Guide pas-à-pas pour Android */}
              <div className="mb-8">
                <h4 className="text-2xl font-bold text-gray-900 mb-6">Guide pas-à-pas pour Android</h4>
                
                {/* Étape 1: Vérifier la compatibilité NFC */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">1</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Vérifier la compatibilité NFC</h5>
                      <p className="text-gray-700">La plupart des smartphones Android récents ont le NFC intégré. Vérifiez dans Réglages → Connexions → NFC.</p>
                    </div>
                  </div>
                </div>

                {/* Étape 2: Activer NFC */}
                <div className="mb-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-green-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">2</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Activer NFC</h5>
                      <p className="text-gray-700">Réglages → Connexions → NFC et paiement → Activer NFC. Sur certains modèles, vous pouvez aussi l'activer depuis le panneau de notifications.</p>
                    </div>
                  </div>
                </div>

                {/* Étape 3: Utiliser les photos */}
                <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">3</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Utiliser vos photos magiques</h5>
                      <p className="text-gray-700">Posez votre téléphone sur la photo. Une notification apparaîtra, cliquez dessus pour ouvrir la vidéo.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Liste des marques Android compatibles */}
              <div className="border-t pt-6">
                <button
                  onClick={() => setShowIphoneList(!showIphoneList)}
                  className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-semibold text-gray-900">Voir la liste complète des marques Android compatibles</span>
                  <ChevronDown className={`w-5 h-5 text-gray-600 transition-transform ${showIphoneList ? 'rotate-180' : ''}`} />
                </button>
                
                {showIphoneList && (
                  <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                    {androidPhones.map((brand, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-start gap-3">
                          <Smartphone className="w-5 h-5 text-green-500 mt-1" />
                          <div className="flex-1">
                            <span className="font-medium text-gray-900">{brand.brand}</span>
                            <p className="text-sm text-gray-600 mt-1">{brand.models}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </section>

      {/* Footer simple */}
      <footer className="bg-white py-12 border-t">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">REVILA</h2>
          <p className="text-gray-600">Photos magiques qui prennent vie</p>
        </div>
      </footer>
    </div>
  )
} 