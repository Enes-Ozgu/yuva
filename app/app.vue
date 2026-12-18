<script setup lang="ts">
import type { RouteLocationNormalizedLoaded } from 'vue-router'

const route = useRoute()
const DEFAULT_TITLE = 'Yuva | Kiralık tatil yerleri, kulübeler, sahil evleri ve daha fazlası'

useHead({
  title: () => (route.meta.title ? String(route.meta.title) : DEFAULT_TITLE),
  titleTemplate: (title) => {
    if (!title) return DEFAULT_TITLE
    return title.includes('Yuva') ? title : `${title} - Yuva`
  },
})

/** İlan sayfaları arasında geçişte sayfa yeniden oluşturulsun (galeri, takvim vb. sıfırlansın). */
const pageKey = (r: RouteLocationNormalizedLoaded): string => (r.name === 'listing' ? r.path : String(r.name))
</script>

<template>
  <NuxtLayout>
    <NuxtPage :page-key="pageKey" />
  </NuxtLayout>
</template>
