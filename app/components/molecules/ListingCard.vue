<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { Listing } from '#shared/types'
import ImageCarousel from './ImageCarousel.vue'
import HeartButton from '~/components/atoms/HeartButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { formatPrice, formatRating } from '#shared/utils/format'
import { addDays, formatRange, nightsBetween } from '#shared/utils/date'
import { priceBreakdown } from '~/utils/pricing'

/** MOLECULE — ilan kartı (saf sunum: store/API bilmez, tüm veri prop ile gelir). */
const props = withDefaults(
  defineProps<{
    listing: Listing
    active?: boolean
    saved?: boolean
    saveDisabled?: boolean
    checkIn?: string | null
    checkOut?: string | null
    showTotalPrice?: boolean
    to?: RouteLocationRaw
  }>(),
  {
    active: false,
    saved: false,
    saveDisabled: false,
    checkIn: null,
    checkOut: null,
    showTotalPrice: false,
  },
)

const emit = defineEmits<{
  hover: [id: string | null]
  'toggle-save': []
  'quick-view': []
}>()

const dates = computed(() => (props.checkIn && props.checkOut ? { checkIn: props.checkIn, checkOut: props.checkOut } : null))
const breakdown = computed(() => (dates.value ? priceBreakdown(props.listing, dates.value.checkIn, dates.value.checkOut) : null))
const nights = computed(() => (dates.value ? nightsBetween(dates.value.checkIn, dates.value.checkOut) : 5))
const fallbackRange = computed(() => {
  const r = props.listing.bookedRanges[0]
  return r ? formatRange(r.end, addDays(r.end, 5)) : ''
})
const priceLabel = computed(() => {
  if (props.showTotalPrice || breakdown.value) {
    const b = breakdown.value ?? priceBreakdown(props.listing, '2030-01-01', '2030-01-06')
    return { value: formatPrice(b?.total ?? 0), unit: `toplam (${nights.value} gece)` }
  }
  return { value: formatPrice(props.listing.pricePerNight), unit: 'gece' }
})
const linkTo = computed<RouteLocationRaw>(() => props.to ?? { name: 'listing', params: { id: props.listing.id } })
</script>

<template>
  <RouterLink
    :to="linkTo"
    class="group block"
    @mouseenter="emit('hover', listing.id)"
    @mouseleave="emit('hover', null)"
  >
    <ImageCarousel :images="listing.images.slice(0, 6)" :alt="listing.title" :class="active ? 'ring-2 ring-ink ring-offset-2' : ''">
      <div class="absolute top-3 right-3">
        <HeartButton :saved="saved" :disabled="saveDisabled" @toggle="emit('toggle-save')" />
      </div>
      <span
        v-if="listing.isGuestFavorite"
        class="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[13px] font-semibold shadow"
      >
        <AppIcon name="Award" :size="14" /> Misafir favorisi
      </span>
      <button
        type="button"
        class="absolute right-3 bottom-3 hidden items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink opacity-0 shadow transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 md:inline-flex"
        @click.prevent.stop="emit('quick-view')"
      >
        <AppIcon name="Eye" :size="14" /> Hızlı bakış
      </button>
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
        <span class="font-semibold" :class="breakdown || showTotalPrice ? 'underline' : ''">{{ priceLabel.value }}</span>
        <span>&nbsp;{{ priceLabel.unit }}</span>
      </p>
    </div>
  </RouterLink>
</template>
