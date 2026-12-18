import { useAuthStore } from '~/stores/auth'
import { hydratePhotos } from '~/services/hydratePhotos'

/**
 * İstemci oturum ve fotoğraf eklentisi:
 * - CSR başlangıcında oturumu hemen geri yükler (`await auth.init()`).
 * - SSR/SSG hidrasyonunda `app:suspense:resolve` sonrasına erteler, hidrasyonu bekletmez.
 * - `hydratePhotos()` SSR/SSG'de `app:suspense:resolve`, CSR'da `app:mounted` sonrası çağrılır.
 */
export default defineNuxtPlugin({
  name: 'yuva-session',
  dependsOn: ['pinia'],
  async setup(nuxtApp) {
    const auth = useAuthStore()
    const isHydrating = nuxtApp.isHydrating && nuxtApp.payload.serverRendered

    if (isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
        void auth.init()
        void hydratePhotos()
      })
      return
    }

    nuxtApp.hooks.hookOnce('app:mounted', () => {
      void hydratePhotos()
    })
    await auth.init()
  },
})
