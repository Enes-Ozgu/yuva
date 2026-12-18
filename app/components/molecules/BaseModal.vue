<script lang="ts">
let openModalCount = 0
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'

const props = withDefaults(
  defineProps<{ open: boolean; title?: string; size?: 'sm' | 'md' | 'lg' | 'xl'; fullOnMobile?: boolean }>(),
  { size: 'md', fullOnMobile: true },
)
const emit = defineEmits<{ close: [] }>()

const widths = { sm: 'md:max-w-[420px]', md: 'md:max-w-[568px]', lg: 'md:max-w-[780px]', xl: 'md:max-w-[1032px]' }

const onKey = (e: KeyboardEvent): void => {
  if (e.key === 'Escape') emit('close')
}

let mounted = false
let locked = false

function lock(): void {
  if (locked || !mounted) return
  locked = true
  openModalCount++
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKey)
}

function unlock(): void {
  if (!locked) return
  locked = false
  openModalCount = Math.max(0, openModalCount - 1)
  if (openModalCount === 0) {
    document.body.style.overflow = ''
  }
  window.removeEventListener('keydown', onKey)
}

onMounted(() => {
  mounted = true
  if (props.open) lock()
})

watch(
  () => props.open,
  (v) => {
    if (!mounted) return
    if (v) lock()
    else unlock()
  },
)

onBeforeUnmount(() => {
  unlock()
  mounted = false
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 md:items-center md:p-6"
        @mousedown.self="emit('close')"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          class="flex w-full flex-col overflow-hidden bg-white shadow-2xl md:max-h-[90vh] md:rounded-xl"
          :class="[widths[size], fullOnMobile ? 'h-[100dvh] md:h-auto' : 'max-h-[90vh] rounded-t-xl']"
        >
          <header class="relative flex min-h-16 shrink-0 items-center justify-center border-b border-line px-6">
            <button class="absolute left-4 rounded-full p-2 hover:bg-soft" aria-label="Kapat" @click="emit('close')">
              <AppIcon name="X" :size="18" :stroke-width="2.5" />
            </button>
            <h2 class="font-bold">{{ title }}</h2>
          </header>
          <div class="flex-1 overflow-y-auto">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="shrink-0 border-t border-line px-6 py-4">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
