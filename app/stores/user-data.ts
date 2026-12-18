import { defineStore } from 'pinia'
import { computed, watch } from 'vue'
import type { Conversation, ExperienceBooking, GuestCounts, ID, Notification, Trip, Wishlist } from '#shared/types'
import { usePersisted } from '~/composables/usePersisted'
import { useAuthStore } from './auth'
import { confirmationCode, uid } from '#shared/utils/random'
import { addDays, today } from '#shared/utils/date'
import { useCatalogStore } from './catalog'

interface UserBucket {
  wishlists: Wishlist[]
  trips: Trip[]
  conversations: Conversation[]
  notifications: Notification[]
  recentlyViewed: ID[]
  experienceBookings?: ExperienceBooking[]
}

const emptyBucket = (): UserBucket => ({
  wishlists: [],
  trips: [],
  conversations: [],
  notifications: [
    {
      id: uid('n'),
      title: 'Yuva\'ya hoş geldiniz',
      body: 'Profilinizi tamamlayarak ev sahiplerinin sizi daha iyi tanımasını sağlayın.',
      at: new Date().toISOString(),
      read: false,
    },
  ],
  recentlyViewed: [],
})

const HOST_REPLIES = [
  'Merhaba! Mesajınız için teşekkürler, sizi ağırlamak için sabırsızlanıyorum.',
  'Tabii ki, bu konuda yardımcı olabilirim. Başka bir sorunuz var mı?',
  'Giriş talimatlarını varışınızdan bir gün önce göndereceğim.',
  'Yakında çok güzel bir kahvaltı yeri var, adresini paylaşabilirim!',
]

