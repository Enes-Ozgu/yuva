<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWindowScroll } from '@vueuse/core'
import Logo from '~/components/atoms/Logo.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import SearchBar from '~/components/organisms/SearchBar.vue'
import MobileSearch from '~/components/organisms/MobileSearch.vue'
import MobileMenuDrawer from '~/components/organisms/MobileMenuDrawer.vue'
import UserMenu from '~/components/organisms/UserMenu.vue'
import NavTabIcon from '~/components/atoms/NavTabIcon.vue'
import CartButton from '~/components/molecules/CartButton.vue'
import { useSearchStore } from '~/stores/search'
import { useUiStore } from '~/stores/ui'
import { useCartStore } from '~/stores/cart'
import { formatRange } from '#shared/utils/date'
import { guestsLabel } from '#shared/utils/format'

const route = useRoute()
const router = useRouter()
const search = useSearchStore()
const ui = useUiStore()
const cart = useCartStore()
const { y } = useWindowScroll()

const compactByRoute = computed(() => !!route.meta.compactHeader)
const showSearchModule = computed(() => ['home', 'search', 'experiences', 'all', 'services'].includes(String(route.name)))
/** Expanded = large tabbed search (top of home). Scrolling collapses to pill. */
const forcedExpanded = ref(false)
const expanded = computed(() => showSearchModule.value && (forcedExpanded.value || (y.value < 40 && route.name !== 'search')))
const mobileOpen = ref(false)
const mobileMenuOpen = ref(false)
const searchBar = ref<InstanceType<typeof SearchBar> | null>(null)

watch(y, (v, old) => {
  if (forcedExpanded.value && Math.abs(v - old) > 20) forcedExpanded.value = false
})
watch(() => route.fullPath, () => (forcedExpanded.value = false))

async function goHome(e: MouseEvent): Promise<void> {
  // Ctrl/Cmd + tık ile yeni sekmede açma davranışını bozma
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()

  search.resetAll()
  ui.close()

  const alreadyHome = route.name === 'home' && Object.keys(route.query).length === 0
  if (!alreadyHome) await router.push({ name: 'home' })

  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: alreadyHome ? 'smooth' : 'auto' })
  }
}

const openFrom = async (panel: 'where' | 'checkin' | 'who'): Promise<void> => {
  forcedExpanded.value = true
  await new Promise((r) => setTimeout(r, 50))
  await searchBar.value?.open(panel)
}

const pillWhere = computed(() => search.query.location || 'Herhangi bir yer')
const pillWhen = computed(() => formatRange(search.query.checkIn, search.query.checkOut) || 'Herhangi bir hafta')
const pillWho = computed(() => guestsLabel(search.query.guests) || 'Misafir ekleyin')
const tabs = [
  { key: 'all', label: 'Hepsi', to: '/all', match: ['all'] },
  { key: 'homes', label: 'Evler', to: '/', match: ['home', 'search'] },
  { key: 'experiences', label: 'Deneyimler', to: '/experiences', match: ['experiences', 'experience'] },
  { key: 'services', label: 'Hizmetler', to: '/services', match: ['services'] },
] as const
const activeTab = computed(() => tabs.find((t) => (t.match as readonly string[]).includes(String(route.name)))?.key ?? null)
</script>

