<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useInboxStore } from '~/stores/inbox'
import { useClickOutside } from '~/composables/useClickOutside'

/** ORGANISM — kullanıcı avatarı ve hesap açılır menüsü. */
const auth = useAuthStore()
const ui = useUiStore()
const inbox = useInboxStore()
const router = useRouter()
const open = ref(false)
const root = ref<HTMLElement | null>(null)
useClickOutside(root, () => (open.value = false))

const go = (to: string): void => {
  open.value = false
  void router.push(to)
}
const openAuth = (): void => {
  open.value = false
  ui.open('auth')
}
const logout = async (): Promise<void> => {
  open.value = false
  await auth.logout()
  ui.toast('Çıkış yapıldı')
  void router.push('/')
}
</script>

<template>
  <div ref="root" class="relative">
    <div class="flex items-center gap-2">
      <button
        v-if="auth.user"
        type="button"
        class="relative hidden h-12 w-12 place-items-center rounded-full bg-[#f2f2f2] transition hover:bg-[#e8e8e8] md:grid"
        aria-label="Profil"
        @click="go('/account-settings')"
      >
        <UserAvatar :src="auth.user.avatar" :first-name="auth.user.firstName" :size="32" />
      </button>
      <button
        type="button"
        class="relative grid h-12 w-12 place-items-center rounded-full bg-[#f2f2f2] transition hover:bg-[#e8e8e8]"
        :aria-expanded="open"
        aria-label="Kullanıcı menüsü"
        @click="open = !open"
      >
        <AppIcon name="Menu" :size="20" :stroke-width="2.2" />
        <span
          v-if="auth.user && inbox.unreadCount"
          class="absolute top-0 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white ring-2 ring-white"
        >
          {{ inbox.unreadCount }}
        </span>
      </button>
    </div>

    <Transition name="fade">
      <div v-if="open" class="absolute top-[calc(100%+8px)] right-0 z-50 w-60 overflow-hidden rounded-xl bg-white py-2 shadow-card ring-1 ring-black/5" role="menu">
        <template v-if="!auth.isLoggedIn">
          <button type="button" class="menu-item font-semibold" @click="openAuth">Kaydol</button>
          <button type="button" class="menu-item" @click="openAuth">Giriş yap</button>
          <hr class="my-2 border-line" />
          <button type="button" class="menu-item" @click="go('/kampanyalar')">Kampanyalar</button>
          <button type="button" class="menu-item" @click="go('/host')">Evinizi Yuva'ya taşıyın</button>
          <button type="button" class="menu-item" @click="go('/help')">Yardım Merkezi</button>
        </template>
        <template v-else>
          <button type="button" class="menu-item font-semibold" @click="go('/inbox')">
            Mesajlar
            <span v-if="inbox.unreadCount" class="ml-auto h-2 w-2 rounded-full bg-brand" />
          </button>
          <button type="button" class="menu-item font-semibold" @click="go('/notifications')">Bildirimler</button>
          <button type="button" class="menu-item font-semibold" @click="go('/trips')">Seyahatler</button>
          <button type="button" class="menu-item font-semibold" @click="go('/wishlists')">Favoriler</button>
          <hr class="my-2 border-line" />
          <button type="button" class="menu-item" @click="go('/kampanyalar')">Kampanyalar</button>
          <button type="button" class="menu-item" @click="go('/host')">Evinizi Yuva'ya taşıyın</button>
          <button type="button" class="menu-item" @click="go('/account-settings')">Hesap</button>
          <hr class="my-2 border-line" />
          <button type="button" class="menu-item" @click="go('/help')">Yardım Merkezi</button>
          <button type="button" class="menu-item" @click="logout">Çıkış yap</button>
        </template>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.menu-item {
  @apply flex w-full items-center px-4 py-3 text-left text-sm hover:bg-soft;
}
</style>
