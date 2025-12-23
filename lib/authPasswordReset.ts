import { supabase } from './supabase'

const APP_SCHEME = 'com.levelapp.levelapp'
export const resetRedirectTo = `${APP_SCHEME}://auth/callback`

export async function requestPasswordReset(email: string) {
  const res = await supabase.auth.resetPasswordForEmail(email, { redirectTo: resetRedirectTo })
  if (res.error) throw res.error
}

export async function setNewPassword(password: string) {
  const res = await supabase.auth.updateUser({ password })
  if (res.error) throw res.error
  return res.data
}
