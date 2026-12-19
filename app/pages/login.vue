<script setup lang="ts">
import { useRouter } from 'vue-router'
import AuthModal from '~/components/organisms/modals/AuthModal.vue'
import { useAuthRedirect } from '~/composables/useAuthRedirect'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'login', layout: 'auth', middleware: 'guest', title: 'Giriş yap' })

usePageSeo({
  title: 'Giriş yap',
  description: 'Yuva hesabınıza giriş yaparak rezervasyonlarınızı, favorilerinizi ve mesajlarınızı yönetin.',
})

const router = useRouter()
const { target, query: redirectQuery } = useAuthRedirect()

const done = (): void => {
  void router.replace(target.value)
}
</script>

<template>
  <div>
    <h1 class="border-b border-line py-5 text-center font-bold">Giriş yapın veya kaydolun</h1>
    <AuthModal :open="true" inline @success="done" />
    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-6 py-4 text-sm text-muted">
      <RouterLink :to="{ name: 'register', query: redirectQuery }" class="font-semibold text-ink underline">
        Yeni hesap oluştur
      </RouterLink>
      <RouterLink :to="{ name: 'forgot-password', query: redirectQuery }" class="font-semibold text-ink underline">
        Şifremi unuttum
      </RouterLink>
    </div>
  </div>
</template>
