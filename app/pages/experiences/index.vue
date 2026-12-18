<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { themedPhoto } from '~/services/hydratePhotos'
import { PLACEHOLDER } from '~/services/photos'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAsync } from '~/composables/useAsync'
import { api } from '~/services/api'
import { formatPrice, formatRating } from '#shared/utils/format'

definePageMeta({ name: 'experiences', title: 'Deneyimler' })

const { data, loading, run } = useAsync(() => api.experiences())
const hero = ref(PLACEHOLDER)
onMounted(async () => {
  void run()
  hero.value = (await themedPhoto(['hot air balloons Cappadocia sunrise'])) ?? PLACEHOLDER
})

const route = useRoute()
const cat = ref<string | null>(null)
const city = computed(() => (typeof route.query.city === 'string' ? route.query.city : null))
const categories = computed(() => [...new Set((data.value ?? []).map((e) => e.category))])
const items = computed(() => (data.value ?? []).filter((e) => (!cat.value || e.category === cat.value) && (!city.value || e.city === city.value)))
</script>

<template>
  <div class="container-page pt-8 pb-16">
    <section class="relative mb-12 overflow-hidden rounded-3xl bg-ink text-white">
      <img :src="hero" alt="Kapadokya üzerinde sıcak hava balonları" class="absolute inset-0 h-full w-full object-cover opacity-50" />
      <div class="relative max-w-xl p-10 md:p-16">
        <h1 class="text-4xl font-bold md:text-5xl">Yerel uzmanlarla benzersiz etkinlikler</h1>
        <p class="mt-4 text-lg text-white/90">Yemek atölyelerinden balon turlarına — konaklamanızı bir deneyime dönüştürün.</p>
      </div>
    </section>

    <div class="hide-scrollbar mb-8 flex gap-3 overflow-x-auto">
      <button class="chip" :class="!cat && 'chip-active'" @click="cat = null">Tümü</button>
      <button v-for="c in categories" :key="c" class="chip shrink-0" :class="cat === c && 'chip-active'" @click="cat = c">{{ c }}</button>
    </div>

    <div class="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
      <template v-if="loading && !data">
        <div v-for="i in 8" :key="i" class="aspect-[4/5] animate-pulse rounded-xl bg-line/60" />
      </template>
      <RouterLink v-for="e in items" v-else :key="e.id" :to="{ name: 'experience', params: { id: e.id } }" class="group">
        <div class="relative aspect-[4/5] overflow-hidden rounded-xl bg-soft">
          <img :src="e.image" :alt="e.title" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
          <span class="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">{{ e.category }}</span>
        </div>
        <div class="mt-3 text-[15px]">
          <div class="flex items-center gap-1 text-sm">
            <AppIcon name="Star" :size="12" class="fill-ink" /> {{ formatRating(e.rating) }}
            <span class="text-muted">({{ e.reviewsCount }}) · {{ e.city }}</span>
          </div>
          <h3 class="mt-1 line-clamp-2">{{ e.title }}</h3>
          <p class="mt-1 text-sm text-muted">{{ e.durationHours }} saat · Ev sahibi: {{ e.hostName }}</p>
          <p class="mt-1"><b>{{ formatPrice(e.price) }}</b>'den başlayan / kişi</p>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
