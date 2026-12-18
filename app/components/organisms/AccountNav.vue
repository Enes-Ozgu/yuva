<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'

/** ORGANISM — hesap ayarları gezinme menüsü (masaüstünde sol sütun, mobilde yatay kaydırmalı). */
const route = useRoute()

const items = [
  { to: '/account-settings', label: 'Hesap özeti', icon: 'CircleUserRound', exact: true },
  { to: '/account-settings/personal-info', label: 'Kişisel bilgiler', icon: 'IdCard', exact: false },
  { to: '/account-settings/addresses', label: 'Adreslerim', icon: 'MapPin', exact: false },
  { to: '/account-settings/reviews', label: 'Yorumlarım', icon: 'Star', exact: false },
  { to: '/account-settings/login-and-security', label: 'Giriş ve güvenlik', icon: 'Shield', exact: false },
  { to: '/account-settings/preferences', label: 'Genel tercihler', icon: 'SlidersHorizontal', exact: false },
  { to: '/notifications', label: 'Bildirimler', icon: 'Bell', exact: false },
  { to: '/trips', label: 'Seyahatler', icon: 'Luggage', exact: false },
  { to: '/wishlists', label: 'Favoriler', icon: 'Heart', exact: false },
] as const

const isActive = (to: string, exact: boolean): boolean =>
  exact ? route.path === to : route.path === to || route.path.startsWith(`${to}/`)
</script>

<template>
  <nav aria-label="Hesap menüsü">
    <ul class="hide-scrollbar flex gap-2 overflow-x-auto pb-2 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
      <li v-for="item in items" :key="item.to" class="shrink-0">
        <RouterLink
          :to="item.to"
          :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
          class="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition"
          :class="
            isActive(item.to, item.exact)
              ? 'bg-ink text-white'
              : 'text-ink hover:bg-soft'
          "
        >
          <AppIcon :name="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
