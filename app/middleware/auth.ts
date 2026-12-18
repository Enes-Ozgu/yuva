import { useAuthStore } from '~/stores/auth'

/** Giriş gerektiren sayfalar için adlandırılmış middleware (yalnızca istemcide çalışır). */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.init()
  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
