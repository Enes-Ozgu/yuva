<script setup lang="ts">
import { computed } from 'vue'
import ListingCard from '~/components/molecules/ListingCard.vue'
import { formatPrice } from '#shared/utils/format'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

definePageMeta({ name: 'all', title: 'Hepsi' })

const rows = computed(() =>
  catalog.cities.slice(0, 6).map((c) => ({ city: c.city, items: catalog.listings.filter((l) => l.city === c.city) })),
)
</script>

<template>
  <div class="container-page space-y-12 pt-8 pb-16">
    <section v-for="r in rows.slice(0, 2)" :key="r.city">
      <RouterLink :to="{ name: 'search', query: { location: r.city } }" class="mb-4 inline-block text-[22px] font-semibold hover:underline">{{ r.city }} bölgesindeki popüler evler ›</RouterLink>
      <div class="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
        <div v-for="l in r.items" :key="l.id" class="w-[220px] shrink-0 snap-start"><ListingCard :listing="l" /></div>
      </div>
    </section>
    <section>
      <RouterLink to="/experiences" class="mb-4 inline-block text-[22px] font-semibold hover:underline">Popüler deneyimler ›</RouterLink>
      <div class="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
        <RouterLink v-for="e in catalog.experiences" :key="e.id" :to="{ name: 'experience', params: { id: e.id } }" class="w-[220px] shrink-0 snap-start">
          <img :src="e.image" :alt="e.title" class="aspect-square w-full rounded-2xl object-cover" />
          <p class="mt-2 line-clamp-2 text-sm font-semibold">{{ e.title }}</p>
          <p class="text-sm text-muted">{{ formatPrice(e.price) }} / kişi</p>
        </RouterLink>
      </div>
    </section>
    <section>
      <RouterLink to="/services" class="mb-4 inline-block text-[22px] font-semibold hover:underline">Hizmetler ›</RouterLink>
      <div class="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
        <RouterLink v-for="s in catalog.services" :key="s.id" to="/services" class="w-[220px] shrink-0 snap-start">
          <img :src="s.image" :alt="s.title" class="aspect-square w-full rounded-2xl object-cover" />
          <p class="mt-2 line-clamp-2 text-sm font-semibold">{{ s.title }}</p>
          <p class="text-sm text-muted">{{ formatPrice(s.price) }} / {{ s.unit }}</p>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
