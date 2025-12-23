import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from './supabase'

const APP_SCHEME = 'com.levelapp.levelapp'
export const resetRedirectTo = `${APP_SCHEME}://auth/reset`

const RECOVERY_PENDING_KEY = 'supabase_recovery_pending'

export async function setRecoveryPending() {
  await AsyncStorage.setItem(RECOVERY_PENDING_KEY, 'true')
}

export async function isRecoveryPending() {
  return (await AsyncStorage.getItem(RECOVERY_PENDING_KEY)) === 'true'
}

export async function clearRecoveryPending() {
  await AsyncStorage.removeItem(RECOVERY_PENDING_KEY)
}

export async function requestPasswordReset(email: string) {
  await setRecoveryPending()
  const res = await supabase.auth.resetPasswordForEmail(email, { redirectTo: resetRedirectTo })
  if (res.error) throw res.error
}

export async function setNewPassword(password: string) {
  const res = await supabase.auth.updateUser({ password })
  if (res.error) throw res.error
  return res.data
}
