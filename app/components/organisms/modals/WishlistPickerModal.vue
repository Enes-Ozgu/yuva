<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useUiStore } from '~/stores/ui'
import { useFavoritesStore } from '~/stores/favorites'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const ui = useUiStore()
const favorites = useFavoritesStore()

const creating = ref(false)
const name = ref('')
const listingId = computed(() => String(ui.modalPayload.listingId ?? ''))
const cover = (ids: string[]) => catalog.getListing(ids[0] ?? '')?.images[0]

watch(
  () => props.open,
  (v) => {
    if (v) {
      creating.value = favorites.wishlists.length === 0
      name.value = ''
    }
  },
)

const add = (wishlistId: string, wishlistName: string): void => {
  if (!favorites.ready) return
  favorites.addToWishlist(wishlistId, listingId.value)
  ui.toast(`"${wishlistName}" listesine kaydedildi`, 'success')
  emit('close')
}
const create = (): void => {
  if (!favorites.ready || !name.value.trim()) return
  const w = favorites.createWishlist(name.value.slice(0, 50), listingId.value)
  ui.toast(`"${w.name}" listesine kaydedildi`, 'success')
  emit('close')
}
</script>

<template>
  <BaseModal :open="open" :title="creating ? 'Favori listesi oluşturun' : 'Favorilere ekleyin'" size="md" :full-on-mobile="false" @close="emit('close')">
    <div v-if="!creating" class="grid grid-cols-2 gap-x-4 gap-y-6 p-6 md:grid-cols-3">
      <button v-for="w in favorites.wishlists" :key="w.id" class="text-left disabled:opacity-40" :disabled="!favorites.ready" @click="add(w.id, w.name)">
        <div class="aspect-square overflow-hidden rounded-xl bg-soft shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          <img v-if="cover(w.listingIds)" :src="cover(w.listingIds)" :alt="w.name" class="h-full w-full object-cover transition hover:scale-105" />
        </div>
        <div class="mt-2 truncate font-semibold">{{ w.name }}</div>
        <div class="text-sm text-muted">{{ w.listingIds.length }} kayıtlı</div>
      </button>
    </div>
    <form v-else class="p-6" @submit.prevent="create">
      <input v-model="name" maxlength="50" class="input" placeholder="Ad" autofocus />
      <p class="mt-2 text-xs font-semibold text-muted">{{ name.length }}/50 karakter</p>
    </form>
    <template #footer>
      <button v-if="!creating" class="w-full rounded-lg bg-ink py-3.5 font-semibold text-white disabled:opacity-30" :disabled="!favorites.ready" @click="creating = true">
        Yeni favori listesi oluşturun
      </button>
      <div v-else class="flex items-center justify-between">
        <button class="btn-ghost" @click="favorites.wishlists.length ? (creating = false) : emit('close')">
          <AppIcon v-if="false" name="X" /> İptal
        </button>
        <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white disabled:opacity-30" :disabled="!favorites.ready || !name.trim()" @click="create">Oluştur</button>
      </div>
    </template>
  </BaseModal>
</template>
