<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CategoryBar from '~/components/organisms/CategoryBar.vue'
import ListingGrid from '~/components/organisms/ListingGrid.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useSearchStore } from '~/stores/search'
import { useAsync } from '~/composables/useAsync'
import { useCatalogStore } from '~/stores/catalog'
import type { CategoryKey } from '#shared/types'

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

const { data, loading, run } = useAsync(() =>
  catalog.search({ category: category.value, filters: search.filters }).then((r) => r.items),
)
watch([category, () => search.filters], run, { immediate: true, deep: true })

const visible = ref(PAGE)
watch(category, () => (visible.value = PAGE))
const shown = computed(() => (data.value ?? []).slice(0, visible.value))
const hasMore = computed(() => (data.value?.length ?? 0) > visible.value)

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
    <div class="z-30 bg-white md:sticky md:top-[88px]">
      <div class="container-page pt-2 md:pt-4">
        <CategoryBar v-model="category" show-filters />
      </div>
    </div>
    <div class="container-page pt-6 pb-16">
      <ListingGrid :listings="shown" :loading="loading && !data" />
      <div v-if="!loading && data && !data.length" class="py-24 text-center">
        <AppIcon name="SearchX" :size="40" class="mx-auto text-muted" />
        <h2 class="mt-4 text-xl font-semibold">Eşleşen sonuç yok</h2>
        <p class="mt-1 text-muted">Filtrelerinizi değiştirmeyi veya kaldırmayı deneyin.</p>
        <button class="btn-outline mt-6" @click="search.resetFilters(); category = null">Tüm filtreleri kaldır</button>
      </div>
      <div v-if="hasMore" class="mt-14 text-center">
        <h2 class="mb-4 text-lg font-semibold">Keşfetmeye devam edin</h2>
        <button class="rounded-lg bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black" @click="visible += PAGE">Daha fazla göster</button>
      </div>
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
