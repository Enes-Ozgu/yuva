<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'

definePageMeta({ name: 'account', layout: 'account', middleware: 'auth', compactHeader: true, title: 'Hesap' })

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()

const cards = [
  { to: '/account-settings/personal-info', icon: 'IdCard', title: 'Kişisel bilgiler', desc: 'Kişisel bilgilerinizi ve size nasıl ulaşabileceğimizi belirtin' },
  { to: '/account-settings/addresses', icon: 'MapPin', title: 'Adreslerim', desc: 'Ödeme ve iletişim adreslerinizi ekleyin, düzenleyin veya varsayılan yapın' },
  { to: '/account-settings/reviews', icon: 'Star', title: 'Yorumlarım', desc: 'Tamamlanan konaklamalarınızı değerlendirin ve yorumlarınızı yönetin' },
  { to: '/account-settings/login-and-security', icon: 'Shield', title: 'Giriş ve güvenlik', desc: 'Şifrenizi güncelleyin ve hesabınızı güvenceye alın' },
  { to: '/account-settings/preferences', icon: 'SlidersHorizontal', title: 'Genel tercihler', desc: 'Varsayılan dilinizi, para biriminizi ve saat diliminizi ayarlayın' },
  { to: '/notifications', icon: 'Bell', title: 'Bildirimler', desc: 'Bildirim tercihlerinizi ve sizinle nasıl iletişim kurmak istediğinizi seçin' },
  { to: '/trips', icon: 'Luggage', title: 'Seyahatler', desc: 'Geçmiş ve yaklaşan rezervasyonlarınızı yönetin' },
  { to: '/host', icon: 'House', title: 'Ev sahipliği', desc: 'Yerinizi listeleyin ve ek gelir elde edin' },
]
const logout = async (): Promise<void> => {
  await auth.logout()
  ui.toast('Çıkış yapıldı')
  void router.push('/')
}
</script>

<template>
  <div v-if="auth.user" class="container-narrow py-12">
    <h1 class="text-[32px] font-semibold">Hesap</h1>
    <p class="mt-2 text-lg">
      <b>{{ auth.user.firstName }} {{ auth.user.lastName }}</b>, {{ auth.user.email }} ·
      <RouterLink :to="{ name: 'profile', params: { id: 'me' } }" class="font-semibold underline">Profile git</RouterLink>
    </p>
    <div class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink v-for="c in cards" :key="c.title" :to="c.to" class="rounded-xl p-4 shadow-[0_6px_16px_rgba(0,0,0,0.12)] transition hover:shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
        <AppIcon :name="c.icon" :size="32" :stroke-width="1.4" />
        <h2 class="mt-8 font-semibold">{{ c.title }}</h2>
        <p class="mt-1 text-sm text-muted">{{ c.desc }}</p>
      </RouterLink>
    </div>
    <button class="btn-outline mt-12 md:hidden" @click="logout">Çıkış yap</button>
  </div>
</template>
