'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Gift, Users, Heart, Calendar, Briefcase, PartyPopper, Camera, Smartphone, ChevronDown, Plus, Minus, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Home() {
  const [phoneType, setPhoneType] = useState<string | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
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
      question: "Comment sont stockées mes données ?",
      answer: "Les données sont stockées via un service en ligne pour permettre à l'utilisateur qui possède la photo d'accéder à la vidéo. Toute autre personne qui n'a pas la photo ne peut pas accéder au lien de la vidéo."
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header moderne avec navigation */}
      <header className="bg-white py-6 shadow-xl border-b border-border-light">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Logo REVILA à gauche */}
            <div className="flex-shrink-0">
              <h1 className="text-4xl font-black text-accent-primary tracking-tight">
                REVILA
              </h1>
            </div>
            
            {/* Navigation centrée */}
            <nav className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => document.getElementById('principe')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                Principe
              </button>
              <button 
                onClick={() => document.getElementById('comment-ca-marche')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                Comment ça marche
              </button>
              <button 
                onClick={() => document.getElementById('tuto')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                Tuto
              </button>
              <button 
                onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
              >
                FAQ
              </button>
            </nav>
            
            {/* Bouton Commander à droite */}
            <div className="flex-shrink-0">
              <Button asChild size="sm" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-2 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <Link href="/commander">
                  Commander
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Bandeau supérieur avec vidéo d'intro en arrière-plan */}
      <section className="relative h-screen overflow-hidden">
        {/* Vidéo en arrière-plan */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/video-plage.mp4" type="video/mp4" />
          {/* Fallback pour les navigateurs qui ne supportent pas la vidéo */}
          <img
            src="/Aesthetic Download Our App With Phone Mockup Instagram Post.png"
            alt="Vidéo d'intro REVILA"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </video>
        

        
        {/* Contenu superposé */}
        <div className="relative z-10 flex items-center justify-center h-full px-4">
          <div className="text-center max-w-4xl">
            <h2 className="text-white mb-6 leading-tight">
              <div className="text-4xl md:text-5xl lg:text-6xl font-black">
                Vos plus beaux souvenirs
              </div>
              <div className="text-2xl md:text-3xl lg:text-4xl font-semibold text-blue-100">
                vont maintenant reprendre vie
              </div>
            </h2>
            <Button asChild size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-4 text-xl rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 hover:-translate-y-1">
              <Link href="/commander">
                Je commande
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Étapes 3 et 4 déplacées */}
      <section id="principe" className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          {/* Étape 3 */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div className="order-2 md:order-1">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg">
                  1
                </div>
                <h4 className="text-3xl md:text-4xl font-bold text-orange-500" style={{ fontFamily: 'var(--font-fredoka)' }}>
                  Pose ton téléphone sur la photo magique
                </h4>
              </div>
              <p className="text-lg text-gray-600">
                La photo est associée à une vidéo souvenir.
              </p>
            </div>
            <div className="order-1 md:order-2">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full md:w-[33vw] mx-auto rounded-2xl shadow-lg"
                style={{ maxWidth: '500px' }}
              >
                <source src="/phone-on-picture.mp4" type="video/mp4" />
                {/* Fallback pour les navigateurs qui ne supportent pas la vidéo */}
                <img
                  src="/20250728-155416484-3.jpg"
                  alt="Téléphone posé sur une photo"
                  className="w-full h-full object-cover"
                />
              </video>
            </div>
          </div>

          {/* Étape 4 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full md:w-[33vw] mx-auto rounded-2xl shadow-lg"
                style={{ maxWidth: '500px' }}
              >
                <source src="/phone-play.mp4" type="video/mp4" />
                {/* Fallback pour les navigateurs qui ne supportent pas la vidéo */}
                <img
                  src="/20250728-161022410-3.jpg"
                  alt="Moment magique qui revit"
                  className="w-full h-full object-cover"
                />
              </video>
            </div>
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg">
                  2
                </div>
                <h4 className="text-3xl md:text-4xl font-bold text-orange-500" style={{ fontFamily: 'var(--font-fredoka)' }}>
                  Ça y est ! Ton moment revie !
                </h4>
              </div>
              <p className="text-lg text-gray-600">
                La vidéo se lance automatiquement et ton souvenir reprend vie comme par magie !
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Vidéo découverte */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-4xl text-center">


          
          <div className="aspect-video max-w-3xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/pb2mCS0OgAI"
                              title="Découvre le concept REVILA"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            ></iframe>
          </div>
        </div>
      </section>

      {/* Section Comment ça marche */}
      <section id="comment-ca-marche" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-4xl font-bold text-center text-gray-900 mb-16">
            Comment ça marche ?
          </h3>
          
          {/* Étape 1 */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div className="order-2 md:order-1">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg">
                  1
                </div>
                <h4 className="text-3xl md:text-4xl font-bold text-orange-500" style={{ fontFamily: 'var(--font-fredoka)' }}>
                  Ajoute tes photos et vidéos
                </h4>
              </div>
              <p className="text-lg text-gray-600">
                Upload facilement tes photos préférées et associe-leur des vidéos mémorables sur notre plateforme.
              </p>
            </div>
            <div className="order-1 md:order-2">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full md:w-[40vw] mx-auto rounded-2xl shadow-lg"
                style={{ maxWidth: '500px' }}
              >
                <source src="/upload-video-photo.mp4" type="video/mp4" />
                {/* Fallback pour les navigateurs qui ne supportent pas la vidéo */}
                <img
                  src="/Etape 1 - Image.png"
                  alt="Interface d'ajout de photos et vidéos"
                  className="w-full h-full object-cover"
                />
              </video>
            </div>
          </div>

          {/* Étape 2 */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div>
              <img
                src="/20250728-155409111-3.jpg"
                alt="Photos reçues chez soi"
                className="w-full md:w-[15vw] mx-auto rounded-2xl shadow-lg"
              />
            </div>
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg">
                  2
                </div>
                <h4 className="text-3xl md:text-4xl font-bold text-orange-500" style={{ fontFamily: 'var(--font-fredoka)' }}>
                  Envoie les photos où tu veux !
                </h4>
              </div>
              <p className="text-lg text-gray-600">
                Nous imprimons tes photos magiques avec la technologie NFC intégrée et te les envoyons directement.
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
            
            {/* Bouton Commander des photos - centré entre les deux colonnes */}
            <div className="flex justify-center mt-12 mb-8">
              <Button asChild size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-4 text-xl rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 hover:-translate-y-1">
                <Link href="/commander">
                  Commander des photos
                </Link>
              </Button>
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
      <section id="tuto" className="py-20 px-4 bg-gray-50">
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

                {/* Étape 3: Scanner la puce */}
                <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">3</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Scanner la puce NFC</h5>
                      <p className="text-gray-700">Approchez votre photo à 1-2 cm maximum de l'antenne NFC. Vous devriez sentir une vibration et voir la vidéo se lancer automatiquement.</p>
                    </div>
                  </div>
                </div>

                {/* Résolution de problèmes */}
                <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-6 h-6 text-yellow-600 mt-1" />
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Problème ?</h5>
                      <ul className="text-gray-700 space-y-1 text-sm">
                        <li>• Vérifiez que votre iPhone a été déverrouillé depuis le dernier redémarrage</li>
                        <li>• Assurez-vous qu'Apple Pay n'est pas actif</li>
                        <li>• Votre iPhone doit avoir iOS 13 ou plus récent</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Liste des iPhone compatibles */}
              <div className="border-t pt-6">
                <button
                  onClick={() => setShowIphoneList(!showIphoneList)}
                  className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-semibold text-gray-900">Voir la liste complète des iPhone compatibles</span>
                  <ChevronDown className={`w-5 h-5 text-gray-600 transition-transform ${showIphoneList ? 'rotate-180' : ''}`} />
                </button>
                
                {showIphoneList && (
                  <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                    {applePhones.map((phone, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Smartphone className="w-5 h-5 text-blue-500" />
                          <div>
                            <span className="font-medium text-gray-900">{phone.name}</span>
                            <span className="text-sm text-gray-500 ml-2">({phone.year})</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {phone.background && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Auto</span>
                          )}
                          {phone.app && (
                            <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">App</span>
                          )}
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
                
                {/* Étape 1: Activer le NFC */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">1</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Activer le NFC</h5>
                      <div className="space-y-2">
                        <p className="text-gray-700">Paramètres → Connexions / Appareils connectés / Sans fil</p>
                        <p className="text-gray-700">Ouvrir « NFC » (parfois sous « Partage à proximité »)</p>
                        <p className="text-gray-700">Basculer l'interrupteur sur « Activé »</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Info className="w-5 h-5 text-blue-600" />
                          <span className="text-sm text-gray-600">Ajouter l'icône NFC dans le panneau rapide pour un accès direct</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Étape 2: Localiser l'antenne NFC */}
                <div className="mb-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-green-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">2</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Localiser l'antenne NFC</h5>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700"><strong>Samsung S/Note/Z :</strong> centre supérieur ou près du module photo</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700"><strong>Google Pixel :</strong> sous le bloc photo arrière</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700"><strong>Xiaomi/Redmi :</strong> partie centrale haute</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700"><strong>OnePlus/OPPO/vivo :</strong> zone centrale, légèrement vers le haut</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700"><strong>Sony Xperia :</strong> logo « NFC » imprimé sur la coque</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Étape 3: Scanner la puce */}
                <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-500 text-white rounded-full p-2 mt-1">
                      <span className="text-sm font-bold">3</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Scanner la puce NFC</h5>
                      <div className="space-y-2">
                        <p className="text-gray-700">Déverrouiller le téléphone pour que le service NFC tourne</p>
                        <p className="text-gray-700">Approcher la puce à 1–3 cm de l'antenne</p>
                        <p className="text-gray-700">Un bip ou une vibration confirme la lecture</p>
                        <div className="flex items-center gap-2 mt-2">
                          <CheckCircle className="w-5 h-5 text-purple-600" />
                          <span className="text-sm text-gray-600">Si la puce contient une URL, le navigateur s'ouvre automatiquement (Android 10+)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Résolution de problèmes */}
                <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-6 h-6 text-yellow-600 mt-1" />
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">Problèmes courants</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5" />
                          <div>
                            <span className="font-medium text-gray-800">Aucun signal :</span>
                            <span className="text-gray-700"> NFC désactivé ou coque métallique → Activer NFC, retirer la coque</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5" />
                          <div>
                            <span className="font-medium text-gray-800">Lecture intermittente :</span>
                            <span className="text-gray-700"> Mauvais alignement → Rechercher la zone d'antenne</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5" />
                          <div>
                            <span className="font-medium text-gray-800">Portefeuille au lieu de l'URL :</span>
                            <span className="text-gray-700"> Paramètres → NFC → Paiement sans contact : sélectionner « Aucun »</span>
                          </div>
                        </div>
                      </div>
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

      {/* Section Call-to-Action avec image de fond */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        {/* Overlay dégradé rouge-jaune avec ombre stylée */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-600/60 via-orange-500/50 to-yellow-400/40 shadow-2xl"></div>
        
        {/* Contenu centré */}
        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Prêt à créer vos photos magiques ?
            </h3>
            <p className="text-lg md:text-xl text-gray-200 mb-8">
              Transformez vos souvenirs en moments interactifs uniques
            </p>
            
            {/* Bouton stylé */}
            <Button asChild size="lg" className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-10 py-6 text-xl md:text-2xl rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 hover:-translate-y-2 font-bold">
              <Link href="/commander">
                Je commande mes photos magiques
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section FAQ */}
      <section id="faq" className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-4xl">

                      <h3 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
              Les réponses à vos questions les plus fréquentes
            </h3>
          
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">REVILA</h2>
          <p className="text-gray-600">Photos magiques qui prennent vie</p>
        </div>
      </footer>
    </div>
  )
}