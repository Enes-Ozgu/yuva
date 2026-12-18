<script setup lang="ts">
import AppHeader from '~/components/organisms/AppHeader.vue'
import ApiErrorBanner from '~/components/organisms/ApiErrorBanner.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import MobileNav from '~/components/organisms/MobileNav.vue'
import GlobalOverlays from '~/components/organisms/GlobalOverlays.vue'

const route = useRoute()
</script>

<!-- Ana layout: header, API hata bandı, sayfa içeriği, footer, mobil alt menü ve ortak modallar. -->
<template>
  <AppHeader />
  <ApiErrorBanner />
  <main class="min-h-[60vh]">
    <slot />
  </main>
  <AppFooter v-if="!route.meta.hideFooter" />
  <MobileNav v-if="!route.meta.hideMobileNav" />
  <GlobalOverlays />
</template>
