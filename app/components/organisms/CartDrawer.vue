<script setup lang="ts">
import { watch } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import PriceText from '~/components/atoms/PriceText.vue'
import CartItemRow from '~/components/molecules/CartItemRow.vue'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/** ORGANISM — sağdan açılan mini sepet. `cart.drawerOpen` ile kontrol edilir. */
const cart = useCartStore()
const ui = useUiStore()
const close = (): void => {
  cart.drawerOpen = false
}
onKeyStroke('Escape', close)
// Sayfa değişince çekmece kapansın.
const route = useRoute()
watch(() => route.fullPath, close)

const remove = (id: string): void => {
  if (!cart.ready) return
  cart.remove(id)
  ui.toast('Sepetten çıkarıldı')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="cart.drawerOpen" class="fixed inset-0 z-[60] bg-black/40" @click="close" />
    </Transition>
    <Transition name="drawer">
      <aside
        v-if="cart.drawerOpen"
        class="fixed top-0 right-0 bottom-0 z-[61] flex w-full max-w-[440px] flex-col bg-white shadow-2xl"
        role="dialog"
        aria-label="Sepet"
      >
        <header class="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 class="text-lg font-semibold">Sepetiniz <span class="text-muted">({{ cart.count }})</span></h2>
          <button class="rounded-full p-2 hover:bg-soft" aria-label="Kapat" @click="close"><AppIcon name="X" :size="18" /></button>
        </header>

        <div v-if="cart.isEmpty" class="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <AppIcon name="ShoppingBag" :size="40" :stroke-width="1.2" class="text-muted" />
          <p class="font-semibold">Sepetiniz boş</p>
          <p class="text-sm text-muted">Beğendiğiniz konaklamaları ve deneyimleri sepete ekleyip tek seferde rezerve edin.</p>
          <BaseButton variant="outline" class="mt-2" @click="close(); $router.push('/')">Keşfetmeye başlayın</BaseButton>
        </div>

        <div v-else class="flex-1 divide-y divide-line overflow-y-auto px-6">
          <CartItemRow v-for="l in cart.lines" :key="l.item.id" :line="l" compact :disabled="!cart.ready" @remove="remove(l.item.id)" @navigate="close" />
        </div>

        <footer v-if="!cart.isEmpty" class="border-t border-line px-6 py-5">
          <div class="mb-4 flex justify-between font-semibold"><span>Toplam</span><PriceText :value="cart.total" /></div>
          <NuxtLink to="/cart" class="btn-brand w-full" @click="close">Sepete git</NuxtLink>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.3s cubic-bezier(0.2, 0, 0, 1);
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateX(100%);
}
</style>
