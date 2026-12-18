<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import PriceText from '~/components/atoms/PriceText.vue'
import type { CartLine } from '#shared/types'

/** MOLECULE — sepetteki tek bir kalem: görsel, başlık, tarih/misafir, fiyat, adet ve sil. */
withDefaults(defineProps<{ line: CartLine; compact?: boolean; disabled?: boolean }>(), { compact: false, disabled: false })
const emit = defineEmits<{ remove: []; guests: [n: number]; navigate: [] }>()
</script>

<template>
  <article class="flex gap-4 py-5" :class="line.problem && 'opacity-90'">
    <NuxtLink :to="line.to" class="shrink-0" @click="emit('navigate')">
      <img :src="line.image" :alt="line.title" class="rounded-xl object-cover" :class="compact ? 'h-20 w-20' : 'h-28 w-28 md:h-32 md:w-40'" />
    </NuxtLink>
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="text-xs font-semibold tracking-wide text-muted uppercase">
            {{ line.item.kind === 'stay' ? 'Konaklama' : 'Deneyim' }} · {{ line.subtitle }}
          </p>
          <NuxtLink :to="line.to" class="line-clamp-2 font-semibold hover:underline" @click="emit('navigate')">{{ line.title }}</NuxtLink>
        </div>
        <button class="rounded-full p-1.5 text-muted hover:bg-soft hover:text-ink disabled:opacity-30" :disabled="disabled" aria-label="Sepetten çıkar" @click="emit('remove')">
          <AppIcon name="Trash2" :size="18" />
        </button>
      </div>
      <p class="mt-1 text-sm text-muted">{{ line.detail }}</p>
      <p v-if="line.problem" class="mt-1 flex items-center gap-1 text-xs text-brand"><AppIcon name="CircleAlert" :size="14" /> {{ line.problem }}</p>
      <div class="mt-auto flex items-center justify-between pt-2">
        <div v-if="!compact" class="flex items-center gap-2 text-sm">
          <span class="text-muted">{{ line.item.kind === 'stay' ? 'Yetişkin' : 'Kişi' }}</span>
          <button
            class="grid h-7 w-7 place-items-center rounded-full border border-[#b0b0b0] disabled:opacity-30"
            :disabled="disabled || (line.item.kind === 'stay' ? line.item.guests.adults : line.item.guests) <= 1"
            aria-label="Azalt"
            @click="emit('guests', (line.item.kind === 'stay' ? line.item.guests.adults : line.item.guests) - 1)"
          >
            <AppIcon name="Minus" :size="14" />
          </button>
          <span class="w-5 text-center">{{ line.item.kind === 'stay' ? line.item.guests.adults : line.item.guests }}</span>
          <button
            class="grid h-7 w-7 place-items-center rounded-full border border-[#b0b0b0] disabled:opacity-30"
            :disabled="disabled"
            aria-label="Artır"
            @click="emit('guests', (line.item.kind === 'stay' ? line.item.guests.adults : line.item.guests) + 1)"
          >
            <AppIcon name="Plus" :size="14" />
          </button>
        </div>
        <span v-else />
        <PriceText :value="line.total" strong />
      </div>
    </div>
  </article>
</template>
