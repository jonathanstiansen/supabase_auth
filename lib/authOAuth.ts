import * as WebBrowser from 'expo-web-browser'
import { makeRedirectUri } from 'expo-auth-session'
import * as QueryParams from 'expo-auth-session/build/QueryParams'
import { supabase } from './supabase'

WebBrowser.maybeCompleteAuthSession()

const APP_SCHEME = 'com.levelapp.levelapp'
export const oauthRedirectTo = makeRedirectUri({ scheme: APP_SCHEME, path: 'auth/callback' })

export async function createSessionFromRedirectUrl(url: string) {
  const { params, errorCode } = QueryParams.getQueryParams(url)
  if (errorCode) throw new Error(errorCode)

  const code = typeof params.code === 'string' ? params.code : null
  if (code) {
    const res = await supabase.auth.exchangeCodeForSession(code)
    if (res.error) throw res.error
    return res.data.session
  }

  const access_token = typeof params.access_token === 'string' ? params.access_token : null
  const refresh_token = typeof params.refresh_token === 'string' ? params.refresh_token : null
  if (access_token && refresh_token) {
    const res = await supabase.auth.setSession({ access_token, refresh_token })
    if (res.error) throw res.error
    return res.data.session
  }

  return null
}

export async function signInWithOAuth(provider: 'apple' | 'google') {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: oauthRedirectTo,
      skipBrowserRedirect: true,
    },
  })
  if (error) throw error

  const res = await WebBrowser.openAuthSessionAsync(data.url ?? '', oauthRedirectTo)
  if (res.type === 'success') {
    await createSessionFromRedirectUrl(res.url)
    return
  }

  throw new Error(res.type)
}
