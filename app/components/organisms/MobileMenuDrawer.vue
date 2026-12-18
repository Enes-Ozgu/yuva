<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import Logo from '~/components/atoms/Logo.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/** ORGANISM — mobil gezinme, hesap ve kampanya çekmecesi (Escape + odak yönetimi). */
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const ui = useUiStore()

const drawerRef = ref<HTMLElement | null>(null)
const closeBtnRef = ref<HTMLButtonElement | null>(null)
let previouslyFocused: HTMLElement | null = null

const mainLinks = [
  { label: 'Evler', to: '/', icon: 'House' },
  { label: 'Tüm katalog', to: '/all', icon: 'LayoutGrid' },
  { label: 'Deneyimler', to: '/experiences', icon: 'Compass' },
  { label: 'Hizmetler', to: '/services', icon: 'Sparkles' },
  { label: 'Haritada ara', to: '/s', icon: 'Map' },
] as const

const campaignLinks = [
  { label: 'Tüm kampanyalar', to: '/kampanyalar', icon: 'Tag' },
  { label: 'Sahil evleri', to: '/kategori/beach', icon: 'Waves' },
  { label: 'Kulübeler', to: '/kategori/cabins', icon: 'TreePine' },
  { label: 'Muhteşem manzara', to: '/kategori/amazing-views', icon: 'Mountain' },
] as const

const accountLinks = [
  { label: 'Hesap özeti', to: '/account-settings', icon: 'CircleUserRound' },
  { label: 'Seyahatlerim', to: '/trips', icon: 'Luggage' },
  { label: 'Favorilerim', to: '/wishlists', icon: 'Heart' },
  { label: 'Adreslerim', to: '/account-settings/addresses', icon: 'MapPin' },
  { label: 'Yorumlarım', to: '/account-settings/reviews', icon: 'Star' },
  { label: 'Mesajlar', to: '/inbox', icon: 'MessageSquare' },
  { label: 'Bildirimler', to: '/notifications', icon: 'Bell' },
] as const

const infoLinks = [
  { label: 'Yardım Merkezi', to: '/help', icon: 'CircleHelp' },
  { label: 'Hakkımızda', to: '/hakkimizda', icon: 'Info' },
  { label: 'İletişim', to: '/iletisim', icon: 'Mail' },
  { label: "Evinizi Yuva'ya taşıyın", to: '/host', icon: 'KeyRound' },
] as const

function close(): void {
  emit('close')
}

function go(to: string): void {
  close()
  void router.push(to)
}

async function logout(): Promise<void> {
  close()
  await auth.logout()
  ui.toast('Çıkış yapıldı')
  await router.push('/')
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  )
}

function onKeydown(e: KeyboardEvent): void {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
    return
  }
  if (e.key === 'Tab' && drawerRef.value) {
    const focusables = getFocusableElements(drawerRef.value)
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

watch(
  () => route.fullPath,
  () => {
    if (props.open) close()
  },
)

watch(
  () => props.open,
  async (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
      previouslyFocused = document.activeElement as HTMLElement | null
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      closeBtnRef.value?.focus()
    } else {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeydown)
      previouslyFocused?.focus()
      previouslyFocused = null
    }
  },
)

