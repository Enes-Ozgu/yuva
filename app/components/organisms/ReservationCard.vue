<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import DateRangePicker from '~/components/molecules/DateRangePicker.vue'
import GuestPicker from '~/components/molecules/GuestPicker.vue'
import { useClickOutside } from '~/composables/useClickOutside'
import { useSearchStore } from '~/stores/search'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { priceBreakdown, hasWeeklyDiscount, hasCampaignDiscount } from '~/utils/pricing'
import { formatPrice, formatRating, guestsLabel } from '#shared/utils/format'
import { formatShort } from '#shared/utils/date'
import type { Campaign, Listing } from '#shared/types'

const props = defineProps<{ listing: Listing; campaign?: Campaign | null }>()
const router = useRouter()
const search = useSearchStore()
const cart = useCartStore()
const ui = useUiStore()
const panel = ref<'dates' | 'guests' | null>(null)
const root = ref<HTMLElement | null>(null)
useClickOutside(root, () => (panel.value = null))

const guests = computed({
  get: () => (search.query.guests.adults ? search.query.guests : { ...search.query.guests, adults: 1 }),
  set: (v) => (search.query.guests = v),
})
const breakdown = computed(() => priceBreakdown(props.listing, search.query.checkIn, search.query.checkOut, props.campaign))
const reserve = (): void => {
  if (!breakdown.value) {
    panel.value = 'dates'
    return
  }
  void router.push({
    name: 'book',
    params: { id: props.listing.id },
    query: {
      ...search.toRouteQuery(),
      adults: String(guests.value.adults),
      ...(props.campaign ? { campaign: props.campaign.slug } : {}),
    },
  })
}

/** Sepet store'una konaklama ekler (tarih + misafir). Aynı ilan zaten sepetteyse günceller. */
const addToCart = (): void => {
  if (!cart.ready) return
  if (!breakdown.value || !search.query.checkIn || !search.query.checkOut) {
    panel.value = 'dates'
    return
  }
  try {
    const updating = cart.hasListing(props.listing.id)
    cart.addStay({
      listingId: props.listing.id,
      checkIn: search.query.checkIn,
      checkOut: search.query.checkOut,
      guests: guests.value,
      campaignSlug: props.campaign?.slug,
    })
    ui.toast(updating ? 'Sepetteki konaklama güncellendi' : 'Sepete eklendi', 'success')
    cart.drawerOpen = true
  } catch (e) {
    ui.toast(e instanceof Error ? e.message : 'Sepete eklenemedi', 'error')
  }
}
</script>

