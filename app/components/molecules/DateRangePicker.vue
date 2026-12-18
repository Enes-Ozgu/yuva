<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { formatMonth, isBetween, monthGrid, overlaps, today, weekdayLabels, nightsBetween } from '#shared/utils/date'
import type { DateRange } from '#shared/types'

const checkIn = defineModel<string | null>('checkIn', { required: true })
const checkOut = defineModel<string | null>('checkOut', { required: true })

const props = withDefaults(
  defineProps<{ months?: 1 | 2; blocked?: DateRange[]; minNights?: number }>(),
  { months: 2, blocked: () => [], minNights: 1 },
)

const now = new Date()
const cursor = ref(new Date(now.getFullYear(), now.getMonth(), 1))
const hover = ref<string | null>(null)
const todayIso = today()
const weekdays = weekdayLabels()

const visibleMonths = computed(() =>
  Array.from({ length: props.months }, (_, i) => {
    const d = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + i, 1)
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: formatMonth(d), cells: monthGrid(d.getFullYear(), d.getMonth()) }
  }),
)

const canPrev = computed(() => cursor.value > new Date(now.getFullYear(), now.getMonth(), 1))
const shift = (n: number): void => {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + n, 1)
}

const isBlockedNight = (d: string): boolean => props.blocked.some((r) => d >= r.start && d < r.end)

const isDisabled = (d: string): boolean => {
  if (d < todayIso) return true
  if (checkIn.value && !checkOut.value) {
    // selecting checkout: disallow crossing a booked range or < minNights
    if (d <= checkIn.value) return isBlockedNight(d)
    if (nightsBetween(checkIn.value, d) < props.minNights) return true
    return overlaps(checkIn.value, d, props.blocked)
  }
  return isBlockedNight(d)
}

function select(d: string): void {
  if (isDisabled(d)) return
  if (!checkIn.value || checkOut.value || d <= checkIn.value) {
    checkIn.value = d
    checkOut.value = null
    return
  }
  checkOut.value = d
}

const stateOf = (d: string) => {
  const end = checkOut.value ?? (checkIn.value && hover.value && hover.value > checkIn.value ? hover.value : null)
  return {
    start: d === checkIn.value,
    end: d === checkOut.value,
    inRange: !!checkIn.value && !!end && isBetween(d, checkIn.value, end),
    preview: !checkOut.value && d === end,
  }
}

const clear = (): void => {
  checkIn.value = null
  checkOut.value = null
}

defineExpose({ clear })
const minNightsHint = computed(() => (checkIn.value && !checkOut.value && props.minNights > 1 ? `En az ${props.minNights} gece` : ''))
</script>

<template>
  <div class="select-none">
    <div class="relative grid gap-8" :class="months === 2 ? 'md:grid-cols-2' : ''">
      <button
        class="absolute top-0 left-0 rounded-full p-1.5 hover:bg-soft disabled:opacity-30"
        :disabled="!canPrev"
        aria-label="Önceki ay"
        @click="shift(-1)"
      >
        <AppIcon name="ChevronLeft" :size="18" />
      </button>
      <button class="absolute top-0 right-0 rounded-full p-1.5 hover:bg-soft" aria-label="Sonraki ay" @click="shift(1)">
        <AppIcon name="ChevronRight" :size="18" />
      </button>

      <div v-for="(m, mi) in visibleMonths" :key="m.key" :class="mi > 0 ? 'hidden md:block' : ''">
        <div class="mb-4 text-center font-semibold capitalize">{{ m.label }}</div>
        <div class="grid grid-cols-7 text-center text-xs font-semibold text-muted">
          <span v-for="w in weekdays" :key="w" class="py-2">{{ w }}</span>
        </div>
        <div class="grid grid-cols-7" @mouseleave="hover = null">
          <template v-for="(d, i) in m.cells" :key="d ?? `pad-${i}`">
            <span v-if="!d" />
            <div
              v-else
              class="relative aspect-square"
              :class="{
                'bg-soft': stateOf(d).inRange,
                'rounded-l-full bg-soft': stateOf(d).start && (checkOut || hover),
                'rounded-r-full bg-soft': stateOf(d).end || stateOf(d).preview,
              }"
            >
              <button
                type="button"
                class="h-full w-full rounded-full text-sm font-semibold transition"
                :class="[
                  isDisabled(d) ? 'cursor-not-allowed text-[#b0b0b0] line-through decoration-1' : 'hover:ring-1 hover:ring-ink',
                  stateOf(d).start || stateOf(d).end ? 'bg-ink text-white' : '',
                ]"
                :disabled="isDisabled(d)"
                :aria-pressed="stateOf(d).start || stateOf(d).end"
                :aria-label="d"
                @click="select(d)"
                @mouseenter="hover = d"
              >
                {{ Number(d.slice(8)) }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
    <p v-if="minNightsHint" class="mt-3 text-sm text-muted">{{ minNightsHint }}</p>
  </div>
</template>
