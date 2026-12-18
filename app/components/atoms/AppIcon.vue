<script setup lang="ts">
import { computed } from 'vue'
import { ICONS, type IconName } from './icons'

const props = withDefaults(defineProps<{ name: IconName | string; size?: number; strokeWidth?: number }>(), {
  size: 24,
  strokeWidth: 1.75,
})

const cmp = computed(() => ICONS[props.name as IconName] ?? ICONS.Circle)
</script>

<template>
  <component :is="cmp" :size="size" :stroke-width="strokeWidth" aria-hidden="true" />
</template>
