import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { AppState, Platform } from 'react-native'
import * as Linking from 'expo-linking'
import { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { createSessionFromRedirectUrl } from '../lib/authOAuth'
import { isRecoveryPending, clearRecoveryPending } from '../lib/authPasswordReset'

type AuthCtx = {
  session: Session | null
  user: User | null
  loading: boolean
  recovery: boolean
}

const Ctx = createContext<AuthCtx>({ session: null, user: null, loading: true, recovery: false })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('getSession error:', error.message)
      }
      setSession(data.session)
      setLoading(false)
    }).catch((err) => {
      console.error('getSession failed:', err)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      console.log('authStateChange', event, next?.user?.email)
      setSession(next)
      if (event === 'PASSWORD_RECOVERY') {
        console.log('PASSWORD_RECOVERY event detected!')
        setRecovery(true)
      }
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (Platform.OS === 'web') return
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') supabase.auth.startAutoRefresh()
      else supabase.auth.stopAutoRefresh()
    })
    return () => sub.remove()
  }, [])

  useEffect(() => {
    const handle = async (url: string) => {
      try {
        // Check if this is a recovery URL (contains /auth/reset)
        const isResetUrl = url.includes('/auth/reset')
        const recoveryPending = await isRecoveryPending()

        console.log('deepLinkHandle', { url, isResetUrl, recoveryPending })

        await createSessionFromRedirectUrl(url)

        // If this was a recovery flow, trigger recovery state
        if (isResetUrl || recoveryPending) {
          console.log('triggering recovery mode')
          await clearRecoveryPending()
          setRecovery(true)
        }
      } catch (e) {
        console.log('deepLinkAuthError', String(e))
      }
    }

    Linking.getInitialURL().then((u) => { if (u) handle(u) })
    const sub = Linking.addEventListener('url', (e) => handle(e.url))
    return () => sub.remove()
  }, [])

  const value = useMemo(
    () => ({ session, user: session?.user ?? null, loading, recovery }),
    [session, loading, recovery]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  return useContext(Ctx)
}
