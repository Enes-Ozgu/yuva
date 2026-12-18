import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  CartItem,
  CartLine,
  CheckInPreference,
  ExperienceBooking,
  GuestCounts,
  ID,
  Order,
  OrderAddressSnapshot,
  Trip,
} from '#shared/types'
import { useUserDoc } from '~/composables/useUserDoc'
import { useAuthStore } from './auth'
import { useCatalogStore } from './catalog'
import { useOrdersStore } from './orders'
import { priceBreakdown, isListingEligibleForCampaign } from '~/utils/pricing'
import { nightsBetween, overlaps, today, formatRange, formatShort } from '#shared/utils/date'
import { guestsLabel } from '#shared/utils/format'
import { uid } from '#shared/utils/random'

export type { CartLine }

export interface CheckoutOptions {
  addressId?: ID
  addressSnapshot?: OrderAddressSnapshot
  checkInPreference?: CheckInPreference
  cardLast4?: string
  messageToHost?: string
}

interface CartDoc {
  items: CartItem[]
}

const SERVICE_FEE_RATE = 0.12

function parseGuestCart(raw: unknown): CartDoc | null {
  if (Array.isArray(raw)) return { items: raw as CartItem[] }
  if (raw && typeof raw === 'object' && 'items' in raw && Array.isArray((raw as { items: unknown }).items)) {
    return { items: (raw as { items: CartItem[] }).items }
  }
  return null
}

/**
 * SEPET STORE'U
 * - Konaklama (tarih + misafir) ve deneyim (gün + saat + kişi) kalemleri tutar.
 * - `useUserDoc('carts', ...)` ile yönetilir: misafirken localStorage'da durur, giriş yapınca
 *   `carts/{uid}` belgesiyle birleştirilir.
 * - `checkout()` tüm siparişleri tek Firestore `writeBatch` ile yazar; yazma başarısız olursa
 *   sepet boşaltılmaz ve hata fırlatılır.
 */
export const useCartStore = defineStore('cart', () => {
  const auth = useAuthStore()
  const catalog = useCatalogStore()

  // ---------- STATE ----------
  const cartDoc = useUserDoc<CartDoc>('carts', () => ({ items: [] }), {
    guestKey: 'cart',
    resetOnLogout: true,
    parseGuest: parseGuestCart,
    merge: (local, remote) => {
      const remoteItems = remote?.items ?? []
      return {
        items: [
          ...local.items,
          ...remoteItems.filter((r) => !local.items.some((l) => l.id === r.id)),
        ],
      }
    },
  })

  const items = computed<CartItem[]>({
    get: () => cartDoc.data.value.items,
    set: (v) => {
      cartDoc.data.value.items = v
    },
  })
  const ready = cartDoc.ready
  const syncing = cartDoc.syncing
  const syncError = cartDoc.error
  const whenReady = cartDoc.whenReady
  const drawerOpen = ref(false)

  // ---------- GETTERS ----------
  const count = computed(() => items.value.length)
  const isEmpty = computed(() => items.value.length === 0)

  const lines = computed<CartLine[]>(() =>
    items.value.flatMap((item): CartLine[] => {
      if (item.kind === 'stay') {
        const l = catalog.getListing(item.listingId)
        if (!l) return []
        const campaign = item.campaignSlug ? catalog.getCampaign(item.campaignSlug) : undefined
        const b = priceBreakdown(l, item.checkIn, item.checkOut, campaign)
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
            campaignDiscount: b?.campaignDiscount || undefined,
            campaignTitle: b?.campaignTitle,
            to: {
              name: 'listing',
              params: { id: l.id },
              ...(item.campaignSlug ? { query: { campaign: item.campaignSlug } } : {}),
            },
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
  function addStay(input: {
    listingId: ID
    checkIn: string
    checkOut: string
    guests: GuestCounts
    campaignSlug?: string
  }): void {
    const listing = catalog.getListing(input.listingId)
    if (!listing) throw new Error('İlan bulunamadı.')
    if (nightsBetween(input.checkIn, input.checkOut) < 1) throw new Error('Lütfen giriş ve çıkış tarihi seçin.')
    if (overlaps(input.checkIn, input.checkOut, listing.bookedRanges)) throw new Error('Seçtiğiniz tarihler müsait değil.')
    const campaign = input.campaignSlug ? catalog.getCampaign(input.campaignSlug) : undefined
    const validCampaignSlug = campaign && isListingEligibleForCampaign(listing, campaign) ? campaign.slug : undefined
    const existing = items.value.find((i) => i.kind === 'stay' && i.listingId === input.listingId)
    if (existing && existing.kind === 'stay') {
      Object.assign(existing, {
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guests: { ...input.guests },
        campaignSlug: validCampaignSlug,
      })
    } else {
      items.value.unshift({
        id: uid('ci'),
        kind: 'stay',
        listingId: input.listingId,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guests: { ...input.guests },
        ...(validCampaignSlug ? { campaignSlug: validCampaignSlug } : {}),
        addedAt: new Date().toISOString(),
      })
    }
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

  /**
   * Sepetteki her kalemi tek `writeBatch` ile siparişe dönüştürür.
   * Yazma başarısızsa sepet boşaltılmaz ve hata fırlatılır.
   */
  async function checkout(
    input?: string | CheckoutOptions,
  ): Promise<{ checkoutId: ID; trips: Trip[]; bookings: ExperienceBooking[] }> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')
    if (hasProblems.value) throw new Error('Sepette güncellenmesi gereken kalemler var.')

    const opts: CheckoutOptions = typeof input === 'string' ? { messageToHost: input } : (input ?? {})
    const checkoutId = uid('chk')
    const sharedMeta = {
      checkoutId,
      addressId: opts.addressId,
      addressSnapshot: opts.addressSnapshot,
      checkInPreference: opts.checkInPreference,
      cardLast4: opts.cardLast4,
    }

    const ordersStore = useOrdersStore()
    const newOrders: Order[] = lines.value.map((line) => {
      const it = line.item
      if (it.kind === 'stay') {
        return ordersStore.buildStayOrder({
          listingId: it.listingId,
          checkIn: it.checkIn,
          checkOut: it.checkOut,
          guests: it.guests,
          total: line.total,
          messageToHost: opts.messageToHost,
          campaignSlug: it.campaignSlug,
          ...sharedMeta,
        })
      }
      return ordersStore.buildExperienceOrder({
        experienceId: it.experienceId,
        date: it.date,
        time: it.time,
        guests: it.guests,
        total: line.total,
        ...sharedMeta,
      })
    })

    const result = await ordersStore.commitBatch(newOrders)
    clear()
    return { checkoutId, ...result }
  }

  return {
    items,
    ready,
    syncing,
    syncError,
    whenReady,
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
