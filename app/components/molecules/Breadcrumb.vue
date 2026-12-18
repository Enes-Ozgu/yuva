<script setup lang="ts">
defineProps<{ current: string }>()
</script>

<template>
  <nav class="mb-2 text-sm" aria-label="Breadcrumb">
    <RouterLink to="/account-settings" class="font-semibold hover:underline">Hesap</RouterLink>
    <span class="mx-2">›</span>
    <span>{{ current }}</span>
  </nav>
</template>
