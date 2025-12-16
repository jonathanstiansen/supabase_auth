import { useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useSupabaseBootTest() {
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      console.log('getSession', { hasSession: !!data.session, error: error?.message })
    })
  }, [])
}
