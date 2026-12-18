<script setup lang="ts">
definePageMeta({ name: 'not-found', compactHeader: true, title: 'Sayfa bulunamadı' })
</script>

<template>
  <div class="container-narrow grid items-center gap-12 py-20 md:grid-cols-2">
    <div>
      <h1 class="text-[120px] leading-none font-bold">Hay aksi!</h1>
      <p class="mt-6 text-3xl">Aradığınız sayfayı bulamıyoruz.</p>
      <p class="mt-4 font-semibold">Hata kodu: 404</p>
      <p class="mt-6">Yardımcı olabilecek bağlantılar:</p>
      <ul class="mt-2 space-y-1 underline">
        <li><RouterLink to="/">Ana sayfa</RouterLink></li>
        <li><RouterLink to="/s">Ara</RouterLink></li>
        <li><RouterLink to="/help">Yardım Merkezi</RouterLink></li>
        <li><RouterLink to="/host">Evinizi Yuva'ya taşıyın</RouterLink></li>
      </ul>
    </div>
    <svg viewBox="0 0 200 200" class="mx-auto w-72 text-brand" aria-hidden="true">
      <path d="M40 100 100 45l60 55v65a5 5 0 0 1-5 5h-30v-40H75v40H45a5 5 0 0 1-5-5z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" />
      <text x="100" y="118" text-anchor="middle" font-size="34" font-weight="800" fill="currentColor">?</text>
    </svg>
  </div>
</template>
