'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/supabase/auth-context'

export function useAuthPrompt(photosCount: number) {
  const { user } = useAuth()
  const [shouldShowAuthPrompt, setShouldShowAuthPrompt] = useState(false)
  const [hasPromptedThisSession, setHasPromptedThisSession] = useState(false)

  useEffect(() => {
    // Afficher le popup après la première photo/vidéo créée
    // Seulement si l'utilisateur n'est pas connecté et qu'on n'a pas déjà demandé
    if (photosCount === 1 && !user && !hasPromptedThisSession) {
      // Petit délai pour laisser l'animation de création se terminer
      const timer = setTimeout(() => {
        setShouldShowAuthPrompt(true)
        setHasPromptedThisSession(true)
      }, 1000)
      
      return () => clearTimeout(timer)
    }
  }, [photosCount, user, hasPromptedThisSession])

  const dismissAuthPrompt = () => {
    setShouldShowAuthPrompt(false)
  }

  return {
    shouldShowAuthPrompt,
    dismissAuthPrompt
  }
}