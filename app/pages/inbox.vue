<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import { useUserDataStore } from '~/stores/user-data'
import { useAuthStore } from '~/stores/auth'
import { relativeTime } from '#shared/utils/date'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'

const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

definePageMeta({ name: 'inbox', middleware: 'auth', compactHeader: true, hideFooter: true, title: 'Mesajlar' })

const route = useRoute()
const router = useRouter()
const data = useUserDataStore()
const auth = useAuthStore()
const draft = ref('')
const scroller = ref<HTMLElement | null>(null)
const filter = ref<'all' | 'unread'>('all')

const selectedId = ref<string | null>(null)
watch(
  () => [route.query.listing, data.conversations.length] as const,
  ([lid]) => {
    const byListing = data.conversations.find((c) => c.listingId === lid)
    const isDesktop = import.meta.client && window.innerWidth >= 768
    selectedId.value = byListing?.id ?? selectedId.value ?? (isDesktop ? (data.conversations[0]?.id ?? null) : null)
  },
  { immediate: true },
)
const list = computed(() => data.conversations.filter((c) => filter.value === 'all' || c.unread))
const selected = computed(() => data.conversations.find((c) => c.id === selectedId.value))
const selectedHost = computed(() => (selected.value ? catalog.getHost(selected.value.hostId) : undefined))
const selectedListing = computed(() => (selected.value ? catalog.getListing(selected.value.listingId) : undefined))

watch(
  () => [selectedId.value, selected.value?.messages.length],
  async () => {
    if (selected.value?.unread) data.markRead(selected.value.id)
    await nextTick()
    scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' })
  },
  { immediate: true },
)

const send = (): void => {
  if (!selected.value || !draft.value.trim()) return
  data.sendMessage(selected.value.id, draft.value)
  draft.value = ''
}
const select = (id: string): void => {
  selectedId.value = id
  void router.replace({ query: {} })
}
const time = (iso: string) => new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
</script>

<template>
  <div v-if="catalogError && !catalogReady" class="container-narrow py-24 text-center">
    <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
    <h1 class="mt-4 text-2xl font-semibold">Mesajlar yüklenemedi</h1>
    <p class="mt-2 text-muted">{{ catalogError }}</p>
    <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
  </div>
  <div v-else-if="!catalogReady" class="container-page py-10 animate-pulse space-y-4">
    <div class="h-8 w-40 rounded bg-line/60" />
    <div class="h-20 rounded-xl bg-line/60" />
    <div class="h-20 rounded-xl bg-line/60" />
  </div>
  <div v-else class="flex h-[calc(100dvh-64px-64px)] border-t border-line md:h-[calc(100vh-80px)]">
    <!-- List -->
    <section class="w-full shrink-0 overflow-y-auto border-r border-line md:w-[380px]" :class="selected ? 'hidden md:block' : ''">
      <div class="p-6">
        <h1 class="text-[26px] font-semibold">Mesajlar</h1>
        <div class="mt-4 flex gap-2">
          <button class="chip" :class="filter === 'all' && 'chip-active'" @click="filter = 'all'">Tümü</button>
          <button class="chip" :class="filter === 'unread' && 'chip-active'" @click="filter = 'unread'">Okunmamış</button>
        </div>
      </div>
      <p v-if="!list.length" class="px-6 text-muted">
        Henüz mesajınız yok. Bir ilan sayfasından ev sahibine mesaj gönderebilirsiniz.
      </p>
      <button
        v-for="c in list"
        :key="c.id"
        class="flex w-full gap-4 px-6 py-4 text-left hover:bg-soft"
        :class="c.id === selectedId && 'bg-soft'"
        @click="select(c.id)"
      >
        <UserAvatar :src="catalog.getHost(c.hostId)?.avatar" :first-name="catalog.getHost(c.hostId)?.name ?? ''" :size="48" />
        <div class="min-w-0 flex-1">
          <div class="flex justify-between gap-2 text-sm">
            <span :class="c.unread ? 'font-bold' : 'text-muted'">{{ catalog.getHost(c.hostId)?.name }}</span>
            <span class="shrink-0 text-xs text-muted">{{ c.messages.at(-1) ? relativeTime(c.messages.at(-1)!.at) : '' }}</span>
          </div>
          <div class="truncate" :class="c.unread && 'font-semibold'">{{ c.messages.at(-1)?.text ?? 'Sohbet başlatın' }}</div>
          <div class="truncate text-sm text-muted">{{ catalog.getListing(c.listingId)?.city }}</div>
        </div>
      </button>
    </section>

    <!-- Thread -->
    <section v-if="selected && selectedHost" class="flex min-w-0 flex-1 flex-col">
      <header class="flex items-center gap-4 border-b border-line px-6 py-4">
        <button class="rounded-full p-1 hover:bg-soft md:hidden" aria-label="Geri" @click="selectedId = null"><AppIcon name="ChevronLeft" /></button>
        <UserAvatar :src="selectedHost.avatar" :first-name="selectedHost.name" :size="36" />
        <div class="min-w-0">
          <div class="font-semibold">{{ selectedHost.name }}</div>
          <RouterLink v-if="selectedListing" :to="{ name: 'listing', params: { id: selectedListing.id } }" class="block truncate text-sm text-muted hover:underline">
            {{ selectedListing.title }}
          </RouterLink>
        </div>
      </header>
      <div ref="scroller" class="flex-1 space-y-4 overflow-y-auto px-6 py-6">
        <p v-if="!selected.messages.length" class="py-10 text-center text-muted">{{ selectedHost.name }} ile ilk mesajınızı gönderin.</p>
        <div v-for="m in selected.messages" :key="m.id" class="flex gap-3" :class="m.from === 'me' ? 'flex-row-reverse' : ''">
          <UserAvatar
            :src="m.from === 'me' ? auth.user?.avatar : selectedHost.avatar"
            :first-name="m.from === 'me' ? (auth.user?.firstName ?? '') : selectedHost.name"
            :size="32"
          />
          <div class="max-w-[75%]">
            <div class="mb-1 text-xs text-muted" :class="m.from === 'me' && 'text-right'">{{ time(m.at) }}</div>
            <div class="rounded-2xl px-4 py-2.5" :class="m.from === 'me' ? 'bg-ink text-white' : 'bg-soft'">{{ m.text }}</div>
          </div>
        </div>
      </div>
      <form class="flex items-end gap-3 border-t border-line p-4" @submit.prevent="send">
        <textarea
          v-model="draft"
          rows="1"
          class="max-h-40 flex-1 resize-none rounded-3xl border border-[#b0b0b0] px-5 py-3 outline-none focus:border-ink"
          placeholder="Mesaj yazın"
          @keydown.enter.exact.prevent="send"
        />
        <button class="grid h-12 w-12 place-items-center rounded-full bg-ink text-white disabled:bg-line" :disabled="!draft.trim()" aria-label="Gönder">
          <AppIcon name="ArrowUp" :size="20" :stroke-width="2.5" />
        </button>
      </form>
    </section>
    <section v-else class="hidden flex-1 place-items-center text-muted md:grid">
      <div class="text-center"><AppIcon name="MessageSquare" :size="40" class="mx-auto" /><p class="mt-3">Bir sohbet seçin</p></div>
    </section>
  </div>
</template>
