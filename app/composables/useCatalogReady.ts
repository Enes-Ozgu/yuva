import { computed } from 'vue'
import { useCatalogStore } from '~/stores/catalog'

/** CSR sayfalarında tam kataloğun yüklenmesini sağlar (tembel ve tek seferlik). */
export function useCatalogReady() {
  const catalog = useCatalogStore()
  const ready = computed(() => catalog.ready)
  const error = computed(() => catalog.error)

  async function retry(): Promise<void> {
    catalog.error = null
    await catalog.init()
  }

  if (import.meta.client && !catalog.ready) {
    void catalog.init()
  }

  return { ready, error, retry }
}
