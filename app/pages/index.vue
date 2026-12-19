<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CategoryBar from '~/components/organisms/CategoryBar.vue'
import ListingGrid from '~/components/organisms/ListingGrid.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useSearchStore } from '~/stores/search'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'
import { CATEGORIES } from '~/constants/catalog'
import type { CategoryKey, Listing } from '#shared/types'

definePageMeta({ name: 'home' })

const PAGE = 20
const route = useRoute()
const router = useRouter()
const search = useSearchStore()
const catalog = useCatalogStore()

const category = computed<CategoryKey | null>({
  get: () => (route.query.category as CategoryKey | undefined) ?? null,
  set: (v) => void router.replace({ query: v ? { category: v } : {} }),
})

const categoryLabel = computed(() =>
  category.value ? (CATEGORIES.find((c) => c.key === category.value)?.label ?? null) : null,
)

usePageSeo({
  title: () =>
    categoryLabel.value
      ? `${categoryLabel.value} konaklama yerleri`
      : 'Yuva | Kiralık tatil yerleri, kulübeler, sahil evleri ve daha fazlası',
  description: () =>
    categoryLabel.value
      ? `${categoryLabel.value} kategorisindeki kiralık evler, villalar ve benzersiz tatil yerlerini Yuva ile keşfedin.`
      : 'Türkiye ve dünyanın dört bir yanında kiralık tatil evleri, kulübeler, sahil evleri ve benzersiz konaklama yerlerini keşfedin.',
})

const filterKey = computed(() => JSON.stringify({ category: category.value, filters: search.filters }))

const { data, status, error, refresh } = await useAsyncData(
  () => `home:${filterKey.value}`,
  async () => {
    const res = await catalog.search(
      { category: category.value, filters: search.filters },
      { page: 1, limit: PAGE },
    )
    return { ids: res.items.map((l) => l.id), meta: res.meta }
  },
)

const extraIds = ref<string[]>([])
const currentPage = ref(1)
const loadingMore = ref(false)
const loadMoreError = ref<string | null>(null)

watch(filterKey, () => {
  extraIds.value = []
  currentPage.value = 1
  loadMoreError.value = null
})

const allIds = computed(() => [...(data.value?.ids ?? []), ...extraIds.value])
const shown = computed<Listing[]>(() =>
  allIds.value.map((id) => catalog.getListing(id)).filter((l): l is Listing => !!l),
)
const totalPages = computed(() => data.value?.meta.totalPages ?? 1)
const hasMore = computed(() => currentPage.value < totalPages.value)
const loading = computed(() => status.value === 'pending')

async function loadMore(): Promise<void> {
  if (loadingMore.value || !hasMore.value) return
  loadingMore.value = true
  loadMoreError.value = null
  const nextPage = currentPage.value + 1
  try {
    const res = await catalog.search(
      { category: category.value, filters: search.filters },
      { page: nextPage, limit: PAGE },
    )
    extraIds.value = [...extraIds.value, ...res.items.map((l) => l.id)]
    currentPage.value = nextPage
  } catch (e) {
    loadMoreError.value = e instanceof Error ? e.message : 'Daha fazla ilan yüklenemedi.'
  } finally {
    loadingMore.value = false
  }
}

/** The floating map button must not cover footer links: hide it once the footer is on screen. */
const footerVisible = ref(false)
let observer: IntersectionObserver | null = null
onMounted(() => {
  const footer = document.querySelector('footer')
  if (!footer) return
  observer = new IntersectionObserver(([entry]) => (footerVisible.value = !!entry?.isIntersecting), { rootMargin: '0px 0px -40px 0px' })
  observer.observe(footer)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div>
    <h1 class="sr-only">Yuva'da konaklama yerlerini keşfedin</h1>
    <div class="z-30 bg-white md:sticky md:top-[88px]">
      <div class="container-page pt-2 md:pt-4">
        <CategoryBar v-model="category" show-filters />
      </div>
    </div>
    <div class="container-page pt-6 pb-16">
      <div v-if="error && !shown.length" class="py-24 text-center">
        <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
        <h2 class="mt-4 text-xl font-semibold">İlanlar yüklenemedi</h2>
        <p class="mt-1 text-muted">{{ error.message || 'Lütfen bağlantınızı kontrol edip tekrar deneyin.' }}</p>
        <button type="button" class="btn-outline mt-6" @click="refresh()">Tekrar dene</button>
      </div>

      <template v-else>
        <ListingGrid :listings="shown" :loading="loading && !shown.length" />
        <div v-if="!loading && !shown.length" class="py-24 text-center">
          <AppIcon name="SearchX" :size="40" class="mx-auto text-muted" />
          <h2 class="mt-4 text-xl font-semibold">Eşleşen sonuç yok</h2>
          <p class="mt-1 text-muted">Filtrelerinizi değiştirmeyi veya kaldırmayı deneyin.</p>
          <button type="button" class="btn-outline mt-6" @click="search.resetFilters(); category = null">Tüm filtreleri kaldır</button>
        </div>
        <div v-if="hasMore" class="mt-14 text-center">
          <h2 class="mb-4 text-lg font-semibold">Keşfetmeye devam edin</h2>
          <p v-if="loadMoreError" class="mb-3 text-sm text-brand">{{ loadMoreError }}</p>
          <button
            type="button"
            class="rounded-lg bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black disabled:opacity-50"
            :disabled="loadingMore"
            @click="loadMore"
          >
            {{ loadingMore ? 'Yükleniyor…' : 'Daha fazla göster' }}
          </button>
        </div>
      </template>
    </div>
    <RouterLink
      v-show="!footerVisible"
      :to="{ name: 'search', query: category ? { category } : {} }"
      class="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-white shadow-card transition hover:scale-105 md:bottom-12"
    >
      Haritayı göster <AppIcon name="Map" :size="16" />
    </RouterLink>
  </div>
</template>
