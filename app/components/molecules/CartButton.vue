<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'

/** MOLECULE — header'daki sepet ikonu + adet rozeti (store bilmez). */
defineProps<{ count: number }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <button
    type="button"
    class="relative grid h-12 w-12 place-items-center rounded-full transition hover:bg-soft"
    aria-label="Sepeti aç"
    @click="emit('open')"
  >
    <AppIcon name="ShoppingBag" :size="20" />
    <BaseBadge :count="count" class="absolute -top-0.5 -right-0.5" />
  </button>
</template>
