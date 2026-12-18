import { useAuthStore } from '~/stores/auth'
import { hydratePhotos } from '~/services/hydratePhotos'

/**
 * İstemci oturum ve fotoğraf eklentisi:
 * - CSR başlangıcında oturumu hemen geri yükler (`await auth.init()`).
 * - SSR/SSG hidrasyonunda `app:mounted` sonrasına erteler, hidrasyonu bekletmez.
 * - `hydratePhotos()` her durumda `app:mounted` sonrası çağrılır.
 */
export default defineNuxtPlugin({
  name: 'yuva-session',
  dependsOn: ['pinia'],
  async setup(nuxtApp) {
    const auth = useAuthStore()
    const isHydrating = nuxtApp.isHydrating && nuxtApp.payload.serverRendered

    nuxtApp.hooks.hookOnce('app:mounted', () => {
      if (isHydrating) void auth.init()
      void hydratePhotos()
    })

    if (!isHydrating) {
      await auth.init()
    }
  },
})
