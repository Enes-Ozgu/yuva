<script setup lang="ts">
/** ATOM — yükleniyor göstergesi. */
withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    label?: string
  }>(),
  { size: 'md', label: 'Yükleniyor' },
)

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-9 w-9 border-[3px]',
} as const
</script>

<template>
  <span role="status" class="inline-flex items-center justify-center">
    <span
      class="animate-spin rounded-full border-current/30 border-t-current"
      :class="sizeClasses[size]"
      aria-hidden="true"
    />
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
