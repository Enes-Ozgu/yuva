<script setup lang="ts">
import { computed, ref } from 'vue'
import { useOrdersStore } from '~/stores/orders'
import { useRoute } from 'vue-router'
import { formatLong } from '#shared/utils/date'
import { formatPrice } from '#shared/utils/format'
import { useUiStore } from '~/stores/ui'
import { formatRange } from '#shared/utils/date'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'

const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

definePageMeta({ name: 'trips', middleware: 'auth', compactHeader: true, title: 'Seyahatler' })

const orders = useOrdersStore()
const route = useRoute()
const ui = useUiStore()
const tab = ref<'upcoming' | 'past' | 'cancelled' | 'experiences'>(route.query.tab === 'experiences' ? 'experiences' : 'upcoming')
const tabs = [
  { key: 'upcoming', label: 'Yaklaşan' },
  { key: 'past', label: 'Geçmiş' },
  { key: 'cancelled', label: 'İptal edilen' },
  { key: 'experiences', label: 'Deneyimler' },
] as const
const expItems = computed(() => orders.experienceBookings.map((b) => ({ b, e: catalog.getExperience(b.experienceId) })).filter((x) => x.e))
const cancelExp = async (id: string): Promise<void> => {
  try {
    await orders.cancelExperience(id)
    ui.toast('Deneyim rezervasyonu iptal edildi')
  } catch {
    if (!orders.syncError) ui.toast('Deneyim rezervasyonu iptal edilemedi.', 'error')
  }
}

const items = computed(() =>
  orders.trips
    .filter((t) => t.status === tab.value)
    .map((t) => ({ trip: t, listing: catalog.getListing(t.listingId), host: catalog.getHost(catalog.getListing(t.listingId)?.hostId ?? '') }))
    .filter((x) => x.listing),
)
</script>

<template>
  <div class="container-page py-10">
    <h1 class="mb-6 text-[32px] font-semibold">Seyahatler</h1>
    <div class="mb-8 flex gap-6 border-b border-line">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="-mb-px border-b-2 py-3 text-sm font-semibold"
        :class="tab === t.key ? 'border-ink' : 'border-transparent text-muted hover:text-ink'"
        @click="tab = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <div v-if="catalogError && !catalogReady" class="py-16 text-center">
      <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
      <h2 class="mt-4 text-xl font-semibold">Seyahatler yüklenemedi</h2>
      <p class="mt-1 text-muted">{{ catalogError }}</p>
      <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
    </div>

    <div v-else-if="!catalogReady" class="grid gap-6 animate-pulse md:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="aspect-[16/9] rounded-xl bg-line/60" />
    </div>

    <template v-else-if="tab === 'experiences'">
      <div v-if="!expItems.length" class="border-b border-line pb-12">
        <h2 class="text-[22px] font-semibold">Henüz deneyim rezervasyonunuz yok</h2>
        <RouterLink to="/experiences" class="btn-outline mt-6">Deneyimleri keşfedin</RouterLink>
      </div>
      <div v-else class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div v-for="{ b, e } in expItems" :key="b.id" class="overflow-hidden rounded-xl shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
          <RouterLink :to="{ name: 'experience', params: { id: e!.id } }"><img :src="e!.image" :alt="e!.title" class="aspect-[16/9] w-full object-cover" :class="b.status === 'cancelled' && 'grayscale'" /></RouterLink>
          <div class="p-5">
            <div class="font-semibold">{{ e!.title }}</div>
            <div class="mt-1 text-sm text-muted">{{ formatLong(b.date) }} · {{ b.time }} · {{ b.guests }} kişi · {{ formatPrice(b.total) }}</div>
            <div class="mt-1 font-mono text-xs text-muted">{{ b.confirmationCode }}</div>
            <p v-if="b.status === 'cancelled'" class="mt-2 text-sm font-semibold text-brand">İptal edildi</p>
            <button v-else-if="b.status === 'upcoming'" class="btn-ghost mt-2 -ml-3 text-sm" @click="cancelExp(b.id)">İptal et</button>
          </div>
        </div>
      </div>
    </template>
    <div v-else-if="!items.length" class="border-b border-line pb-12">
      <AppIcon name="Luggage" :size="48" :stroke-width="1.2" />
      <h2 class="mt-4 text-[22px] font-semibold">{{ tab === 'upcoming' ? 'Henüz rezerve edilmiş bir seyahat yok!' : 'Burada gösterilecek seyahat yok' }}</h2>
      <p class="mt-2 text-muted">Bavullarınızın tozunu alıp bir sonraki maceranızı planlamanın zamanı geldi.</p>
      <RouterLink to="/" class="btn-outline mt-6">Aramaya başlayın</RouterLink>
    </div>

    <div v-else class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      <RouterLink
        v-for="{ trip, listing, host } in items"
        :key="trip.id"
        :to="{ name: 'trip', params: { id: trip.id } }"
        class="overflow-hidden rounded-xl shadow-[0_6px_16px_rgba(0,0,0,0.12)] transition hover:shadow-[0_8px_28px_rgba(0,0,0,0.18)]"
      >
        <img :src="listing!.images[0]" :alt="listing!.title" class="aspect-[16/9] w-full object-cover" :class="trip.status === 'cancelled' && 'grayscale'" />
        <div class="p-5">
          <div class="font-semibold">{{ listing!.city }}</div>
          <div class="text-sm text-muted">Ev sahibi: {{ host?.name }}</div>
          <div class="mt-3 flex items-center gap-2 text-sm">
            <AppIcon name="Calendar" :size="16" /> {{ formatRange(trip.checkIn, trip.checkOut) }}
          </div>
        </div>
      </RouterLink>
    </div>
    <p class="mt-10 text-sm">
      Rezervasyonunuzu burada bulamıyor musunuz? <RouterLink to="/help" class="font-semibold underline">Yardım Merkezi'ni ziyaret edin</RouterLink>
    </p>
  </div>
</template>
