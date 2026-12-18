<script setup lang="ts">
const model = defineModel<boolean>({ required: true })
defineProps<{ label?: string }>()
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="label"
    class="relative h-8 w-12 shrink-0 rounded-full transition-colors"
    :class="model ? 'bg-ink' : 'bg-[#b0b0b0]'"
    @click="model = !model"
  >
    <span
      class="absolute top-0.5 left-0.5 grid h-7 w-7 place-items-center rounded-full bg-white shadow transition-transform"
      :class="model ? 'translate-x-4' : ''"
    >
      <svg v-if="model" viewBox="0 0 12 12" class="h-3 w-3"><path d="m2 6 3 3 5-6" fill="none" stroke="#222" stroke-width="2" /></svg>
    </span>
  </button>
</template>
