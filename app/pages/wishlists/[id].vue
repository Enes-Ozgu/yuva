<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import ListingTile from '~/components/organisms/ListingTile.vue'
import ListingsMap from '~/components/organisms/ListingsMap.vue'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import type { Listing } from '#shared/types'
import { useCatalogStore } from '~/stores/catalog'
import { useCatalogReady } from '~/composables/useCatalogReady'

const catalog = useCatalogStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

definePageMeta({ name: 'wishlist', middleware: 'auth', compactHeader: true, hideFooter: true })

const props = usePageParams<{ id: string }>()
const router = useRouter()
const favorites = useFavoritesStore()
const ui = useUiStore()
const isRecent = computed(() => props.id === 'recent')
const wishlist = computed(() => favorites.wishlists.find((w) => w.id === props.id))
const title = computed(() => (isRecent.value ? 'Son görüntülenenler' : (wishlist.value?.name ?? '')))
const listings = computed<Listing[]>(() =>
  (isRecent.value ? favorites.recentlyViewed : (wishlist.value?.listingIds ?? [])).map((id) => catalog.getListing(id)).filter((l): l is Listing => !!l),
)
const activeId = ref<string | null>(null)
const settings = ref(false)
const confirmDelete = ref(false)
const name = ref('')

const openSettings = (): void => {
  name.value = wishlist.value?.name ?? ''
  settings.value = true
}
const save = (): void => {
  if (!favorites.ready) return
  if (wishlist.value && name.value.trim()) favorites.renameWishlist(wishlist.value.id, name.value)
  settings.value = false
}
const remove = (): void => {
  if (!favorites.ready || !wishlist.value) return
  favorites.deleteWishlist(wishlist.value.id)
  ui.toast('Liste silindi')
  void router.replace({ name: 'wishlists' })
}
</script>

<template>
  <div v-if="catalogError && !catalogReady" class="container-narrow py-24 text-center">
    <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
    <h1 class="mt-4 text-2xl font-semibold">Liste yüklenemedi</h1>
    <p class="mt-2 text-muted">{{ catalogError }}</p>
    <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
  </div>
  <div v-else-if="!catalogReady" class="container-page py-10 animate-pulse">
    <div class="h-9 w-1/3 rounded bg-line/60" />
    <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="aspect-[20/19] rounded-xl bg-line/60" />
    </div>
  </div>
  <div v-else-if="!isRecent && !wishlist" class="container-narrow py-24 text-center">
    <h1 class="text-2xl font-semibold">Liste bulunamadı</h1>
    <RouterLink to="/wishlists" class="btn-outline mt-6">Favorilere dön</RouterLink>
  </div>
  <div v-else class="flex">
    <section class="w-full px-6 py-8 md:px-10 lg:w-[58%]">
      <div class="mb-6 flex items-center justify-between">
        <button class="rounded-full p-2 hover:bg-soft" aria-label="Geri" @click="router.push('/wishlists')"><AppIcon name="ChevronLeft" /></button>
        <button v-if="!isRecent" class="rounded-full p-2 hover:bg-soft disabled:opacity-40" :disabled="!favorites.ready" aria-label="Ayarlar" @click="openSettings"><AppIcon name="Ellipsis" /></button>
      </div>
      <h1 class="mb-8 text-[32px] font-semibold">{{ title }}</h1>
      <div v-if="listings.length" class="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        <div v-for="l in listings" :key="l.id" class="relative">
          <ListingTile :listing="l" :active="activeId === l.id" @hover="activeId = $event" />
          <button
            v-if="!isRecent"
            class="absolute top-3 left-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow hover:bg-white disabled:opacity-40"
            :disabled="!favorites.ready"
            aria-label="Listeden çıkar"
            @click="favorites.removeFromWishlist(props.id, l.id)"
          >
            <AppIcon name="X" :size="14" :stroke-width="2.5" />
          </button>
        </div>
      </div>
      <p v-else class="text-muted">Bu listede henüz kayıt yok.</p>
    </section>
    <aside class="sticky top-20 hidden h-[calc(100vh-80px)] lg:block lg:w-[42%]">
      <ListingsMap v-if="listings.length" :listings="listings" :active-id="activeId" @select="activeId = $event" />
    </aside>

    <BaseModal :open="settings" title="Ayarlar" size="md" :full-on-mobile="false" @close="settings = false">
      <div class="p-6">
        <label class="text-sm font-semibold">Ad</label>
        <input v-model="name" maxlength="50" class="input mt-2" />
      </div>
      <template #footer>
        <div class="flex justify-between">
          <button class="btn-ghost text-brand" @click="confirmDelete = true; settings = false">Bu listeyi sil</button>
          <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white disabled:opacity-30" :disabled="!favorites.ready || !name.trim()" @click="save">Kaydet</button>
        </div>
      </template>
    </BaseModal>
    <BaseModal :open="confirmDelete" title="Listeyi sil?" size="sm" :full-on-mobile="false" @close="confirmDelete = false">
      <p class="p-6 text-center text-muted">"{{ wishlist?.name }}" kalıcı olarak silinecek.</p>
      <template #footer>
        <div class="flex justify-between">
          <button class="btn-ghost" @click="confirmDelete = false">İptal</button>
          <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white disabled:opacity-30" :disabled="!favorites.ready" @click="remove">Sil</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