<template>
  <header
    class="sticky top-0 z-40"
    :class="expanded ? 'bg-gradient-to-b from-white to-[#f7f7f7] pb-8' : 'bg-white'"
    :style="{ boxShadow: 'inset 0 -1px 0 #ebebeb' }"
  >
    <!-- Desktop -->
    <div class="hidden md:block" :class="compactByRoute ? 'container-narrow max-w-[1280px]!' : 'container-page'">
      <div class="flex h-[88px] items-center justify-between gap-2 lg:gap-4">
        <div class="flex shrink-0 grow basis-0">
          <RouterLink to="/" class="flex items-center" aria-label="Yuva ana sayfa" @click="goHome">
            <Logo />
          </RouterLink>
        </div>

        <!-- Sekmeler (büyük arama açıkken veya arama olmayan sayfalarda küçük) -->
        <nav v-if="expanded" class="flex items-end gap-3 lg:gap-5 xl:gap-8" aria-label="Kategori">
          <RouterLink
            v-for="t in tabs"
            :key="t.key"
            :to="t.to"
            class="group flex items-center gap-1.5 whitespace-nowrap border-b-[3px] pt-1 pb-2 text-[15px] transition-colors lg:gap-2 lg:text-base xl:text-[17px]"
            :class="activeTab === t.key ? 'border-ink font-semibold text-ink' : 'border-transparent text-muted hover:text-ink'"
          >
            <NavTabIcon :name="t.key" :active="activeTab === t.key" class="hidden lg:block" />
            {{ t.label }}
          </RouterLink>
        </nav>

        <div v-else-if="showSearchModule" class="flex h-12 min-w-0 items-center rounded-full border border-line bg-white text-sm shadow-search transition hover:shadow-card">
          <button type="button" class="flex min-w-0 items-center gap-2 pr-3 pl-2 font-semibold lg:pr-4" @click="openFrom('where')">
            <NavTabIcon :name="activeTab ?? 'homes'" class="h-8! w-8! shrink-0" />
            <span class="truncate">{{ pillWhere }}</span>
          </button>
          <span class="h-6 w-px shrink-0 bg-line" />
          <button type="button" class="flex min-w-0 items-center px-3 font-semibold lg:px-5" @click="openFrom('checkin')">
            <span class="truncate">{{ pillWhen }}</span>
          </button>
          <span class="h-6 w-px shrink-0 bg-line" />
          <button type="button" class="flex min-w-0 items-center gap-2 pr-2 pl-3 lg:gap-3 lg:pl-5" :class="guestsLabel(search.query.guests) ? 'font-semibold' : 'text-muted'" @click="openFrom('who')">
            <span class="truncate">{{ pillWho }}</span>
            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white">
              <AppIcon name="Search" :size="14" :stroke-width="3" />
            </span>
          </button>
        </div>

        <nav v-else class="hidden items-center gap-1 lg:flex" aria-label="Kategori">
          <RouterLink v-for="t in tabs" :key="t.key" :to="t.to" class="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-soft hover:text-ink">
            <NavTabIcon :name="t.key" class="h-7! w-7!" /> {{ t.label }}
          </RouterLink>
        </nav>

        <div class="flex shrink-0 grow basis-0 items-center justify-end gap-2">
          <RouterLink
            to="/host"
            class="hidden whitespace-nowrap rounded-full px-4 py-3 text-[15px] font-semibold hover:bg-soft"
            :class="showSearchModule ? 'xl:block' : 'lg:block'"
            active-class="bg-soft"
          >Ev Sahipliği Yapın</RouterLink>
          <button type="button" class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f2f2f2] transition hover:bg-[#e8e8e8]" aria-label="Dil ve para birimi" @click="ui.open('locale')">
            <AppIcon name="Globe" :size="20" />
          </button>
          <CartButton :count="cart.count" @open="cart.drawerOpen = true" />
          <UserMenu />
        </div>
      </div>
      <div v-if="expanded" class="pt-3">
        <SearchBar ref="searchBar" />
      </div>
    </div>

    <!-- Mobile -->
    <div v-if="showSearchModule" class="px-4 pt-3.5 pb-2 md:hidden">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f2f2f2] transition hover:bg-[#e8e8e8]"
          aria-label="Menüyü aç"
          :aria-expanded="mobileMenuOpen"
          @click="mobileMenuOpen = true"
        >
          <AppIcon name="Menu" :size="20" :stroke-width="2.2" />
        </button>
        <button
          type="button"
          class="flex min-w-0 flex-1 items-center justify-center gap-3 rounded-full bg-white px-5 py-3.5 shadow-[0_3px_10px_rgba(0,0,0,0.12)] ring-1 ring-black/5"
          @click="mobileOpen = true"
        >
          <AppIcon name="Search" :size="18" :stroke-width="2.5" />
          <span class="truncate text-sm font-semibold">{{ search.query.location || 'Aramaya başlayın' }}</span>
        </button>
      </div>
      <nav class="mt-3 flex justify-around" aria-label="Kategori">
        <RouterLink
          v-for="t in tabs"
          :key="t.key"
          :to="t.to"
          class="group flex flex-col items-center gap-1 border-b-2 pb-1.5 text-xs"
          :class="activeTab === t.key ? 'border-ink font-semibold' : 'border-transparent text-muted'"
        >
          <NavTabIcon :name="t.key" :active="activeTab === t.key" class="h-8! w-8!" />
          {{ t.label }}
        </RouterLink>
      </nav>
    </div>
    <div v-else class="flex h-16 items-center justify-between px-4 md:hidden">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="grid h-10 w-10 place-items-center rounded-full bg-[#f2f2f2] transition hover:bg-[#e8e8e8]"
          aria-label="Menüyü aç"
          :aria-expanded="mobileMenuOpen"
          @click="mobileMenuOpen = true"
        >
          <AppIcon name="Menu" :size="20" :stroke-width="2.2" />
        </button>
        <RouterLink to="/" class="flex items-center" aria-label="Yuva ana sayfa" @click="goHome">
          <Logo />
        </RouterLink>
      </div>
      <div class="flex items-center gap-1">
        <CartButton :count="cart.count" @open="cart.drawerOpen = true" />
        <UserMenu />
      </div>
    </div>
    <MobileSearch :open="mobileOpen" @close="mobileOpen = false" />
    <MobileMenuDrawer :open="mobileMenuOpen" @close="mobileMenuOpen = false" />
  </header>
</template>
