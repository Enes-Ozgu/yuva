import { ref, watch, type Ref } from 'vue'

const PREFIX = 'yuva:'

/** localStorage-backed ref; tolerant of private mode / quota / corrupt JSON. */
export function usePersisted<T>(key: string, initial: T): Ref<T> {
  const storageKey = PREFIX + key
  let value = initial
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw !== null) value = JSON.parse(raw) as T
  } catch {
    /* ignore */
  }
  const state = ref(value) as Ref<T>
  watch(
    state,
    (v) => {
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
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}
