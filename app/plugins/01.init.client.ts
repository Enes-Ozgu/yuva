import { useAuthStore } from '~/stores/auth'
import { useCatalogStore } from '~/stores/catalog'
import { hydratePhotos } from '~/services/hydratePhotos'

/**
 * Uygulama açılışı: (1) katalog verisini yerel API'den çek, (2) oturumu geri yükle,
 * (3) konuma uygun fotoğrafları arka planda yükle. Bu plugin bitmeden sayfa render edilmez.
 */
export default defineNuxtPlugin({
  name: 'yuva-init',
  dependsOn: ['pinia'],
  async setup() {
    const catalog = useCatalogStore()
    const auth = useAuthStore()
    await Promise.all([catalog.init(), auth.init()])
    void hydratePhotos()
  },
})
