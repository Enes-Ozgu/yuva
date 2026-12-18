<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

const route = useRoute()
const DEFAULT_TITLE = 'Yuva | Kiralık tatil yerleri, kulübeler, sahil evleri ve daha fazlası'
useHead({ title: computed(() => (route.meta.title ? `${route.meta.title} - Yuva` : DEFAULT_TITLE)) })

/** İlan sayfaları arasında geçişte sayfa yeniden oluşturulsun (galeri, takvim vb. sıfırlansın). */
const pageKey = (r: RouteLocationNormalizedLoaded): string => (r.name === 'listing' ? r.path : String(r.name))
</script>

<template>
  <NuxtLayout>
    <NuxtPage :page-key="pageKey" />
  </NuxtLayout>
</template>
