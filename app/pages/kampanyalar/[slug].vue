<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import PaginationNav from '~/components/molecules/PaginationNav.vue'
import ListingGrid from '~/components/organisms/ListingGrid.vue'
import { api, ApiError } from '~/services/api'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'
import { CATEGORIES } from '~/constants/catalog'
import type { Listing, SortKey } from '#shared/types'

definePageMeta({ name: 'campaign-detail', title: 'Kampanya' })

const LIMIT = 12
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Önerilen' },
  { key: 'price-asc', label: 'Fiyat: düşükten yükseğe' },
  { key: 'price-desc', label: 'Fiyat: yüksekten düşüğe' },
  { key: 'rating', label: 'En yüksek puan' },
]

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()

const slug = computed(() => String(route.params.slug ?? ''))
const page = computed(() => {
  const n = Number(route.query.page)
  return Number.isInteger(n) && n >= 1 ? n : 1
})
const sort = computed<SortKey>(() => {
  const raw = typeof route.query.sort === 'string' ? route.query.sort : 'recommended'
  return SORTS.some((s) => s.key === raw) ? (raw as SortKey) : 'recommended'
})

const { data, status, error, refresh } = await useAsyncData(
  () => `campaign:${slug.value}:${page.value}:${sort.value}`,
  async () => {
    try {
      const [campaign, searchRes] = await Promise.all([
        api.campaign(slug.value),
        catalog.search({ campaign: slug.value, sort: sort.value }, { page: page.value, limit: LIMIT }),
      ])
      if (!catalog.campaigns.some((c) => c.slug === campaign.slug)) {
        catalog.campaigns = [...catalog.campaigns, campaign]
      }
      return {
        campaign,
        ids: searchRes.items.map((l) => l.id),
        meta: searchRes.meta,
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        throw createError({ statusCode: 404, message: 'Kampanya bulunamadı', fatal: true })
      }
      throw e
    }
  },
)

if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, message: 'Kampanya bulunamadı', fatal: true })
}

const loading = computed(() => status.value === 'pending')
const campaign = computed(() => data.value?.campaign ?? null)
const listings = computed<Listing[]>(() =>
  (data.value?.ids ?? []).map((id) => catalog.getListing(id)).filter((l): l is Listing => !!l),
)
const total = computed(() => data.value?.meta.total ?? 0)
const totalPages = computed(() => data.value?.meta.totalPages ?? 1)
const categoryLabel = computed(() =>
  campaign.value?.category ? CATEGORIES.find((c) => c.key === campaign.value?.category)?.label ?? null : null,
)

usePageSeo({
  title: () => (campaign.value ? `${campaign.value.title} · Kampanyalar` : 'Kampanya'),
  description: () => campaign.value?.description ?? 'Yuva kampanya ilanları.',
})

function updateQuery(next: { page?: number; sort?: SortKey }): void {
  const targetSort = next.sort ?? sort.value
  const targetPage = next.page ?? 1
  const query: Record<string, string> = {}
  if (targetSort !== 'recommended') query.sort = targetSort
  if (targetPage > 1) query.page = String(targetPage)
  void router.push({ query })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="container-page py-10 pb-20">
    <nav class="mb-6 flex items-center gap-2 text-sm text-muted" aria-label="İçerik yolu">
      <RouterLink to="/" class="hover:text-ink hover:underline">Ana sayfa</RouterLink>
      <span>/</span>
      <RouterLink to="/kampanyalar" class="hover:text-ink hover:underline">Kampanyalar</RouterLink>
      <span v-if="campaign">/</span>
      <span v-if="campaign" class="font-medium text-ink">{{ campaign.title }}</span>
    </nav>

    <ErrorState
      v-if="error && !campaign"
      title="Kampanya yüklenemedi"
      :message="error.message || 'Lütfen tekrar deneyin.'"
      @retry="refresh()"
    />

    <div v-else-if="loading && !campaign" class="animate-pulse space-y-6">
      <div class="h-40 rounded-2xl bg-line/60" />
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="i in 4" :key="i" class="aspect-[20/19] rounded-xl bg-line/60" />
      </div>
    </div>

    <template v-else-if="campaign">
      <section class="mb-10 rounded-2xl border border-line bg-soft/60 p-6 md:p-8">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="flex items-start gap-4">
            <span class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink text-white">
              <AppIcon :name="campaign.icon" :size="28" />
            </span>
            <div>
              <span class="inline-flex items-center rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                %{{ Math.round(campaign.discountRate * 100) }} kampanya indirimi
              </span>
              <h1 class="mt-2 text-2xl font-bold md:text-3xl">{{ campaign.title }}</h1>
              <p class="mt-1 text-base font-medium text-ink/80">{{ campaign.subtitle }}</p>
            </div>
          </div>
        </div>
        <p class="mt-4 max-w-3xl text-sm text-muted">{{ campaign.description }}</p>
        <div class="mt-4 flex flex-wrap gap-2 text-xs">
          <span v-if="categoryLabel" class="rounded-full bg-white px-3 py-1 font-semibold ring-1 ring-line">
            Kategori: {{ categoryLabel }}
          </span>
          <span v-if="campaign.cities.length" class="rounded-full bg-white px-3 py-1 font-medium ring-1 ring-line">
            Şehirler: {{ campaign.cities.join(', ') }}
          </span>
          <span class="rounded-full bg-white px-3 py-1 text-emerald-700 ring-1 ring-emerald-200">
            İlan detayına gidip tarih seçtiğinizde indirim otomatik uygulanır
          </span>
        </div>
      </section>

      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm font-semibold text-ink">
          {{ loading ? 'İlanlar yükleniyor…' : `${total} uygun konaklama yeri` }}
        </p>
        <label class="flex items-center gap-2 text-sm">
          <span class="text-muted">Sırala:</span>
          <select
            :value="sort"
            class="rounded-lg border border-line bg-white px-3 py-2 font-semibold outline-none focus:border-ink"
            @change="updateQuery({ sort: ($event.target as HTMLSelectElement).value as SortKey, page: 1 })"
          >
            <option v-for="s in SORTS" :key="s.key" :value="s.key">{{ s.label }}</option>
          </select>
        </label>
      </div>

      <ListingGrid :listings="listings" :loading="loading && !listings.length" :campaign-slug="campaign.slug" />

      <EmptyState
        v-if="!loading && !listings.length"
        icon="House"
        title="Bu kampanyaya uygun ilan bulunamadı"
        text="Diğer kampanyalara göz atabilir veya tüm ilanları inceleyebilirsiniz."
      >
        <RouterLink to="/kampanyalar" class="btn-outline">Tüm kampanyalar</RouterLink>
      </EmptyState>

      <PaginationNav :page="page" :total-pages="totalPages" class="mt-12" @change="updateQuery({ page: $event })" />
    </template>
  </div>
</template>
