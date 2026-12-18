<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error.statusCode === 404)
const heading = computed(() => (is404.value ? 'Aradığınız sayfa bulunamadı' : 'Bir şeyler ters gitti'))
const description = computed(() =>
  is404.value
    ? 'Bağlantı değişmiş, kaldırılmış veya yanlış yazılmış olabilir.'
    : props.error.statusMessage || 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.',
)

useHead({
  title: () => (is404.value ? 'Sayfa bulunamadı - Yuva' : 'Hata - Yuva'),
})

const goHome = (): void => {
  void clearError({ redirect: '/' })
}

const retry = (): void => {
  if (import.meta.client) {
    window.location.reload()
    return
  }
  void clearError()
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-16 text-center text-ink">
    <p class="text-sm font-semibold tracking-wider text-brand uppercase">
      Hata {{ error.statusCode || 500 }}
    </p>
    <h1 class="mt-3 text-3xl font-bold md:text-4xl">{{ heading }}</h1>
    <p class="mt-3 max-w-md text-muted">{{ description }}</p>
    <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
      <button type="button" class="btn-brand" @click="goHome">Ana sayfaya dön</button>
      <button type="button" class="btn-outline" @click="retry">Tekrar dene</button>
    </div>
  </div>
</template>
