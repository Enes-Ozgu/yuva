<script setup lang="ts">
import { computed } from 'vue'
import CounterRow from '~/components/molecules/CounterRow.vue'
import type { GuestCounts } from '#shared/types'

const guests = defineModel<GuestCounts>({ required: true })
const props = withDefaults(defineProps<{ maxGuests?: number; allowPets?: boolean }>(), { maxGuests: 16, allowPets: true })

const total = computed(() => guests.value.adults + guests.value.children)

const set = <K extends keyof GuestCounts>(k: K, v: number): void => {
  const next = { ...guests.value, [k]: v }
  // Children / infants / pets require at least one adult
  if (k !== 'adults' && v > 0 && next.adults === 0) next.adults = 1
  guests.value = next
}
const minAdults = computed(() => (guests.value.children || guests.value.infants || guests.value.pets ? 1 : 0))
</script>

<template>
  <div class="divide-y divide-line">
    <CounterRow
      :model-value="guests.adults"
      label="Yetişkinler"
      hint="13 yaş ve üzeri"
      :min="minAdults"
      :max="props.maxGuests - guests.children"
      @update:model-value="set('adults', $event)"
    />
    <CounterRow
      :model-value="guests.children"
      label="Çocuklar"
      hint="2-12 yaş"
      :max="props.maxGuests - guests.adults"
      @update:model-value="set('children', $event)"
    />
    <CounterRow :model-value="guests.infants" label="Bebekler" hint="2 yaş altı" :max="5" @update:model-value="set('infants', $event)" />
    <CounterRow
      :model-value="guests.pets"
      label="Evcil hayvanlar"
      :hint="allowPets ? 'Rehber hayvan mı getiriyorsunuz?' : 'Bu yerde evcil hayvana izin verilmiyor'"
      :max="allowPets ? 5 : 0"
      @update:model-value="set('pets', $event)"
    />
    <p v-if="total >= props.maxGuests" class="pt-3 text-sm text-muted">
      Bu yerde bebekler hariç en fazla {{ props.maxGuests }} misafir kalabilir.
    </p>
  </div>
</template>
