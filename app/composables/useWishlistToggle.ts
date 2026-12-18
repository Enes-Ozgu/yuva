import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useUserDataStore } from '~/stores/user-data'
import type { ID } from '#shared/types'

/** Heart button behaviour: auth gate → remove, or open wishlist picker. */
export function useWishlistToggle() {
  const auth = useAuthStore()
  const ui = useUiStore()
  const data = useUserDataStore()

  return (listingId: ID): void => {
    ui.requireAuth(auth.isLoggedIn, () => {
      if (data.isSaved(listingId)) {
        data.removeFromAllWishlists(listingId)
        ui.toast('Favorilerden kaldırıldı')
      } else {
        ui.open('wishlist-picker', { listingId })
      }
    })
  }
}
