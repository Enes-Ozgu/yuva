import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useFavoritesStore } from '~/stores/favorites'
import type { ID } from '#shared/types'

/** Heart button behaviour: auth gate → remove, or open wishlist picker. */
export function useWishlistToggle() {
  const auth = useAuthStore()
  const ui = useUiStore()
  const favorites = useFavoritesStore()

  return (listingId: ID): void => {
    if (!favorites.ready) return
    ui.requireAuth(auth.isLoggedIn, () => {
      if (!favorites.ready) return
      if (favorites.isSaved(listingId)) {
        favorites.removeFromAllWishlists(listingId)
        ui.toast('Favorilerden kaldırıldı')
      } else {
        ui.open('wishlist-picker', { listingId })
      }
    })
  }
}
