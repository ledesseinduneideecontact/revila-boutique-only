import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

// Clean up old entries every 10 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 10 * 60 * 1000)

function getRateLimitKey(request: NextRequest): string {
  // Use IP address for rate limiting
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown'
  return `video-search:${ip}`
}

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const maxRequests = 10

  const current = rateLimitStore.get(key)
  
  if (!current || now > current.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (current.count >= maxRequests) {
    return false
  }

  current.count++
  return true
}

function validateShortId(shortId: string): boolean {
  // Validate format: alphanumeric, 6-20 characters
  const pattern = /^[a-zA-Z0-9]{6,20}$/
  return pattern.test(shortId)
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const rateLimitKey = getRateLimitKey(request)
    if (!checkRateLimit(rateLimitKey)) {
      return NextResponse.json(
        { error: 'Trop de tentatives. Veuillez réessayer dans une minute.' },
        { status: 429 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const { shortId } = body

    if (!shortId || typeof shortId !== 'string') {
      return NextResponse.json(
        { error: 'Code non valide' },
        { status: 400 }
      )
    }

    // Validate short_id format
    if (!validateShortId(shortId)) {
      return NextResponse.json(
        { error: 'Code non valide' },
        { status: 400 }
      )
    }

    // Create Supabase client
    let supabase
    try {
      supabase = await createClient()
    } catch (clientError) {
      console.error('Supabase client creation failed:', clientError)
      return NextResponse.json(
        { error: 'Service temporairement indisponible' },
        { status: 503 }
      )
    }

    // Secure query with parameterized statement
    const { data, error } = await supabase
      .from('order_items')
      .select('video_gcs_url')
      .eq('short_id', shortId)
      .single()

    // Handle specific Supabase errors
    if (error) {
      if (error.code === 'PGRST116') {
        // No rows found - this is expected for invalid codes
        return NextResponse.json(
          { error: 'Code non valide' },
          { status: 404 }
        )
      } else {
        // Other database errors
        console.error('Database query error:', error)
        return NextResponse.json(
          { error: 'Erreur de connexion. Veuillez réessayer.' },
          { status: 500 }
        )
      }
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Code non valide' },
        { status: 404 }
      )
    }

    // Validate that we have a video URL
    if (!data.video_gcs_url || typeof data.video_gcs_url !== 'string') {
      return NextResponse.json(
        { error: 'Code non valide' },
        { status: 404 }
      )
    }

    // Return the video URL
    return NextResponse.json({
      success: true,
      videoUrl: data.video_gcs_url
    })

  } catch (error) {
    console.error('Video search error:', error)
    return NextResponse.json(
      { error: 'Erreur de connexion. Veuillez réessayer.' },
      { status: 500 }
    )
  }
}

// Only allow POST method
export async function GET() {
  return NextResponse.json(
    { error: 'Méthode non autorisée' },
    { status: 405 }
  )
}
