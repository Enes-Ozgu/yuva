import type {
  Conversation,
  ExperienceBooking,
  ID,
  Notification,
  Order,
  Trip,
  Wishlist,
} from '#shared/types'

interface LegacyUserBucket {
  wishlists?: Wishlist[]
  trips?: Trip[]
  conversations?: Conversation[]
  notifications?: Notification[]
  recentlyViewed?: ID[]
  experienceBookings?: ExperienceBooking[]
}

const LEGACY_KEY = 'yuva:user-data'
const MIGRATED_KEY = 'yuva:user-data-migrated'

let migratedInMemory = false

/**
 * Eski `yuva:user-data` localStorage verisini bir kez yeni store anahtarlarına
 * (`yuva:favorites:<uid>`, `yuva:orders:<uid>`, `yuva:inbox`) taşır.
 */
export function migrateLegacyUserData(): void {
  if (import.meta.server || migratedInMemory) return
  migratedInMemory = true

  try {
    if (localStorage.getItem(MIGRATED_KEY)) return
    const raw = localStorage.getItem(LEGACY_KEY)
    if (!raw) {
      localStorage.setItem(MIGRATED_KEY, '1')
      return
    }

    const parsed = JSON.parse(raw) as Record<string, LegacyUserBucket>
    if (!parsed || typeof parsed !== 'object') {
      localStorage.setItem(MIGRATED_KEY, '1')
      return
    }

    const inboxBuckets: Record<ID, { conversations: Conversation[]; notifications: Notification[] }> = {}

    for (const [userId, bucket] of Object.entries(parsed)) {
      if (!bucket || typeof bucket !== 'object') continue

      // Favoriler
      const favKey = `yuva:favorites:${userId}`
      if (!localStorage.getItem(favKey)) {
        localStorage.setItem(
          favKey,
          JSON.stringify({
            wishlists: bucket.wishlists ?? [],
            recentlyViewed: bucket.recentlyViewed ?? [],
          }),
        )
      }

      // Siparişler (trips + experienceBookings → tek Order listesi)
      const ordersKey = `yuva:orders:${userId}`
      if (!localStorage.getItem(ordersKey)) {
        const stayOrders: Order[] = (bucket.trips ?? []).map((t) => ({
          id: t.id,
          uid: userId,
          kind: 'stay',
          listingId: t.listingId,
          checkIn: t.checkIn,
          checkOut: t.checkOut,
          guests: t.guests,
          total: t.total,
          status: t.status === 'cancelled' ? 'cancelled' : 'confirmed',
          createdAt: t.createdAt,
          confirmationCode: t.confirmationCode,
          ...(t.messageToHost ? { messageToHost: t.messageToHost } : {}),
        }))

        const expOrders: Order[] = (bucket.experienceBookings ?? []).map((x) => ({
          id: x.id,
          uid: userId,
          kind: 'experience',
          experienceId: x.experienceId,
          date: x.date,
          time: x.time,
          guests: x.guests,
          total: x.total,
          status: x.status === 'cancelled' ? 'cancelled' : 'confirmed',
          createdAt: x.createdAt,
          confirmationCode: x.confirmationCode,
        }))

        localStorage.setItem(ordersKey, JSON.stringify([...stayOrders, ...expOrders]))
      }

      // Gelen kutusu & bildirimler
      inboxBuckets[userId] = {
        conversations: bucket.conversations ?? [],
        notifications: bucket.notifications ?? [],
      }
    }

    if (!localStorage.getItem('yuva:inbox') && Object.keys(inboxBuckets).length > 0) {
      localStorage.setItem('yuva:inbox', JSON.stringify(inboxBuckets))
    }

    localStorage.setItem(MIGRATED_KEY, '1')
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    /* ignore corrupt legacy storage */
  }
}
