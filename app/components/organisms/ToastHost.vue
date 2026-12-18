<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import AppIcon from '~/components/atoms/AppIcon.vue'

/** ORGANISM — ekranın köşesinde geçici bildirimleri (toast) gösterir. */
const ui = useUiStore()
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed bottom-20 left-1/2 z-[200] flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-8 md:left-8 md:translate-x-0 md:items-start">
      <TransitionGroup name="fade">
        <div
          v-for="t in ui.toasts"
          :key="t.id"
          role="status"
          class="pointer-events-auto flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium shadow-card ring-1 ring-black/5"
        >
          <AppIcon
            :name="t.kind === 'success' ? 'CircleCheck' : t.kind === 'error' ? 'CircleAlert' : 'Info'"
            :size="18"
            :class="t.kind === 'success' ? 'text-emerald-600' : t.kind === 'error' ? 'text-brand' : 'text-ink'"
          />
          {{ t.message }}
          <button type="button" class="rounded-full p-1 hover:bg-soft" aria-label="Kapat" @click="ui.dismiss(t.id)">
            <AppIcon name="X" :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
