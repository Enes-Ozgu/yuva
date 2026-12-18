<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import RatingStars from '~/components/atoms/RatingStars.vue'
import SaveButton from '~/components/organisms/SaveButton.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSearchStore } from '~/stores/search'
import { useUiStore } from '~/stores/ui'
import { AMENITIES } from '~/constants/catalog'
import { formatPrice } from '#shared/utils/format'

/** ORGANISM — ilan kartından quick-view emit'i ile açılan hızlı bakış modalı. */
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const ui = useUiStore()
const catalog = useCatalogStore()
const search = useSearchStore()

const listingId = computed(() => String(ui.modalPayload.listingId ?? ''))
const listing = computed(() => (listingId.value ? catalog.getListing(listingId.value) : undefined))
const images = computed(() => listing.value?.images.slice(0, 6) ?? [])
const activeIndex = ref(0)

watch(
  () => [props.open, listingId.value] as const,
  () => {
    activeIndex.value = 0
  },
)

const currentImage = computed(() => images.value[activeIndex.value] ?? images.value[0] ?? '')
const highlightAmenities = computed(() =>
  (listing.value?.amenities ?? []).slice(0, 6).map((k) => AMENITIES[k]),
)
const detailTo = computed(() =>
  listing.value ? { name: 'listing', params: { id: listing.value.id }, query: search.toRouteQuery() } : '/',
)

function stepImage(dir: 1 | -1): void {
  const len = images.value.length
  if (len <= 1) return
  activeIndex.value = (activeIndex.value + dir + len) % len
}
</script>

<template>
  <BaseModal :open="open && !!listing" :title="listing?.title" size="lg" @close="emit('close')">
    <div v-if="listing" class="grid gap-6 p-6 md:grid-cols-[1.15fr_1fr]">
      <!-- Galeri -->
      <div class="space-y-3">
        <div class="relative overflow-hidden rounded-xl bg-soft">
          <img :src="currentImage" :alt="listing.title" class="aspect-[4/3] w-full object-cover" />
          <template v-if="images.length > 1">
            <button
              type="button"
              class="absolute top-1/2 left-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white"
              aria-label="Önceki fotoğraf"
              @click="stepImage(-1)"
            >
              <AppIcon name="ChevronLeft" :size="16" />
            </button>
            <button
              type="button"
              class="absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white"
              aria-label="Sonraki fotoğraf"
              @click="stepImage(1)"
            >
              <AppIcon name="ChevronRight" :size="16" />
            </button>
            <span class="absolute right-3 bottom-3 rounded-full bg-black/65 px-2.5 py-0.5 text-xs font-medium text-white">
              {{ activeIndex + 1 }} / {{ images.length }}
            </span>
          </template>
        </div>

        <div v-if="images.length > 1" class="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            v-for="(src, idx) in images"
            :key="`${src}-${idx}`"
            type="button"
            class="h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition"
            :class="idx === activeIndex ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'"
            :aria-label="`${idx + 1}. fotoğrafı göster`"
            @click="activeIndex = idx"
          >
            <img :src="src" :alt="`${listing.title} ${idx + 1}`" class="h-full w-full object-cover" />
          </button>
        </div>
      </div>

      <!-- Bilgiler ve özellikler -->
      <div class="flex flex-col">
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-muted">{{ listing.city }}, {{ listing.country }}</p>
            <h3 class="mt-1 text-xl font-semibold">{{ listing.title }}</h3>
          </div>
          <SaveButton :listing-id="listing.id" variant="inline" />
        </div>

        <div v-if="listing.reviewsCount" class="mt-2 flex items-center gap-2 text-sm">
          <RatingStars :rating="listing.rating" show-value />
          <span class="text-muted">({{ listing.reviewsCount }} değerlendirme)</span>
        </div>

        <p class="mt-3 text-sm text-muted">
          {{ listing.maxGuests }} misafir · {{ listing.bedrooms }} yatak odası · {{ listing.beds }} yatak · {{ listing.baths }} banyo
        </p>

        <ul v-if="highlightAmenities.length" class="mt-4 flex flex-wrap gap-2">
          <li
            v-for="a in highlightAmenities"
            :key="a.key"
            class="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-medium text-ink"
          >
            <AppIcon :name="a.icon" :size="14" />
            <span>{{ a.label }}</span>
          </li>
        </ul>

        <p class="mt-4 line-clamp-3 text-sm leading-6 text-ink/90">{{ listing.description }}</p>

        <div class="mt-auto flex items-center justify-between border-t border-line pt-4">
          <div>
            <span class="text-lg font-semibold">{{ formatPrice(listing.pricePerNight) }}</span>
            <span class="text-sm text-muted"> / gece</span>
          </div>
          <RouterLink :to="detailTo" class="btn-brand py-2.5! text-sm" @click="emit('close')">
            İlana git <AppIcon name="ChevronRight" :size="16" />
          </RouterLink>
        </div>
      </div>
    </div>
  </BaseModal>
</template>