onUnmounted(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-[60] bg-black/45 md:hidden" @click="close" />
    </Transition>
    <Transition name="menu-drawer">
      <aside
        v-if="open"
        ref="drawerRef"
        class="fixed top-0 bottom-0 left-0 z-[61] flex w-[min(320px,86vw)] flex-col bg-white shadow-2xl md:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Mobil menü"
      >
        <header class="flex items-center justify-between border-b border-line px-5 py-4">
          <RouterLink to="/" aria-label="Yuva ana sayfa" @click="close">
            <Logo />
          </RouterLink>
          <button
            ref="closeBtnRef"
            type="button"
            class="grid h-9 w-9 place-items-center rounded-full hover:bg-soft"
            aria-label="Menüyü kapat"
            @click="close"
          >
            <AppIcon name="X" :size="20" />
          </button>
        </header>

        <div class="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          <!-- Kullanıcı özeti veya giriş -->
          <div v-if="auth.user" class="flex items-center gap-3 rounded-xl bg-soft p-3">
            <UserAvatar :src="auth.user.avatar" :first-name="auth.user.firstName" :size="40" />
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold">{{ auth.user.firstName }} {{ auth.user.lastName }}</p>
              <p class="truncate text-xs text-muted">{{ auth.user.email }}</p>
            </div>
          </div>
          <div v-else class="grid grid-cols-2 gap-2">
            <button type="button" class="btn-brand py-2.5! text-sm" @click="go('/login')">Giriş yap</button>
            <button type="button" class="btn-outline py-2.5! text-sm" @click="go('/register')">Kaydol</button>
          </div>

          <!-- Gezinme -->
          <section>
            <h2 class="px-3 text-xs font-bold tracking-wide text-muted uppercase">Keşfet</h2>
            <ul class="mt-2 space-y-1">
              <li v-for="l in mainLinks" :key="l.to">
                <RouterLink :to="l.to" class="drawer-link" @click="close">
                  <AppIcon :name="l.icon" :size="18" />
                  <span>{{ l.label }}</span>
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/cart" class="drawer-link" @click="close">
                  <AppIcon name="ShoppingBag" :size="18" />
                  <span>Sepetim</span>
                  <span v-if="cart.count" class="ml-auto rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">
                    {{ cart.count }}
                  </span>
                </RouterLink>
              </li>
            </ul>
          </section>

          <!-- Kampanyalar ve Kategoriler -->
          <section class="border-t border-line pt-5">
            <h2 class="px-3 text-xs font-bold tracking-wide text-muted uppercase">Kampanyalar ve kategoriler</h2>
            <ul class="mt-2 space-y-1">
              <li v-for="l in campaignLinks" :key="l.to">
                <RouterLink :to="l.to" class="drawer-link" @click="close">
                  <AppIcon :name="l.icon" :size="18" />
                  <span>{{ l.label }}</span>
                </RouterLink>
              </li>
            </ul>
          </section>

          <!-- Hesap -->
          <section v-if="auth.isLoggedIn" class="border-t border-line pt-5">
            <h2 class="px-3 text-xs font-bold tracking-wide text-muted uppercase">Hesabım</h2>
            <ul class="mt-2 space-y-1">
              <li v-for="l in accountLinks" :key="l.to">
                <RouterLink :to="l.to" class="drawer-link" @click="close">
                  <AppIcon :name="l.icon" :size="18" />
                  <span>{{ l.label }}</span>
                </RouterLink>
              </li>
            </ul>
          </section>

          <!-- Destek ve bilgi -->
          <section class="border-t border-line pt-5">
            <h2 class="px-3 text-xs font-bold tracking-wide text-muted uppercase">Destek ve bilgi</h2>
            <ul class="mt-2 space-y-1">
              <li v-for="l in infoLinks" :key="l.to">
                <RouterLink :to="l.to" class="drawer-link" @click="close">
                  <AppIcon :name="l.icon" :size="18" />
                  <span>{{ l.label }}</span>
                </RouterLink>
              </li>
            </ul>
          </section>
        </div>

        <footer v-if="auth.isLoggedIn" class="border-t border-line p-4">
          <button type="button" class="btn-outline w-full gap-2 text-sm" @click="logout">
            <AppIcon name="LogOut" :size="16" /> Çıkış yap
          </button>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.drawer-link {
  @apply flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-soft;
}
.menu-drawer-enter-active,
.menu-drawer-leave-active {
  transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1);
}
.menu-drawer-enter-from,
.menu-drawer-leave-to {
  transform: translateX(-100%);
}
</style>
