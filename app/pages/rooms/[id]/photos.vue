<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import HeartButton from '~/components/atoms/HeartButton.vue'
import { useUiStore } from '~/stores/ui'
import { photoCredits } from '~/services/photos'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

definePageMeta({ name: 'listing-photos', compactHeader: true, hideFooter: true, hideMobileNav: true })

const props = usePageParams<{ id: string }>()
const router = useRouter()
const ui = useUiStore()
const listing = computed(() => catalog.getListing(props.id))
const lightbox = ref<number | null>(null)

/** Alternating 1-wide / 2-wide rows of image indices. */
const rows = computed(() => {
  const len = listing.value?.images.length ?? 0
  const out: number[][] = []
  for (let i = 0; i < len; i += 3) {
    out.push([i])
    const pair = [i + 1, i + 2].filter((x) => x < len)
    if (pair.length) out.push(pair)
  }
  return out
})
const credit = (src: string | undefined) => (src ? photoCredits.get(src) : undefined)

const onKey = (e: KeyboardEvent): void => {
  if (lightbox.value === null || !listing.value) return
  const n = listing.value.images.length
  if (e.key === 'ArrowRight') lightbox.value = (lightbox.value + 1) % n
  if (e.key === 'ArrowLeft') lightbox.value = (lightbox.value - 1 + n) % n
  if (e.key === 'Escape') lightbox.value = null
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-if="listing" class="bg-white">
    <div class="sticky top-0 z-10 flex items-center justify-between bg-white px-6 py-4 md:top-20">
      <button class="rounded-full p-2 hover:bg-soft" aria-label="Geri" @click="router.push({ name: 'listing', params: { id: props.id } })">
        <AppIcon name="ChevronLeft" :size="20" />
      </button>
      <div class="flex gap-2">
        <button class="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold underline hover:bg-soft" @click="ui.open('share', { listingId: props.id })">
          <AppIcon name="Share" :size="16" /> Paylaş
        </button>
        <HeartButton :listing-id="props.id" variant="inline" />
      </div>
    </div>
    <div class="mx-auto max-w-[760px] space-y-2 px-6 pb-16">
      <div v-for="(row, ri) in rows" :key="ri" class="grid gap-2" :class="row.length === 2 ? 'grid-cols-2' : 'grid-cols-1'">
        <figure v-for="i in row" :id="`photo-${i}`" :key="i">
          <button class="block w-full overflow-hidden" @click="lightbox = i">
            <img :src="listing.images[i]" :alt="credit(listing.images[i])?.title ?? `${listing.title} ${i + 1}`" class="w-full object-cover transition hover:brightness-90" :class="row.length === 2 ? 'aspect-square' : 'aspect-[3/2]'" loading="lazy" />
          </button>
          <figcaption v-if="credit(listing.images[i])" class="mt-1 truncate text-[11px] text-muted">
            <a :href="credit(listing.images[i])!.page" target="_blank" rel="noopener noreferrer" class="hover:underline">{{ credit(listing.images[i])!.author }} · {{ credit(listing.images[i])!.license }}</a>
          </figcaption>
        </figure>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="lightbox !== null" class="fixed inset-0 z-[120] flex flex-col bg-black text-white">
        <div class="flex items-center justify-between p-6">
          <button class="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10" @click="lightbox = null"><AppIcon name="X" :size="18" /> Kapat</button>
          <span>{{ lightbox + 1 }} / {{ listing.images.length }}</span>
          <span class="w-20" />
        </div>
        <div class="relative flex flex-1 items-center justify-center px-4 pb-10 md:px-24">
          <button class="absolute left-6 grid h-12 w-12 place-items-center rounded-full border border-white/40 hover:bg-white/10" aria-label="Önceki" @click="lightbox = (lightbox - 1 + listing.images.length) % listing.images.length">
            <AppIcon name="ChevronLeft" />
          </button>
          <figure class="flex max-h-full flex-col items-center">
            <img :src="listing.images[lightbox]" alt="" class="max-h-[78vh] max-w-full object-contain" />
            <figcaption v-if="credit(listing.images[lightbox])" class="mt-3 text-center text-xs text-white/70">
              {{ credit(listing.images[lightbox])!.title }} — {{ credit(listing.images[lightbox])!.author }} ({{ credit(listing.images[lightbox])!.license }}, Wikimedia Commons)
            </figcaption>
          </figure>
          <button class="absolute right-6 grid h-12 w-12 place-items-center rounded-full border border-white/40 hover:bg-white/10" aria-label="Sonraki" @click="lightbox = (lightbox + 1) % listing.images.length">
            <AppIcon name="ChevronRight" />
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
