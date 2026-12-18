/**
 * Rota parametrelerini (ör. /rooms/:id) reaktif ve string olarak okur.
 * Eski Vue Router `props: true` davranışının Nuxt karşılığı: `const props = usePageParams<{ id: string }>()`.
 */
export function usePageParams<T extends Record<string, string>>(): T {
  const route = useRoute()
  return new Proxy({} as T, {
    get(_, key) {
      const v = route.params[key as string]
      return Array.isArray(v) ? v.join('/') : (v ?? '')
    },
  })
}
