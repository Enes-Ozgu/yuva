import { useCartStore } from '~/stores/cart'

/** Sepet boşsa kullanıcıyı /cart sayfasına yönlendirir. */
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const cart = useCartStore()
  await cart.whenReady()
  if (cart.isEmpty) {
    return navigateTo('/cart', { replace: true })
  }
})
