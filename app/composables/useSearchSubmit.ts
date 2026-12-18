import { useRouter } from 'vue-router'
import { useSearchStore } from '~/stores/search'

export function useSearchSubmit() {
  const router = useRouter()
  const search = useSearchStore()
  return (): void => {
    search.category = null
    void router.push({ name: 'search', query: search.toRouteQuery() })
  }
}
