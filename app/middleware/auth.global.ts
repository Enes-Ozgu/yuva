import { useAuthStore } from '~/stores/auth'

/** `definePageMeta({ requiresAuth: true })` olan sayfalara girişsiz erişimi /login'e yönlendirir. */
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return navigateTo({ name: 'login', query: { redirect: to.fullPath } })
  }
})
