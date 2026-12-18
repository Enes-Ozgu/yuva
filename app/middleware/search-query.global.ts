import { useSearchStore } from '~/stores/search'

const SEARCH_ROUTES = new Set(['search', 'home', 'listing', 'checkout', 'book'])

/**
 * Evrensel global rota ara yazılımı:
 * Arama store'unu render öncesinde URL sorgusundan doldurur; böylece
 * AppHeader ile sayfa ilk SSR ve istemci render'ında aynı durumu görür.
 */
export default defineNuxtRouteMiddleware((to) => {
  const name = String(to.name ?? '')
  if (!SEARCH_ROUTES.has(name)) return

  const search = useSearchStore()
  search.hydrateFromRoute(to.query, { includeFilters: name === 'search' })
})
