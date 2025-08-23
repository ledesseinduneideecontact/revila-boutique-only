'use client'

import { useEffect, useState } from 'react'
import { Camera, Video, Users, ChevronRight, Sparkles, Heart, Star, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function PartenariatPage() {
  const [displayText, setDisplayText] = useState('')
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  
  const words = ['photographe', 'vidéaste', 'wedding planner']
  
  useEffect(() => {
    const currentWord = words[currentWordIndex]
    const timeout = isDeleting ? 50 : 100
    
    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentWord.length) {
          setDisplayText(currentWord.slice(0, displayText.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), 2000)
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(displayText.slice(0, -1))
        } else {
          setIsDeleting(false)
          setCurrentWordIndex((prev) => (prev + 1) % words.length)
        }
      }
    }, timeout)
    
    return () => clearTimeout(timer)
  }, [displayText, currentWordIndex, isDeleting])
  
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section avec effet typewriter */}
      <section className="relative pt-32 pb-20 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-8 text-gray-900">
            Je suis{' '}
            <span className="text-pink-600 inline-block min-w-[280px] text-left">
              {displayText}
              <span className="animate-pulse">|</span>
            </span>
          </h1>
          
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6">
              Proposez des photos innovantes à vos clients
            </h2>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-lg text-gray-700">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-pink-500" />
                <span>Des photos imprimées</span>
              </div>
              <div className="hidden md:block text-gray-500">•</div>
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-pink-500" />
                <span>Des vidéos immortalisées</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Avantages */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900">
            Pourquoi devenir partenaire Revive ?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Innovation</h3>
              <p className="text-gray-700">
                Offrez une expérience unique avec nos photos NFC qui prennent vie
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Émotions</h3>
              <p className="text-gray-700">
                Créez des souvenirs magiques qui touchent vos clients
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Différenciation</h3>
              <p className="text-gray-700">
                Démarquez-vous avec une offre premium et innovante
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Secteurs */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-900">
            Nos partenariats par secteur
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Carte Mariage */}
            <Link href="/partenariat-mariage">
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group">
                <div className="aspect-video relative bg-gradient-to-br from-pink-400 to-purple-600">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Heart className="w-20 h-20 text-white opacity-30" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-pink-600 transition-colors">
                    Mariage & Événements
                  </h3>
                  <p className="text-gray-700 mb-4">
                    Pour les photographes et vidéastes de mariage, wedding planners et organisateurs d'événements
                  </p>
                  <div className="flex items-center text-pink-600 font-semibold">
                    <span>Découvrir le partenariat</span>
                    <ChevronRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>

            {/* Carte Corporate */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden opacity-75">
              <div className="aspect-video relative bg-gradient-to-br from-blue-400 to-indigo-600">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Users className="w-20 h-20 text-white opacity-30" />
                </div>
                <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full shadow-md">
                  <span className="text-sm font-semibold text-gray-900">Bientôt disponible</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold mb-3 text-gray-900">
                  Corporate & Entreprises
                </h3>
                <p className="text-gray-700">
                  Pour les agences de communication, photographes corporate et entreprises
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-pink-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Prêt à révolutionner votre offre ?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Rejoignez les professionnels qui font vivre les souvenirs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-pink-600 hover:bg-gray-100"
              asChild
            >
              <Link href="/partenariat-mariage">
                Devenir partenaire mariage
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-2 border-white text-white hover:bg-white hover:text-pink-600 transition-all"
              asChild
            >
              <a href="https://calendly.com/contact-revila/30min" target="_blank" rel="noopener noreferrer">
                <Calendar className="w-5 h-5 mr-2" />
                Prendre rendez-vous
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}