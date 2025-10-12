'use client'

import { useSearchParams } from 'next/navigation'
import CommanderWizardNew from './CommanderWizardNew'

export default function Commander() {
  const searchParams = useSearchParams()
  const isWeddingPlanSource = searchParams.get('source') === 'weddingplan.fr'
  
  return <CommanderWizardNew isWeddingPlanSource={isWeddingPlanSource} />
}