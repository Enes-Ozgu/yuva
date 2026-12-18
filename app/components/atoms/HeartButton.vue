<script setup lang="ts">
/** ATOM — favori kalp düğmesi (saf sunum bileşeni, store/router bilmez). */
withDefaults(
  defineProps<{
    saved: boolean
    variant?: 'overlay' | 'inline'
    disabled?: boolean
  }>(),
  { variant: 'overlay', disabled: false },
)
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    v-if="variant === 'overlay'"
    type="button"
    class="grid h-8 w-8 place-items-center transition active:scale-90 disabled:opacity-50"
    :disabled="disabled"
    :aria-label="saved ? 'Favorilerden kaldır' : 'Favorilere ekle'"
    :aria-pressed="saved"
    @click.prevent.stop="emit('toggle')"
  >
    <svg
      viewBox="0 0 32 32"
      class="h-6 w-6 drop-shadow"
      :class="saved ? 'fill-brand' : 'fill-black/50'"
      stroke="#fff"
      stroke-width="2"
      aria-hidden="true"
    >
      <path d="M16 28c7-4.73 14-10 14-17a6.98 6.98 0 0 0-7-7c-1.8 0-3.58.68-4.95 2.05L16 8.1l-2.05-2.05a6.98 6.98 0 0 0-9.9 0A6.98 6.98 0 0 0 2 11c0 7 7 12.27 14 17z" />
    </svg>
  </button>
  <button
    v-else
    type="button"
    class="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold underline hover:bg-soft disabled:opacity-50"
    :disabled="disabled"
    :aria-pressed="saved"
    @click="emit('toggle')"
  >
    <svg
      viewBox="0 0 32 32"
      class="h-4 w-4"
      :class="saved ? 'fill-brand stroke-brand' : 'fill-none stroke-ink'"
      stroke-width="3"
      aria-hidden="true"
    >
      <path d="M16 28c7-4.73 14-10 14-17a6.98 6.98 0 0 0-7-7c-1.8 0-3.58.68-4.95 2.05L16 8.1l-2.05-2.05a6.98 6.98 0 0 0-9.9 0A6.98 6.98 0 0 0 2 11c0 7 7 12.27 14 17z" />
    </svg>
    {{ saved ? 'Kaydedildi' : 'Kaydet' }}
  </button>
</template>
