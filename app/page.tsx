'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Upload, Heart, Star, Mail, Edit3, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function Home() {
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string>('')
  const [videoPreview, setVideoPreview] = useState<string>('')

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      const url = URL.createObjectURL(file)
      setPhotoPreview(url)
    }
  }

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setVideoFile(file)
      const url = URL.createObjectURL(file)
      setVideoPreview(url)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header moderne */}
      <header className="bg-white py-8 shadow-xl border-b border-border-light">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl font-black text-accent-primary tracking-tight">
              REVELO
            </h1>
            <p className="text-text-secondary mt-3 font-semibold text-lg">Photos magiques qui prennent vie</p>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl font-bold">Donnez vie à vos photos !</h2>
              <div className="space-y-4 text-lg">
                <p className="flex items-start gap-3">
                  <span className="text-orange font-bold text-2xl">1</span>
                  Je reçois ma photo magique
                </p>
                <p className="flex items-start gap-3">
                  <span className="text-orange font-bold text-2xl">2</span>
                  Je pose mon téléphone dessus
                </p>
                <p className="flex items-start gap-3">
                  <span className="text-orange font-bold text-2xl">3</span>
                  Ça ouvre une vidéo qui me rappelle de beaux moments !
                </p>
              </div>
              <Button asChild size="lg" className="mt-8">
                <Link href="/commander">
                  Commander maintenant <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="relative">
              <img
                src="/api/placeholder/600/400"
                alt="Main tenant un smartphone au-dessus d'une photo sur la plage"
                className="rounded-medium shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vidéo Démonstration */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-3xl font-bold text-center mb-8">Comment ça marche ?</h3>
          <div className="aspect-[9/16] max-w-md mx-auto">
            <video
              className="w-full h-full rounded-medium shadow-lg"
              controls
              autoPlay
              muted
              loop
              poster="/api/placeholder/400/700"
            >
              <source src="/demo-video.mp4" type="video/mp4" />
              Votre navigateur ne supporte pas la vidéo.
            </video>
          </div>
        </div>
      </section>

      {/* Section Upload Interactive */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="p-8 bg-white shadow-lg">
            <h3 className="text-2xl font-bold text-center mb-8">
              Associez une photo à une vidéo
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="block">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <Button
                    asChild
                    variant="outline"
                    className="w-full h-32 flex flex-col gap-2"
                  >
                    <span className="cursor-pointer">
                      <Upload className="h-8 w-8" />
                      <span>Upload Photo</span>
                    </span>
                  </Button>
                </label>
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Aperçu photo"
                    className="w-full h-48 object-cover rounded-soft"
                  />
                )}
              </div>
              <div className="space-y-4">
                <label className="block">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                  <Button
                    asChild
                    variant="outline"
                    className="w-full h-32 flex flex-col gap-2"
                  >
                    <span className="cursor-pointer">
                      <Upload className="h-8 w-8" />
                      <span>Upload Video</span>
                    </span>
                  </Button>
                </label>
                {videoPreview && (
                  <video
                    src={videoPreview}
                    className="w-full h-48 object-cover rounded-soft"
                    controls
                  />
                )}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Option Cadeau Personnalisée */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-3xl">
          <Card className="p-8 border-2 border-orange-light">
            <div className="flex items-start gap-4">
              <Edit3 className="h-8 w-8 text-orange flex-shrink-0" />
              <div className="space-y-4">
                <p className="text-lg">
                  Petit + : tu peux même écrire un petit mot au dos de la lettre si c'est pour un cadeau ;)
                </p>
                <input
                  type="text"
                  placeholder="Votre message personnalisé..."
                  className="w-full p-3 border border-gray-300 rounded-soft focus:border-orange focus:outline-none"
                  style={{ fontFamily: 'cursive' }}
                />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Livraison */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-3xl font-bold text-center mb-12">
            Envoyez-la à qui vous voulez !
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="text-center space-y-4">
                <Mail className="h-16 w-16 text-orange mx-auto" />
                <h4 className="text-xl font-semibold">Recevoir la photo chez soi</h4>
                <p className="text-gray-600">
                  Recevez votre photo magique directement dans votre boîte aux lettres
                </p>
              </div>
            </Card>
            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="text-center space-y-4">
                <Heart className="h-16 w-16 text-orange mx-auto" />
                <h4 className="text-xl font-semibold">Envoyer à quelqu'un d'autre</h4>
                <p className="text-gray-600">
                  Faites une surprise en l'envoyant directement à vos proches
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12">
            Ce que disent nos utilisateurs
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Marie L.",
                city: "Paris",
                text: "J'ai offert une photo magique à ma grand-mère pour ses 80 ans. Elle a pleuré de joie en découvrant la vidéo de toute la famille !",
              },
              {
                name: "Thomas D.",
                city: "Lyon",
                text: "Parfait pour notre mariage ! Nos invités ont adoré scanner les photos sur les tables pour voir nos moments préférés.",
              },
              {
                name: "Sophie M.",
                city: "Marseille",
                text: "Mon fils adore poser le téléphone sur sa photo pour voir la vidéo de ses vacances. C'est devenu son rituel du soir !",
              },
            ].map((testimonial, index) => (
              <Card key={index} className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-orange text-orange" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
                <p className="font-semibold">
                  {testimonial.name}, {testimonial.city}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Cas d'Usage */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12">
            Ils ont commandé des photos magiques pour :
          </h3>
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-6 w-max">
              {[
                { title: "Mariage", icon: "💒", color: "bg-pink-100" },
                { title: "Anniversaire", icon: "🎂", color: "bg-yellow-100" },
                { title: "Voyage", icon: "✈️", color: "bg-blue-100" },
                { title: "Famille", icon: "👨‍👩‍👧‍👦", color: "bg-green-100" },
                { title: "Naissance", icon: "👶", color: "bg-purple-100" },
                { title: "Saint-Valentin", icon: "❤️", color: "bg-red-100" },
              ].map((useCase, index) => (
                <Card
                  key={index}
                  className={`p-6 ${useCase.color} border-none min-w-[200px]`}
                >
                  <div className="text-center space-y-4">
                    <div className="text-5xl">{useCase.icon}</div>
                    <h4 className="font-semibold text-lg">{useCase.title}</h4>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">REVIVE</h2>
            <p className="text-gray-600">
              Transformez vos photos en œuvres d'art magiques
            </p>
            <div className="flex justify-center gap-8 mt-6">
              <Link href="/" className="text-gray-700 hover:text-orange">
                Accueil
              </Link>
              <Link href="/commander" className="text-gray-700 hover:text-orange">
                Commander
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}