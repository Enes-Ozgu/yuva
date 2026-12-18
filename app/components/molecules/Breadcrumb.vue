<script setup lang="ts">
export interface BreadcrumbItem {
  label: string
  to?: string
}

defineProps<{ items: readonly BreadcrumbItem[] }>()
</script>

<template>
  <nav class="mb-2 text-sm" aria-label="Breadcrumb">
    <template v-for="(item, index) in items" :key="`${item.label}-${index}`">
      <span v-if="index > 0" class="mx-2" aria-hidden="true">›</span>
      <RouterLink
        v-if="item.to && index < items.length - 1"
        :to="item.to"
        class="font-semibold hover:underline"
      >
        {{ item.label }}
      </RouterLink>
      <span v-else :aria-current="index === items.length - 1 ? 'page' : undefined">
        {{ item.label }}
      </span>
    </template>
  </nav>
</template>
