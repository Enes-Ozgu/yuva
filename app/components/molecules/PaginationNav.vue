<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'

/** MOLECULE — sayfalama çubuğu (aria-current destekli). */
const props = withDefaults(
  defineProps<{
    page: number
    totalPages: number
    ariaLabel?: string
  }>(),
  { ariaLabel: 'Sayfalama' },
)

const emit = defineEmits<{ change: [page: number] }>()

const pages = computed(() => Array.from({ length: Math.max(0, props.totalPages) }, (_, i) => i + 1))

function go(target: number): void {
  if (target < 1 || target > props.totalPages || target === props.page) return
  emit('change', target)
}
</script>

<template>
  <nav v-if="totalPages > 1" :aria-label="ariaLabel" class="flex items-center justify-center gap-2">
    <button
      type="button"
      class="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-40"
      :disabled="page <= 1"
      aria-label="Önceki sayfa"
      @click="go(page - 1)"
    >
      <AppIcon name="ChevronLeft" :size="16" />
    </button>
    <button
      v-for="p in pages"
      :key="p"
      type="button"
      class="grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition"
      :class="p === page ? 'bg-ink text-white' : 'hover:bg-soft'"
      :aria-current="p === page ? 'page' : undefined"
      @click="go(p)"
    >
      {{ p }}
    </button>
    <button
      type="button"
      class="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-40"
      :disabled="page >= totalPages"
      aria-label="Sonraki sayfa"
      @click="go(page + 1)"
    >
      <AppIcon name="ChevronRight" :size="16" />
    </button>
  </nav>
</template>
