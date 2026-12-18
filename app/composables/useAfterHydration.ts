const resolvedApps = new WeakSet<object>()
const pendingQueues = new WeakMap<object, Array<() => void>>()

/**
 * Sunucuda hiçbir şey yapmaz. İstemcide SSR/SSG hidrasyonu devam ediyorsa `fn`'i
 * `app:suspense:resolve` kancasında bir kez çalıştırır; hidrasyon tamamlandıysa
 * veya CSR ise hemen çalıştırır.
 */
export function useAfterHydration(fn: () => void): void {
  if (import.meta.server) return
  const nuxtApp = tryUseNuxtApp()
  if (
    nuxtApp &&
    nuxtApp.isHydrating &&
    nuxtApp.payload.serverRendered &&
    !resolvedApps.has(nuxtApp)
  ) {
    let queue = pendingQueues.get(nuxtApp)
    if (!queue) {
      queue = []
      pendingQueues.set(nuxtApp, queue)
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
        resolvedApps.add(nuxtApp)
        const callbacks = pendingQueues.get(nuxtApp) ?? []
        pendingQueues.delete(nuxtApp)
        for (const cb of callbacks) cb()
      })
    }
    queue.push(fn)
    return
  }
  fn()
}
