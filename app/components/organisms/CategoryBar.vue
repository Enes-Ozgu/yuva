<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { CATEGORIES } from '~/constants/catalog'
import type { CategoryKey } from '#shared/types'
import { useSearchStore } from '~/stores/search'
import { useUiStore } from '~/stores/ui'

const model = defineModel<CategoryKey | null>({ required: true })
defineProps<{ showFilters?: boolean }>()

const search = useSearchStore()
const ui = useUiStore()
const scroller = ref<HTMLElement | null>(null)
const canLeft = ref(false)
const canRight = ref(true)

const update = (): void => {
  const el = scroller.value
  if (!el) return
  canLeft.value = el.scrollLeft > 4
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}
const scrollBy = (dir: 1 | -1): void => {
  scroller.value?.scrollBy({ left: dir * (scroller.value.clientWidth * 0.7), behavior: 'smooth' })
}
onMounted(update)
</script>

<template>
  <div class="flex items-center gap-6">
    <div class="relative min-w-0 flex-1">
      <button
        v-show="canLeft"
        class="absolute top-1/2 left-0 z-10 hidden -translate-y-1/2 rounded-full border border-line bg-white p-1.5 shadow hover:scale-105 md:block"
        aria-label="Sola kaydır"
        @click="scrollBy(-1)"
      >
        <AppIcon name="ChevronLeft" :size="16" />
      </button>
      <div
        ref="scroller"
        class="hide-scrollbar flex gap-8 overflow-x-auto scroll-smooth"
        :style="{ maskImage: `linear-gradient(to right, ${canLeft ? 'transparent' : '#000'} 0, #000 48px, #000 calc(100% - 48px), ${canRight ? 'transparent' : '#000'} 100%)` }"
        @scroll="update"
      >
        <button
          v-for="c in CATEGORIES"
          :key="c.key"
          class="group flex shrink-0 flex-col items-center gap-2 border-b-2 pt-3 pb-2.5 text-xs font-semibold transition"
          :class="model === c.key ? 'border-ink text-ink' : 'border-transparent text-muted hover:border-line hover:text-ink'"
          :aria-pressed="model === c.key"
          @click="model = model === c.key ? null : c.key"
        >
          <AppIcon :name="c.icon" :size="24" :stroke-width="1.5" />
          <span class="whitespace-nowrap">{{ c.label }}</span>
        </button>
      </div>
      <button
        v-show="canRight"
        class="absolute top-1/2 right-0 z-10 hidden -translate-y-1/2 rounded-full border border-line bg-white p-1.5 shadow hover:scale-105 md:block"
        aria-label="Sağa kaydır"
        @click="scrollBy(1)"
      >
        <AppIcon name="ChevronRight" :size="16" />
      </button>
    </div>

    <template v-if="showFilters">
      <button class="relative flex h-12 shrink-0 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold hover:border-ink hover:bg-soft" @click="ui.open('filters')">
        <AppIcon name="SlidersHorizontal" :size="16" />
        <span class="hidden md:inline">Filtreler</span>
        <span
          v-if="search.activeFilterCount"
          class="absolute -top-2 -right-2 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-white ring-2 ring-white"
        >
          {{ search.activeFilterCount }}
        </span>
      </button>
      <label class="hidden h-12 shrink-0 items-center gap-3 rounded-xl border border-line px-4 text-xs font-semibold xl:flex">
        Vergiler dahil toplam
        <input v-model="search.showTotalPrice" type="checkbox" class="peer sr-only" />
        <span class="relative h-6 w-10 rounded-full bg-[#b0b0b0] transition peer-checked:bg-ink after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
      </label>
    </template>
  </div>
</template>
