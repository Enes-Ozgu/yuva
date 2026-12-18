<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import { useCartStore } from '~/stores/cart'

/** MOLECULE — header'daki sepet ikonu + adet rozeti. Tıklayınca sepet çekmecesini açar. */
const cart = useCartStore()
</script>

<template>
  <button
    class="relative grid h-12 w-12 place-items-center rounded-full transition hover:bg-soft"
    aria-label="Sepeti aç"
    @click="cart.drawerOpen = true"
  >
    <AppIcon name="ShoppingBag" :size="20" />
    <BaseBadge :count="cart.count" class="absolute -top-0.5 -right-0.5" />
  </button>
</template>
