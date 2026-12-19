<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useOrdersStore } from '~/stores/orders'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'
import { formatPrice, guestsLabel } from '#shared/utils/format'
import { formatRange, formatShort } from '#shared/utils/date'
import type { CheckInMethod, Order } from '#shared/types'

definePageMeta({
  name: 'order-confirmation',
  layout: 'checkout',
  middleware: 'auth',
  title: 'Sipariş onayı',
})

const route = useRoute()
const ordersStore = useOrdersStore()
const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

const checkoutId = computed(() => String(route.params.id ?? ''))
const groupOrders = computed<Order[]>(() => ordersStore.getByCheckoutId(checkoutId.value))
const firstOrder = computed(() => groupOrders.value[0] ?? null)
const grandTotal = computed(() => groupOrders.value.reduce((s, o) => s + o.total, 0))

const CHECK_IN_LABELS: Record<CheckInMethod, string> = {
  'smart-lock': 'Akıllı kilit ile kendi kendine giriş',
  'host-greets': 'Ev sahibi karşılar',
  reception: 'Resepsiyon / danışma',
}

function orderTitle(o: Order): string {
  if (o.kind === 'stay') return catalog.getListing(o.listingId)?.title ?? 'Konaklama rezervasyonu'
  return catalog.getExperience(o.experienceId)?.title ?? 'Deneyim rezervasyonu'
}

function orderDetail(o: Order): string {
  if (o.kind === 'stay') return `${formatRange(o.checkIn, o.checkOut)} · ${guestsLabel(o.guests)}`
  return `${formatShort(o.date)} · ${o.time} · ${o.guests} kişi`
}
</script>

<template>
  <div class="container-narrow max-w-[820px] py-10 pb-20">
    <div v-if="catalogError && !catalogReady" class="py-24 text-center">
      <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
      <h1 class="mt-4 text-2xl font-semibold">Sipariş bilgileri yüklenemedi</h1>
      <p class="mt-2 text-muted">{{ catalogError }}</p>
      <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
    </div>

    <div v-else-if="!ordersStore.ready || !catalogReady" class="animate-pulse space-y-6">
      <div class="h-32 rounded-2xl bg-line/60" />
      <div class="h-48 rounded-2xl bg-line/60" />
    </div>

    <EmptyState
      v-else-if="!groupOrders.length"
      icon="FileSearch"
      title="Sipariş onayı bulunamadı"
      text="Bu onay numarasına ait bir sipariş kaydı bulunamadı. Tüm rezervasyonlarınızı Seyahatler sayfasından görebilirsiniz."
    >
      <RouterLink to="/trips" class="btn-brand">Seyahatlerime git</RouterLink>
      <RouterLink to="/" class="btn-outline">Ana sayfa</RouterLink>
    </EmptyState>

    <div v-else class="space-y-8">
      <!-- Başarı bandı -->
      <section class="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center md:p-8">
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white">
          <AppIcon name="CircleCheck" :size="30" />
        </span>
        <h1 class="mt-4 text-2xl font-bold text-emerald-950 md:text-3xl">Rezervasyonunuz onaylandı!</h1>
        <p class="mt-2 text-sm text-emerald-900">
          İşlem numarası: <span class="font-mono font-semibold">{{ checkoutId }}</span>
        </p>
      </section>

      <!-- Onay kodları ve kalem özeti -->
      <section class="rounded-2xl border border-line bg-white p-6">
        <h2 class="text-lg font-semibold">Rezervasyon özeti ({{ groupOrders.length }} kalem)</h2>
        <ul class="mt-4 divide-y divide-line">
          <li v-for="o in groupOrders" :key="o.id" class="flex flex-wrap items-center justify-between gap-4 py-4">
            <div class="min-w-0">
              <p class="font-semibold text-ink">{{ orderTitle(o) }}</p>
              <p class="mt-0.5 text-sm text-muted">{{ orderDetail(o) }}</p>
              <p class="mt-1 text-xs text-muted">
                Onay kodu:
                <span class="rounded bg-soft px-2 py-0.5 font-mono font-bold text-ink">{{ o.confirmationCode }}</span>
              </p>
            </div>
            <div class="text-right">
              <p class="font-semibold">{{ formatPrice(o.total) }}</p>
              <RouterLink
                v-if="o.kind === 'stay'"
                :to="{ name: 'trip', params: { id: o.id } }"
                class="mt-1 inline-block text-xs font-semibold text-ink underline"
              >
                Detaya git
              </RouterLink>
            </div>
          </li>
        </ul>
        <div class="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span class="font-semibold">Genel toplam</span>
          <span class="text-xl font-bold">{{ formatPrice(grandTotal) }}</span>
        </div>
      </section>

      <!-- Adres, giriş tercihi ve ödeme özeti -->
      <section v-if="firstOrder" class="grid gap-6 md:grid-cols-2">
        <div v-if="firstOrder.addressSnapshot" class="rounded-2xl border border-line bg-white p-6 text-sm">
          <h3 class="flex items-center gap-2 font-semibold">
            <AppIcon name="MapPin" :size="18" /> İletişim ve fatura adresi
          </h3>
          <p class="mt-3 font-medium text-ink">
            {{ firstOrder.addressSnapshot.title }} · {{ firstOrder.addressSnapshot.fullName }}
          </p>
          <p class="mt-1 text-muted">{{ firstOrder.addressSnapshot.line }}</p>
          <p class="text-muted">
            {{ firstOrder.addressSnapshot.district }} / {{ firstOrder.addressSnapshot.city }} ·
            {{ firstOrder.addressSnapshot.postalCode }}
          </p>
          <p class="mt-1 text-muted">{{ firstOrder.addressSnapshot.phone }}</p>
        </div>

        <div class="rounded-2xl border border-line bg-white p-6 text-sm">
          <h3 class="flex items-center gap-2 font-semibold">
            <AppIcon name="KeyRound" :size="18" /> Giriş tercihi ve ödeme
          </h3>
          <dl class="mt-3 space-y-2">
            <div v-if="firstOrder.checkInPreference">
              <dt class="text-xs text-muted">Giriş yöntemi</dt>
              <dd class="font-medium text-ink">{{ CHECK_IN_LABELS[firstOrder.checkInPreference.method] }}</dd>
            </div>
            <div v-if="firstOrder.checkInPreference">
              <dt class="text-xs text-muted">Tahmini varış</dt>
              <dd class="font-medium text-ink">{{ firstOrder.checkInPreference.arrivalWindow }}</dd>
            </div>
            <div v-if="firstOrder.cardLast4">
              <dt class="text-xs text-muted">Ödeme (simülasyon)</dt>
              <dd class="font-medium text-ink">Kart •••• {{ firstOrder.cardLast4 }}</dd>
            </div>
          </dl>
        </div>
      </section>

      <!-- Eylemler -->
      <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
        <RouterLink to="/trips" class="btn-brand px-8">Seyahatlerime git</RouterLink>
        <RouterLink to="/" class="btn-outline px-8">Ana sayfaya dön</RouterLink>
      </div>
    </div>
  </div>
</template>
