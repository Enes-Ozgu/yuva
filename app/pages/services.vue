<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { photoPool } from '~/services/photos'
import { formatPrice, formatRating } from '#shared/utils/format'
import { useUiStore } from '~/stores/ui'
import { useAuthStore } from '~/stores/auth'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

definePageMeta({ name: 'services', title: 'Hizmetler' })

const ui = useUiStore()
const auth = useAuthStore()
const cat = ref<string | null>(null)
const cats = [...new Set(catalog.services.map((s) => s.category))]
const items = computed(() => catalog.services.filter((s) => !cat.value || s.category === cat.value))

onMounted(() => {
  catalog.services.forEach(async (s, i) => {
    const pool = await photoPool([s.query])
    const p = pool[i % Math.max(1, pool.length)] ?? pool[0]
    if (p) s.image = p.src
  })
})
const request = (title: string): void =>
  ui.requireAuth(auth.isLoggedIn, () => ui.toast(`"${title}" için talebiniz iletildi (demo).`, 'success'))
</script>

<template>
  <div class="container-page pt-8 pb-16">
    <h1 class="text-[26px] font-semibold">Konaklamanızı özel kılan hizmetler</h1>
    <p class="mt-1 text-muted">Şefler, fotoğrafçılar ve uzmanlar kaldığınız yere gelsin.</p>
    <div class="hide-scrollbar my-6 flex gap-3 overflow-x-auto">
      <button class="chip shrink-0" :class="!cat && 'chip-active'" @click="cat = null">Tümü</button>
      <button v-for="c in cats" :key="c" class="chip shrink-0" :class="cat === c && 'chip-active'" @click="cat = c">{{ c }}</button>
    </div>
    <div class="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      <article v-for="s in items" :key="s.id" class="group">
        <div class="relative aspect-square overflow-hidden rounded-2xl bg-soft">
          <img :src="s.image" :alt="s.title" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
          <span class="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[13px] font-semibold shadow">{{ s.category }}</span>
        </div>
        <h3 class="mt-3 font-semibold">{{ s.title }}</h3>
        <p class="text-sm text-muted">{{ s.city }} · {{ s.provider }}</p>
        <p class="mt-0.5 text-sm text-muted">
          {{ formatPrice(s.price) }} / {{ s.unit }} · <AppIcon name="Star" :size="11" class="inline fill-muted" /> {{ formatRating(s.rating) }}
        </p>
        <button class="btn-outline mt-3 w-full py-2! text-sm" @click="request(s.title)">Talep gönder</button>
      </article>
    </div>
  </div>
</template>
