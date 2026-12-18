import { ref, watch, type MaybeRefOrGetter } from 'vue'
import { api } from '~/services/api'
import { useDebounce } from './useDebounce'

/** Konum önerilerini 250 ms debounce ve eski yanıt (race condition) korumasıyla API'den çeker. */
export function useLocationSuggestions(term: MaybeRefOrGetter<string>, delay = 250) {
  const debouncedTerm = useDebounce(term, delay)
  const matches = ref<string[]>([])
  const loading = ref(false)
  let seq = 0

  watch(
    debouncedTerm,
    async (raw) => {
      const q = raw.trim()
      const currentSeq = ++seq
      if (!q) {
        matches.value = []
        loading.value = false
        return
      }
      loading.value = true
      try {
        const res = await api.locations(q)
        if (currentSeq === seq) {
          matches.value = res
        }
      } catch {
        if (currentSeq === seq) {
          matches.value = []
        }
      } finally {
        if (currentSeq === seq) {
          loading.value = false
        }
      }
    },
    { immediate: true },
  )

  return { matches, loading }
}