<template>
  <div ref="root" class="relative rounded-xl border border-line p-6 shadow-card">
    <div class="mb-6 flex items-baseline justify-between">
      <p>
        <span class="text-[22px] font-semibold">{{ formatPrice(listing.pricePerNight) }}</span>
        <span>&nbsp;gece</span>
      </p>
      <p v-if="listing.reviewsCount" class="flex items-center gap-1 text-sm">
        <AppIcon name="Star" :size="12" class="fill-ink" /> <b>{{ formatRating(listing.rating) }}</b> ·
        <a href="#reviews" class="text-muted underline">{{ listing.reviewsCount }} değerlendirme</a>
      </p>
    </div>

    <div class="overflow-visible rounded-lg border border-[#b0b0b0]">
      <div class="grid grid-cols-2 border-b border-[#b0b0b0]">
        <button class="border-r border-[#b0b0b0] p-3 text-left" @click="panel = 'dates'">
          <div class="text-[10px] font-bold uppercase">Giriş</div>
          <div class="text-sm" :class="!search.query.checkIn && 'text-muted'">{{ search.query.checkIn ? formatShort(search.query.checkIn) : 'Tarih ekleyin' }}</div>
        </button>
        <button class="p-3 text-left" @click="panel = 'dates'">
          <div class="text-[10px] font-bold uppercase">Çıkış</div>
          <div class="text-sm" :class="!search.query.checkOut && 'text-muted'">{{ search.query.checkOut ? formatShort(search.query.checkOut) : 'Tarih ekleyin' }}</div>
        </button>
      </div>
      <button class="flex w-full items-center justify-between p-3 text-left" @click="panel = panel === 'guests' ? null : 'guests'">
        <span>
          <span class="block text-[10px] font-bold uppercase">Misafirler</span>
          <span class="text-sm">{{ guestsLabel(guests) }}</span>
        </span>
        <AppIcon :name="panel === 'guests' ? 'ChevronUp' : 'ChevronDown'" :size="18" />
      </button>
    </div>

    <div v-if="panel === 'guests'" class="absolute right-6 left-6 z-20 mt-1 rounded-lg bg-white px-4 shadow-card ring-1 ring-black/5">
      <GuestPicker v-model="guests" :max-guests="listing.maxGuests" :allow-pets="listing.amenities.includes('pets')" />
      <div class="flex justify-end pb-3"><button class="btn-ghost text-sm" @click="panel = null">Kapat</button></div>
    </div>

    <div v-if="panel === 'dates'" class="absolute top-0 right-0 z-30 w-[min(660px,90vw)] rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5">
      <div class="mb-4">
        <h3 class="text-[22px] font-semibold">{{ breakdown ? `${breakdown.nights} gece` : 'Tarih seçin' }}</h3>
        <p class="text-sm text-muted">Fiyatları görmek için seyahat tarihlerinizi ekleyin</p>
      </div>
      <DateRangePicker
        v-model:check-in="search.query.checkIn"
        v-model:check-out="search.query.checkOut"
        :blocked="listing.bookedRanges"
        :min-nights="listing.minNights"
      />
      <div class="mt-4 flex justify-end gap-2">
        <button class="btn-ghost text-sm" @click="search.query.checkIn = search.query.checkOut = null">Tarihleri temizle</button>
        <button class="rounded-lg bg-ink px-5 py-2 text-sm font-semibold text-white" @click="panel = null">Kapat</button>
      </div>
    </div>

    <button class="btn-brand mt-4 w-full" @click="reserve">{{ breakdown ? 'Rezervasyon yapın' : 'Uygunluk durumunu kontrol edin' }}</button>
    <button v-if="breakdown" class="btn-outline mt-3 w-full gap-2" :disabled="!cart.ready" @click="addToCart">
      <AppIcon name="ShoppingBag" :size="18" /> {{ cart.hasListing(listing.id) ? 'Sepeti güncelle' : 'Sepete ekle' }}
    </button>

    <template v-if="breakdown">
      <p class="mt-3 text-center text-sm text-muted">Henüz sizden ücret alınmayacak</p>
      <dl class="mt-6 space-y-3 text-[15px]">
        <div class="flex justify-between">
          <dt class="underline">{{ formatPrice(breakdown.nightly) }} x {{ breakdown.nights }} gece</dt>
          <dd>{{ formatPrice(breakdown.nightly * breakdown.nights) }}</dd>
        </div>
        <div v-if="hasWeeklyDiscount(breakdown) && breakdown.weeklyDiscount" class="flex justify-between text-emerald-700">
          <dt>Haftalık konaklama indirimi</dt>
          <dd>-{{ formatPrice(breakdown.weeklyDiscount) }}</dd>
        </div>
        <div v-if="hasCampaignDiscount(breakdown) && breakdown.campaignDiscount" class="flex justify-between text-emerald-700">
          <dt>Kampanya indirimi (%{{ Math.round((breakdown.campaignRate ?? 0) * 100) }})</dt>
          <dd>-{{ formatPrice(breakdown.campaignDiscount) }}</dd>
        </div>
        <div class="flex justify-between"><dt class="underline">Temizlik ücreti</dt><dd>{{ formatPrice(breakdown.cleaningFee) }}</dd></div>
        <div class="flex justify-between"><dt class="underline">Hizmet bedeli</dt><dd>{{ formatPrice(breakdown.serviceFee) }}</dd></div>
        <div class="flex justify-between"><dt class="underline">Vergiler</dt><dd>{{ formatPrice(breakdown.taxes) }}</dd></div>
      </dl>
      <div class="mt-6 flex justify-between border-t border-line pt-6 font-semibold">
        <span>Vergiler dahil toplam</span><span>{{ formatPrice(breakdown.total) }}</span>
      </div>
    </template>
  </div>
</template>
