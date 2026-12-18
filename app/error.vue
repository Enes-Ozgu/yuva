<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'
import Logo from '~/components/atoms/Logo.vue'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error.statusCode === 404)
const heading = computed(() => (is404.value ? 'Aradığınız sayfayı bulamıyoruz.' : 'Bir şeyler ters gitti'))
const description = computed(() =>
  is404.value
    ? 'Bağlantı değişmiş, kaldırılmış veya yanlış yazılmış olabilir.'
    : props.error.message || props.error.statusMessage || 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.',
)

const helpfulLinks = [
  { to: '/', label: 'Ana sayfa' },
  { to: '/s', label: 'Ara' },
  { to: '/help', label: 'Yardım Merkezi' },
  { to: '/host', label: "Evinizi Yuva'ya taşıyın" },
] as const

useHead({
  title: () => (is404.value ? 'Sayfa bulunamadı - Yuva' : 'Hata - Yuva'),
})

const navigate = (path: string): void => {
  void clearError({ redirect: path })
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
  <div class="flex min-h-screen flex-col bg-white text-ink">
    <header class="border-b border-line">
      <div class="container-narrow flex h-20 items-center">
        <button type="button" class="flex items-center" aria-label="Yuva ana sayfa" @click="navigate('/')">
          <Logo />
        </button>
      </div>
    </header>

    <main v-if="is404" class="container-narrow grid flex-1 items-center gap-12 py-16 md:grid-cols-2">
      <div>
        <h1 class="text-6xl leading-none font-bold md:text-[96px]">Hay aksi!</h1>
        <p class="mt-6 text-2xl md:text-3xl">{{ heading }}</p>
        <p class="mt-3 text-muted">{{ description }}</p>
        <p class="mt-4 font-semibold">Hata kodu: 404</p>
        <p class="mt-6">Yardımcı olabilecek bağlantılar:</p>
        <ul class="mt-2 space-y-1.5 underline">
          <li v-for="link in helpfulLinks" :key="link.to">
            <button type="button" class="hover:text-brand" @click="navigate(link.to)">{{ link.label }}</button>
          </li>
        </ul>
      </div>
      <svg viewBox="0 0 200 200" class="mx-auto w-64 text-brand md:w-72" aria-hidden="true">
        <path
          d="M40 100 100 45l60 55v65a5 5 0 0 1-5 5h-30v-40H75v40H45a5 5 0 0 1-5-5z"
          fill="none"
          stroke="currentColor"
          stroke-width="6"
          stroke-linejoin="round"
        />
        <text x="100" y="118" text-anchor="middle" font-size="34" font-weight="800" fill="currentColor">?</text>
      </svg>
    </main>

    <main v-else class="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <p class="text-sm font-semibold tracking-wider text-brand uppercase">
        Hata {{ error.statusCode || 500 }}
      </p>
      <h1 class="mt-3 text-3xl font-bold md:text-4xl">{{ heading }}</h1>
      <p class="mt-3 max-w-md text-muted">{{ description }}</p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" class="btn-brand" @click="navigate('/')">Ana sayfaya dön</button>
        <button type="button" class="btn-outline" @click="retry">Tekrar dene</button>
      </div>
    </main>
  </div>
</template>
