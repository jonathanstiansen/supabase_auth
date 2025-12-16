import { useEffect } from 'react'
import * as Linking from 'expo-linking'

export function useLogDeepLinks() {
  useEffect(() => {
    const run = async () => {
      const initial = await Linking.getInitialURL()
      if (initial) console.log('initialUrl', initial)
    }
    run()
    const sub = Linking.addEventListener('url', (e) => console.log('urlEvent', e.url))
    return () => sub.remove()
  }, [])
}
