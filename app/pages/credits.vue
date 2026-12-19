<script setup lang="ts">
import { computed } from 'vue'
import { photoCredits, clearPhotoCache } from '~/services/photos'
import { photosReady } from '~/services/hydratePhotos'
import { useUiStore } from '~/stores/ui'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'credits', compactHeader: true, title: 'Görsel kaynakları' })

usePageSeo({
  title: 'Görsel kaynakları',
  description: 'Yuva ilan ve deneyimlerinde kullanılan özgür lisanslı görsellerin yazar ve lisans bilgileri.',
})

const ui = useUiStore()
const items = computed(() => [...photoCredits.values()].sort((a, b) => a.title.localeCompare(b.title, 'tr')))
const refresh = (): void => {
  clearPhotoCache()
  ui.toast('Görsel önbelleği temizlendi, sayfa yenileniyor…')
  setTimeout(() => location.reload(), 600)
}
</script>

<template>
  <div class="container-narrow py-12">
    <h1 class="text-[32px] font-semibold">Görsel kaynakları</h1>
    <p class="mt-2 max-w-2xl text-muted">
      İlan ve deneyim fotoğrafları, ilgili konumda çekilmiş özgür lisanslı görsellerdir ve
      <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer" class="underline">Wikimedia Commons</a>
      üzerinden çalışma anında alınır. Her görselin yazarı ve lisansı aşağıda listelenmiştir.
    </p>
    <button class="btn-outline mt-6 text-sm" @click="refresh">Görselleri yeniden yükle</button>

    <p v-if="!photosReady && !items.length" class="mt-10 text-muted">Görseller yükleniyor…</p>
    <ul class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="p in items" :key="p.src" class="flex min-w-0 gap-3 rounded-xl border border-line p-3">
        <img :src="p.src" :alt="p.title" class="h-16 w-24 shrink-0 rounded-lg object-cover" loading="lazy" />
        <div class="min-w-0 text-sm">
          <a :href="p.page" target="_blank" rel="noopener noreferrer" class="line-clamp-2 font-semibold hover:underline">{{ p.title }}</a>
          <div class="truncate text-muted">{{ p.author }}</div>
          <div class="text-xs text-muted">{{ p.license }}</div>
        </div>
      </li>
    </ul>
  </div>
</template>
