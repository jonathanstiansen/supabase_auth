import * as SecureStore from 'expo-secure-store'
import AsyncStorage from '@react-native-async-storage/async-storage'

const CHUNK_SIZE = 1800

const metaKey = (key: string) => `${key}.__chunks__`
const chunkKey = (key: string, i: number) => `${key}.__chunk__${i}`

async function secureRemoveAll(key: string) {
  const meta = await SecureStore.getItemAsync(metaKey(key))
  if (meta) {
    const n = Number(meta)
    if (Number.isFinite(n) && n > 0) {
      await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.deleteItemAsync(chunkKey(key, i))))
    }
    await SecureStore.deleteItemAsync(metaKey(key))
  }
  await SecureStore.deleteItemAsync(key)
}

async function secureSet(key: string, value: string) {
  await secureRemoveAll(key)

  if (value.length <= CHUNK_SIZE) {
    await SecureStore.setItemAsync(key, value)
    return
  }

  const chunks = Array.from({ length: Math.ceil(value.length / CHUNK_SIZE) }, (_, i) =>
    value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)
  )

  await SecureStore.setItemAsync(metaKey(key), String(chunks.length))
  await Promise.all(chunks.map((c, i) => SecureStore.setItemAsync(chunkKey(key, i), c)))
}

async function secureGet(key: string) {
  const direct = await SecureStore.getItemAsync(key)
  if (direct) return direct

  const meta = await SecureStore.getItemAsync(metaKey(key))
  if (!meta) return null
  const n = Number(meta)
  if (!Number.isFinite(n) || n <= 0) return null

  const parts = await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.getItemAsync(chunkKey(key, i))))
  if (parts.some((p) => !p)) return null
  return parts.join('')
}

export const supabaseStorage = {
  async getItem(key: string) {
    try {
      const v = await secureGet(key)
      if (v !== null) return v
    } catch {}
    return AsyncStorage.getItem(key)
  },
  async setItem(key: string, value: string) {
    try {
      await secureSet(key, value)
      await AsyncStorage.removeItem(key)
      return
    } catch {}
    await AsyncStorage.setItem(key, value)
  },
  async removeItem(key: string) {
    try {
      await secureRemoveAll(key)
    } catch {}
    await AsyncStorage.removeItem(key)
  },
}
