<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseSelect, { type SelectOption } from '~/components/atoms/BaseSelect.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import PaginationNav from '~/components/molecules/PaginationNav.vue'
import ListingGrid from '~/components/organisms/ListingGrid.vue'
import { CATEGORIES } from '~/constants/catalog'
import { useCatalogStore } from '~/stores/catalog'
import { useSearchStore } from '~/stores/search'
import { useUiStore } from '~/stores/ui'
import { usePageSeo } from '~/composables/usePageSeo'
import type { Category, Listing, SortKey } from '#shared/types'

definePageMeta({ name: 'category', title: 'Kategori' })

const LIMIT = 12
const SORTS: SelectOption<SortKey>[] = [
  { value: 'recommended', label: 'Önerilen' },
  { value: 'price-asc', label: 'Fiyat: düşükten yükseğe' },
  { value: 'price-desc', label: 'Fiyat: yüksekten düşüğe' },
  { value: 'rating', label: 'En yüksek puan' },
]

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
const search = useSearchStore()
const ui = useUiStore()

const category = computed<Category | undefined>(() =>
  CATEGORIES.find((c) => c.key === String(route.params.key ?? '')),
)

if (!category.value) {
  throw createError({ statusCode: 404, message: 'Kategori bulunamadı', fatal: true })
}

const page = computed(() => {
  const n = Number(route.query.page)
  return Number.isInteger(n) && n >= 1 ? n : 1
})

const sort = computed<SortKey>({
  get: () => {
    const raw = typeof route.query.sort === 'string' ? route.query.sort : 'recommended'
    return SORTS.some((s) => s.value === raw) ? (raw as SortKey) : 'recommended'
  },
  set: (v) => {
    void pushQuery(1, v)
  },
})

function buildQuery(targetPage: number, targetSort = sort.value): Record<string, string> {
  const q: Record<string, string> = {}
  const f = search.filters
  if (targetSort !== 'recommended') q.sort = targetSort
  if (f.placeType !== 'any') q.placeType = f.placeType
  if (f.priceMin != null) q.priceMin = String(f.priceMin)
  if (f.priceMax != null) q.priceMax = String(f.priceMax)
  if (f.bedrooms > 0) q.bedrooms = String(f.bedrooms)
  if (f.beds > 0) q.beds = String(f.beds)
  if (f.baths > 0) q.baths = String(f.baths)
  if (f.amenities.length) q.amenities = f.amenities.join(',')
  if (f.propertyTypes.length) q.propertyTypes = f.propertyTypes.join(',')
  if (f.instantBook) q.instantBook = '1'
  if (f.superhost) q.superhost = '1'
  if (f.guestFavorite) q.guestFavorite = '1'
  if (targetPage > 1) q.page = String(targetPage)
  return q
}

function pushQuery(targetPage: number, targetSort = sort.value): void {
  const next = buildQuery(targetPage, targetSort)
  if (JSON.stringify(next) !== JSON.stringify(route.query)) {
    void router.push({ query: next })
  }
}

watch(
  () => search.filters,
  () => {
    if (search.syncingFromRoute) return
    const next = buildQuery(1)
    if (JSON.stringify(next) !== JSON.stringify(route.query)) {
      void router.replace({ query: next })
    }
  },
  { deep: true },
)

const queryKey = computed(() => `${category.value?.key ?? ''}:${JSON.stringify(route.query)}`)

usePageSeo({
  title: () => (category.value ? `${category.value.label} konaklama yerleri` : 'Kategori'),
  description: () =>
    category.value
      ? `${category.value.label} kategorisindeki kiralık ev, villa ve benzersiz konaklama seçeneklerini filtreleyin.`
      : 'Yuva konaklama kategorileri.',
})

const { data, status, error, refresh } = await useAsyncData(
  () => `category:${queryKey.value}`,
  async () => {
    const cat = category.value
    if (!cat) {
      throw createError({ statusCode: 404, message: 'Kategori bulunamadı', fatal: true })
    }
    const res = await catalog.search(
      { category: cat.key, filters: search.filters, sort: sort.value },
      { page: page.value, limit: LIMIT },
    )
    return { ids: res.items.map((l) => l.id), meta: res.meta }
  },
)

const loading = computed(() => status.value === 'pending')
const listings = computed<Listing[]>(() =>
  (data.value?.ids ?? []).map((id) => catalog.getListing(id)).filter((l): l is Listing => !!l),
)
const total = computed(() => data.value?.meta.total ?? 0)
const totalPages = computed(() => data.value?.meta.totalPages ?? 1)

function goToPage(p: number): void {
  if (p < 1 || p > totalPages.value || p === page.value) return
  pushQuery(p)
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div v-if="category" class="container-page py-8 pb-20">
    <!-- Kategori geçiş çubuğu -->
    <nav class="hide-scrollbar mb-8 flex gap-3 overflow-x-auto border-b border-line pb-4" aria-label="Kategoriler">
      <RouterLink
        v-for="c in CATEGORIES"
        :key="c.key"
        :to="{ name: 'category', params: { key: c.key } }"
        class="flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition"
        :class="
          c.key === category.key
            ? 'border-ink bg-ink text-white'
            : 'border-line bg-white text-muted hover:border-ink hover:text-ink'
        "
        :aria-current="c.key === category.key ? 'page' : undefined"
      >
        <AppIcon :name="c.icon" :size="16" />
        <span>{{ c.label }}</span>
      </RouterLink>
    </nav>

    <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 place-items-center rounded-2xl bg-soft text-ink">
          <AppIcon :name="category.icon" :size="24" />
        </span>
        <div>
          <h1 class="text-2xl font-bold md:text-3xl">{{ category.label }}</h1>
          <p class="text-sm text-muted">
            {{ loading ? 'İlanlar yükleniyor…' : `${total} konaklama yeri` }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="relative flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold transition hover:border-ink hover:bg-soft"
          @click="ui.open('filters')"
        >
          <AppIcon name="SlidersHorizontal" :size="16" />
          <span>Filtreler</span>
          <span
            v-if="search.activeFilterCount"
            class="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-white"
          >
            {{ search.activeFilterCount }}
          </span>
        </button>

        <label class="flex items-center gap-2 text-sm">
          <span class="text-muted">Sırala:</span>
          <BaseSelect
            v-model="sort"
            :options="SORTS"
            class="h-11 w-auto rounded-xl border-line py-0 text-sm font-semibold"
          />
        </label>
      </div>
    </header>

    <ErrorState
      v-if="error && !listings.length"
      title="Kategori ilanları yüklenemedi"
      :message="error.message || 'Lütfen tekrar deneyin.'"
      @retry="refresh()"
    />

    <template v-else>
      <ListingGrid :listings="listings" :loading="loading && !listings.length" />

      <EmptyState
        v-if="!loading && !listings.length"
        icon="SearchX"
        title="Bu filtrelerle eşleşen ilan yok"
        text="Filtreleri sıfırlayarak kategorideki tüm ilanları görebilirsiniz."
      >
        <button v-if="search.activeFilterCount" type="button" class="btn-outline" @click="search.resetFilters()">
          Filtreleri kaldır
        </button>
        <RouterLink to="/s" class="btn-ghost">Tüm ilanlara git</RouterLink>
      </EmptyState>

      <PaginationNav :page="page" :total-pages="totalPages" class="mt-12" @change="goToPage" />
    </template>
  </div>
</template>