/** Kullanıcıya özel veriler (favoriler, seyahatler, mesajlar, bildirimler) — kullanıcı id'sine göre ayrılır. */
export const useUserDataStore = defineStore('userData', () => {
  const auth = useAuthStore()
  const catalog = useCatalogStore()
  const buckets = usePersisted<Record<ID, UserBucket>>('user-data', {})

  const bucket = computed<UserBucket | null>(() => {
    const id = auth.user?.id
    if (!id) return null
    return buckets.value[id] ?? null
  })

  watch(
    () => auth.user?.id,
    (id) => {
      if (id && !buckets.value[id]) buckets.value[id] = emptyBucket()
    },
    { immediate: true },
  )

  const b = (): UserBucket => {
    const id = auth.user?.id
    if (!id) throw new Error('AUTH_REQUIRED')
    return (buckets.value[id] ??= emptyBucket())
  }

  // ---------- Wishlists ----------
  const wishlists = computed(() => bucket.value?.wishlists ?? [])
  const savedIds = computed(() => new Set(wishlists.value.flatMap((w) => w.listingIds)))
  const isSaved = (listingId: ID): boolean => savedIds.value.has(listingId)

  function createWishlist(name: string, firstListingId?: ID): Wishlist {
    const w: Wishlist = { id: uid('w'), name: name.trim(), listingIds: firstListingId ? [firstListingId] : [], createdAt: new Date().toISOString() }
    b().wishlists.unshift(w)
    return w
  }
  function addToWishlist(wishlistId: ID, listingId: ID): void {
    const w = b().wishlists.find((x) => x.id === wishlistId)
    if (w && !w.listingIds.includes(listingId)) w.listingIds.unshift(listingId)
  }
  function removeFromAllWishlists(listingId: ID): void {
    b().wishlists.forEach((w) => (w.listingIds = w.listingIds.filter((id) => id !== listingId)))
  }
  function removeFromWishlist(wishlistId: ID, listingId: ID): void {
    const w = b().wishlists.find((x) => x.id === wishlistId)
    if (w) w.listingIds = w.listingIds.filter((id) => id !== listingId)
  }
  function renameWishlist(id: ID, name: string): void {
    const w = b().wishlists.find((x) => x.id === id)
    if (w) w.name = name.trim()
  }
  function deleteWishlist(id: ID): void {
    const bk = b()
    bk.wishlists = bk.wishlists.filter((w) => w.id !== id)
  }

  // ---------- Recently viewed ----------
  const recentlyViewed = computed(() => bucket.value?.recentlyViewed ?? [])
  function trackView(listingId: ID): void {
    if (!auth.user) return
    const bk = b()
    bk.recentlyViewed = [listingId, ...bk.recentlyViewed.filter((x) => x !== listingId)].slice(0, 20)
  }

  // ---------- Trips ----------
  const trips = computed(() =>
    (bucket.value?.trips ?? []).map((t) => ({
      ...t,
      status: t.status === 'cancelled' ? t.status : t.checkOut < today() ? ('past' as const) : ('upcoming' as const),
    })),
  )

  function book(input: { listingId: ID; checkIn: string; checkOut: string; guests: GuestCounts; total: number; messageToHost?: string }): Trip {
    const trip: Trip = {
      id: uid('t'),
      ...input,
      createdAt: new Date().toISOString(),
      status: 'upcoming',
      confirmationCode: confirmationCode(),
    }
    const bk = b()
    bk.trips.unshift(trip)
    const listing = catalog.getListing(input.listingId)
    if (listing) {
      const convo = ensureConversation(listing.id, listing.hostId)
      if (input.messageToHost) convo.messages.push({ id: uid('m'), from: 'me', text: input.messageToHost, at: new Date().toISOString() })
      convo.messages.push({
        id: uid('m'),
        from: 'host',
        text: `Rezervasyonunuz onaylandı! ${listing.city}'da görüşmek üzere. Onay kodunuz: ${trip.confirmationCode}`,
        at: new Date().toISOString(),
      })
      convo.unread = true
      bk.notifications.unshift({
        id: uid('n'),
        title: 'Rezervasyon onaylandı',
        body: `${listing.title} için ${input.checkIn} tarihli rezervasyonunuz onaylandı.`,
        at: new Date().toISOString(),
        read: false,
      })
    }
    return trip
  }

  function cancelTrip(id: ID): void {
    const t = b().trips.find((x) => x.id === id)
    if (t) t.status = 'cancelled'
  }

  // ---------- Experiences ----------
  const experienceBookings = computed(() =>
    (bucket.value?.experienceBookings ?? []).map((x) => ({
      ...x,
      status: x.status === 'cancelled' ? x.status : x.date < today() ? ('past' as const) : ('upcoming' as const),
    })),
  )
  function bookExperience(input: { experienceId: ID; date: string; time: string; guests: number; total: number }): ExperienceBooking {
    const booking: ExperienceBooking = { id: uid('x'), ...input, createdAt: new Date().toISOString(), status: 'upcoming', confirmationCode: confirmationCode() }
    const bk = b()
    ;(bk.experienceBookings ??= []).unshift(booking)
    const exp = catalog.getExperience(input.experienceId)
    bk.notifications.unshift({
      id: uid('n'),
      title: 'Deneyim rezervasyonu onaylandı',
      body: `${exp?.title ?? 'Deneyim'} · ${input.date} ${input.time} · ${input.guests} kişi`,
      at: new Date().toISOString(),
      read: false,
    })
    return booking
  }
  function cancelExperience(id: ID): void {
    const x = b().experienceBookings?.find((e) => e.id === id)
    if (x) x.status = 'cancelled'
  }

  // ---------- Inbox ----------
  const conversations = computed(() =>
    [...(bucket.value?.conversations ?? [])].sort(
      (a, c) => (c.messages.at(-1)?.at ?? '').localeCompare(a.messages.at(-1)?.at ?? ''),
    ),
  )
  const unreadCount = computed(
    () => conversations.value.filter((c) => c.unread).length + (bucket.value?.notifications.filter((n) => !n.read).length ?? 0),
  )

  function ensureConversation(listingId: ID, hostId: ID): Conversation {
    const bk = b()
    let c = bk.conversations.find((x) => x.listingId === listingId)
    if (!c) {
      c = { id: uid('c'), listingId, hostId, messages: [], unread: false }
      bk.conversations.unshift(c)
    }
    return c
  }

  function sendMessage(conversationId: ID, text: string): void {
    const c = b().conversations.find((x) => x.id === conversationId)
    if (!c || !text.trim()) return
    c.messages.push({ id: uid('m'), from: 'me', text: text.trim(), at: new Date().toISOString() })
    const reply = HOST_REPLIES[Math.floor(Math.random() * HOST_REPLIES.length)] ?? ''
    setTimeout(() => {
      c.messages.push({ id: uid('m'), from: 'host', text: reply, at: new Date().toISOString() })
    }, 1500)
  }

  function markRead(conversationId: ID): void {
    const c = b().conversations.find((x) => x.id === conversationId)
    if (c) c.unread = false
  }

  const notifications = computed(() => bucket.value?.notifications ?? [])
  function markAllNotificationsRead(): void {
    b().notifications.forEach((n) => (n.read = true))
  }

  /** Seeds a past trip so the Trips page isn't empty on first demo login. */
  function seedDemo(): void {
    const bk = b()
    if (bk.trips.length) return
    bk.trips.push({
      id: uid('t'),
      listingId: 'l3',
      checkIn: addDays(today(), -60),
      checkOut: addDays(today(), -55),
      guests: { adults: 2, children: 0, infants: 0, pets: 0 },
      total: 24500,
      createdAt: addDays(today(), -90),
      status: 'past',
      confirmationCode: confirmationCode(),
    })
  }

  return {
    wishlists,
    isSaved,
    createWishlist,
    addToWishlist,
    removeFromWishlist,
    removeFromAllWishlists,
    renameWishlist,
    deleteWishlist,
    recentlyViewed,
    trackView,
    trips,
    book,
    cancelTrip,
    experienceBookings,
    bookExperience,
    cancelExperience,
    conversations,
    unreadCount,
    ensureConversation,
    sendMessage,
    markRead,
    notifications,
    markAllNotificationsRead,
    seedDemo,
  }
})
