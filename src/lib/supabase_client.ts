import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase environment variables not set. Auth features will not work.')
}

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : { auth: { getUser: () => Promise.resolve({ data: { user: null }, error: null }), signInWithPassword: () => Promise.resolve({ data: null, error: new Error('Not configured') }), signUp: () => Promise.resolve({ data: null, error: new Error('Not configured') }) }, from: () => ({ select: () => ({ eq: () => Promise.resolve({ data: [], error: null }), single: () => Promise.resolve({ data: null, error: null }) }), insert: () => Promise.resolve({ data: null, error: null }), update: () => Promise.resolve({ data: null, error: null }), delete: () => Promise.resolve({ data: null, error: null }) }), channel: () => ({ on: () => ({ subscribe: () => {} }), unsubscribe: () => {}, removeChannel: () => {} }) }
