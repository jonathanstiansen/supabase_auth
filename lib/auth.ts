import { supabase } from './supabase'

export async function signUp(email: string, password: string) {
  const res = await supabase.auth.signUp({ email, password })
  if (res.error) throw res.error
  return res.data
}

export async function signInWithPassword(email: string, password: string) {
  const res = await supabase.auth.signInWithPassword({ email, password })
  if (res.error) throw res.error
  return res.data
}

export async function signOut() {
  const res = await supabase.auth.signOut()
  if (res.error) throw res.error
}
