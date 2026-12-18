<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CategoryBar from '~/components/organisms/CategoryBar.vue'
import ListingGrid from '~/components/organisms/ListingGrid.vue'
import ListingsMap from '~/components/organisms/ListingsMap.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useSearchStore } from '~/stores/search'
import { useAsync } from '~/composables/useAsync'
import { useCatalogStore } from '~/stores/catalog'
import type { SortKey } from '#shared/types'

definePageMeta({ name: 'search', hideFooter: true, title: 'Arama sonuçları' })

const route = useRoute()
const search = useSearchStore()
const catalog = useCatalogStore()
const activeId = ref<string | null>(null)
const mobileMap = ref(false)
const map = ref<InstanceType<typeof ListingsMap> | null>(null)

watch(() => route.query, (q) => search.hydrateFromRoute(q), { immediate: true })

const { data, loading, run } = useAsync(() =>
  catalog.search({ ...search.query, category: search.category, filters: search.filters, sort: search.sort }).then((r) => r.items),
)
watch([() => route.query, () => search.filters, () => search.sort], run, { immediate: true, deep: true })

const listings = computed(() => data.value ?? [])
const heading = computed(() => {
  const n = listings.value.length
  const loc = search.query.location
  return loc ? `${loc} bölgesinde ${n} konaklama yeri` : `${n} konaklama yeri`
})

const sorts: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Önerilen' },
  { key: 'price-asc', label: 'Fiyat: düşükten yükseğe' },
  { key: 'price-desc', label: 'Fiyat: yüksekten düşüğe' },
  { key: 'rating', label: 'En yüksek puan' },
]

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

        <ListingGrid cols="split" :listings="listings" :loading="loading && !data" :active-id="activeId" @hover="activeId = $event" />

        <div v-if="!loading && data && !listings.length" class="rounded-xl border border-line p-10 text-center">
          <h2 class="text-xl font-semibold">Tam eşleşme yok</h2>
          <p class="mt-2 text-muted">Arama alanınızı genişletmeyi, tarihleri değiştirmeyi veya bazı filtreleri kaldırmayı deneyin.</p>
          <button class="btn-outline mt-6" @click="search.resetFilters()">Filtreleri kaldır</button>
        </div>
      </section>

      <aside
        class="fixed inset-0 top-[120px] z-20 lg:sticky lg:top-[169px] lg:block lg:h-[calc(100vh-169px)] lg:w-[42%]"
        :class="mobileMap ? 'block' : 'hidden'"
      >
        <ListingsMap ref="map" :listings="listings" :active-id="activeId" @select="activeId = $event" />
      </aside>
    </div>

    <button
      class="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-white shadow-card lg:hidden"
      @click="toggleMobileMap"
    >
      {{ mobileMap ? 'Listeyi göster' : 'Haritayı göster' }}
      <AppIcon :name="mobileMap ? 'List' : 'Map'" :size="16" />
    </button>
  </div>
</template>
