import { ref, watch, type Ref } from 'vue'
import { useAfterHydration } from './useAfterHydration'

const PREFIX = 'yuva:'

function cloneInitial<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value
  return structuredClone(value)
}

/** localStorage-backed ref; tolerant of private mode / quota / corrupt JSON. */
export function usePersisted<T>(key: string, initial: T): Ref<T> {
  const storageKey = PREFIX + key
  const state = ref(cloneInitial(initial)) as Ref<T>

  if (import.meta.server) return state

  let hydrated = false
  useAfterHydration(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw !== null) state.value = JSON.parse(raw) as T
    } catch {
      /* ignore */
    } finally {
      hydrated = true
    }
  })

  watch(
    state,
    (v) => {
      if (!hydrated) return
      try {
        localStorage.setItem(storageKey, JSON.stringify(v))
      } catch {
        /* ignore */
      }
    },
    { deep: true },
  )

  return state
}

export function clearPersisted(): void {
  if (import.meta.server) return
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}
