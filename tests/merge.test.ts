import { describe, expect, it } from 'vitest'
import type { CartItem, Wishlist } from '#shared/types'
import {
  mergeCartDocs,
  mergeFavoritesDocs,
  RECENTLY_VIEWED_LIMIT,
  type CartDoc,
  type FavoritesDoc,
} from '~/utils/merge'

function stayItem(id: string, listingId: string, adults = 2): CartItem {
  return {
    id,
    kind: 'stay',
    listingId,
    checkIn: '2026-08-01',
    checkOut: '2026-08-04',
    guests: { adults, children: 0, infants: 0, pets: 0 },
    addedAt: '2026-07-01T10:00:00.000Z',
  }
}

function expItem(id: string, experienceId: string, guests = 2): CartItem {
  return {
    id,
    kind: 'experience',
    experienceId,
    date: '2026-08-02',
    time: '10:00',
    guests,
    addedAt: '2026-07-01T11:00:00.000Z',
  }
}

function wishlist(id: string, name: string, listingIds: string[]): Wishlist {
  return {
    id,
    name,
    listingIds,
    createdAt: '2026-07-01T09:00:00.000Z',
  }
}

describe('mergeCartDocs', () => {
  it('boş veya null uzak belgede yerel kalemleri korur', () => {
    const local: CartDoc = { items: [stayItem('c1', 'l1'), expItem('c2', 'e1')] }

    expect(mergeCartDocs(local, null)).toEqual({ items: local.items })
    expect(mergeCartDocs(local, { items: [] })).toEqual({ items: local.items })
  })

  it('boş yerel belgede uzak kalemleri döner', () => {
    const remote: CartDoc = { items: [stayItem('c1', 'l1'), expItem('c2', 'e1')] }

    expect(mergeCartDocs({ items: [] }, remote)).toEqual({ items: remote.items })
  })

  it('ortak id bulunan kalemlerde yerel kaydı korur ve sırayı bozmaz', () => {
    const localShared = stayItem('c2', 'l2', 4)
    const remoteShared = stayItem('c2', 'l2', 1)
    const local: CartDoc = { items: [stayItem('c1', 'l1'), localShared] }
    const remote: CartDoc = { items: [remoteShared, expItem('c3', 'e1'), stayItem('c4', 'l4')] }

    const merged = mergeCartDocs(local, remote)

    expect(merged.items.map((i) => i.id)).toEqual(['c1', 'c2', 'c3', 'c4'])
    expect(merged.items[1]).toEqual(localShared)
  })

  it('girdi nesnelerini değiştirmez', () => {
    const local: CartDoc = { items: [stayItem('c1', 'l1')] }
    const remote: CartDoc = { items: [expItem('c2', 'e1')] }

    const merged = mergeCartDocs(local, remote)
    merged.items.push(stayItem('c3', 'l3'))

    expect(local.items).toHaveLength(1)
    expect(remote.items).toHaveLength(1)
  })
})

describe('mergeFavoritesDocs', () => {
  it('boş veya null uzak belgede yerel favorileri ve son görüntülenenleri korur', () => {
    const local: FavoritesDoc = {
      wishlists: [wishlist('w1', 'Ege', ['l1', 'l2'])],
      recentlyViewed: ['l3', 'l1'],
    }

    expect(mergeFavoritesDocs(local, null)).toEqual(local)
    expect(mergeFavoritesDocs(local, { wishlists: [], recentlyViewed: [] })).toEqual(local)
  })

  it('boş yerel belgede uzak favorileri ve son görüntülenenleri döner', () => {
    const remote: FavoritesDoc = {
      wishlists: [wishlist('w1', 'Akdeniz', ['l4', 'l5'])],
      recentlyViewed: ['l5', 'l4'],
    }

    expect(mergeFavoritesDocs({ wishlists: [], recentlyViewed: [] }, remote)).toEqual(remote)
  })

  it('ortak listeyi id ile eşleştirip ilanları küme olarak birleştirir ve sırayı korur', () => {
    const local: FavoritesDoc = {
      wishlists: [
        wishlist('w1', 'Yaz Tatili (Yerel)', ['l1', 'l2']),
        wishlist('w2', 'Kış', ['l5']),
      ],
      recentlyViewed: ['l9', 'l2', 'l1'],
    }
    const remote: FavoritesDoc = {
      wishlists: [
        wishlist('w1', 'Yaz Tatili', ['l2', 'l3', 'l4']),
        wishlist('w3', 'Hafta Sonu', ['l6']),
      ],
      recentlyViewed: ['l1', 'l7', 'l9', 'l8'],
    }

    const merged = mergeFavoritesDocs(local, remote)

    expect(merged.wishlists.map((w) => w.id)).toEqual(['w1', 'w2', 'w3'])
    expect(merged.wishlists[0]).toEqual({
      ...local.wishlists[0],
      listingIds: ['l1', 'l2', 'l3', 'l4'],
    })
    expect(merged.wishlists[1]?.listingIds).toEqual(['l5'])
    expect(merged.wishlists[2]?.listingIds).toEqual(['l6'])
    expect(merged.recentlyViewed).toEqual(['l9', 'l2', 'l1', 'l7', 'l8'])
  })

  it('son görüntülenenleri sıra korunarak mevcut sınırda kırpar', () => {
    const localViewed = Array.from({ length: 12 }, (_, i) => `l-local-${i}`)
    const remoteViewed = [
      'l-local-0',
      'l-local-5',
      ...Array.from({ length: 15 }, (_, i) => `l-remote-${i}`),
    ]

    const merged = mergeFavoritesDocs(
      { wishlists: [], recentlyViewed: localViewed },
      { wishlists: [], recentlyViewed: remoteViewed },
    )

    expect(merged.recentlyViewed).toHaveLength(RECENTLY_VIEWED_LIMIT)
    expect(merged.recentlyViewed.slice(0, 12)).toEqual(localViewed)
    expect(merged.recentlyViewed.slice(12)).toEqual(
      Array.from({ length: RECENTLY_VIEWED_LIMIT - 12 }, (_, i) => `l-remote-${i}`),
    )
  })

  it('girdi nesnelerini değiştirmez', () => {
    const local: FavoritesDoc = {
      wishlists: [wishlist('w1', 'Favoriler', ['l1'])],
      recentlyViewed: ['l1'],
    }
    const remote: FavoritesDoc = {
      wishlists: [wishlist('w1', 'Favoriler', ['l2'])],
      recentlyViewed: ['l2'],
    }

    const merged = mergeFavoritesDocs(local, remote)
    merged.wishlists[0]?.listingIds.push('l3')
    merged.recentlyViewed.push('l3')

    expect(local.wishlists[0]?.listingIds).toEqual(['l1'])
    expect(remote.wishlists[0]?.listingIds).toEqual(['l2'])
    expect(local.recentlyViewed).toEqual(['l1'])
    expect(remote.recentlyViewed).toEqual(['l2'])
  })
})
