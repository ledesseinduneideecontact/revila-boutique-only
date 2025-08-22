'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Gift, Users, Heart, Calendar, Briefcase, PartyPopper, Camera, Smartphone, ChevronDown, Plus, Minus, CheckCircle, AlertCircle, Info, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function MariagePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header transparent avec navigation */}
      <header className="absolute top-0 left-0 right-0 z-50 py-4 md:py-6">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Menu mobile (trois points) */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#806947] hover:text-[#6a5638] transition-colors"
                aria-label="Menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>

            {/* Navigation desktop */}
            <nav className="hidden md:flex items-center space-x-4 md:space-x-6">
              <button 
                onClick={() => document.getElementById('principe')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-[#806947] hover:text-[#6a5638] font-medium transition-colors text-sm md:text-base"
              >
                Concept
              </button>
              <Link 
                href="/tuto"
                className="text-[#806947] hover:text-[#6a5638] font-medium transition-colors text-sm md:text-base"
              >
                Guide
              </Link>
              <Link 
                href="/mariage"
                className="text-[#806947] hover:text-[#6a5638] font-medium transition-colors text-sm md:text-base"
              >
                Mariage
              </Link>
            </nav>
            
            {/* Logo REVILA au centre */}
            <div className="absolute left-1/2 transform -translate-x-1/2">
              <h1 className="text-3xl md:text-4xl font-black text-[#806947] tracking-tight" style={{fontFamily: 'Boston Angel, serif'}}>
                Revila
              </h1>
            </div>
            
            {/* Bouton Commander à droite */}
            <div>
              <Link 
                href="/commander"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-white hover:bg-gray-100 text-gray-800 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 font-bold px-4 py-2 text-sm md:text-base"
              >
                Je commande
              </Link>
            </div>
          </div>

          {/* Menu déroulant mobile plein écran */}
          {mobileMenuOpen && (
            <div className="md:hidden fixed inset-0 bg-[#c4b4a2] z-[60] flex flex-col">
              {/* Header du menu mobile avec croix */}
              <div className="flex justify-between items-center p-4 border-b border-white/20">
                <h2 className="text-2xl font-bold text-white">Menu</h2>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-white hover:text-gray-200 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              {/* Navigation mobile */}
              <nav className="flex-1 flex flex-col justify-center px-8 space-y-8 bg-[#c4b4a2]">
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false)
                    document.getElementById('principe')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="text-white text-2xl font-semibold text-center hover:text-gray-200 transition-colors"
                >
                  Concept
                </button>
                <Link 
                  href="/tuto"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white text-2xl font-semibold text-center hover:text-gray-200 transition-colors"
                >
                  Guide
                </Link>
                <Link 
                  href="/mariage"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white text-2xl font-semibold text-center hover:text-gray-200 transition-colors"
                >
                  Mariage
                </Link>
                <Link 
                  href="/commander"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-white text-[#806947] rounded-full px-8 py-4 text-xl font-bold text-center hover:bg-gray-100 transition-colors"
                >
                  Je commande
                </Link>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Section Hero Mariage */}
      <section className="relative pt-32 pb-20 px-4 bg-gradient-to-br from-pink-50 to-rose-50">
        <div className="container mx-auto max-w-6xl text-center">
          <div className="mb-8">
            <Heart className="w-16 h-16 text-rose-500 mx-auto mb-6" />
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
              Formule Mariage
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
              Transformez votre jour J en souvenirs magiques qui prennent vie
            </p>
          </div>
        </div>
      </section>

      {/* Section Avantages Mariage */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            Pourquoi choisir REVILA pour votre mariage ?
          </h2>
          
          {/* Nouvelles sections */}
          <div className="space-y-8 mb-16">
            <div className="w-full md:w-1/2 mx-auto bg-gradient-to-r from-rose-200 to-pink-200 text-gray-800 p-8 rounded-2xl text-center border-2 border-rose-300">
              <div className="w-12 h-12 bg-rose-400 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold mb-4">PERSONNALISÉ</h3>
              <p className="text-lg">Votre mariage, vos envies, vos choix</p>
            </div>
            
            <div className="w-full md:w-1/2 mx-auto bg-gradient-to-r from-blue-200 to-indigo-200 text-gray-800 p-8 rounded-2xl text-center border-2 border-blue-300">
              <div className="w-12 h-12 bg-blue-400 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold mb-4">INNOVANT</h3>
              <p className="text-lg">Une photo pas comme les autres</p>
            </div>
            
            <div className="w-full md:w-1/2 mx-auto bg-gradient-to-r from-emerald-200 to-teal-200 text-gray-800 p-8 rounded-2xl text-center border-2 border-emerald-300">
              <div className="w-12 h-12 bg-emerald-400 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold mb-4">FRANÇAIS</h3>
              <p className="text-lg">Fabriqué en France, par une startup Française</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl">
              <div className="w-16 h-16 bg-rose-500 text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Souvenirs Uniques</h3>
              <p className="text-gray-600">
                Chaque photo devient un moment magique qui revit quand vos invités posent leur téléphone dessus.
              </p>
            </div>
            
            <div className="text-center p-8 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl">
              <div className="w-16 h-16 bg-rose-500 text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Rien à gérer</h3>
              <p className="text-gray-600">
                On fait tout de l'impression à l'envoi selon vos besoins.
              </p>
            </div>
            
            <div className="text-center p-8 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl">
              <div className="w-16 h-16 bg-rose-500 text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Camera className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Qualité Premium</h3>
              <p className="text-gray-600">
                Photos imprimées sur papier photo premium avec technologie NFC invisible intégrée.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Image Salon des Mariés */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-4xl text-center">
          <img
            src="/salon-des-maries-lancement.webp"
            alt="Salon des Mariés - Lancement"
            className="w-full max-w-2xl mx-auto rounded-2xl shadow-2xl"
          />
        </div>
      </section>

      {/* Section Call-to-Action */}
      <section className="py-20 px-4 bg-gradient-to-r from-rose-500 to-pink-500">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Prêt à créer des souvenirs magiques ?
          </h2>
          <p className="text-xl text-rose-100 mb-8">
            Disponible à partir du Salon des Mariés - 13 septembre 2025
          </p>
          <Button 
            disabled 
            size="lg" 
            className="bg-white text-rose-600 hover:bg-gray-100 px-8 py-4 text-xl rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 hover:-translate-y-1 font-bold opacity-50 cursor-not-allowed"
          >
            Commander ma formule mariage
          </Button>
          <p className="text-sm text-rose-200 mt-4">
            ⏰ Bientôt disponible - Réservez votre place au Salon des Mariés !
          </p>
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