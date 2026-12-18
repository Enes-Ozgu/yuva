<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'

/** MOLECULE — boş liste/sonuç durumu. */
withDefaults(
  defineProps<{
    icon?: string
    title: string
    text?: string
  }>(),
  { icon: 'SearchX' },
)
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-16 text-center">
    <AppIcon v-if="icon" :name="icon" :size="44" :stroke-width="1.4" class="text-muted" />
    <h2 class="mt-4 text-xl font-semibold text-ink">{{ title }}</h2>
    <p v-if="text" class="mt-2 max-w-md text-sm text-muted">{{ text }}</p>
    <div v-if="$slots.default" class="mt-6 flex flex-wrap items-center justify-center gap-3">
      <slot />
    </div>
  </div>
</template>
