<script setup lang="ts">
import GlobalOverlays from '~/components/organisms/GlobalOverlays.vue'
</script>

<!-- Odak layout'u: header/footer olmadan tam ekran akışlar (ör. ilan oluşturma sihirbazı). -->
<template>
  <main class="min-h-screen">
    <slot />
  </main>
  <GlobalOverlays />
</template>
