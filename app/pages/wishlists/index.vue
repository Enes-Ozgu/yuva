<script setup lang="ts">
import { computed } from 'vue'
import { useUserDataStore } from '~/stores/user-data'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

definePageMeta({ name: 'wishlists', requiresAuth: true, compactHeader: true, title: 'Favoriler' })

const data = useUserDataStore()
const covers = (ids: string[]) => ids.slice(0, 3).map((id) => catalog.getListing(id)?.images[0]).filter(Boolean) as string[]
const recent = computed(() => data.recentlyViewed.map((id) => catalog.getListing(id)).filter((l) => !!l))
</script>

<template>
  <div class="container-page py-10">
    <h1 class="mb-8 text-[32px] font-semibold">Favoriler</h1>
    <div class="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 xl:grid-cols-5">
      <RouterLink v-if="recent.length" :to="{ name: 'wishlist', params: { id: 'recent' } }" class="group">
        <div class="grid aspect-square grid-cols-2 grid-rows-2 gap-1 overflow-hidden rounded-xl bg-soft p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          <img v-for="l in recent.slice(0, 4)" :key="l!.id" :src="l!.images[0]" alt="" class="h-full w-full rounded-lg object-cover" />
        </div>
        <div class="mt-3 font-semibold">Son görüntülenenler</div>
        <div class="text-sm text-muted">{{ recent.length }} ilan</div>
      </RouterLink>

      <RouterLink v-for="w in data.wishlists" :key="w.id" :to="{ name: 'wishlist', params: { id: w.id } }" class="group">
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

    <div v-if="!data.wishlists.length && !recent.length" class="max-w-md py-8">
      <h2 class="text-[22px] font-semibold">İlk favori listenizi oluşturun</h2>
      <p class="mt-2 text-muted">Arama yaparken beğendiğiniz yerleri ve deneyimleri kaydetmek için kalp simgesine dokunun.</p>
      <RouterLink to="/" class="mt-6 inline-block rounded-lg bg-ink px-6 py-3 font-semibold text-white">Keşfetmeye başlayın</RouterLink>
    </div>
  </div>
</template>
