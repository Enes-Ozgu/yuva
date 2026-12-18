<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import DateRangePicker from '~/components/molecules/DateRangePicker.vue'
import GuestPicker from '~/components/molecules/GuestPicker.vue'
import AuthModal from '~/components/organisms/modals/AuthModal.vue'
import { useSearchStore } from '~/stores/search'
import { useAuthStore } from '~/stores/auth'
import { useOrdersStore } from '~/stores/orders'
import { useUiStore } from '~/stores/ui'
import { priceBreakdown, hasWeeklyDiscount } from '~/utils/pricing'
import { formatPrice, formatRating, guestsLabel } from '#shared/utils/format'
import { addDays, formatRange, formatShort, overlaps } from '#shared/utils/date'
import type { GuestCounts } from '#shared/types'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'

const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

definePageMeta({ name: 'checkout', layout: 'checkout', compactHeader: true, hideMobileNav: true, title: 'Onayla ve öde' })

const props = usePageParams<{ id: string }>()
const router = useRouter()
const search = useSearchStore()
const auth = useAuthStore()
const orders = useOrdersStore()
const ui = useUiStore()

const listing = computed(() => catalog.getListing(props.id))

const checkIn = ref(search.query.checkIn)
const checkOut = ref(search.query.checkOut)
const guests = ref<GuestCounts>({ ...search.query.guests, adults: Math.max(1, search.query.guests.adults) })
const editDates = ref(false)
const editGuests = ref(false)
const payWhen = ref<'now' | 'later'>('now')
const method = ref<'card' | 'transfer'>('card')
const message = ref('')
const submitting = ref(false)

const breakdown = computed(() => (listing.value ? priceBreakdown(listing.value, checkIn.value, checkOut.value) : null))
const available = computed(
  () => !!listing.value && !!checkIn.value && !!checkOut.value && !overlaps(checkIn.value, checkOut.value, listing.value.bookedRanges),
)
const canSubmit = computed(() => !!breakdown.value && available.value && auth.isLoggedIn && !submitting.value)
const freeCancelUntil = computed(() => (checkIn.value ? formatShort(addDays(checkIn.value, -5)) : ''))

