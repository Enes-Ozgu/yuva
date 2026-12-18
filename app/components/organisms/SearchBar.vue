<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import DateRangePicker from '~/components/molecules/DateRangePicker.vue'
import GuestPicker from '~/components/molecules/GuestPicker.vue'
import LocationSuggestions from '~/components/molecules/LocationSuggestions.vue'
import { useSearchStore, emptyGuests } from '~/stores/search'
import { useSearchSubmit } from '~/composables/useSearchSubmit'
import { useClickOutside } from '~/composables/useClickOutside'
import { useLocationSuggestions } from '~/composables/useLocationSuggestions'
import { formatRange } from '#shared/utils/date'
import { guestsLabel } from '#shared/utils/format'

type Panel = 'where' | 'when' | 'who' | null

const emit = defineEmits<{ done: [] }>()
const search = useSearchStore()
const submit = useSearchSubmit()
const panel = ref<Panel>(null)
const root = ref<HTMLElement | null>(null)
const locationInput = ref<HTMLInputElement | null>(null)
const { matches: locationMatches } = useLocationSuggestions(() => search.query.location)

useClickOutside(root, () => (panel.value = null))

const checkOut = computed({
  get: () => search.query.checkOut,
  set: (v) => {
    search.query.checkOut = v
    if (v) panel.value = 'who'
  },
})
const whenLabel = computed(() => formatRange(search.query.checkIn, search.query.checkOut))

const open = async (p: Exclude<Panel, null> | 'checkin'): Promise<void> => {
  panel.value = p === 'checkin' ? 'when' : p
  if (panel.value === 'where') {
    await nextTick()
    locationInput.value?.focus()
  }
}
const pickLocation = (v: string): void => {
  search.query.location = v
  panel.value = 'when'
}
const onSubmit = (): void => {
  panel.value = null
  submit()
  emit('done')
}
const seg = (p: Panel) => (panel.value === p ? 'bg-white shadow-card' : panel.value ? 'hover:bg-[#dddddd]' : 'hover:bg-soft')

defineExpose({ open })
</script>

<template>
  <div ref="root" class="relative mx-auto w-full max-w-[1060px]">
    <form
      class="flex h-[80px] items-center rounded-full border border-line shadow-search transition-colors"
      :class="panel ? 'bg-[#ebebeb]' : 'bg-white'"
      role="search"
      @submit.prevent="onSubmit"
    >
      <label class="flex h-full flex-[1.2] cursor-pointer flex-col justify-center rounded-full px-10" :class="seg('where')" @click="open('where')">
        <span class="text-sm font-semibold">Yer</span>
        <input
          ref="locationInput"
          v-model="search.query.location"
          class="w-full truncate bg-transparent text-[17px] outline-none placeholder:text-muted"
          placeholder="Gidilecek yerleri arayın"
          @focus="panel = 'where'"
        />
      </label>
      <span class="h-10 w-px bg-line" :class="panel && 'opacity-0'" />
      <button type="button" class="flex h-full flex-1 flex-col justify-center rounded-full px-8 text-left" :class="seg('when')" @click="open('when')">
        <span class="text-sm font-semibold">Ne zaman?</span>
        <span class="text-[17px]" :class="whenLabel ? 'text-ink' : 'text-muted'">{{ whenLabel || 'Tarih ekleyin' }}</span>
      </button>
      <span class="h-10 w-px bg-line" :class="panel && 'opacity-0'" />
      <div class="flex h-full flex-1 items-center justify-between rounded-full pr-2.5 pl-8" :class="seg('who')">
        <button type="button" class="flex min-w-0 flex-1 flex-col text-left" @click="open('who')">
          <span class="text-sm font-semibold">Kişiler</span>
          <span class="truncate text-[17px]" :class="guestsLabel(search.query.guests) ? 'text-ink' : 'text-muted'">
            {{ guestsLabel(search.query.guests) || 'Misafir ekleyin' }}
          </span>
        </button>
        <button
          v-if="panel === 'who' && guestsLabel(search.query.guests)"
          type="button"
          class="mr-1 rounded-full p-1 hover:bg-line"
          aria-label="Temizle"
          @click="search.query.guests = emptyGuests()"
        >
          <AppIcon name="X" :size="14" />
        </button>
        <button
          type="submit"
          class="flex h-[60px] min-w-[60px] items-center justify-center gap-2 rounded-full bg-brand px-4 font-semibold text-white transition-all hover:bg-brand-dark"
          aria-label="Ara"
        >
          <AppIcon name="Search" :size="20" :stroke-width="3" />
          <span v-if="panel" class="pr-1">Ara</span>
        </button>
      </div>
    </form>

    <Transition name="fade">
      <div
        v-if="panel"
        class="absolute top-[calc(100%+12px)] z-50 overflow-hidden rounded-[32px] bg-white p-8 shadow-card ring-1 ring-black/5"
        :class="{ 'left-0 w-[440px]': panel === 'where', 'left-0 right-0': panel === 'when', 'right-0 w-[440px]': panel === 'who' }"
      >
        <LocationSuggestions v-if="panel === 'where'" :term="search.query.location" :matches="locationMatches" @select="pickLocation" />
        <div v-else-if="panel === 'when'">
          <DateRangePicker v-model:check-in="search.query.checkIn" v-model:check-out="checkOut" />
          <div class="mt-4 flex justify-end">
            <button type="button" class="btn-ghost text-sm" @click="search.query.checkIn = search.query.checkOut = null">Tarihleri temizle</button>
          </div>
        </div>
        <GuestPicker v-else v-model="search.query.guests" />
      </div>
    </Transition>
  </div>
</template>
