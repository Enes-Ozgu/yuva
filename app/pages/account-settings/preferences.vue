<script setup lang="ts">
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import { useSettingsStore } from '~/stores/settings'
import { useUiStore } from '~/stores/ui'
import { LANGUAGES, CURRENCIES } from '~/constants/catalog'
import { computed } from 'vue'

definePageMeta({ name: 'account-preferences', layout: 'account', middleware: 'auth', compactHeader: true, title: 'Genel tercihler' })

const settings = useSettingsStore()
const ui = useUiStore()
const lang = computed(() => LANGUAGES.find((l) => l.code === settings.language))
const cur = computed(() => CURRENCIES.find((c) => c.code === settings.currency))
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
</script>

<template>
  <div class="container-narrow max-w-[760px]! py-12">
    <Breadcrumb :items="[{ label: 'Hesap', to: '/account-settings' }, { label: 'Genel tercihler' }]" />
    <h1 class="mb-10 text-[32px] font-semibold">Genel tercihler</h1>
    <div class="divide-y divide-line">
      <div class="flex justify-between py-6">
        <div><h2>Tercih edilen dil</h2><p class="text-muted">{{ lang?.label }} ({{ lang?.region }})</p></div>
        <button class="font-semibold underline" @click="ui.open('locale')">Düzenle</button>
      </div>
      <div class="flex justify-between py-6">
        <div><h2>Tercih edilen para birimi</h2><p class="text-muted">{{ cur?.label }} ({{ cur?.code }})</p></div>
        <button class="font-semibold underline" @click="ui.open('locale', { tab: 'currency' })">Düzenle</button>
      </div>
      <div class="py-6"><h2>Saat dilimi</h2><p class="text-muted">{{ tz }}</p></div>
    </div>
  </div>
</template>
