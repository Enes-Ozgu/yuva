<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import DateRangePicker from '~/components/molecules/DateRangePicker.vue'
import GuestPicker from '~/components/molecules/GuestPicker.vue'
import LocationSuggestions from '~/components/molecules/LocationSuggestions.vue'
import { useSearchStore } from '~/stores/search'
import { useSearchSubmit } from '~/composables/useSearchSubmit'
import { useLocationSuggestions } from '~/composables/useLocationSuggestions'
import { formatRange } from '#shared/utils/date'
import { guestsLabel } from '#shared/utils/format'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const search = useSearchStore()
const submit = useSearchSubmit()
const step = ref<'where' | 'when' | 'who'>('where')
const { matches: locationMatches } = useLocationSuggestions(() => search.query.location)

const clearAll = (): void => {
  search.resetQuery()
  step.value = 'where'
}
const go = (): void => {
  submit()
  emit('close')
}
const pick = (v: string): void => {
  search.query.location = v
  step.value = 'when'
}
</script>

<template>
  <Teleport to="body">
    <Transition name="slide-up">
      <div v-if="open" class="fixed inset-0 z-[90] flex flex-col bg-soft md:hidden">
        <div class="flex items-center px-6 pt-4">
          <button class="grid h-9 w-9 place-items-center rounded-full border border-line bg-white" aria-label="Kapat" @click="emit('close')">
            <AppIcon name="X" :size="16" :stroke-width="2.5" />
          </button>
        </div>
        <div class="flex-1 space-y-3 overflow-y-auto p-3">
          <section class="rounded-3xl bg-white shadow-search" :class="step === 'where' ? 'p-6' : 'px-5 py-4'">
            <button v-if="step !== 'where'" class="flex w-full justify-between text-sm" @click="step = 'where'">
              <span class="text-muted">Nereye</span><span class="font-semibold">{{ search.query.location || 'Herhangi bir yer' }}</span>
            </button>
            <template v-else>
              <h2 class="mb-4 text-2xl font-bold">Nereye?</h2>
              <label class="mb-4 flex items-center gap-3 rounded-xl border border-[#b0b0b0] px-4 py-3.5">
                <AppIcon name="Search" :size="18" :stroke-width="2.5" />
                <input v-model="search.query.location" class="w-full text-sm outline-none" placeholder="Destinasyon arayın" @keydown.enter="step = 'when'" />
              </label>
              <LocationSuggestions :term="search.query.location" :matches="locationMatches" @select="pick" />
            </template>
          </section>

          <section class="rounded-3xl bg-white shadow-search" :class="step === 'when' ? 'p-6' : 'px-5 py-4'">
            <button v-if="step !== 'when'" class="flex w-full justify-between text-sm" @click="step = 'when'">
              <span class="text-muted">Ne zaman</span>
              <span class="font-semibold">{{ formatRange(search.query.checkIn, search.query.checkOut) || 'Tarih ekleyin' }}</span>
            </button>
            <template v-else>
              <h2 class="mb-4 text-2xl font-bold">Seyahatiniz ne zaman?</h2>
              <DateRangePicker v-model:check-in="search.query.checkIn" v-model:check-out="search.query.checkOut" :months="1" />
              <div class="mt-4 flex justify-between border-t border-line pt-4">
                <button class="btn-ghost text-sm" @click="search.query.checkIn = search.query.checkOut = null">Sıfırla</button>
                <button class="rounded-lg bg-ink px-6 py-2.5 text-sm font-semibold text-white" @click="step = 'who'">İleri</button>
              </div>
            </template>
          </section>

          <section class="rounded-3xl bg-white shadow-search" :class="step === 'who' ? 'p-6' : 'px-5 py-4'">
            <button v-if="step !== 'who'" class="flex w-full justify-between text-sm" @click="step = 'who'">
              <span class="text-muted">Kimler</span><span class="font-semibold">{{ guestsLabel(search.query.guests) || 'Misafir ekleyin' }}</span>
            </button>
            <template v-else>
              <h2 class="mb-2 text-2xl font-bold">Kimler geliyor?</h2>
              <GuestPicker v-model="search.query.guests" />
            </template>
          </section>
        </div>
        <footer class="flex items-center justify-between border-t border-line bg-white px-6 py-4">
          <button class="font-semibold underline" @click="clearAll">Tümünü temizle</button>
          <button class="btn-brand gap-2 py-3!" @click="go">
            <AppIcon name="Search" :size="16" :stroke-width="3" /> Ara
          </button>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>
