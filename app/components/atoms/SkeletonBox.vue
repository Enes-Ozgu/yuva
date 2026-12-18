<script setup lang="ts">
/** ATOM — iskelet yükleme kutusu. */
withDefaults(
  defineProps<{
    rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  }>(),
  { rounded: 'xl' },
)

const roundedClasses = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
} as const
</script>

<template>
  <div class="animate-pulse bg-line/60" :class="roundedClasses[rounded]" aria-hidden="true" />
</template>
