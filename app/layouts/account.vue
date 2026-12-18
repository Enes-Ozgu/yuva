<script setup lang="ts">
import AppHeader from '~/components/organisms/AppHeader.vue'
import ApiErrorBanner from '~/components/organisms/ApiErrorBanner.vue'
import AccountNav from '~/components/organisms/AccountNav.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import MobileNav from '~/components/organisms/MobileNav.vue'
import GlobalOverlays from '~/components/organisms/GlobalOverlays.vue'

const route = useRoute()
</script>

<!-- Hesap layout'u: masaüstünde sol menü, mobilde yatay kaydırmalı menü. -->
<template>
  <AppHeader />
  <ApiErrorBanner />
  <div class="container-narrow min-h-[60vh] py-8 md:py-12">
    <div class="flex flex-col gap-8 md:flex-row md:items-start md:gap-12">
      <aside class="md:sticky md:top-28 md:w-60 md:shrink-0">
        <AccountNav />
      </aside>
      <main class="min-w-0 flex-1">
        <slot />
      </main>
    </div>
  </div>
  <AppFooter v-if="!route.meta.hideFooter" />
  <MobileNav v-if="!route.meta.hideMobileNav" />
  <GlobalOverlays />
</template>
