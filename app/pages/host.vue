<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { themedPhoto } from '~/services/hydratePhotos'
import { PLACEHOLDER } from '~/services/photos'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { formatPrice } from '#shared/utils/format'
import { usePageSeo } from '~/composables/usePageSeo'
import { api } from '~/services/api'

definePageMeta({ name: 'host-landing', compactHeader: true, title: 'Ev sahibi olun' })

usePageSeo({
  title: 'Ev sahibi olun',
  description: 'Evinizi Yuva\'ya taşıyın, şehrinize göre tahmini kazancınızı hesaplayın ve kolayca ilan verin.',
})

const { data: cityPrices, error, refresh } = await useAsyncData('host-city-prices', async () => {
  const ls = await api.listings()
  const map = new Map<string, { sum: number; count: number }>()
  for (const l of ls) {
    const entry = map.get(l.city) ?? { sum: 0, count: 0 }
    entry.sum += l.pricePerNight
    entry.count += 1
    map.set(l.city, entry)
  }
  return Array.from(map.entries()).map(([name, { sum, count }]) => ({
    city: name,
    avgNight: Math.round(sum / Math.max(1, count)),
  }))
})

const cities = computed(() => (cityPrices.value ?? []).map((c) => c.city))
const city = ref(cities.value[0] ?? 'İstanbul')
watch(cities, (list) => {
  if (list.length && !list.includes(city.value)) city.value = list[0] ?? 'İstanbul'
})
const nights = ref(7)
const avgNight = computed(() => cityPrices.value?.find((c) => c.city === city.value)?.avgNight ?? 0)
const estimate = computed(() => Math.round(avgNight.value * nights.value))

const faqs = [
  ['Yerim Yuva için uygun mu?', 'Daireler, evler, odalar ve benzersiz mekanlar dahil hemen her tür alan ilan edilebilir.'],
  ['Misafir ağırlamak zorunda mıyım?', 'Hayır. Takviminizi siz kontrol edersiniz; uygun olmadığınız tarihleri kapatabilirsiniz.'],
  ['Yuva\'nın ev sahiplerinden aldığı ücretler nedir?', 'Bu demoda varsayımsal olarak her rezervasyondan %3 hizmet bedeli kesilir.'],
  ['Misafirlerle nasıl iletişim kurarım?', 'Uygulama içi mesajlaşma ile rezervasyon öncesi ve sonrasında iletişimde kalırsınız.'],
]
const open = ref<number | null>(0)
const hero = ref(PLACEHOLDER)
onMounted(async () => {
  hero.value = (await themedPhoto(['holiday villa terrace sea'])) ?? PLACEHOLDER
})
</script>

<template>
  <div>
    <section class="container-narrow grid items-center gap-12 py-16 md:grid-cols-2">
      <div class="text-center md:text-left">
        <h1 class="text-5xl leading-tight font-bold">
          Yerinizi Yuva'ya taşıyın.<br /><span class="text-brand">Kazanmaya başlayın.</span>
        </h1>
        <template v-if="error && !cities.length">
          <p class="mt-6 text-muted">Şehir fiyat verileri yüklenemedi.</p>
          <button type="button" class="btn-outline mt-4" @click="refresh()">Tekrar dene</button>
        </template>
        <template v-else>
          <p class="mt-6 text-lg">
            <b>{{ city }}</b> bölgesinde <b>{{ nights }} gece</b> için tahmini kazanç
          </p>
          <p class="mt-2 text-6xl font-bold">{{ formatPrice(estimate) }}</p>
          <label class="mx-auto mt-8 block max-w-sm md:mx-0">
            <input v-model.number="nights" type="range" min="1" max="30" class="w-full accent-ink" aria-label="Gece sayısı" />
            <span class="text-sm text-muted">Ortalama {{ formatPrice(avgNight) }} gecelik fiyatla</span>
          </label>
          <select v-if="cities.length" v-model="city" class="mt-6 rounded-full border border-line px-6 py-3 font-semibold outline-none">
            <option v-for="c in cities" :key="c">{{ c }}</option>
          </select>
        </template>
      </div>
      <div class="overflow-hidden rounded-3xl">
        <img :src="hero" alt="Tatil evi terası" class="aspect-square w-full object-cover" />
      </div>
    </section>

    <section class="container-narrow py-16">
      <h2 class="mb-10 text-center text-4xl font-bold">Yuva Kurulumu ile kolayca ilan verin</h2>
      <div class="grid gap-8 md:grid-cols-3">
        <div v-for="(s, i) in [
          ['House', 'Yerinizi tanıtın', 'Konum, misafir sayısı ve temel bilgiler.'],
          ['Camera', 'Öne çıkmasını sağlayın', 'Fotoğraf, başlık ve açıklama ekleyin.'],
          ['Rocket', 'Bitirin ve yayınlayın', 'Fiyat belirleyin ve ilanınızı yayınlayın.'],
        ]" :key="i" class="rounded-2xl bg-soft p-8">
          <AppIcon :name="s[0]!" :size="36" :stroke-width="1.3" />
          <h3 class="mt-6 text-lg font-semibold">{{ i + 1 }}. {{ s[1] }}</h3>
          <p class="mt-2 text-muted">{{ s[2] }}</p>
        </div>
      </div>
      <div class="mt-12 text-center">
        <RouterLink to="/become-a-host" class="btn-brand gap-2"><AppIcon name="Plus" :size="18" /> Yuva Kurulumu</RouterLink>
      </div>
    </section>

    <section class="container-narrow max-w-[760px]! py-16">
      <h2 class="mb-8 text-4xl font-bold">Sıkça sorulan sorular</h2>
      <div class="divide-y divide-line border-y border-line">
        <div v-for="([q, a], i) in faqs" :key="q">
          <button type="button" class="flex w-full items-center justify-between py-6 text-left text-lg font-semibold" :aria-expanded="open === i" @click="open = open === i ? null : i">
            {{ q }} <AppIcon :name="open === i ? 'ChevronUp' : 'ChevronDown'" :size="20" />
          </button>
          <p v-if="open === i" class="pb-6 text-muted">{{ a }}</p>
        </div>
      </div>
    </section>
  </div>
</template>
