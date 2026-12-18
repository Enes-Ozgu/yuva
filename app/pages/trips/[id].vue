<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import ListingsMap from '~/components/organisms/ListingsMap.vue'
import ReviewModal from '~/components/organisms/modals/ReviewModal.vue'
import { useOrdersStore } from '~/stores/orders'
import { useReviewsStore } from '~/stores/reviews'
import { useInboxStore } from '~/stores/inbox'
import { useUiStore } from '~/stores/ui'
import { formatLong } from '#shared/utils/date'
import { formatPrice, guestsLabel } from '#shared/utils/format'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'

const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

definePageMeta({ name: 'trip', middleware: 'auth', compactHeader: true })

const props = usePageParams<{ id: string }>()
const route = useRoute()
const router = useRouter()
const orders = useOrdersStore()
const reviews = useReviewsStore()
const inbox = useInboxStore()
const ui = useUiStore()
const trip = computed(() => orders.trips.find((t) => t.id === props.id))
const listing = computed(() => (trip.value ? catalog.getListing(trip.value.listingId) : undefined))
const host = computed(() => (listing.value ? catalog.getHost(listing.value.hostId) : undefined))
const isNew = computed(() => route.query.new === '1')
const confirmCancel = ref(false)
const reviewModalOpen = ref(false)

const canReview = computed(() => (trip.value ? reviews.canReviewOrder(trip.value.id) : false))
const existingReview = computed(() => (trip.value ? reviews.byOrder(trip.value.id) ?? null : null))

const message = (): void => {
  if (!listing.value) return
  inbox.ensureConversation(listing.value.id, listing.value.hostId)
  void router.push({ name: 'inbox', query: { listing: listing.value.id } })
}
const cancel = async (): Promise<void> => {
  try {
    await orders.cancelTrip(props.id)
    confirmCancel.value = false
    ui.toast('Rezervasyon iptal edildi')
  } catch {
    if (!orders.syncError) ui.toast('Rezervasyon iptal edilemedi.', 'error')
  }
}
</script>

