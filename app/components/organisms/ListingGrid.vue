<script setup lang="ts">
import type { Listing } from '#shared/types'
import SkeletonBox from '~/components/atoms/SkeletonBox.vue'
import ListingTile from '~/components/organisms/ListingTile.vue'

withDefaults(defineProps<{ listings: Listing[]; loading?: boolean; cols?: 'full' | 'split'; activeId?: string | null; campaignSlug?: string }>(), {
  cols: 'full',
  activeId: null,
})
defineEmits<{ hover: [id: string | null] }>()
</script>

<template>
  <div
    class="grid gap-x-6 gap-y-10"
    :class="
      cols === 'full'
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6'
        : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
    "
  >
    <template v-if="loading">
      <div v-for="i in 12" :key="i">
        <SkeletonBox class="aspect-[20/19]" rounded="xl" />
        <SkeletonBox class="mt-3 h-4 w-2/3" rounded="sm" />
        <SkeletonBox class="mt-2 h-4 w-1/2" rounded="sm" />
        <SkeletonBox class="mt-2 h-4 w-1/3" rounded="sm" />
      </div>
    </template>
    <ListingTile v-for="l in listings" v-else :key="l.id" :listing="l" :active="activeId === l.id" :campaign-slug="campaignSlug" @hover="$emit('hover', $event)" />
  </div>
</template>
