<script setup lang="ts">
import { formatPrice } from '#shared/utils/format'

/** ATOM — para birimi biçimli fiyat (₺) + isteğe bağlı birim (gece, kişi…). */
defineProps<{ value: number; unit?: string; strong?: boolean }>()
</script>

<template>
  <span>
    <span :class="strong && 'font-semibold'">{{ formatPrice(value) }}</span>
    <span v-if="unit" class="text-muted">&nbsp;/ {{ unit }}</span>
  </span>
</template>
