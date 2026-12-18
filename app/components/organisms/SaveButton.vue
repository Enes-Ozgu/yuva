<script setup lang="ts">
import { computed } from 'vue'
import type { ID } from '#shared/types'
import HeartButton from '~/components/atoms/HeartButton.vue'
import { useFavoritesStore } from '~/stores/favorites'
import { useWishlistToggle } from '~/composables/useWishlistToggle'

/** ORGANISM — HeartButton atomunu favori store'una ve auth kapısına bağlar. */
const props = withDefaults(
  defineProps<{
    listingId: ID
    variant?: 'overlay' | 'inline'
  }>(),
  { variant: 'overlay' },
)

const favorites = useFavoritesStore()
const toggle = useWishlistToggle()
const saved = computed(() => favorites.isSaved(props.listingId))
</script>

<template>
  <HeartButton :saved="saved" :variant="variant" :disabled="!favorites.ready" @toggle="toggle(listingId)" />
</template>
