import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { ID, Wishlist } from '#shared/types'
import { uid } from '#shared/utils/random'
import { useUserDoc } from '~/composables/useUserDoc'
import { mergeFavoritesDocs, RECENTLY_VIEWED_LIMIT, type FavoritesDoc } from '~/utils/merge'
import { migrateLegacyUserData } from '~/utils/migrateUserData'
import { useAuthStore } from './auth'

/** Favori listeleri ve son görüntülenen ilanlar (`favorites/{uid}`). */
export const useFavoritesStore = defineStore('favorites', () => {
  migrateLegacyUserData()

  const auth = useAuthStore()
  const { data, ready, syncing, error: syncError, whenReady } = useUserDoc<FavoritesDoc>(
    'favorites',
    () => ({
      wishlists: [],
      recentlyViewed: [],
    }),
    { merge: mergeFavoritesDocs },
  )

  const requireUser = (): void => {
    if (!auth.user) throw new Error('AUTH_REQUIRED')
  }

  const wishlists = computed(() => data.value.wishlists)
  const savedIds = computed(() => new Set(wishlists.value.flatMap((w) => w.listingIds)))
  const isSaved = (listingId: ID): boolean => savedIds.value.has(listingId)

  function createWishlist(name: string, firstListingId?: ID): Wishlist {
    requireUser()
    const w: Wishlist = {
      id: uid('w'),
      name: name.trim(),
      listingIds: firstListingId ? [firstListingId] : [],
      createdAt: new Date().toISOString(),
    }
    data.value.wishlists.unshift(w)
    return w
  }

  function addToWishlist(wishlistId: ID, listingId: ID): void {
    requireUser()
    const w = data.value.wishlists.find((x) => x.id === wishlistId)
    if (w && !w.listingIds.includes(listingId)) w.listingIds.unshift(listingId)
  }

  function removeFromAllWishlists(listingId: ID): void {
    requireUser()
    data.value.wishlists.forEach((w) => {
      w.listingIds = w.listingIds.filter((id) => id !== listingId)
    })
  }

  function removeFromWishlist(wishlistId: ID, listingId: ID): void {
    requireUser()
    const w = data.value.wishlists.find((x) => x.id === wishlistId)
    if (w) w.listingIds = w.listingIds.filter((id) => id !== listingId)
  }

  function renameWishlist(id: ID, name: string): void {
    requireUser()
    const w = data.value.wishlists.find((x) => x.id === id)
    if (w) w.name = name.trim()
  }

  function deleteWishlist(id: ID): void {
    requireUser()
    data.value.wishlists = data.value.wishlists.filter((w) => w.id !== id)
  }

  const recentlyViewed = computed(() => data.value.recentlyViewed)

  function trackView(listingId: ID): void {
    if (!auth.user) return
    data.value.recentlyViewed = [
      listingId,
      ...data.value.recentlyViewed.filter((x) => x !== listingId),
    ].slice(0, RECENTLY_VIEWED_LIMIT)
  }

  return {
    wishlists,
    recentlyViewed,
    ready,
    syncing,
    syncError,
    whenReady,
    isSaved,
    createWishlist,
    addToWishlist,
    removeFromWishlist,
    removeFromAllWishlists,
    renameWishlist,
    deleteWishlist,
    trackView,
  }
})
