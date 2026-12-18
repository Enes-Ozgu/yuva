import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

export interface AsyncState<T> {
  data: ShallowRef<T | null>
  loading: Ref<boolean>
  error: Ref<Error | null>
  run: () => Promise<void>
}

/** Minimal async helper with stale-response protection. */
export function useAsync<T>(fn: () => Promise<T>): AsyncState<T> {
  const data = shallowRef<T | null>(null)
  const loading = ref(false)
  const error = ref<Error | null>(null)
  let token = 0

  const run = async (): Promise<void> => {
    const current = ++token
    loading.value = true
    error.value = null
    try {
      const res = await fn()
      if (current === token) data.value = res
    } catch (e) {
      if (current === token) error.value = e instanceof Error ? e : new Error(String(e))
    } finally {
      if (current === token) loading.value = false
    }
  }
  return { data, loading, error, run }
}