async function confirm(): Promise<void> {
  if (!listing.value || !breakdown.value || !checkIn.value || !checkOut.value) return
  submitting.value = true
  try {
    await new Promise((r) => setTimeout(r, 1200))
    const trip = await orders.book({
      listingId: listing.value.id,
      checkIn: checkIn.value,
      checkOut: checkOut.value,
      guests: guests.value,
      total: breakdown.value.total,
      messageToHost: message.value.trim() || undefined,
    })
    ui.toast('Rezervasyonunuz onaylandı!', 'success')
    void router.replace({ name: 'trip', params: { id: trip.id }, query: { new: '1' } })
  } catch {
    if (!orders.syncError) ui.toast('Rezervasyon tamamlanamadı.', 'error')
  } finally {
    submitting.value = false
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
  <div v-else class="container-narrow max-w-[1120px] py-10">
    <div class="mb-10 flex items-center gap-4">
      <button class="rounded-full p-2 hover:bg-soft" aria-label="Geri" @click="router.back()"><AppIcon name="ChevronLeft" /></button>
      <h1 class="text-[32px] font-semibold">{{ listing.instantBook ? 'Onayla ve öde' : 'Rezervasyon talep edin' }}</h1>
    </div>

    <div class="grid gap-16 md:grid-cols-[1fr_minmax(320px,440px)]">
      <div class="order-2 md:order-1">
        <section class="pb-8">
          <h2 class="mb-6 text-[22px] font-semibold">Seyahatiniz</h2>
          <div class="flex items-start justify-between">
            <div><div class="font-semibold">Tarihler</div><div>{{ formatRange(checkIn, checkOut) || 'Seçilmedi' }}</div></div>
            <button class="font-semibold underline" @click="editDates = true">Düzenle</button>
          </div>
          <p v-if="checkIn && checkOut && !available" class="mt-2 text-sm text-brand">Bu tarihler müsait değil, lütfen değiştirin.</p>
          <div class="mt-6 flex items-start justify-between">
            <div><div class="font-semibold">Misafirler</div><div>{{ guestsLabel(guests) }}</div></div>
            <button class="font-semibold underline" @click="editGuests = true">Düzenle</button>
          </div>
        </section>

        <section class="border-t border-line py-8">
          <h2 class="mb-6 text-[22px] font-semibold">Ödeme zamanını seçin</h2>
          <div class="overflow-hidden rounded-xl border border-[#b0b0b0]">
            <label class="flex cursor-pointer items-start justify-between gap-4 border-b border-[#b0b0b0] p-4">
              <span><b>{{ formatPrice(breakdown?.total ?? 0) }} tutarını şimdi ödeyin</b></span>
              <input v-model="payWhen" type="radio" value="now" class="mt-1 h-5 w-5 accent-ink" />
            </label>
            <label class="flex cursor-pointer items-start justify-between gap-4 p-4">
              <span>
                <b>Şimdi 0 ₺ ödeyin</b>
                <span class="block text-sm text-muted">{{ freeCancelUntil ? `${freeCancelUntil} tarihinde tam tutar tahsil edilir.` : '' }} Ek ücret yok.</span>
              </span>
              <input v-model="payWhen" type="radio" value="later" class="mt-1 h-5 w-5 accent-ink" />
            </label>
          </div>
        </section>

        <section class="border-t border-line py-8">
          <h2 class="mb-6 text-[22px] font-semibold">Ödeme yöntemi</h2>
          <div class="grid grid-cols-2 gap-3">
            <button class="flex items-center gap-3 rounded-xl border p-4 font-semibold" :class="method === 'card' ? 'border-ink ring-1 ring-ink' : 'border-line'" @click="method = 'card'">
              <AppIcon name="CreditCard" :size="22" /> Kart
            </button>
            <button class="flex items-center gap-3 rounded-xl border p-4 font-semibold" :class="method === 'transfer' ? 'border-ink ring-1 ring-ink' : 'border-line'" @click="method = 'transfer'">
              <AppIcon name="Landmark" :size="22" /> Havale/EFT
            </button>
          </div>
          <p class="mt-4 flex items-start gap-2 rounded-lg bg-soft p-4 text-sm text-muted">
            <AppIcon name="Info" :size="18" class="shrink-0" />
            Bu bir frontend demosudur: kart bilgisi istenmez, ödeme alınmaz. Gerçek entegrasyonda bu alan bir ödeme sağlayıcısının (ör. iyzico/Stripe) hosted bileşeniyle değiştirilmelidir.
          </p>
        </section>

        <section class="border-t border-line py-8">
          <h2 class="mb-2 text-[22px] font-semibold">Ev sahibine mesaj yazın</h2>
          <p class="mb-4 text-muted">Seyahatinizin amacını, kimlerle geleceğinizi ve bu mekanı neden seçtiğinizi paylaşın.</p>
          <textarea v-model="message" rows="4" maxlength="1000" class="input resize-none" placeholder="Merhaba! Ben ve ailem…" />
        </section>

        <section class="border-t border-line py-8">
          <h2 class="mb-4 text-[22px] font-semibold">İptal politikası</h2>
          <p><b>{{ freeCancelUntil }} tarihinden önce ücretsiz iptal.</b> Bu tarihten sonra yapılan iptallerde kısmi iade yapılır.</p>
        </section>

        <section class="border-t border-line py-8">
          <div v-if="!auth.isLoggedIn" class="mb-8 rounded-xl border border-line">
            <h2 class="px-6 pt-6 text-[22px] font-semibold">Rezervasyon için giriş yapın veya kaydolun</h2>
            <AuthModal :open="true" inline />
          </div>
          <p class="mb-6 text-xs text-muted">
            Aşağıdaki düğmeyi seçerek Ev Sahibinin Ev Kurallarını ve Yuva'nın (demo) koşullarını kabul etmiş olursunuz.
          </p>
          <button class="btn-brand w-full md:w-auto md:px-10" :disabled="!canSubmit" @click="confirm">
            <span v-if="submitting" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            <span v-else>{{ listing.instantBook ? 'Onayla ve öde' : 'Rezervasyon talep edin' }}</span>
          </button>
        </section>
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
          <h3 class="mt-6 mb-4 text-[22px] font-semibold">Fiyat bilgileri</h3>
          <dl v-if="breakdown" class="space-y-3">
            <div class="flex justify-between"><dt>{{ formatPrice(breakdown.nightly) }} x {{ breakdown.nights }} gece</dt><dd>{{ formatPrice(breakdown.nightly * breakdown.nights) }}</dd></div>
            <div v-if="hasWeeklyDiscount(breakdown)" class="flex justify-between text-emerald-700"><dt>Haftalık indirim</dt><dd>-{{ formatPrice(breakdown.nightly * breakdown.nights - breakdown.subtotal) }}</dd></div>
            <div class="flex justify-between"><dt>Temizlik ücreti</dt><dd>{{ formatPrice(breakdown.cleaningFee) }}</dd></div>
            <div class="flex justify-between"><dt>Hizmet bedeli</dt><dd>{{ formatPrice(breakdown.serviceFee) }}</dd></div>
            <div class="flex justify-between"><dt>Vergiler</dt><dd>{{ formatPrice(breakdown.taxes) }}</dd></div>
            <div class="flex justify-between border-t border-line pt-4 font-semibold"><dt>Toplam (TRY)</dt><dd>{{ formatPrice(breakdown.total) }}</dd></div>
          </dl>
          <p v-else class="text-muted">Fiyatı görmek için tarih seçin.</p>
        </div>
      </aside>
    </div>

    <BaseModal :open="editDates" title="Tarihleri düzenle" size="lg" @close="editDates = false">
      <div class="p-6">
        <DateRangePicker v-model:check-in="checkIn" v-model:check-out="checkOut" :blocked="listing.bookedRanges" :min-nights="listing.minNights" />
      </div>
      <template #footer>
        <div class="flex justify-between">
          <button class="btn-ghost" @click="checkIn = checkOut = null">Tarihleri temizle</button>
          <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white disabled:opacity-30" :disabled="!checkOut" @click="editDates = false">Kaydet</button>
        </div>
      </template>
    </BaseModal>
    <BaseModal :open="editGuests" title="Misafirler" size="md" :full-on-mobile="false" @close="editGuests = false">
      <div class="px-6"><GuestPicker v-model="guests" :max-guests="listing.maxGuests" :allow-pets="listing.amenities.includes('pets')" /></div>
      <template #footer>
        <div class="flex justify-end"><button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white" @click="editGuests = false">Kaydet</button></div>
      </template>
    </BaseModal>
  </div>
</template>
