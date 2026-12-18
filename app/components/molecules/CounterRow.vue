<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'

const model = defineModel<number>({ required: true })
withDefaults(defineProps<{ label: string; hint?: string; min?: number; max?: number; anyLabel?: boolean }>(), {
  min: 0,
  max: 16,
})
</script>

<template>
  <div class="flex items-center justify-between py-4">
    <div>
      <div class="font-semibold">{{ label }}</div>
      <div v-if="hint" class="text-sm text-muted">{{ hint }}</div>
    </div>
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="grid h-8 w-8 place-items-center rounded-full border border-[#b0b0b0] text-muted transition hover:border-ink hover:text-ink disabled:border-line disabled:text-line"
        :disabled="model <= min"
        :aria-label="`${label} azalt`"
        @click="model = model - 1"
      >
        <AppIcon name="Minus" :size="14" :stroke-width="2.5" />
      </button>
      <span class="w-7 text-center tabular-nums" aria-live="polite">{{ anyLabel && model === 0 ? 'Fark etmez' : model }}</span>
      <button
        type="button"
        class="grid h-8 w-8 place-items-center rounded-full border border-[#b0b0b0] text-muted transition hover:border-ink hover:text-ink disabled:border-line disabled:text-line"
        :disabled="model >= max"
        :aria-label="`${label} artır`"
        @click="model = model + 1"
      >
        <AppIcon name="Plus" :size="14" :stroke-width="2.5" />
      </button>
    </div>
  </div>
</template>
