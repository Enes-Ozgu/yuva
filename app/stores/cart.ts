import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { doc, getDoc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore'
import type { CartItem, ExperienceBooking, GuestCounts, ID, Trip } from '#shared/types'
import { usePersisted } from '~/composables/usePersisted'
import { useFirebase } from '~/composables/useFirebase'
import { useAuthStore } from './auth'
import { useCatalogStore } from './catalog'
import { useUserDataStore } from './user-data'
import { priceBreakdown } from '~/utils/pricing'
import { nightsBetween, overlaps, today, formatRange, formatShort } from '#shared/utils/date'
import { guestsLabel } from '#shared/utils/format'
import { uid } from '#shared/utils/random'

/** Sepette ekranda gösterilen, katalogla zenginleştirilmiş satır. */
export interface CartLine {
  item: CartItem
  title: string
  subtitle: string
  image: string
  detail: string
  total: number
  to: { name: string; params: { id: string } }
  /** Tarihi geçmiş / dolu tarih vb. — ödeme öncesi kullanıcı uyarılır. */
  problem: string | null
}

const SERVICE_FEE_RATE = 0.12

/**
 * SEPET STORE'U
 * - Konaklama (tarih + misafir) ve deneyim (gün + saat + kişi) kalemleri tutar.
 * - Misafir kullanıcıda sepet localStorage'da durur; giriş yapınca Firebase Firestore'daki
 *   `carts/{uid}` belgesiyle birleştirilir ve her değişiklikte senkronlanır.
 * - `checkout()` tüm kalemleri rezervasyona çevirir (user-data store'u), Firestore'a `orders` kaydı atar
 *   ve sepeti boşaltır.
 */
export const useCartStore = defineStore('cart', () => {
  const auth = useAuthStore()
  const catalog = useCatalogStore()
  const firebase = useFirebase()

  // ---------- STATE ----------
  const items = usePersisted<CartItem[]>('cart', [])
  const syncing = ref(false)
  const lastSyncedAt = ref<string | null>(null)
  const drawerOpen = ref(false)

  // ---------- GETTERS ----------
  const count = computed(() => items.value.length)
  const isEmpty = computed(() => items.value.length === 0)

  const lines = computed<CartLine[]>(() =>
    items.value.flatMap((item): CartLine[] => {
      if (item.kind === 'stay') {
        const l = catalog.getListing(item.listingId)
        if (!l) return []
        const b = priceBreakdown(l, item.checkIn, item.checkOut)
        let problem: string | null = null
        if (item.checkIn < today()) problem = 'Giriş tarihi geçmiş — lütfen tarihleri güncelleyin.'
        else if (overlaps(item.checkIn, item.checkOut, l.bookedRanges)) problem = 'Bu tarihler artık müsait değil.'
        return [
          {
            item,
            title: l.title,
            subtitle: `${l.city}, ${l.country}`,
            image: l.images[0] ?? '',
            detail: `${formatRange(item.checkIn, item.checkOut)} · ${b?.nights ?? 0} gece · ${guestsLabel(item.guests)}`,
            total: b?.total ?? 0,
            to: { name: 'listing', params: { id: l.id } },
            problem,
          },
        ]
      }
      const e = catalog.getExperience(item.experienceId)
      if (!e) return []
      const subtotal = e.price * item.guests
      return [
        {
          item,
          title: e.title,
          subtitle: `${e.city} · ${e.durationHours} saat`,
          image: e.image,
          detail: `${formatShort(item.date)} · ${item.time} · ${item.guests} kişi`,
          total: subtotal + Math.round(subtotal * SERVICE_FEE_RATE),
          to: { name: 'experience', params: { id: e.id } },
          problem: item.date < today() ? 'Tarih geçmiş — lütfen yeni bir tarih seçin.' : null,
        },
      ]
    }),
  )
  const total = computed(() => lines.value.reduce((sum, l) => sum + l.total, 0))
  const stayCount = computed(() => items.value.filter((i) => i.kind === 'stay').length)
  const experienceCount = computed(() => items.value.filter((i) => i.kind === 'experience').length)
  const hasProblems = computed(() => lines.value.some((l) => l.problem))
  const hasListing = (listingId: ID): boolean => items.value.some((i) => i.kind === 'stay' && i.listingId === listingId)

  // ---------- ACTIONS ----------
  function addStay(input: { listingId: ID; checkIn: string; checkOut: string; guests: GuestCounts }): void {
    const listing = catalog.getListing(input.listingId)
    if (!listing) throw new Error('İlan bulunamadı.')
    if (nightsBetween(input.checkIn, input.checkOut) < 1) throw new Error('Lütfen giriş ve çıkış tarihi seçin.')
    if (overlaps(input.checkIn, input.checkOut, listing.bookedRanges)) throw new Error('Seçtiğiniz tarihler müsait değil.')
    // Aynı ilan sepette varsa tarih/misafir bilgisini güncelle.
    const existing = items.value.find((i) => i.kind === 'stay' && i.listingId === input.listingId)
    if (existing && existing.kind === 'stay') Object.assign(existing, { ...input, guests: { ...input.guests } })
    else items.value.unshift({ id: uid('ci'), kind: 'stay', ...input, guests: { ...input.guests }, addedAt: new Date().toISOString() })
  }

  function addExperience(input: { experienceId: ID; date: string; time: string; guests: number }): void {
    if (!catalog.getExperience(input.experienceId)) throw new Error('Deneyim bulunamadı.')
    const same = items.value.find(
      (i) => i.kind === 'experience' && i.experienceId === input.experienceId && i.date === input.date && i.time === input.time,
    )
    if (same && same.kind === 'experience') same.guests = input.guests
    else items.value.unshift({ id: uid('ci'), kind: 'experience', ...input, addedAt: new Date().toISOString() })
  }

  function updateGuests(id: ID, guests: number): void {
    const it = items.value.find((i) => i.id === id)
    if (it?.kind === 'experience') it.guests = Math.max(1, guests)
    else if (it?.kind === 'stay') it.guests = { ...it.guests, adults: Math.max(1, guests) }
  }

  function remove(id: ID): void {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear(): void {
    items.value = []
  }

  /** Sepetteki her kalemi rezervasyona dönüştürür. Giriş zorunludur. */
  async function checkout(messageToHost?: string): Promise<{ trips: Trip[]; bookings: ExperienceBooking[] }> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')
    if (hasProblems.value) throw new Error('Sepette güncellenmesi gereken kalemler var.')
    const data = useUserDataStore()
    const trips: Trip[] = []
    const bookings: ExperienceBooking[] = []
    for (const line of lines.value) {
      const it = line.item
      if (it.kind === 'stay') {
        trips.push(data.book({ listingId: it.listingId, checkIn: it.checkIn, checkOut: it.checkOut, guests: it.guests, total: line.total, messageToHost }))
      } else {
        bookings.push(data.bookExperience({ experienceId: it.experienceId, date: it.date, time: it.time, guests: it.guests, total: line.total }))
      }
    }
    if (firebase) {
      try {
        await addDoc(collection(firebase.db, 'orders'), {
          uid: auth.user.id,
          items: JSON.parse(JSON.stringify(items.value)),
          total: total.value,
          tripIds: trips.map((t) => t.id),
          experienceBookingIds: bookings.map((b) => b.id),
          createdAt: serverTimestamp(),
        })
      } catch (e) {
        console.warn('[yuva] Sipariş Firestore\'a yazılamadı.', e)
      }
    }
    clear()
    return { trips, bookings }
  }

  // ---------- FIREBASE SENKRONU ----------
  let pushTimer: ReturnType<typeof setTimeout> | undefined
  let remoteReady = false

  if (firebase) {
    watch(
      () => auth.user?.id,
      async (id) => {
        remoteReady = false
        if (!id) return
        syncing.value = true
        try {
          const snap = await getDoc(doc(firebase.db, 'carts', id))
          const remote = (snap.exists() ? (snap.data().items as CartItem[]) : []) ?? []
          // Misafirken eklenen kalemleri hesaptaki sepetle birleştir.
          const merged = [...items.value, ...remote.filter((r) => !items.value.some((l) => l.id === r.id))]
          items.value = merged
          remoteReady = true
          await push()
        } catch (e) {
          console.warn('[yuva] Sepet Firestore\'dan okunamadı.', e)
        } finally {
          syncing.value = false
        }
      },
      { immediate: true },
    )

    watch(
      items,
      () => {
        if (!remoteReady) return
        clearTimeout(pushTimer)
        pushTimer = setTimeout(() => void push(), 400)
      },
      { deep: true },
    )
  }

  async function push(): Promise<void> {
    const id = auth.user?.id
    if (!firebase || !id) return
    try {
      await setDoc(doc(firebase.db, 'carts', id), { items: JSON.parse(JSON.stringify(items.value)), updatedAt: serverTimestamp() })
      lastSyncedAt.value = new Date().toISOString()
    } catch (e) {
      console.warn('[yuva] Sepet Firestore\'a yazılamadı.', e)
    }
  }

  // Çıkış yapınca sepeti temizle (bir sonraki kullanıcıya kalmasın).
  watch(
    () => auth.isLoggedIn,
    (now, before) => {
      if (before && !now && firebase) clear()
    },
  )

  return {
    items,
    syncing,
    lastSyncedAt,
    drawerOpen,
    count,
    isEmpty,
    lines,
    total,
    stayCount,
    experienceCount,
    hasProblems,
    hasListing,
    addStay,
    addExperience,
    updateGuests,
    remove,
    clear,
    checkout,
  }
})