<template>
  <div v-if="catalogError && !catalogReady" class="container-narrow py-24 text-center">
    <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
    <h1 class="mt-4 text-2xl font-semibold">Rezervasyon bilgileri yüklenemedi</h1>
    <p class="mt-2 text-muted">{{ catalogError }}</p>
    <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
  </div>
  <div v-else-if="!catalogReady" class="container-narrow animate-pulse space-y-6 py-10">
    <div class="aspect-[16/9] rounded-xl bg-line/60" />
    <div class="h-8 w-1/2 rounded bg-line/60" />
  </div>
  <div v-else-if="!trip || !listing || !host" class="container-narrow py-24 text-center">
    <h1 class="text-2xl font-semibold">Rezervasyon bulunamadı</h1>
    <RouterLink to="/trips" class="btn-outline mt-6">Seyahatlere dön</RouterLink>
  </div>
  <div v-else class="grid lg:grid-cols-[minmax(380px,560px)_1fr]">
    <section class="px-6 py-8 md:px-10">
      <button class="mb-4 rounded-full p-2 hover:bg-soft" aria-label="Geri" @click="router.push('/trips')"><AppIcon name="ChevronLeft" /></button>
      <div v-if="isNew" class="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
        <AppIcon name="PartyPopper" /> <span><b>Rezervasyonunuz tamam!</b> {{ host.name }} ile iletişime geçebilirsiniz.</span>
      </div>
      <img :src="listing.images[0]" :alt="listing.title" class="aspect-[16/9] w-full rounded-xl object-cover" :class="trip.status === 'cancelled' && 'grayscale'" />
      <h1 class="mt-6 text-[26px] font-semibold">{{ listing.city }} seyahatiniz</h1>
      <p v-if="trip.status === 'cancelled'" class="mt-1 font-semibold text-brand">İptal edildi</p>

      <div class="mt-6 grid grid-cols-2 divide-x divide-line rounded-xl border border-line">
        <div class="p-4"><div class="font-semibold">Giriş</div><div class="text-sm">{{ formatLong(trip.checkIn) }}</div><div class="text-sm text-muted">15:00</div></div>
        <div class="p-4"><div class="font-semibold">Çıkış</div><div class="text-sm">{{ formatLong(trip.checkOut) }}</div><div class="text-sm text-muted">11:00</div></div>
      </div>

      <div class="divide-y divide-line">
        <button class="row" @click="message"><AppIcon name="MessageSquare" /> <span>Ev sahibine mesaj gönderin<small>{{ host.name }}</small></span></button>
        <RouterLink :to="{ name: 'listing', params: { id: listing.id } }" class="row"><AppIcon name="House" /> <span>İlanı görüntüleyin<small>{{ listing.title }}</small></span></RouterLink>
        <div class="row"><AppIcon name="Users" /> <span>Kimler geliyor<small>{{ guestsLabel(trip.guests) }}</small></span></div>
        <div class="row"><AppIcon name="Hash" /> <span>Onay kodu<small class="font-mono">{{ trip.confirmationCode }}</small></span></div>
        <div class="row"><AppIcon name="Receipt" /> <span>Ödenen toplam tutar<small>{{ formatPrice(trip.total) }}</small></span></div>
        <div class="row"><AppIcon name="KeyRound" /> <span>Giriş talimatları<small>Akıllı kilit kodu girişten 24 saat önce paylaşılacak.</small></span></div>
      </div>

      <div class="mt-6 flex items-center gap-4 rounded-xl border border-line p-4">
        <UserAvatar :src="host.avatar" :first-name="host.name" :size="48" :badge="host.isSuperhost" />
        <div><div class="font-semibold">Ev sahibiniz {{ host.name }}</div><div class="text-sm text-muted">{{ host.yearsHosting }} yıldır ev sahibi</div></div>
      </div>

      <div v-if="canReview" class="mt-6 rounded-xl border border-line bg-soft/40 p-5">
        <template v-if="existingReview">
          <div class="flex items-center justify-between gap-2">
            <div class="font-semibold">Değerlendirmeniz</div>
            <span class="text-sm tracking-widest text-brand">{{ '★'.repeat(existingReview.rating) }}{{ '☆'.repeat(5 - existingReview.rating) }}</span>
          </div>
          <p class="mt-2 text-sm text-muted">{{ existingReview.text }}</p>
          <button type="button" class="btn-outline mt-4 text-sm" @click="reviewModalOpen = true">Yorumu düzenle</button>
        </template>
        <template v-else>
          <div class="font-semibold">Konaklamanız nasıldı?</div>
          <p class="mt-1 text-sm text-muted">Diğer misafirlere yardımcı olmak için deneyiminizi paylaşın.</p>
          <button type="button" class="btn-brand mt-4 text-sm" @click="reviewModalOpen = true">Yorum yaz</button>
        </template>
      </div>

      <button v-if="trip.status === 'upcoming'" class="btn-outline mt-8 w-full" @click="confirmCancel = true">Rezervasyonu iptal et</button>
    </section>
    <aside class="sticky top-20 hidden h-[calc(100vh-80px)] lg:block">
      <ListingsMap :listings="[listing]" single :zoom="12" />
    </aside>

    <ReviewModal
      :open="reviewModalOpen"
      :listing-id="listing.id"
      :order-id="trip.id"
      :listing-title="listing.title"
      :review="existingReview"
      @close="reviewModalOpen = false"
    />

    <BaseModal :open="confirmCancel" title="Rezervasyonu iptal et" size="sm" :full-on-mobile="false" @close="confirmCancel = false">
      <p class="p-6 text-muted">İptal politikası kapsamında iade tutarı belirlenecektir. Devam etmek istiyor musunuz?</p>
      <template #footer>
        <div class="flex justify-between">
          <button class="btn-ghost" @click="confirmCancel = false">Vazgeç</button>
          <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white" @click="cancel">İptal et</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.row {
  @apply flex w-full items-center gap-4 py-5 text-left;
}
.row small {
  @apply block text-sm text-muted;
}
</style>
