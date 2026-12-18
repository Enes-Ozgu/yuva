<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import ReviewModal from '~/components/organisms/modals/ReviewModal.vue'
import { useCatalogReady } from '~/composables/useCatalogReady'
import { useCatalogStore } from '~/stores/catalog'
import { useOrdersStore } from '~/stores/orders'
import { useReviewsStore } from '~/stores/reviews'
import { useUiStore } from '~/stores/ui'
import { formatMonthYear, formatRange } from '#shared/utils/date'
import type { Trip, UserReview } from '#shared/types'

definePageMeta({
  name: 'account-reviews',
  layout: 'account',
  middleware: 'auth',
  compactHeader: true,
  title: 'Yorumlarım',
})

const catalog = useCatalogStore()
const orders = useOrdersStore()
const reviews = useReviewsStore()
const ui = useUiStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

const pendingTrips = computed(() =>
  orders.trips
    .filter((t) => reviews.canReviewOrder(t.id) && !reviews.byOrder(t.id))
    .map((trip) => ({ trip, listing: catalog.getListing(trip.listingId) }))
    .filter((x) => Boolean(x.listing)),
)

const myReviews = computed(() =>
  [...reviews.items]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((review) => ({ review, listing: catalog.getListing(review.listingId) })),
)

const modalState = ref<{
  open: boolean
  listingId: string
  orderId: string
  listingTitle: string
  review: UserReview | null
}>({
  open: false,
  listingId: '',
  orderId: '',
  listingTitle: '',
  review: null,
})

const deleting = ref<UserReview | null>(null)
const busyId = ref<string | null>(null)

function openNewReview(trip: Trip, title: string): void {
  modalState.value = {
    open: true,
    listingId: trip.listingId,
    orderId: trip.id,
    listingTitle: title,
    review: null,
  }
}

function openEditReview(review: UserReview, title: string): void {
  modalState.value = {
    open: true,
    listingId: review.listingId,
    orderId: review.orderId,
    listingTitle: title,
    review,
  }
}

async function confirmDelete(): Promise<void> {
  if (!deleting.value || busyId.value) return
  const target = deleting.value
  busyId.value = target.id
  try {
    await reviews.remove(target.id)
    ui.toast('Yorumunuz silindi')
    deleting.value = null
  } catch (e) {
    ui.toast(e instanceof Error ? e.message : 'Yorum silinemedi', 'error')
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div class="space-y-10">
    <div>
      <h1 class="text-2xl font-semibold md:text-[32px]">Yorumlarım</h1>
      <p class="mt-1 text-sm text-muted">Tamamlanan konaklamalarınızı değerlendirin veya mevcut yorumlarınızı düzenleyin.</p>
    </div>

    <ErrorState
      v-if="catalogError && !catalogReady"
      title="Yorum bilgileri yüklenemedi"
      :message="catalogError"
      @retry="retryCatalog()"
    />

    <div v-else-if="!catalogReady || !reviews.ready || !orders.ready" class="space-y-4 animate-pulse">
      <div class="h-28 rounded-2xl bg-line/60" />
      <div class="h-28 rounded-2xl bg-line/60" />
    </div>

    <template v-else>
      <!-- Yorum bekleyen konaklamalar -->
      <section>
        <h2 class="mb-4 text-lg font-semibold">Yorum bekleyen konaklamalar ({{ pendingTrips.length }})</h2>
        <div v-if="!pendingTrips.length" class="rounded-2xl border border-line bg-soft/40 p-6 text-sm text-muted">
          Şu an yorum bekleyen tamamlanmış bir konaklamanız bulunmuyor.
        </div>
        <div v-else class="space-y-3">
          <article
            v-for="{ trip, listing } in pendingTrips"
            :key="trip.id"
            class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-4"
          >
            <div class="flex items-center gap-4">
              <img :src="listing!.images[0]" :alt="listing!.title" class="h-16 w-20 rounded-xl object-cover" />
              <div class="text-sm">
                <RouterLink :to="{ name: 'trip', params: { id: trip.id } }" class="font-semibold hover:underline">
                  {{ listing!.title }}
                </RouterLink>
                <p class="text-muted">{{ listing!.city }} · {{ formatRange(trip.checkIn, trip.checkOut) }}</p>
              </div>
            </div>
            <button
              type="button"
              class="btn-brand text-sm"
              @click="openNewReview(trip, listing!.title)"
            >
              Yorum yaz
            </button>
          </article>
        </div>
      </section>

      <!-- Yazdığım yorumlar -->
      <section>
        <h2 class="mb-4 text-lg font-semibold">Yazdığım yorumlar ({{ myReviews.length }})</h2>
        <EmptyState
          v-if="!myReviews.length"
          icon="MessageSquare"
          title="Henüz bir değerlendirme yazmadınız"
          text="Tamamlanan konaklamalarınız hakkında yazdığınız değerlendirmeler burada listelenir."
        >
          <RouterLink to="/trips" class="btn-outline">Seyahatlerime git</RouterLink>
        </EmptyState>
        <div v-else class="space-y-4">
          <article
            v-for="{ review, listing } in myReviews"
            :key="review.id"
            class="rounded-2xl border border-line bg-white p-5"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <RouterLink
                  :to="{ name: 'listing', params: { id: review.listingId } }"
                  class="font-semibold text-ink hover:underline"
                >
                  {{ listing?.title ?? 'Konaklama ilanı' }}
                </RouterLink>
                <div class="mt-1 flex items-center gap-2 text-xs text-muted">
                  <span class="tracking-widest text-brand">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
                  <span>·</span>
                  <span>{{ formatMonthYear(review.updatedAt) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  class="text-ink underline hover:text-brand"
                  @click="openEditReview(review, listing?.title ?? '')"
                >
                  Düzenle
                </button>
                <button
                  type="button"
                  class="text-brand underline hover:opacity-80 disabled:opacity-50"
                  :disabled="busyId === review.id"
                  @click="deleting = review"
                >
                  Sil
                </button>
              </div>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-ink/90">{{ review.text }}</p>
          </article>
        </div>
      </section>
    </template>

    <ReviewModal
      :open="modalState.open"
      :listing-id="modalState.listingId"
      :order-id="modalState.orderId"
      :listing-title="modalState.listingTitle"
      :review="modalState.review"
      @close="modalState.open = false"
    />

    <BaseModal :open="Boolean(deleting)" title="Yorumu sil" size="sm" :full-on-mobile="false" @close="deleting = null">
      <p class="p-6 text-sm text-muted">Bu değerlendirmeyi kalıcı olarak silmek istediğinizden emin misiniz?</p>
      <template #footer>
        <div class="flex justify-between">
          <button type="button" class="btn-ghost" @click="deleting = null">Vazgeç</button>
          <button type="button" class="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white" @click="confirmDelete">
            Sil
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
