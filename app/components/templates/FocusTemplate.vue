<script setup lang="ts">
import GlobalOverlays from './GlobalOverlays.vue'
</script>

<!-- Odak şablonu: header/footer yok, yalnızca içerik + ortak modallar. -->
<template>
  <main class="min-h-screen">
    <slot />
  </main>
  <GlobalOverlays />
</template>
