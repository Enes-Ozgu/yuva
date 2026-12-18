<script setup lang="ts">
import AppHeader from '~/components/organisms/AppHeader.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import MobileNav from '~/components/organisms/MobileNav.vue'
import GlobalOverlays from './GlobalOverlays.vue'
import { useCatalogStore } from '~/stores/catalog'

const route = useRoute()
const catalog = useCatalogStore()
</script>

<!--
  Ana şablon (atomic design → template): header + sayfa içeriği + footer + mobil alt menü.
  Sayfa, definePageMeta ile hideFooter / hideMobileNav / compactHeader ayarlarını verir.
-->
<template>
  <AppHeader />
  <div v-if="catalog.error" class="mx-auto max-w-3xl px-6 py-3 text-sm text-brand">
    Veriler yerel API'den alınamadı: {{ catalog.error }}
  </div>
  <main class="min-h-[60vh]">
    <slot />
  </main>
  <AppFooter v-if="!route.meta.hideFooter" />
  <MobileNav v-if="!route.meta.hideMobileNav" />
  <GlobalOverlays />
</template>
