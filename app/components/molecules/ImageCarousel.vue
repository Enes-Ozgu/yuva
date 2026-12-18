<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'

const props = withDefaults(defineProps<{ images: string[]; alt: string; aspect?: string; maxDots?: number }>(), {
  aspect: 'aspect-[20/19]',
  maxDots: 5,
})
const index = ref(0)
const loaded = ref<Record<number, boolean>>({})
let touchX = 0

const go = (dir: 1 | -1): void => {
  index.value = Math.min(props.images.length - 1, Math.max(0, index.value + dir))
}
const dotWindow = computed(() => {
  const start = Math.max(0, Math.min(index.value - Math.floor(props.maxDots / 2), props.images.length - props.maxDots))
  return Array.from({ length: Math.min(props.maxDots, props.images.length) }, (_, i) => start + i)
})
const onTouchStart = (e: TouchEvent): void => {
  touchX = e.touches[0]?.clientX ?? 0
}
const onTouchEnd = (e: TouchEvent): void => {
  const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX
  if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
}
</script>

<template>
  <div class="group/carousel relative overflow-hidden rounded-xl bg-soft" :class="aspect" @touchstart.passive="onTouchStart" @touchend="onTouchEnd">
    <div class="flex h-full transition-transform duration-300 ease-out" :style="{ transform: `translateX(-${index * 100}%)` }">
      <img
        v-for="(src, i) in images"
        :key="i"
        :src="Math.abs(i - index) <= 1 ? src : undefined"
        :alt="`${alt} - fotoğraf ${i + 1}`"
        class="h-full w-full shrink-0 object-cover transition-opacity duration-300"
        :class="loaded[i] ? 'opacity-100' : 'opacity-0'"
        loading="lazy"
        draggable="false"
        @load="loaded[i] = true"
      />
    </div>
    <button
      v-show="index > 0"
      class="absolute top-1/2 left-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow transition group-hover/carousel:opacity-100 hover:scale-105 hover:bg-white"
      aria-label="Önceki fotoğraf"
      @click.prevent.stop="go(-1)"
    >
      <AppIcon name="ChevronLeft" :size="16" :stroke-width="2.5" />
    </button>
    <button
      v-show="index < images.length - 1"
      class="absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow transition group-hover/carousel:opacity-100 hover:scale-105 hover:bg-white"
      aria-label="Sonraki fotoğraf"
      @click.prevent.stop="go(1)"
    >
      <AppIcon name="ChevronRight" :size="16" :stroke-width="2.5" />
    </button>
    <div class="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
      <span
        v-for="i in dotWindow"
        :key="i"
        class="rounded-full bg-white transition-all"
        :class="[i === index ? 'opacity-100' : 'opacity-60', Math.abs(i - index) > 1 ? 'h-1 w-1' : 'h-1.5 w-1.5']"
      />
    </div>
    <slot />
  </div>
</template>
