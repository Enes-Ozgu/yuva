<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useWindowScroll } from '@vueuse/core'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthStore } from '~/stores/auth'
import { useUserDataStore } from '~/stores/user-data'
import { useCartStore } from '~/stores/cart'

const route = useRoute()
const auth = useAuthStore()
const data = useUserDataStore()
const cart = useCartStore()
const { y } = useWindowScroll()
const hidden = ref(false)
watch(y, (v, old) => (hidden.value = v > old && v > 120))

const items = computed(() =>
  auth.isLoggedIn
    ? [
        { to: '/', label: 'Keşfedin', icon: 'Search', match: ['home', 'search'] },
        { to: '/wishlists', label: 'Favoriler', icon: 'Heart', match: ['wishlists', 'wishlist'] },
        { to: '/cart', label: 'Sepet', icon: 'ShoppingBag', match: ['cart'], badge: cart.count > 0 },
        { to: '/trips', label: 'Seyahatler', icon: 'Tent', match: ['trips', 'trip'] },
        { to: '/inbox', label: 'Mesajlar', icon: 'MessageSquare', match: ['inbox'], badge: data.unreadCount > 0 },
        { to: '/account-settings', label: 'Profil', icon: 'CircleUserRound', match: ['account'] },
      ]
    : [
        { to: '/', label: 'Keşfedin', icon: 'Search', match: ['home', 'search'] },
        { to: '/wishlists', label: 'Favoriler', icon: 'Heart', match: ['wishlists'] },
        { to: '/cart', label: 'Sepet', icon: 'ShoppingBag', match: ['cart'], badge: cart.count > 0 },
        { to: '/login', label: 'Giriş yapın', icon: 'CircleUserRound', match: ['login'] },
      ],
)
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 flex h-16 justify-center gap-2 border-t border-line bg-white transition-transform md:hidden"
    :class="hidden ? 'translate-y-full' : ''"
    aria-label="Mobil gezinme"
  >
    <RouterLink
      v-for="i in items"
      :key="i.to"
      :to="i.to"
      class="relative flex w-16 flex-col items-center justify-center gap-1 text-[10px]"
      :class="i.match.includes(String(route.name)) ? 'font-semibold text-brand' : 'text-muted'"
    >
      <AppIcon :name="i.icon" :size="24" :stroke-width="i.match.includes(String(route.name)) ? 2.2 : 1.6" />
      {{ i.label }}
      <span v-if="'badge' in i && i.badge" class="absolute top-2 right-4 h-2 w-2 rounded-full bg-brand" />
    </RouterLink>
  </nav>
</template>
