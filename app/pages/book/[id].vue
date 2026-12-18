<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import DateRangePicker from '~/components/molecules/DateRangePicker.vue'
import GuestPicker from '~/components/molecules/GuestPicker.vue'
import { usePageParams } from '~/composables/usePageParams'
import { useCatalogReady } from '~/composables/useCatalogReady'
import { useCatalogStore } from '~/stores/catalog'
import { useSearchStore } from '~/stores/search'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { priceBreakdown, hasWeeklyDiscount, hasCampaignDiscount, isListingEligibleForCampaign } from '~/utils/pricing'
import { formatPrice, formatRating, guestsLabel } from '#shared/utils/format'
import { formatRange, overlaps } from '#shared/utils/date'
import type { Campaign, GuestCounts } from '#shared/types'

definePageMeta({
  name: 'book',
  layout: 'checkout',
  compactHeader: true,
  hideMobileNav: true,
  title: 'Tarih ve misafir onayı',
})

const props = usePageParams<{ id: string }>()
const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
const search = useSearchStore()
const cart = useCartStore()
const ui = useUiStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

const listing = computed(() => catalog.getListing(props.id))

const campaignSlug = computed(() => {
  const raw = route.query.campaign
  return typeof raw === 'string' && raw.length > 0 ? raw : undefined
})

const activeCampaign = computed<Campaign | null>(() => {
  if (!listing.value || !campaignSlug.value) return null
  const c = catalog.getCampaign(campaignSlug.value)
  return c && isListingEligibleForCampaign(listing.value, c) ? c : null
})

const checkIn = ref(
  typeof route.query.checkin === 'string' && route.query.checkin ? route.query.checkin : search.query.checkIn,
)
const checkOut = ref(
  typeof route.query.checkout === 'string' && route.query.checkout ? route.query.checkout : search.query.checkOut,
)
const guests = ref<GuestCounts>({
  ...search.query.guests,
  adults: Math.max(1, Number(route.query.adults) || search.query.guests.adults || 1),
})

const editDates = ref(false)
const editGuests = ref(false)

const breakdown = computed(() =>
  listing.value ? priceBreakdown(listing.value, checkIn.value, checkOut.value, activeCampaign.value) : null,
)
const available = computed(
  () =>
    !!listing.value &&
    !!checkIn.value &&
    !!checkOut.value &&
    !overlaps(checkIn.value, checkOut.value, listing.value.bookedRanges),
)
const canContinue = computed(() => !!breakdown.value && available.value && cart.ready)

function proceedToCheckout(): void {
  if (!listing.value || !checkIn.value || !checkOut.value || !canContinue.value) return
  try {
    cart.addStay({
      listingId: listing.value.id,
      checkIn: checkIn.value,
      checkOut: checkOut.value,
      guests: guests.value,
      campaignSlug: activeCampaign.value?.slug,
    })
    void router.push('/checkout')
  } catch (e) {
    ui.toast(e instanceof Error ? e.message : 'Sepete eklenemedi', 'error')
  }
}
</script>

