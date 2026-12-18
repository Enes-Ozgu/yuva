<script setup lang="ts">
definePageMeta({ name: 'not-found', title: 'Sayfa bulunamadı' })

throw createError({
  statusCode: 404,
  message: 'Aradığınız sayfa bulunamadı.',
  fatal: true,
})
</script>

<template>
  <div />
</template>
