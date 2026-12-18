/**
 * Sunucuda hiçbir şey yapmaz. İstemcide SSR/SSG hidrasyonu devam ediyorsa `fn`'i
 * `app:mounted` kancasında bir kez, değilse (CSR) hemen çalıştırır.
 */
export function useAfterHydration(fn: () => void): void {
  if (import.meta.server) return
  const nuxtApp = tryUseNuxtApp()
  if (nuxtApp && nuxtApp.isHydrating && nuxtApp.payload.serverRendered) {
    nuxtApp.hooks.hookOnce('app:mounted', fn)
    return
  }
  fn()
}
