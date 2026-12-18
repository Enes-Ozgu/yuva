<script setup lang="ts">
import { computed } from 'vue'
import type { Listing } from '#shared/types'
import ImageCarousel from './ImageCarousel.vue'
import HeartButton from '~/components/atoms/HeartButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { formatPrice, formatRating } from '#shared/utils/format'
import { addDays, formatRange, nightsBetween } from '#shared/utils/date'
import { priceBreakdown } from '~/utils/pricing'
import { useSearchStore } from '~/stores/search'

const props = defineProps<{ listing: Listing; active?: boolean }>()
defineEmits<{ hover: [id: string | null] }>()
const search = useSearchStore()

const dates = computed(() => {
  const { checkIn, checkOut } = search.query
  return checkIn && checkOut ? { checkIn, checkOut } : null
})
const breakdown = computed(() => (dates.value ? priceBreakdown(props.listing, dates.value.checkIn, dates.value.checkOut) : null))
const nights = computed(() => (dates.value ? nightsBetween(dates.value.checkIn, dates.value.checkOut) : 5))
const fallbackRange = computed(() => {
  const r = props.listing.bookedRanges[0]
  return r ? formatRange(r.end, addDays(r.end, 5)) : ''
})
const priceLabel = computed(() => {
  if (search.showTotalPrice || breakdown.value) {
    const b = breakdown.value ?? priceBreakdown(props.listing, '2030-01-01', '2030-01-06')
    return { value: formatPrice(b?.total ?? 0), unit: `toplam (${nights.value} gece)` }
  }
  return { value: formatPrice(props.listing.pricePerNight), unit: 'gece' }
})
const to = computed(() => ({ name: 'listing', params: { id: props.listing.id }, query: search.toRouteQuery() }))
</script>

<template>
  <RouterLink :to="to" class="group block" @mouseenter="$emit('hover', listing.id)" @mouseleave="$emit('hover', null)">
    <ImageCarousel :images="listing.images.slice(0, 6)" :alt="listing.title" :class="active ? 'ring-2 ring-ink ring-offset-2' : ''">
      <div class="absolute top-3 right-3"><HeartButton :listing-id="listing.id" /></div>
      <span
        v-if="listing.isGuestFavorite"
        class="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[13px] font-semibold shadow"
      >
        <AppIcon name="Award" :size="14" /> Misafir favorisi
      </span>
    </ImageCarousel>
    <div class="mt-3 text-[15px] leading-5">
      <div class="flex justify-between gap-2">
        <h3 class="truncate font-semibold">{{ listing.city }}, {{ listing.country }}</h3>
        <span v-if="listing.reviewsCount" class="flex shrink-0 items-center gap-1">
          <AppIcon name="Star" :size="12" class="fill-ink" /> {{ formatRating(listing.rating) }}
        </span>
        <span v-else class="flex shrink-0 items-center gap-1"><AppIcon name="Star" :size="12" class="fill-ink" /> Yeni</span>
      </div>
      <p class="truncate text-muted">{{ listing.subtitle }} · {{ listing.distanceKm }} km uzaklıkta</p>
      <p class="truncate text-muted">{{ dates ? formatRange(dates.checkIn, dates.checkOut) : fallbackRange }}</p>
      <p class="mt-1.5">
        <span class="font-semibold" :class="breakdown || search.showTotalPrice ? 'underline' : ''">{{ priceLabel.value }}</span>
        <span>&nbsp;{{ priceLabel.unit }}</span>
      </p>
    </div>
  </RouterLink>
</template>
