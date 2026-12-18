import type { CartItem, ID, Wishlist } from '#shared/types'

export interface CartDoc {
  items: CartItem[]
}

export interface FavoritesDoc {
  wishlists: Wishlist[]
  recentlyViewed: ID[]
}

export const RECENTLY_VIEWED_LIMIT = 20

/** Sepet belgelerini birleştirir: yerel sıra korunur, uzak kalemler id çakışması olmadan eklenir. */
export function mergeCartDocs(local: CartDoc, remote: CartDoc | null): CartDoc {
  const seen = new Set<ID>()
  const items: CartItem[] = []

  for (const item of local.items) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    items.push(item)
  }

  for (const item of remote?.items ?? []) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    items.push(item)
  }

  return { items }
}

/**
 * Favori belgelerini birleştirir:
 * - Listeler `id` ile eşleştirilir; ortak listedeki ilanlar küme olarak (tekrarsız) birleşir.
 * - Son görüntülenenler yerel öncelikli sıra korunarak mevcut sınırla kırpılır.
 */
export function mergeFavoritesDocs(local: FavoritesDoc, remote: FavoritesDoc | null): FavoritesDoc {
  const remoteById = new Map<ID, Wishlist>()
  for (const w of remote?.wishlists ?? []) {
    if (!remoteById.has(w.id)) remoteById.set(w.id, w)
  }

  const seenWishlistIds = new Set<ID>()
  const wishlists: Wishlist[] = []

  for (const lw of local.wishlists) {
    if (seenWishlistIds.has(lw.id)) continue
    seenWishlistIds.add(lw.id)
    const rw = remoteById.get(lw.id)
    const listingIds = Array.from(new Set([...lw.listingIds, ...(rw?.listingIds ?? [])]))
    wishlists.push({ ...lw, listingIds })
  }

  for (const rw of remote?.wishlists ?? []) {
    if (seenWishlistIds.has(rw.id)) continue
    seenWishlistIds.add(rw.id)
    wishlists.push({ ...rw, listingIds: Array.from(new Set(rw.listingIds)) })
  }

  const seenViewed = new Set<ID>()
  const recentlyViewed: ID[] = []
  for (const id of [...local.recentlyViewed, ...(remote?.recentlyViewed ?? [])]) {
    if (seenViewed.has(id)) continue
    seenViewed.add(id)
    recentlyViewed.push(id)
    if (recentlyViewed.length >= RECENTLY_VIEWED_LIMIT) break
  }

  return { wishlists, recentlyViewed }
}
