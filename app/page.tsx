'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Gift, Users, Heart, Calendar, Briefcase, PartyPopper, Camera, Smartphone, ChevronDown, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Home() {
  const [phoneType, setPhoneType] = useState('apple')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const applePhones = [
    'iPhone 12', 'iPhone 12 Pro', 'iPhone 12 Pro Max', 'iPhone 13', 'iPhone 13 Pro', 
    'iPhone 13 Pro Max', 'iPhone 14', 'iPhone 14 Pro', 'iPhone 14 Pro Max', 'iPhone 15', 
    'iPhone 15 Pro', 'iPhone 15 Pro Max'
  ]

  const androidPhones = [
    'Samsung Galaxy S21', 'Samsung Galaxy S21+', 'Samsung Galaxy S22', 'Samsung Galaxy S23',
    'Google Pixel 6', 'Google Pixel 7', 'Google Pixel 8', 'OnePlus 9', 'OnePlus 10',
    'Huawei P40', 'Xiaomi Mi 11', 'Sony Xperia 1 III'
  ]

  const faqItems = [
    {
      question: "Comment fonctionne la technologie des photos magiques ?",
      answer: "Nos photos contiennent une puce NFC invisible qui se déclenche quand vous posez votre téléphone dessus. Cela ouvre automatiquement la vidéo associée."
    },
    {
      question: "Tous les téléphones sont-ils compatibles ?",
      answer: "La plupart des smartphones récents avec NFC sont compatibles. Consultez notre liste de compatibilité ci-dessus."
    },
    {
      question: "Combien de temps pour recevoir ma commande ?",
      answer: "Nos photos magiques sont expédiées sous 3-5 jours ouvrés en France métropolitaine."
    },
    {
      question: "Puis-je modifier la vidéo après commande ?",
      answer: "Oui, vous pouvez modifier la vidéo associée à votre photo pendant 30 jours après réception."
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header moderne - GARDÉ IDENTIQUE */}
      <header className="bg-white py-8 shadow-xl border-b border-border-light">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl font-black text-accent-primary tracking-tight">
              REVELO
            </h1>
          </div>
        </div>
      </header>

      {/* Section Hero avec titre principal */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-8">
            Et si vos photos pouvaient reprendre vie
          </h2>
          
          <div className="mb-12">
            <img
              src="/Aesthetic Download Our App With Phone Mockup Instagram Post.png"
              alt="Mockup de l'application avec téléphone"
              className="mx-auto max-w-full h-auto rounded-2xl shadow-2xl"
            />
          </div>
          
          <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-xl rounded-full">
            <Link href="/commander">
              Je commande
            </Link>
          </Button>
        </div>
      </section>

      {/* Section Vidéo découverte */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-4xl text-center">
          <h3 className="text-4xl font-bold text-gray-900 mb-4">
            C'est ta 1ère fois ?
          </h3>
          <p className="text-2xl text-blue-600 mb-8 flex items-center justify-center gap-2">
            Découvre le concept en vidéo <span className="text-3xl">📱</span>
          </p>
          
          <div className="aspect-video max-w-3xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/pb2mCS0OgAI"
              title="Découvre le concept REVELO"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            ></iframe>
          </div>
        </div>
      </section>

      {/* Section Comment ça marche */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-4xl font-bold text-center text-gray-900 mb-16">
            Comment ça marche ?
          </h3>
          
          {/* Étape 1 */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div className="order-2 md:order-1">
              <h4 className="text-2xl font-semibold text-gray-900 mb-4">
                Ajoute tes photos et vidéos
              </h4>
              <p className="text-lg text-gray-600">
                Upload facilement tes photos préférées et associe-leur des vidéos mémorables sur notre plateforme.
              </p>
            </div>
            <div className="order-1 md:order-2">
              <img
                src="/Etape 1 - Image.png"
                alt="Interface d'ajout de photos et vidéos"
                className="w-full rounded-2xl shadow-lg"
              />
            </div>
          </div>

          {/* Étape 2 */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div>
              <img
                src="/20250728-155409111-3.jpg"
                alt="Photos reçues chez soi"
                className="w-full rounded-2xl shadow-lg"
              />
            </div>
            <div>
              <h4 className="text-2xl font-semibold text-gray-900 mb-4">
                Reçoit tes photos chez toi
              </h4>
              <p className="text-lg text-gray-600">
                Nous imprimons tes photos magiques avec la technologie NFC intégrée et te les envoyons directement.
              </p>
            </div>
          </div>

          {/* Étape 3 */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div className="order-2 md:order-1">
              <h4 className="text-2xl font-semibold text-gray-900 mb-4">
                Pose ton téléphone sur la photo
              </h4>
              <p className="text-lg text-gray-600">
                Il suffit de poser ton smartphone sur la photo pour déclencher automatiquement la vidéo associée.
              </p>
            </div>
            <div className="order-1 md:order-2">
              <img
                src="/20250728-155416484-3.jpg"
                alt="Téléphone posé sur une photo"
                className="w-full rounded-2xl shadow-lg"
              />
            </div>
          </div>

          {/* Étape 4 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="/20250728-161022410-3.jpg"
                alt="Moment magique qui revit"
                className="w-full rounded-2xl shadow-lg"
              />
            </div>
            <div>
              <h4 className="text-2xl font-semibold text-gray-900 mb-4">
                Ça y est ! Ton moment revie !
              </h4>
              <p className="text-lg text-gray-600">
                La vidéo se lance automatiquement et ton souvenir reprend vie comme par magie !
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Cadeau parfait */}
      <section className="relative bg-gradient-to-r from-orange-50 to-yellow-50">
        {/* Bande jaune inclinée */}
        <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-r from-yellow-400 to-orange-400 transform -skew-y-2 origin-top-left"></div>
        
        <div className="relative py-20 px-4">
          <div className="container mx-auto max-w-6xl">
            {/* Section principale avec cadeau et personnages */}
            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              {/* Côté gauche - Cadeau et texte */}
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-4 mb-6">
                  <Gift className="w-16 h-16 text-orange-500" />
                </div>
                <h3 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  Le cadeau parfait<br />
                  pour toutes les<br />
                  occasions
                </h3>
              </div>
              
              {/* Côté droit - Personnages */}
              <div className="flex justify-center md:justify-end">
                <div className="relative">
                  {/* Disposition des avatars plus dense et plus grande comme dans l'image */}
                  <div className="relative w-96 h-80">
                    {/* Rangée du haut */}
                    <div className="absolute top-0 left-8 w-20 h-20 bg-pink-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-3xl">👩🏻</span>
                    </div>
                    <div className="absolute top-0 right-8 w-20 h-20 bg-purple-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-3xl">👨🏽‍🦳</span>
                    </div>
                    
                    {/* Rangée du milieu */}
                    <div className="absolute top-20 left-0 w-18 h-18 bg-green-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👩🏽</span>
                    </div>
                    <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-22 h-22 bg-gray-100 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-3xl">👨🏻‍🦲</span>
                    </div>
                    <div className="absolute top-20 right-0 w-18 h-18 bg-cyan-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👨🏻</span>
                    </div>
                    
                    {/* Rangée du bas */}
                    <div className="absolute bottom-16 left-12 w-18 h-18 bg-yellow-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👨🏽</span>
                    </div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-20 h-20 bg-blue-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-3xl">👩🏾</span>
                    </div>
                    <div className="absolute bottom-16 right-12 w-18 h-18 bg-red-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👨🏾</span>
                    </div>
                    
                    {/* Avatars supplémentaires pour plus de densité */}
                    <div className="absolute top-12 left-20 w-16 h-16 bg-orange-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👶🏻</span>
                    </div>
                    <div className="absolute top-12 right-20 w-16 h-16 bg-indigo-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👵🏻</span>
                    </div>
                    <div className="absolute bottom-8 left-24 w-16 h-16 bg-teal-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👨🏻‍🦱</span>
                    </div>
                    <div className="absolute bottom-8 right-24 w-16 h-16 bg-lime-200 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-2xl">👩🏻‍🦱</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
                         {/* Grille des occasions */}
             <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-12">
               <div className="group text-center p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                 <div className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                   <span className="text-6xl">🎉</span>
                 </div>
                 <span className="text-lg font-semibold text-gray-800">Soirées</span>
               </div>
               <div className="group text-center p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                 <div className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                   <span className="text-6xl">🍹</span>
                 </div>
                 <span className="text-lg font-semibold text-gray-800">Vacances</span>
               </div>
               <div className="group text-center p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                 <div className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                   <span className="text-6xl">🖥️</span>
                 </div>
                 <span className="text-lg font-semibold text-gray-800">Entreprises</span>
               </div>
               <div className="group text-center p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                 <div className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                   <span className="text-6xl">💕</span>
                 </div>
                 <span className="text-lg font-semibold text-gray-800">Anniversaire</span>
               </div>
               <div className="group text-center p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                 <div className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                   <span className="text-6xl">👨‍👩‍👧</span>
                 </div>
                 <span className="text-lg font-semibold text-gray-800">Famille</span>
               </div>
               <div className="group text-center p-8 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                 <div className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                   <span className="text-6xl">💎</span>
                 </div>
                 <span className="text-lg font-semibold text-gray-800">Mariage</span>
               </div>
             </div>
          </div>
        </div>
      </section>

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
              title="Méthode pas à pas REVELO"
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
            Votre téléphone est-il compatible ?
          </h3>
          
          {/* Toggle Apple/Android */}
          <div className="flex justify-center mb-8">
            <div className="bg-gray-200 rounded-full p-1 flex">
              <button
                onClick={() => setPhoneType('apple')}
                className={`px-6 py-3 rounded-full font-semibold transition-all ${
                  phoneType === 'apple' 
                    ? 'bg-white shadow-md text-gray-900' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="mr-2">🍎</span> Apple
              </button>
              <button
                onClick={() => setPhoneType('android')}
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

          {/* Liste des téléphones */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(phoneType === 'apple' ? applePhones : androidPhones).map((phone, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Smartphone className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-800">{phone}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bouton Je créé */}
          <div className="text-center">
            <Button asChild size="lg" className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-xl rounded-full">
              <Link href="/commander">
                Je créé
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section FAQ */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-4xl font-bold text-center text-gray-900 mb-4">
            Quick Answers
          </h3>
          <p className="text-xl text-center text-gray-600 mb-12">
            Les réponses à vos questions les plus fréquentes
          </p>
          
          <div className="space-y-4">
            {faqItems.map((item, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-md overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                >
                  <span className="text-lg font-semibold text-gray-900">{item.question}</span>
                  {openFaq === index ? (
                    <Minus className="w-5 h-5 text-gray-600" />
                  ) : (
                    <Plus className="w-5 h-5 text-gray-600" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-gray-600">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer simple */}
      <footer className="bg-white py-12 border-t">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">REVELO</h2>
          <p className="text-gray-600">Photos magiques qui prennent vie</p>
        </div>
      </footer>
    </div>
  )
}