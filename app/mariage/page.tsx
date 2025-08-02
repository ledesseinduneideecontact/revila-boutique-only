'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Gift, Users, Heart, Calendar, Briefcase, PartyPopper, Camera, Smartphone, ChevronDown, Plus, Minus, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function MariagePage() {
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
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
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

      {/* Section Hero Mariage */}
      <section className="relative py-20 px-4 bg-gradient-to-br from-pink-50 to-rose-50">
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