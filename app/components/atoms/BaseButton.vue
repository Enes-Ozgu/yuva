<script setup lang="ts">
/** ATOM — tüm butonların ortak görünümü (brand / outline / ghost / dark) ve yükleniyor durumu. */
withDefaults(
  defineProps<{
    variant?: 'brand' | 'outline' | 'ghost' | 'dark'
    type?: 'button' | 'submit'
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'brand', type: 'button', loading: false, disabled: false, block: false },
)
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      {
        brand: 'btn-brand',
        outline: 'btn-outline',
        ghost: 'btn-ghost',
        dark: 'inline-flex items-center justify-center rounded-lg bg-ink px-5 py-3 font-semibold text-white transition hover:bg-black active:scale-[0.98] disabled:opacity-40',
      }[variant],
      block && 'w-full',
      'gap-2',
    ]"
  >
    <span v-if="loading" class="h-5 w-5 animate-spin rounded-full border-2 border-current/40 border-t-current" />
    <slot v-else />
  </button>
</template>
