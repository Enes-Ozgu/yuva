import { useCartStore } from '~/stores/cart'

/** Sepet boşsa kullanıcıyı /cart sayfasına yönlendirir. */
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  const cart = useCartStore()
  if (cart.isEmpty) {
    return navigateTo('/cart', { replace: true })
  }
})
