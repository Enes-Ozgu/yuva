<script setup lang="ts">
import { ref } from 'vue'

/** MOLECULE — 1–5 arası klavye erişilebilir yıldız puanı seçici. */
const model = defineModel<number>({ default: 0 })

const props = withDefaults(
  defineProps<{
    max?: number
    label?: string
    disabled?: boolean
  }>(),
  { max: 5, label: 'Puan verin', disabled: false },
)

const hovered = ref<number | null>(null)
const buttons = ref<HTMLButtonElement[]>([])

function select(value: number): void {
  if (props.disabled) return
  model.value = Math.max(1, Math.min(props.max, value))
}

function onKeydown(e: KeyboardEvent, current: number): void {
  if (props.disabled) return
  let next: number | null = null
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(props.max, (model.value || current) + 1)
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, (model.value || current) - 1)
  else if (e.key === 'Home') next = 1
  else if (e.key === 'End') next = props.max
  if (next !== null) {
    e.preventDefault()
    select(next)
    buttons.value[next - 1]?.focus()
  }
}

const activeValue = (star: number): boolean => (hovered.value ?? model.value) >= star
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="inline-flex items-center gap-1"
    @mouseleave="hovered = null"
  >
    <button
      v-for="star in max"
      :key="star"
      :ref="(el) => { if (el) buttons[star - 1] = el as HTMLButtonElement }"
      type="button"
      role="radio"
      :aria-checked="model === star"
      :aria-label="`${star} yıldız`"
      :tabindex="model === star || (model === 0 && star === 1) ? 0 : -1"
      :disabled="disabled"
      class="rounded p-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-40"
      @click="select(star)"
      @mouseenter="hovered = star"
      @keydown="onKeydown($event, star)"
    >
      <svg viewBox="0 0 24 24" class="h-6 w-6" aria-hidden="true">
        <path
          d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"
          :class="activeValue(star) ? 'fill-brand stroke-brand' : 'fill-none stroke-muted'"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>
</template>
