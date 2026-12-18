import { defineStore } from 'pinia'
import { computed } from 'vue'
import { doc, runTransaction } from 'firebase/firestore'
import type {
  CheckInPreference,
  ExperienceBooking,
  ExperienceOrder,
  GuestCounts,
  ID,
  Order,
  OrderAddressSnapshot,
  StayOrder,
  Trip,
} from '#shared/types'
import { addDays, today } from '#shared/utils/date'
import { confirmationCode, uid } from '#shared/utils/random'
import { useFirebase } from '~/composables/useFirebase'
import { useUserCollection } from '~/composables/useUserCollection'
import { formatFirestoreError, toPlainObject, writeLocalJson } from '~/utils/firestore'
import { migrateLegacyUserData } from '~/utils/migrateUserData'
import { useAuthStore } from './auth'
import { useCatalogStore } from './catalog'
import { useInboxStore } from './inbox'
import { useUiStore } from './ui'

export interface OrderCheckoutMeta {
  checkoutId?: ID
  addressId?: ID
  addressSnapshot?: OrderAddressSnapshot
  checkInPreference?: CheckInPreference
  cardLast4?: string
}

export interface BookStayInput extends OrderCheckoutMeta {
  listingId: ID
  checkIn: string
  checkOut: string
  guests: GuestCounts
  total: number
  messageToHost?: string
  campaignSlug?: string
}

export interface BookExperienceInput extends OrderCheckoutMeta {
  experienceId: ID
  date: string
  time: string
  guests: number
  total: number
}

function toTrip(order: StayOrder): Trip {
  return {
    id: order.id,
    listingId: order.listingId,
    checkIn: order.checkIn,
    checkOut: order.checkOut,
    guests: order.guests,
    total: order.total,
    createdAt: order.createdAt,
    status: order.status === 'cancelled' ? 'cancelled' : order.checkOut < today() ? 'past' : 'upcoming',
    confirmationCode: order.confirmationCode,
    messageToHost: order.messageToHost,
  }
}

function toExperienceBooking(order: ExperienceOrder): ExperienceBooking {
  return {
    id: order.id,
    experienceId: order.experienceId,
    date: order.date,
    time: order.time,
    guests: order.guests,
    total: order.total,
    createdAt: order.createdAt,
    status: order.status === 'cancelled' ? 'cancelled' : order.date < today() ? 'past' : 'upcoming',
    confirmationCode: order.confirmationCode,
  }
}

