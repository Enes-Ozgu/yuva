<script setup lang="ts">
import { computed } from 'vue'
import type { Listing } from '#shared/types'
import ListingCard from '~/components/molecules/ListingCard.vue'
import { useSearchStore } from '~/stores/search'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { useWishlistToggle } from '~/composables/useWishlistToggle'

/** ORGANISM — ListingCard molecule'ünü search, favori ve ui store'larına bağlar. */
const props = withDefaults(defineProps<{ listing: Listing; active?: boolean; campaignSlug?: string }>(), { active: false })
const emit = defineEmits<{ hover: [id: string | null] }>()

const search = useSearchStore()
const favorites = useFavoritesStore()
const ui = useUiStore()
const toggleWishlist = useWishlistToggle()

const saved = computed(() => favorites.isSaved(props.listing.id))
const to = computed(() => ({
  name: 'listing',
  params: { id: props.listing.id },
  query: {
    ...search.toRouteQuery(),
    ...(props.campaignSlug ? { campaign: props.campaignSlug } : {}),
  },
}))

function onQuickView(): void {
  ui.open('quick-view', { listingId: props.listing.id })
}
</script>

<template>
  <ListingCard
    :listing="listing"
    :active="active"
    :saved="saved"
    :save-disabled="!favorites.ready"
    :check-in="search.query.checkIn"
    :check-out="search.query.checkOut"
    :show-total-price="search.showTotalPrice"
    :to="to"
    @hover="emit('hover', $event)"
    @toggle-save="toggleWishlist(listing.id)"
    @quick-view="onQuickView"
  />
</template>
