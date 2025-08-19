import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Vérifier la connexion
    const { data: testData, error: testError } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1)
    
    if (testError) {
      console.error('Database test error:', testError)
      return NextResponse.json({ 
        success: false,
        error: 'Cannot connect to user_profiles table',
        details: testError.message,
        solution: 'Please run the SQL script: sql/fix-signup-database-error.sql in Supabase SQL Editor'
      }, { status: 500 })
    }
    
    // Vérifier l'authentification
    const { data: { session } } = await supabase.auth.getSession()
    
    return NextResponse.json({
      success: true,
      database: {
        connected: true,
        table_accessible: true
      },
      auth: {
        session_exists: !!session,
        user_id: session?.user?.id || null
      },
      message: 'Database configuration OK. Ready for signup!',
      next_steps: [
        '1. Run sql/fix-signup-database-error.sql in Supabase SQL Editor',
        '2. Test signup at http://localhost:3004/test-auth',
        '3. Check if user profile is created automatically'
      ]
    })
    
  } catch (error: any) {
    console.error('Check DB error:', error)
    return NextResponse.json({ 
      success: false,
      error: error.message,
      suggestion: 'Check Supabase connection and run the fix SQL script'
    }, { status: 500 })
  }
}