<script setup lang="ts">
import { computed, useId } from 'vue'

/** ATOM — salt okunur yıldız puanı (yarım yıldız destekli, inline SVG). */
const props = withDefaults(
  defineProps<{
    rating: number
    max?: number
    size?: number
    showValue?: boolean
  }>(),
  { max: 5, size: 14, showValue: false },
)

const uid = useId()
const clamped = computed(() => Math.max(0, Math.min(props.max, props.rating)))
const stars = computed(() =>
  Array.from({ length: props.max }, (_, idx) => {
    const diff = clamped.value - idx
    if (diff >= 0.75) return 'full' as const
    if (diff >= 0.25) return 'half' as const
    return 'empty' as const
  }),
)
const formatted = computed(() => clamped.value.toFixed(1).replace('.', ','))
const label = computed(() => `${props.max} üzerinden ${formatted.value} puan`)
</script>

<template>
  <span class="inline-flex items-center gap-0.5 text-ink" role="img" :aria-label="label">
    <svg
      v-for="(state, i) in stars"
      :key="i"
      :width="size"
      :height="size"
      viewBox="0 0 24 24"
      class="shrink-0"
      aria-hidden="true"
    >
      <defs v-if="state === 'half'">
        <linearGradient :id="`${uid}-half-${i}`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="50%" stop-color="currentColor" />
          <stop offset="50%" stop-color="transparent" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"
        :fill="state === 'full' ? 'currentColor' : state === 'half' ? `url(#${uid}-half-${i})` : 'none'"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
    </svg>
    <span v-if="showValue" class="ml-1 text-sm font-semibold">{{ formatted }}</span>
  </span>
</template>
