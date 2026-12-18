<script setup lang="ts">
import { computed } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import RatingStars from '~/components/atoms/RatingStars.vue'
import SaveButton from '~/components/organisms/SaveButton.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSearchStore } from '~/stores/search'
import { useUiStore } from '~/stores/ui'
import { formatPrice } from '#shared/utils/format'

/** ORGANISM — ilan kartından açılan hızlı bakış modalı. */
defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const ui = useUiStore()
const catalog = useCatalogStore()
const search = useSearchStore()

const listingId = computed(() => String(ui.modalPayload.listingId ?? ''))
const listing = computed(() => (listingId.value ? catalog.getListing(listingId.value) : undefined))
const detailTo = computed(() =>
  listing.value ? { name: 'listing', params: { id: listing.value.id }, query: search.toRouteQuery() } : '/',
)
</script>

<template>
  <BaseModal :open="open && !!listing" :title="listing?.title" size="lg" @close="emit('close')">
    <div v-if="listing" class="grid gap-6 p-6 md:grid-cols-[1.1fr_1fr]">
      <div class="overflow-hidden rounded-xl bg-soft">
        <img :src="listing.images[0]" :alt="listing.title" class="aspect-[4/3] h-full w-full object-cover" />
      </div>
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
        <p class="mt-4 line-clamp-4 text-sm leading-6 text-ink">{{ listing.description }}</p>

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
