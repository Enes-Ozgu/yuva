<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'

export type StepItem = string | { key: string; label: string }

/** MOLECULE — çok adımlı akış göstergesi (ör. ödeme / rezervasyon adımları). */
const props = defineProps<{
  steps: readonly StepItem[]
  /** 0 tabanlı aktif adım indeksi */
  current: number
}>()

const normalized = computed(() =>
  props.steps.map((s, idx) => (typeof s === 'string' ? { key: `${idx}-${s}`, label: s } : s)),
)
</script>

<template>
  <nav aria-label="Adımlar" class="flex items-center">
    <ol class="flex items-center gap-2 sm:gap-3">
      <li
        v-for="(step, idx) in normalized"
        :key="step.key"
        class="flex items-center gap-2 text-xs sm:text-sm"
        :aria-current="idx === current ? 'step' : undefined"
      >
        <span
          class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold transition"
          :class="
            idx < current
              ? 'bg-emerald-600 text-white'
              : idx === current
                ? 'bg-ink text-white'
                : 'border border-line text-muted'
          "
        >
          <AppIcon v-if="idx < current" name="CircleCheck" :size="14" />
          <span v-else>{{ idx + 1 }}</span>
        </span>
        <span
          class="hidden whitespace-nowrap sm:inline"
          :class="idx === current ? 'font-semibold text-ink' : 'text-muted'"
        >
          {{ step.label }}
        </span>
        <span
          v-if="idx < normalized.length - 1"
          class="h-px w-4 bg-line sm:w-8"
          aria-hidden="true"
        />
      </li>
    </ol>
  </nav>
</template>
