import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin'
import { supabase } from './supabase'

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID

let isConfigured = false

function ensureConfigured() {
  if (isConfigured) return true

  if (!WEB_CLIENT_ID) {
    console.warn('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set - Google Sign-In disabled')
    return false
  }

  GoogleSignin.configure({
    webClientId: WEB_CLIENT_ID,
  })
  isConfigured = true
  return true
}

export async function signInWithGoogle() {
  if (!ensureConfigured()) {
    throw new Error('Google Sign-In is not configured. Please set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.')
  }

  await GoogleSignin.hasPlayServices()
  const response = await GoogleSignin.signIn()

  if (!response.data?.idToken) {
    throw new Error('No ID token received from Google')
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: response.data.idToken,
  })

  if (error) throw error
  return data
}

export async function signOutGoogle() {
  if (!isConfigured) return
  try {
    await GoogleSignin.signOut()
  } catch (error) {
    console.log('Google sign out error:', error)
  }
}

export function isGoogleSignInAvailable(): boolean {
  return !!WEB_CLIENT_ID
}

export function getGoogleSignInError(error: unknown): string {
  if (isErrorWithCode(error)) {
    switch (error.code) {
      case statusCodes.SIGN_IN_CANCELLED:
        return 'Sign in cancelled'
      case statusCodes.IN_PROGRESS:
        return 'Sign in already in progress'
      case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
        return 'Google Play Services not available'
      default:
        return error.message || 'Unknown error'
    }
  }
  return error instanceof Error ? error.message : 'Unknown error'
}
