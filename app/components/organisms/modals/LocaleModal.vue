<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import { LANGUAGES, CURRENCIES } from '~/constants/catalog'
import { useSettingsStore } from '~/stores/settings'
import { useUiStore } from '~/stores/ui'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const settings = useSettingsStore()
const ui = useUiStore()
const tab = ref<'language' | 'currency'>('language')

watch(
  () => props.open,
  (v) => {
    if (v) tab.value = ui.modalPayload.tab === 'currency' ? 'currency' : 'language'
  },
)

const pickLang = (code: string): void => {
  settings.language = code
  if (code !== 'tr') ui.toast('Demo içerik yalnızca Türkçe; tercih kaydedildi.')
  emit('close')
}
const pickCurrency = (code: string): void => {
  settings.currency = code
  if (code !== 'TRY') ui.toast('Fiyatlar demoda TRY gösterilir; tercih kaydedildi.')
  emit('close')
}
</script>

<template>
  <BaseModal :open="open" title="" size="xl" @close="emit('close')">
    <div class="px-6 pb-8">
      <div class="mb-8 flex gap-6 border-b border-line">
        <button class="tab" :class="tab === 'language' && 'tab-on'" @click="tab = 'language'">Dil ve bölge</button>
        <button class="tab" :class="tab === 'currency' && 'tab-on'" @click="tab = 'currency'">Para birimi</button>
      </div>
      <template v-if="tab === 'language'">
        <h3 class="mb-6 text-[22px] font-semibold">Dil ve bölge seçin</h3>
        <div class="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-5">
          <button
            v-for="l in LANGUAGES"
            :key="l.code"
            class="rounded-lg px-3 py-2.5 text-left text-sm hover:bg-soft"
            :class="settings.language === l.code && 'ring-1 ring-ink'"
            @click="pickLang(l.code)"
          >
            <div>{{ l.label }}</div>
            <div class="text-muted">{{ l.region }}</div>
          </button>
        </div>
      </template>
      <template v-else>
        <h3 class="mb-6 text-[22px] font-semibold">Para birimi seçin</h3>
        <div class="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-5">
          <button
            v-for="c in CURRENCIES"
            :key="c.code"
            class="rounded-lg px-3 py-2.5 text-left text-sm hover:bg-soft"
            :class="settings.currency === c.code && 'ring-1 ring-ink'"
            @click="pickCurrency(c.code)"
          >
            <div>{{ c.label }}</div>
            <div class="text-muted">{{ c.code }} – {{ c.symbol }}</div>
          </button>
        </div>
      </template>
    </div>
  </BaseModal>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.tab {
  @apply -mb-px border-b-2 border-transparent py-3 text-sm font-semibold text-muted hover:text-ink;
}
.tab-on {
  @apply border-ink text-ink;
}
</style>
