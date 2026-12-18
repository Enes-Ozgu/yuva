<script setup lang="ts">
import Logo from '~/components/atoms/Logo.vue'
import GlobalOverlays from '~/components/organisms/GlobalOverlays.vue'
</script>

<!-- Kimlik doğrulama layout'u: yalın üst logo ve ortalanmış kart. -->
<template>
  <div class="flex min-h-screen flex-col bg-soft">
    <header class="flex h-20 items-center justify-center border-b border-line bg-white px-6">
      <RouterLink to="/" class="flex items-center" aria-label="Yuva ana sayfa">
        <Logo />
      </RouterLink>
    </header>
    <main class="flex flex-1 items-center justify-center px-4 py-10">
      <div class="w-full max-w-[568px] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <slot />
      </div>
    </main>
    <GlobalOverlays />
  </div>
</template>
