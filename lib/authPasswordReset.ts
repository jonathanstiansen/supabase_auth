import { makeRedirectUri } from 'expo-auth-session'
import { supabase } from './supabase'

const APP_SCHEME = 'levelup.hockey.demo'
export const resetRedirectTo = makeRedirectUri({ scheme: APP_SCHEME, path: 'auth/reset' })

export async function requestPasswordReset(email: string) {
  const res = await supabase.auth.resetPasswordForEmail(email, { redirectTo: resetRedirectTo })
  if (res.error) throw res.error
}

export async function setNewPassword(password: string) {
  const res = await supabase.auth.updateUser({ password })
  if (res.error) throw res.error
  return res.data
}
