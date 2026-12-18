<script setup lang="ts">
import Logo from '~/components/atoms/Logo.vue'
import GlobalOverlays from '~/components/organisms/GlobalOverlays.vue'
</script>

<!-- Ödeme / rezervasyon layout'u: logo + StepIndicator için steps slot'u, footer yok. -->
<template>
  <div class="flex min-h-screen flex-col bg-white">
    <header class="sticky top-0 z-40 border-b border-line bg-white">
      <div class="container-narrow flex h-20 items-center justify-between gap-4">
        <RouterLink to="/" class="flex items-center" aria-label="Yuva ana sayfa">
          <Logo />
        </RouterLink>
        <div v-if="$slots.steps">
          <slot name="steps" />
        </div>
      </div>
    </header>
    <main class="flex-1">
      <slot />
    </main>
    <GlobalOverlays />
  </div>
</template>
