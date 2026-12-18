import { useAuthStore } from '~/stores/auth'

function safeRedirect(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (typeof value !== 'string') return '/'
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/'
  return value
}

/** Yalnızca giriş yapmamış kullanıcılar için (ör. /login); girişliyse güvenli redirect'e yönlendirir. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.init()
  if (auth.isLoggedIn) {
    return navigateTo(safeRedirect(to.query.redirect), { replace: true })
  }
})
