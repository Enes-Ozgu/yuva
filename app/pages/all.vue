<script setup lang="ts">
import { computed } from 'vue'
import ListingTile from '~/components/organisms/ListingTile.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { formatPrice } from '#shared/utils/format'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'
import { api } from '~/services/api'
import type { Experience, Listing, Service } from '#shared/types'

definePageMeta({ name: 'all', title: 'Hepsi' })

usePageSeo({
  title: 'Tüm evler, deneyimler ve hizmetler',
  description: 'Popüler şehirlerdeki kiralık evleri, yerel deneyimleri ve konaklama hizmetlerini tek sayfada keşfedin.',
})

const catalog = useCatalogStore()

const { data, status, error, refresh } = await useAsyncData('all-catalog', async () => {
  const [ls, exps, svcs] = await Promise.all([api.listings(), api.experiences(), api.services()])
  return {
    listingIds: catalog.upsertListings(ls).map((l) => l.id),
    experienceIds: catalog.upsertExperiences(exps).map((e) => e.id),
    serviceIds: catalog.upsertServices(svcs).map((s) => s.id),
  }
})

const loading = computed(() => status.value === 'pending')
const listings = computed<Listing[]>(() =>
  (data.value?.listingIds ?? []).map((id) => catalog.getListing(id)).filter((l): l is Listing => !!l),
)
const experiences = computed<Experience[]>(() =>
  (data.value?.experienceIds ?? []).map((id) => catalog.getExperience(id)).filter((e): e is Experience => !!e),
)
const services = computed<Service[]>(() =>
  (data.value?.serviceIds ?? [])
    .map((id) => catalog.services.find((s) => s.id === id))
    .filter((s): s is Service => !!s),
)

const rows = computed(() =>
  catalog.cities
    .slice(0, 6)
    .map((c) => ({ city: c.city, items: listings.value.filter((l) => l.city === c.city) }))
    .filter((r) => r.items.length > 0),
)
const isEmpty = computed(() => !rows.value.length && !experiences.value.length && !services.value.length)
</script>

<template>
  <div class="container-page space-y-12 pt-8 pb-16">
    <h1 class="sr-only">Tüm evler, deneyimler ve hizmetler</h1>
    <div v-if="error && isEmpty" class="py-24 text-center">
      <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
      <h2 class="mt-4 text-xl font-semibold">Katalog yüklenemedi</h2>
      <p class="mt-1 text-muted">{{ error.message || 'Lütfen tekrar deneyin.' }}</p>
      <button type="button" class="btn-outline mt-6" @click="refresh()">Tekrar dene</button>
    </div>

    <div v-else-if="loading && isEmpty" class="space-y-10 animate-pulse">
      <div v-for="s in 3" :key="s">
        <div class="mb-4 h-7 w-64 rounded bg-line/60" />
        <div class="flex gap-4 overflow-hidden">
          <div v-for="i in 5" :key="i" class="w-[220px] shrink-0">
            <div class="aspect-square rounded-2xl bg-line/60" />
            <div class="mt-2 h-4 w-3/4 rounded bg-line/60" />
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="isEmpty" class="py-24 text-center">
      <h2 class="text-xl font-semibold">Şu an gösterilecek içerik yok</h2>
      <RouterLink to="/" class="btn-outline mt-6">Ana sayfaya dön</RouterLink>
    </div>

    <template v-else>
      <section v-for="r in rows.slice(0, 2)" :key="r.city">
        <RouterLink :to="{ name: 'search', query: { location: r.city } }" class="mb-4 inline-block text-[22px] font-semibold hover:underline">
          {{ r.city }} bölgesindeki popüler evler ›
        </RouterLink>
        <div class="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
          <div v-for="l in r.items" :key="l.id" class="w-[220px] shrink-0 snap-start"><ListingTile :listing="l" /></div>
        </div>
      </section>
      <section v-if="experiences.length">
        <RouterLink to="/experiences" class="mb-4 inline-block text-[22px] font-semibold hover:underline">Popüler deneyimler ›</RouterLink>
        <div class="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
          <RouterLink v-for="e in experiences" :key="e.id" :to="{ name: 'experience', params: { id: e.id } }" class="w-[220px] shrink-0 snap-start">
            <img :src="e.image" :alt="e.title" class="aspect-square w-full rounded-2xl object-cover" />
            <p class="mt-2 line-clamp-2 text-sm font-semibold">{{ e.title }}</p>
            <p class="text-sm text-muted">{{ formatPrice(e.price) }} / kişi</p>
          </RouterLink>
        </div>
      </section>
      <section v-if="services.length">
        <RouterLink to="/services" class="mb-4 inline-block text-[22px] font-semibold hover:underline">Hizmetler ›</RouterLink>
        <div class="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
          <RouterLink v-for="s in services" :key="s.id" to="/services" class="w-[220px] shrink-0 snap-start">
            <img :src="s.image" :alt="s.title" class="aspect-square w-full rounded-2xl object-cover" />
            <p class="mt-2 line-clamp-2 text-sm font-semibold">{{ s.title }}</p>
            <p class="text-sm text-muted">{{ formatPrice(s.price) }} / {{ s.unit }}</p>
          </RouterLink>
        </div>
      </section>
    </template>
  </div>
</template>
