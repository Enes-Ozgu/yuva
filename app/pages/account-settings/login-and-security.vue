<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { clearPersisted } from '~/composables/usePersisted'

definePageMeta({ name: 'account-security', layout: 'account', middleware: 'auth', compactHeader: true, title: 'Giriş ve güvenlik' })

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()
const editingPw = ref(false)
const pw = ref({ current: '', next: '', confirm: '' })
const confirmReset = ref(false)
const device = (navigator.userAgent.match(/\(([^;)]+)/)?.[1] ?? 'Bu cihaz').trim()

const savePw = (): void => {
  if (pw.value.next.length < 8) return ui.toast('Yeni şifre en az 8 karakter olmalı', 'error')
  if (pw.value.next !== pw.value.confirm) return ui.toast('Şifreler eşleşmiyor', 'error')
  ui.toast('Şifre güncellendi (demo)', 'success')
  editingPw.value = false
  pw.value = { current: '', next: '', confirm: '' }
}
const signOutDevice = async (): Promise<void> => {
  await auth.logout()
  void router.push('/')
}
const resetAll = async (): Promise<void> => {
  clearPersisted()
  await auth.logout()
  void router.push('/').then(() => location.reload())
}
</script>

<template>
  <div class="container-narrow max-w-[760px]! py-12">
    <Breadcrumb :items="[{ label: 'Hesap', to: '/account-settings' }, { label: 'Giriş ve güvenlik' }]" />
    <h1 class="mb-10 text-[32px] font-semibold">Giriş ve güvenlik</h1>

    <h2 class="text-[22px] font-semibold">Giriş</h2>
    <div class="divide-y divide-line">
      <div class="py-6">
        <div class="flex justify-between">
          <h3>Şifre</h3>
          <button class="font-semibold underline" @click="editingPw = !editingPw">{{ editingPw ? 'İptal' : 'Güncelle' }}</button>
        </div>
        <p v-if="!editingPw" class="text-muted">Son güncelleme: hiç</p>
        <form v-else class="mt-4 space-y-4" @submit.prevent="savePw">
          <input v-model="pw.current" type="password" class="input" placeholder="Mevcut şifre" autocomplete="current-password" />
          <input v-model="pw.next" type="password" class="input" placeholder="Yeni şifre" autocomplete="new-password" />
          <input v-model="pw.confirm" type="password" class="input" placeholder="Şifreyi onaylayın" autocomplete="new-password" />
          <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white">Şifreyi güncelle</button>
        </form>
      </div>
    </div>

    <h2 class="mt-10 text-[22px] font-semibold">Cihaz geçmişi</h2>
    <div class="flex items-center justify-between border-b border-line py-6">
      <div><div>{{ device }} · Tarayıcı</div><div class="text-sm text-muted">Oturum açık</div></div>
      <button class="font-semibold underline" @click="signOutDevice">Cihazdan çıkış yap</button>
    </div>

    <h2 class="mt-10 text-[22px] font-semibold">Hesap</h2>
    <div class="flex items-center justify-between py-6">
      <div><div>Demo verilerini sıfırla</div><div class="text-sm text-muted">Tüm hesaplar, favoriler ve seyahatler silinir.</div></div>
      <button class="font-semibold text-brand underline" @click="confirmReset = true">Sıfırla</button>
    </div>

    <BaseModal :open="confirmReset" title="Emin misiniz?" size="sm" :full-on-mobile="false" @close="confirmReset = false">
      <p class="p-6 text-muted">Tarayıcınızda saklanan tüm Yuva demo verileri kalıcı olarak silinecek.</p>
      <template #footer>
        <div class="flex justify-between">
          <button class="btn-ghost" @click="confirmReset = false">Vazgeç</button>
          <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white" @click="resetAll">Sıfırla</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
