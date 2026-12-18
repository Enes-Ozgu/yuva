<script setup lang="ts">
import { computed } from 'vue'
import type { ID } from '#shared/types'
import HeartButton from '~/components/atoms/HeartButton.vue'
import { useUserDataStore } from '~/stores/user-data'
import { useWishlistToggle } from '~/composables/useWishlistToggle'

/** ORGANISM — HeartButton atomunu favori store'una ve auth kapısına bağlar. */
const props = withDefaults(
  defineProps<{
    listingId: ID
    variant?: 'overlay' | 'inline'
  }>(),
  { variant: 'overlay' },
)

const userData = useUserDataStore()
const toggle = useWishlistToggle()
const saved = computed(() => userData.isSaved(props.listingId))
</script>

<template>
  <HeartButton :saved="saved" :variant="variant" @toggle="toggle(listingId)" />
</template>
