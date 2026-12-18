import { useAuthStore } from '~/stores/auth'
import { safeRedirect } from '~/utils/redirect'

/** Yalnızca giriş yapmamış kullanıcılar için (ör. /login); girişliyse güvenli redirect'e yönlendirir. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.init()
  if (auth.isLoggedIn) {
    return navigateTo(safeRedirect(to.query.redirect), { replace: true })
  }
})
