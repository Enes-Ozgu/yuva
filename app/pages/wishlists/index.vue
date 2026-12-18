<script setup lang="ts">
import { computed } from 'vue'
import { useFavoritesStore } from '~/stores/favorites'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'

const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

definePageMeta({ name: 'wishlists', middleware: 'auth', compactHeader: true, title: 'Favoriler' })

const favorites = useFavoritesStore()
const covers = (ids: string[]) => ids.slice(0, 3).map((id) => catalog.getListing(id)?.images[0]).filter(Boolean) as string[]
const recent = computed(() => favorites.recentlyViewed.map((id) => catalog.getListing(id)).filter((l) => !!l))
</script>

<template>
  <div class="container-page py-10">
    <h1 class="mb-8 text-[32px] font-semibold">Favoriler</h1>
    <div v-if="catalogError && !catalogReady" class="py-16 text-center">
      <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
      <h2 class="mt-4 text-xl font-semibold">Favoriler yüklenemedi</h2>
      <p class="mt-1 text-muted">{{ catalogError }}</p>
      <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
    </div>
    <div v-else-if="!catalogReady" class="grid grid-cols-2 gap-6 animate-pulse md:grid-cols-3 xl:grid-cols-5">
      <div v-for="i in 5" :key="i" class="aspect-square rounded-xl bg-line/60" />
    </div>
    <template v-else>
    <div class="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 xl:grid-cols-5">
      <RouterLink v-if="recent.length" :to="{ name: 'wishlist', params: { id: 'recent' } }" class="group">
        <div class="grid aspect-square grid-cols-2 grid-rows-2 gap-1 overflow-hidden rounded-xl bg-soft p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          <img v-for="l in recent.slice(0, 4)" :key="l!.id" :src="l!.images[0]" alt="" class="h-full w-full rounded-lg object-cover" />
        </div>
        <div class="mt-3 font-semibold">Son görüntülenenler</div>
        <div class="text-sm text-muted">{{ recent.length }} ilan</div>
      </RouterLink>

      <RouterLink v-for="w in favorites.wishlists" :key="w.id" :to="{ name: 'wishlist', params: { id: w.id } }" class="group">
        <div class="grid aspect-square grid-cols-[2fr_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-xl bg-soft shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          <template v-if="covers(w.listingIds).length">
            <img v-for="(c, i) in covers(w.listingIds)" :key="c" :src="c" alt="" class="h-full w-full object-cover" :class="i === 0 ? 'row-span-2' : ''" />
          </template>
          <div v-else class="col-span-2 row-span-2 grid place-items-center text-muted"><AppIcon name="Heart" :size="40" /></div>
        </div>
        <div class="mt-3 font-semibold">{{ w.name }}</div>
        <div class="text-sm text-muted">{{ w.listingIds.length }} kayıtlı</div>
      </RouterLink>
    </div>

    <div v-if="!favorites.wishlists.length && !recent.length" class="max-w-md py-8">
      <h2 class="text-[22px] font-semibold">İlk favori listenizi oluşturun</h2>
      <p class="mt-2 text-muted">Arama yaparken beğendiğiniz yerleri ve deneyimleri kaydetmek için kalp simgesine dokunun.</p>
      <RouterLink to="/" class="mt-6 inline-block rounded-lg bg-ink px-6 py-3 font-semibold text-white">Keşfetmeye başlayın</RouterLink>
    </div>
    </template>
  </div>
</template>
