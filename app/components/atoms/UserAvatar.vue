<script setup lang="ts">
import { computed } from 'vue'
import { initials } from '#shared/utils/format'

const props = withDefaults(defineProps<{ src?: string; firstName: string; lastName?: string; size?: number; badge?: boolean }>(), {
  size: 40,
  lastName: '',
})
const text = computed(() => initials(props.firstName, props.lastName).slice(0, 1))
</script>

<template>
  <span class="relative inline-block shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
    <img v-if="src" :src="src" :alt="firstName" class="h-full w-full overflow-hidden rounded-full bg-soft object-cover text-[0px]" loading="lazy" />
    <span
      v-else
      class="grid h-full w-full place-items-center rounded-full bg-ink font-semibold text-white"
      :style="{ fontSize: `${size * 0.42}px` }"
    >
      {{ text }}
    </span>
    <span
      v-if="badge"
      class="absolute -right-0.5 -bottom-0.5 grid h-[40%] w-[40%] place-items-center rounded-full bg-brand text-white ring-2 ring-white"
    >
      <svg viewBox="0 0 16 16" class="h-[60%] w-[60%]" fill="currentColor"><path d="m8 1 2 4.5 5 .5-3.8 3.3L12.3 14 8 11.4 3.7 14l1.1-4.7L1 6l5-.5z" /></svg>
    </span>
  </span>
</template>
