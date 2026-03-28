import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_ANON_KEY

function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase environment variables not configured')
  }
  return createClient(supabaseUrl, supabaseKey)
}

export async function POST(request: Request) {
  const { initials, score } = await request.json()
  if (!initials || score === undefined) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('whack_scores')
      .insert({ initials: initials.toUpperCase().slice(0, 3), score })
      .select()
      .single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Supabase not configured'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('whack_scores')
      .select('*')
      .order('score', { ascending: false })
      .limit(20)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Supabase not configured'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
