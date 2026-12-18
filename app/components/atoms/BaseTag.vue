<script setup lang="ts">
/** ATOM — küçük etiket / durum rozeti. */
withDefaults(
  defineProps<{
    variant?: 'default' | 'brand' | 'success' | 'warning' | 'dark'
    size?: 'sm' | 'md'
  }>(),
  { variant: 'default', size: 'sm' },
)

const variantClasses = {
  default: 'bg-soft text-ink ring-1 ring-line',
  brand: 'bg-brand/10 text-brand',
  success: 'bg-emerald-50 text-emerald-800',
  warning: 'bg-amber-50 text-amber-800',
  dark: 'bg-ink text-white',
} as const

const sizeClasses = {
  sm: 'px-2.5 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
} as const
</script>

<template>
  <span class="inline-flex items-center gap-1 rounded-full font-semibold" :class="[variantClasses[variant], sizeClasses[size]]">
    <slot />
  </span>
</template>