/** Konaklama ve deneyim siparişleri (`orders/{id}`). */
export const useOrdersStore = defineStore('orders', () => {
  migrateLegacyUserData()

  const auth = useAuthStore()
  const catalog = useCatalogStore()
  const inbox = useInboxStore()
  const ui = useUiStore()
  const firebase = useFirebase()

  const { items, ready, error: syncError, whenReady, upsert } = useUserCollection<Order>('orders')

  const orders = computed(() =>
    [...items.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )

  const trips = computed<Trip[]>(() =>
    orders.value
      .filter((o): o is StayOrder => o.kind === 'stay')
      .map(toTrip),
  )

  const experienceBookings = computed<ExperienceBooking[]>(() =>
    orders.value
      .filter((o): o is ExperienceOrder => o.kind === 'experience')
      .map(toExperienceBooking),
  )

  function requireUid(): ID {
    const userId = auth.user?.id
    if (!userId) throw new Error('AUTH_REQUIRED')
    return userId
  }

  function buildStayOrder(input: BookStayInput): StayOrder {
    const userId = requireUid()
    return {
      id: uid('t'),
      uid: userId,
      kind: 'stay',
      listingId: input.listingId,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      guests: { ...input.guests },
      total: input.total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      confirmationCode: confirmationCode(),
      ...(input.messageToHost ? { messageToHost: input.messageToHost } : {}),
      ...(input.campaignSlug ? { campaignSlug: input.campaignSlug } : {}),
      ...(input.checkoutId ? { checkoutId: input.checkoutId } : {}),
      ...(input.addressId ? { addressId: input.addressId } : {}),
      ...(input.addressSnapshot ? { addressSnapshot: { ...input.addressSnapshot } } : {}),
      ...(input.checkInPreference ? { checkInPreference: { ...input.checkInPreference } } : {}),
      ...(input.cardLast4 ? { cardLast4: input.cardLast4 } : {}),
    }
  }

  function buildExperienceOrder(input: BookExperienceInput): ExperienceOrder {
    const userId = requireUid()
    return {
      id: uid('x'),
      uid: userId,
      kind: 'experience',
      experienceId: input.experienceId,
      date: input.date,
      time: input.time,
      guests: input.guests,
      total: input.total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      confirmationCode: confirmationCode(),
      ...(input.checkoutId ? { checkoutId: input.checkoutId } : {}),
      ...(input.addressId ? { addressId: input.addressId } : {}),
      ...(input.addressSnapshot ? { addressSnapshot: { ...input.addressSnapshot } } : {}),
      ...(input.checkInPreference ? { checkInPreference: { ...input.checkInPreference } } : {}),
      ...(input.cardLast4 ? { cardLast4: input.cardLast4 } : {}),
    }
  }

  function getByCheckoutId(checkoutId: ID): Order[] {
    return orders.value.filter((o) => o.checkoutId === checkoutId)
  }

  function notifyOrderBooked(order: Order): void {
    if (order.kind === 'stay') {
      const listing = catalog.getListing(order.listingId)
      if (!listing) return
      const convo = inbox.ensureConversation(listing.id, listing.hostId)
      if (order.messageToHost) {
        convo.messages.push({ id: uid('m'), from: 'me', text: order.messageToHost, at: new Date().toISOString() })
      }
      convo.messages.push({
        id: uid('m'),
        from: 'host',
        text: `Rezervasyonunuz onaylandı! ${listing.city}'da görüşmek üzere. Onay kodunuz: ${order.confirmationCode}`,
        at: new Date().toISOString(),
      })
      convo.unread = true
      inbox.addNotification({
        title: 'Rezervasyon onaylandı',
        body: `${listing.title} için ${order.checkIn} tarihli rezervasyonunuz onaylandı.`,
      })
      return
    }

    const exp = catalog.getExperience(order.experienceId)
    inbox.addNotification({
      title: 'Deneyim rezervasyonu onaylandı',
      body: `${exp?.title ?? 'Deneyim'} · ${order.date} ${order.time} · ${order.guests} kişi`,
    })
  }

  async function book(input: BookStayInput): Promise<Trip> {
    const order = buildStayOrder(input)
    await upsert(order)
    notifyOrderBooked(order)
    return toTrip(order)
  }

  async function bookExperience(input: BookExperienceInput): Promise<ExperienceBooking> {
    const order = buildExperienceOrder(input)
    await upsert(order)
    notifyOrderBooked(order)
    return toExperienceBooking(order)
  }

  /**
   * Sepet ödemesi gibi çoklu siparişleri tek Firestore `runTransaction` ile atomik yazar.
   * Yazma başarısız olursa yerel state değiştirilmez ve hata fırlatılır.
   */
  async function commitBatch(newOrders: Order[]): Promise<{ trips: Trip[]; bookings: ExperienceBooking[] }> {
    const userId = requireUid()
    if (newOrders.length === 0) return { trips: [], bookings: [] }

    if (firebase && typeof navigator !== 'undefined' && navigator.onLine === false) {
      const msg = 'İnternet bağlantısı yok. Ödeme işlemi çevrimdışıyken tamamlanamaz.'
      syncError.value = msg
      ui.toast(msg, 'error')
      throw new Error(msg)
    }

    await whenReady()
    if (auth.user?.id !== userId) throw new Error('AUTH_CHANGED')

    const cleanOrders = newOrders.map((o) => toPlainObject({ ...o, uid: userId }))

    if (firebase) {
      try {
        await runTransaction(firebase.db, async (tx) => {
          for (const order of cleanOrders) {
            tx.set(doc(firebase.db, 'orders', order.id), order)
          }
        })
        syncError.value = null
      } catch (e) {
        const msg = formatFirestoreError(e, 'Sunucuya ulaşılamadı, kaydedilemedi. Lütfen tekrar deneyin.')
        syncError.value = msg
        ui.toast(msg, 'error')
        console.warn('[yuva] Sipariş batch yazımı başarısız.', e)
        throw new Error(msg)
      }
    }

    items.value = [...cleanOrders, ...items.value]
    writeLocalJson(`yuva:orders:${userId}`, items.value)

    const createdTrips: Trip[] = []
    const createdBookings: ExperienceBooking[] = []
    for (const order of cleanOrders) {
      notifyOrderBooked(order)
      if (order.kind === 'stay') createdTrips.push(toTrip(order))
      else createdBookings.push(toExperienceBooking(order))
    }
    return { trips: createdTrips, bookings: createdBookings }
  }

  async function cancelTrip(id: ID): Promise<void> {
    const userId = requireUid()
    await whenReady()
    if (auth.user?.id !== userId) throw new Error('AUTH_CHANGED')
    const existing = items.value.find((o): o is StayOrder => o.id === id && o.kind === 'stay')
    if (!existing || existing.status === 'cancelled') return
    await upsert({ ...existing, status: 'cancelled' })
  }

  async function cancelExperience(id: ID): Promise<void> {
    const userId = requireUid()
    await whenReady()
    if (auth.user?.id !== userId) throw new Error('AUTH_CHANGED')
    const existing = items.value.find((o): o is ExperienceOrder => o.id === id && o.kind === 'experience')
    if (!existing || existing.status === 'cancelled') return
    await upsert({ ...existing, status: 'cancelled' })
  }

  /** Demo girişinde Seyahatler sayfası boş kalmasın diye geçmiş bir konaklama ekler. */
  async function seedDemo(): Promise<void> {
    const userId = auth.user?.id
    if (!userId) return
    await whenReady()
    if (auth.user?.id !== userId) throw new Error('AUTH_CHANGED')
    if (items.value.some((o) => o.kind === 'stay')) return
    const demoOrder: StayOrder = {
      id: uid('t'),
      uid: userId,
      kind: 'stay',
      listingId: 'l3',
      checkIn: addDays(today(), -60),
      checkOut: addDays(today(), -55),
      guests: { adults: 2, children: 0, infants: 0, pets: 0 },
      total: 24500,
      status: 'confirmed',
      createdAt: addDays(today(), -90),
      confirmationCode: confirmationCode(),
    }
    await upsert(demoOrder)
  }

  return {
    orders,
    trips,
    experienceBookings,
    ready,
    syncError,
    whenReady,
    getByCheckoutId,
    buildStayOrder,
    buildExperienceOrder,
    commitBatch,
    book,
    cancelTrip,
    bookExperience,
    cancelExperience,
    seedDemo,
  }
})