<template>
  <div v-if="catalogError && !catalogReady" class="container-narrow py-24 text-center">
    <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
    <h1 class="mt-4 text-2xl font-semibold">İlan bilgileri yüklenemedi</h1>
    <p class="mt-2 text-muted">{{ catalogError }}</p>
    <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
  </div>
  <div v-else-if="!catalogReady" class="container-narrow animate-pulse space-y-6 py-10">
    <div class="h-9 w-1/3 rounded bg-line/60" />
    <div class="h-64 rounded-xl bg-line/60" />
  </div>
  <div v-else-if="!listing" class="container-narrow py-24 text-center">
    <h1 class="text-2xl font-semibold">İlan bulunamadı</h1>
  </div>
  <div v-else class="container-narrow max-w-[1040px] py-10">
    <div class="mb-10 flex items-center gap-4">
      <button type="button" class="rounded-full p-2 hover:bg-soft" aria-label="Geri" @click="router.back()">
        <AppIcon name="ChevronLeft" />
      </button>
      <h1 class="text-2xl font-semibold md:text-[32px]">Seyahatinizi onaylayın</h1>
    </div>

    <div class="grid gap-12 md:grid-cols-[1fr_minmax(320px,420px)]">
      <div class="order-2 space-y-8 md:order-1">
        <section class="rounded-2xl border border-line p-6">
          <h2 class="mb-6 text-xl font-semibold">Tarihler ve misafirler</h2>
          <div class="flex items-start justify-between">
            <div>
              <div class="font-semibold">Tarihler</div>
              <div class="text-muted">{{ formatRange(checkIn, checkOut) || 'Seçilmedi' }}</div>
            </div>
            <button type="button" class="font-semibold underline" @click="editDates = true">Düzenle</button>
          </div>
          <p v-if="checkIn && checkOut && !available" class="mt-2 text-sm text-brand">
            Bu tarihler müsait değil, lütfen değiştirin.
          </p>
          <div class="mt-6 flex items-start justify-between border-t border-line pt-6">
            <div>
              <div class="font-semibold">Misafirler</div>
              <div class="text-muted">{{ guestsLabel(guests) }}</div>
            </div>
            <button type="button" class="font-semibold underline" @click="editGuests = true">Düzenle</button>
          </div>
        </section>

        <div class="rounded-xl bg-soft p-4 text-sm text-muted">
          Devam ettiğinizde bu konaklama sepetinize eklenir ve adres, giriş tercihi ve ödeme adımlarını tamamlamanız için çok adımlı ödeme ekranına yönlendirilirsiniz.
        </div>

        <button
          type="button"
          class="btn-brand w-full md:w-auto md:px-10"
          :disabled="!canContinue"
          @click="proceedToCheckout"
        >
          Sepete ekle ve ödemeye geç
        </button>
      </div>

      <aside class="order-1 md:order-2">
        <div class="sticky top-28 rounded-xl border border-line p-6">
          <div class="flex gap-4 border-b border-line pb-6">
            <img :src="listing.images[0]" :alt="listing.title" class="h-24 w-28 rounded-lg object-cover" />
            <div class="text-sm">
              <div class="font-semibold">{{ listing.title }}</div>
              <div class="text-muted">{{ listing.placeType === 'entire' ? 'Evin tamamı' : 'Özel oda' }}</div>
              <div v-if="listing.reviewsCount" class="mt-1 flex items-center gap-1">
                <AppIcon name="Star" :size="12" class="fill-ink" /> {{ formatRating(listing.rating) }} ({{ listing.reviewsCount }})
              </div>
            </div>
          </div>
          <h3 class="mt-6 mb-4 text-xl font-semibold">Fiyat bilgileri</h3>
          <dl v-if="breakdown" class="space-y-3 text-sm">
            <div class="flex justify-between">
              <dt>{{ formatPrice(breakdown.nightly) }} x {{ breakdown.nights }} gece</dt>
              <dd>{{ formatPrice(breakdown.nightly * breakdown.nights) }}</dd>
            </div>
            <div v-if="hasWeeklyDiscount(breakdown) && breakdown.weeklyDiscount" class="flex justify-between text-emerald-700">
              <dt>Haftalık indirim</dt>
              <dd>-{{ formatPrice(breakdown.weeklyDiscount) }}</dd>
            </div>
            <div v-if="hasCampaignDiscount(breakdown) && breakdown.campaignDiscount" class="flex justify-between text-emerald-700">
              <dt>Kampanya indirimi (%{{ Math.round((breakdown.campaignRate ?? 0) * 100) }})</dt>
              <dd>-{{ formatPrice(breakdown.campaignDiscount) }}</dd>
            </div>
            <div class="flex justify-between"><dt>Temizlik ücreti</dt><dd>{{ formatPrice(breakdown.cleaningFee) }}</dd></div>
            <div class="flex justify-between"><dt>Hizmet bedeli</dt><dd>{{ formatPrice(breakdown.serviceFee) }}</dd></div>
            <div class="flex justify-between"><dt>Vergiler</dt><dd>{{ formatPrice(breakdown.taxes) }}</dd></div>
            <div class="flex justify-between border-t border-line pt-4 text-base font-semibold">
              <dt>Toplam (TRY)</dt>
              <dd>{{ formatPrice(breakdown.total) }}</dd>
            </div>
          </dl>
          <p v-else class="text-sm text-muted">Fiyatı görmek için tarih seçin.</p>
        </div>
      </aside>
    </div>

    <BaseModal :open="editDates" title="Tarihleri düzenle" size="lg" @close="editDates = false">
      <div class="p-6">
        <DateRangePicker v-model:check-in="checkIn" v-model:check-out="checkOut" :blocked="listing.bookedRanges" :min-nights="listing.minNights" />
      </div>
      <template #footer>
        <div class="flex justify-between">
          <button type="button" class="btn-ghost" @click="checkIn = checkOut = null">Tarihleri temizle</button>
          <button type="button" class="rounded-lg bg-ink px-6 py-3 font-semibold text-white disabled:opacity-30" :disabled="!checkOut" @click="editDates = false">
            Kaydet
          </button>
        </div>
      </template>
    </BaseModal>

    <BaseModal :open="editGuests" title="Misafirler" size="md" :full-on-mobile="false" @close="editGuests = false">
      <div class="px-6">
        <GuestPicker v-model="guests" :max-guests="listing.maxGuests" :allow-pets="listing.amenities.includes('pets')" />
      </div>
      <template #footer>
        <div class="flex justify-end">
          <button type="button" class="rounded-lg bg-ink px-6 py-3 font-semibold text-white" @click="editGuests = false">Kaydet</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
