<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import AuthModal from '~/components/organisms/modals/AuthModal.vue'

definePageMeta({ name: 'login', compactHeader: true, hideFooter: true, title: 'Giriş yap' })

const route = useRoute()
const router = useRouter()
const done = (): void => {
  const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/'
  void router.replace(redirect)
}
</script>

<template>
  <div class="mx-auto my-12 max-w-[568px] rounded-xl border border-line">
    <h1 class="border-b border-line py-5 text-center font-bold">Giriş yapın veya kaydolun</h1>
    <AuthModal :open="true" inline @success="done" />
  </div>
</template>
