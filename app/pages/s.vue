<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery } from 'vue-router'
import CategoryBar from '~/components/organisms/CategoryBar.vue'
import ListingGrid from '~/components/organisms/ListingGrid.vue'
import ListingsMap from '~/components/organisms/ListingsMap.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { defaultFilters, useSearchStore } from '~/stores/search'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'
import type { AmenityKey, Listing, PlaceType, PropertyType, SortKey } from '#shared/types'

definePageMeta({ name: 'search', hideFooter: true, title: 'Arama sonuçları' })

const LIMIT = 18
const SORT_KEYS: readonly SortKey[] = ['recommended', 'price-asc', 'price-desc', 'rating']
const PLACE_TYPES: readonly PlaceType[] = ['any', 'room', 'entire']

const route = useRoute()
const router = useRouter()
const search = useSearchStore()
const catalog = useCatalogStore()
const activeId = ref<string | null>(null)
const mobileMap = ref(false)
const map = ref<InstanceType<typeof ListingsMap> | null>(null)

const strParam = (v: unknown): string | null => {
  const raw = Array.isArray(v) ? v[0] : v
  return typeof raw === 'string' && raw.length > 0 ? raw : null
}

const numParam = (v: unknown): number | null => {
  const s = strParam(v)
  if (!s) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

const boolParam = (v: unknown): boolean => {
  const s = strParam(v)
  return s === 'true' || s === '1'
}

const readPage = (q: LocationQuery): number => {
  const n = numParam(q.page)
  return n && Number.isInteger(n) && n >= 1 ? n : 1
}

function hydrateFromUrl(q: LocationQuery): void {
  search.hydrateFromRoute(q)
  const sortRaw = strParam(q.sort)
  search.sort = sortRaw && (SORT_KEYS as readonly string[]).includes(sortRaw) ? (sortRaw as SortKey) : 'recommended'

  const next = defaultFilters()
  const pt = strParam(q.placeType)
  if (pt && (PLACE_TYPES as readonly string[]).includes(pt)) next.placeType = pt as PlaceType
  next.priceMin = numParam(q.priceMin)
  next.priceMax = numParam(q.priceMax)
  next.bedrooms = Math.max(0, Math.floor(numParam(q.bedrooms) ?? 0))
  next.beds = Math.max(0, Math.floor(numParam(q.beds) ?? 0))
  next.baths = Math.max(0, Math.floor(numParam(q.baths) ?? 0))
  const am = strParam(q.amenities)
  next.amenities = am ? (am.split(',').filter(Boolean) as AmenityKey[]) : []
  const prop = strParam(q.propertyTypes)
  next.propertyTypes = prop ? (prop.split(',').filter(Boolean) as PropertyType[]) : []
  next.instantBook = boolParam(q.instantBook)
  next.superhost = boolParam(q.superhost)
  next.guestFavorite = boolParam(q.guestFavorite)
  Object.assign(search.filters, next)
}

function buildUrlQuery(pageNum: number): Record<string, string> {
  const q = search.toRouteQuery()
  const f = search.filters
  if (search.sort !== 'recommended') q.sort = search.sort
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
  if (pageNum > 1) q.page = String(pageNum)
  return q
}

// İlk SSR/istemci render'ında URL'i senkronize et
hydrateFromUrl(route.query)

let syncingFromRoute = false
watch(
  () => route.query,
  (q) => {
    syncingFromRoute = true
    hydrateFromUrl(q)
    void nextTick(() => {
      syncingFromRoute = false
    })
  },
)

watch(
  [() => search.category, () => search.sort, () => search.filters],
  () => {
    if (syncingFromRoute) return
    const next = buildUrlQuery(1)
    if (JSON.stringify(next) !== JSON.stringify(route.query)) {
      void router.replace({ query: next })
    }
  },
  { deep: true },
)

const page = computed(() => readPage(route.query))
const queryKey = computed(() => JSON.stringify(route.query))

usePageSeo({
  title: () => (search.query.location ? `${search.query.location} konaklama yerleri` : 'Arama sonuçları'),
  description: () =>
    search.query.location
      ? `${search.query.location} bölgesindeki kiralık evler, villalar ve konaklama seçeneklerini haritada karşılaştırın.`
      : 'Yuva ile konum, tarih, fiyat ve olanak filtrelerine göre kiralık konaklama yerlerini arayın.',
})

const { data, status, error, refresh } = await useAsyncData(
  () => `search:${queryKey.value}`,
  async () => {
    const res = await catalog.search(
      { ...search.query, category: search.category, filters: search.filters, sort: search.sort },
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
const pageNumbers = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1))

const heading = computed(() => {
  const n = total.value
  const loc = search.query.location
  return loc ? `${loc} bölgesinde ${n} konaklama yeri` : `${n} konaklama yeri`
})

const sorts: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Önerilen' },
  { key: 'price-asc', label: 'Fiyat: düşükten yükseğe' },
  { key: 'price-desc', label: 'Fiyat: yüksekten düşüğe' },
  { key: 'rating', label: 'En yüksek puan' },
]

function goToPage(p: number): void {
  if (p < 1 || p > totalPages.value || p === page.value) return
  void router.push({ query: buildUrlQuery(p) })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const toggleMobileMap = async (): Promise<void> => {
  mobileMap.value = !mobileMap.value
  await nextTick()
  map.value?.invalidate()
}
</script>

<template>
  <div>
    <div class="z-30 border-b border-line bg-white md:sticky md:top-[88px]">
      <div class="container-page py-2 md:py-3">
        <CategoryBar v-model="search.category" show-filters />
      </div>
    </div>

    <div class="flex">
      <section class="w-full px-6 pt-6 pb-24 md:px-10 lg:w-[58%] xl:pl-20">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 class="font-semibold">{{ loading ? 'Aranıyor…' : heading }}</h1>
          <label class="flex items-center gap-2 text-sm">
            <span class="text-muted">Sırala:</span>
            <select v-model="search.sort" class="rounded-lg border border-line px-3 py-2 font-semibold outline-none focus:border-ink">
              <option v-for="s in sorts" :key="s.key" :value="s.key">{{ s.label }}</option>
            </select>
          </label>
        </div>

        <div v-if="error && !listings.length" class="rounded-xl border border-line p-10 text-center">
          <AppIcon name="TriangleAlert" :size="36" class="mx-auto text-brand" />
          <h2 class="mt-3 text-xl font-semibold">Arama sonuçları yüklenemedi</h2>
          <p class="mt-2 text-muted">{{ error.message || 'Lütfen tekrar deneyin.' }}</p>
          <button type="button" class="btn-outline mt-6" @click="refresh()">Tekrar dene</button>
        </div>

        <template v-else>
          <ListingGrid cols="split" :listings="listings" :loading="loading && !listings.length" :active-id="activeId" @hover="activeId = $event" />

          <div v-if="!loading && !listings.length" class="rounded-xl border border-line p-10 text-center">
            <h2 class="text-xl font-semibold">Tam eşleşme yok</h2>
            <p class="mt-2 text-muted">Arama alanınızı genişletmeyi, tarihleri değiştirmeyi veya bazı filtreleri kaldırmayı deneyin.</p>
            <button type="button" class="btn-outline mt-6" @click="search.resetFilters()">Filtreleri kaldır</button>
          </div>

          <nav v-if="totalPages > 1" aria-label="Sayfalama" class="mt-12 flex items-center justify-center gap-2">
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-ink disabled:opacity-40"
              :disabled="page <= 1"
              aria-label="Önceki sayfa"
              @click="goToPage(page - 1)"
            >
              <AppIcon name="ChevronLeft" :size="16" />
            </button>
            <button
              v-for="p in pageNumbers"
              :key="p"
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition"
              :class="p === page ? 'bg-ink text-white' : 'hover:bg-soft'"
              :aria-current="p === page ? 'page' : undefined"
              @click="goToPage(p)"
            >
              {{ p }}
            </button>
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-ink disabled:opacity-40"
              :disabled="page >= totalPages"
              aria-label="Sonraki sayfa"
              @click="goToPage(page + 1)"
            >
              <AppIcon name="ChevronRight" :size="16" />
            </button>
          </nav>
        </template>
      </section>

      <aside
        class="fixed inset-0 top-[120px] z-20 lg:sticky lg:top-[169px] lg:block lg:h-[calc(100vh-169px)] lg:w-[42%]"
        :class="mobileMap ? 'block' : 'hidden'"
      >
        <ListingsMap ref="map" :listings="listings" :active-id="activeId" @select="activeId = $event" />
      </aside>
    </div>

    <button
      type="button"
      class="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-white shadow-card lg:hidden"
      @click="toggleMobileMap"
    >
      {{ mobileMap ? 'Listeyi göster' : 'Haritayı göster' }}
      <AppIcon :name="mobileMap ? 'List' : 'Map'" :size="16" />
    </button>
  </div>
</template>
