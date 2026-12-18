<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import ToggleSwitch from '~/components/atoms/ToggleSwitch.vue'
import { useSearchStore, defaultFilters } from '~/stores/search'
import { AMENITIES, PROPERTY_TYPES } from '~/constants/catalog'
import { filterListings, priceHistogram } from '#shared/utils/filter'
import { useCatalogStore } from '~/stores/catalog'
import type { AmenityKey, PlaceType, PropertyType, SearchFilters } from '#shared/types'
import { formatPrice } from '#shared/utils/format'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const search = useSearchStore()
const catalog = useCatalogStore()

const loading = ref(false)
async function ensureCatalog(): Promise<void> {
  if (catalog.ready) return
  loading.value = true
  try {
    await catalog.init()
  } finally {
    loading.value = false
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen && !catalog.ready) void ensureCatalog()
  },
  { immediate: true },
)

const draft = reactive<SearchFilters>(defaultFilters())
watch(
  () => search.filters,
  (f) => Object.assign(draft, structuredClone({ ...f, amenities: [...f.amenities], propertyTypes: [...f.propertyTypes] })),
  { immediate: true, deep: true },
)

/** Katalog (yerel API'den yüklenen ilanlar) üzerinden fiyat histogramı ve canlı sonuç sayısı. */
const hist = computed(() => {
  if (!catalog.listings.length) return { min: 0, max: 0, counts: [] as number[] }
  return priceHistogram(catalog.listings)
})
const hasPriceRange = computed(() => hist.value.counts.length > 0 && hist.value.max > hist.value.min)
const priceMin = computed({
  get: () => draft.priceMin ?? hist.value.min,
  set: (v) => {
    draft.priceMin = v <= hist.value.min ? null : v
  },
})
const priceMax = computed({
  get: () => draft.priceMax ?? hist.value.max,
  set: (v) => {
    draft.priceMax = v >= hist.value.max ? null : v
  },
})
const peak = computed(() => Math.max(1, ...hist.value.counts))
const step = computed(() => (hist.value.counts.length > 0 ? (hist.value.max - hist.value.min) / hist.value.counts.length : 1))

const resultCount = computed(() =>
  filterListings(catalog.listings, { ...search.query, category: search.category, filters: draft }, catalog.getHost).length,
)

const placeTypes: { key: PlaceType; label: string }[] = [
  { key: 'any', label: 'Herhangi bir tür' },
  { key: 'room', label: 'Oda' },
  { key: 'entire', label: 'Evin tamamı' },
]
const showAllAmenities = ref(false)
const amenityList = computed(() => Object.values(AMENITIES).slice(0, showAllAmenities.value ? undefined : 8))

const toggle = <T,>(arr: T[], v: T): void => {
  const i = arr.indexOf(v)
  if (i >= 0) arr.splice(i, 1)
  else arr.push(v)
}

const apply = (): void => {
  Object.assign(search.filters, structuredClone({ ...draft, amenities: [...draft.amenities], propertyTypes: [...draft.propertyTypes] }))
  emit('close')
}
const clear = (): void => {
  Object.assign(draft, defaultFilters())
}

const rooms = [
  { key: 'bedrooms', label: 'Yatak odaları' },
  { key: 'beds', label: 'Yataklar' },
  { key: 'baths', label: 'Banyolar' },
] as const
</script>

<template>
  <BaseModal :open="open" title="Filtreler" size="lg" @close="emit('close')">
    <div v-if="!catalog.ready" class="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <template v-if="catalog.error && !loading">
        <p class="text-sm text-muted">Filtre verileri yüklenemedi: {{ catalog.error }}</p>
        <button class="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black" @click="ensureCatalog">
          Tekrar dene
        </button>
      </template>
      <p v-else class="text-sm text-muted">Filtreler yükleniyor...</p>
    </div>

    <div v-else class="divide-y divide-line px-6">
      <section class="py-8">
        <h3 class="text-[22px] font-semibold">Yer türü</h3>
        <div class="mt-6 grid grid-cols-3 rounded-xl border border-line p-1">
          <button
            v-for="p in placeTypes"
            :key="p.key"
            class="rounded-lg py-4 text-sm font-semibold transition"
            :class="draft.placeType === p.key ? 'bg-ink text-white' : 'hover:bg-soft'"
            @click="draft.placeType = p.key"
          >
            {{ p.label }}
          </button>
        </div>
      </section>

      <section v-if="hasPriceRange" class="py-8">
        <h3 class="text-[22px] font-semibold">Fiyat aralığı</h3>
        <p class="text-sm text-muted">Ücretler dahil, vergiler hariç gecelik fiyatlar</p>
        <div class="mt-8 flex h-16 items-end gap-[2px] px-3">
          <span
            v-for="(c, i) in hist.counts"
            :key="i"
            class="flex-1 rounded-t-sm"
            :class="hist.min + i * step >= priceMin && hist.min + i * step <= priceMax ? 'bg-brand' : 'bg-line'"
            :style="{ height: `${Math.max(4, (c / peak) * 100)}%` }"
          />
        </div>
        <div class="relative h-6">
          <input v-model.number="priceMin" type="range" :min="hist.min" :max="hist.max" :step="50" class="range" aria-label="Minimum fiyat" />
          <input v-model.number="priceMax" type="range" :min="hist.min" :max="hist.max" :step="50" class="range" aria-label="Maksimum fiyat" />
        </div>
        <div class="mt-4 flex items-center justify-between gap-6">
          <div class="flex-1 rounded-xl border border-[#b0b0b0] px-4 py-2 text-center">
            <div class="text-xs text-muted">Minimum</div>
            <div>{{ formatPrice(priceMin) }}</div>
          </div>
          <div class="flex-1 rounded-xl border border-[#b0b0b0] px-4 py-2 text-center">
            <div class="text-xs text-muted">Maksimum</div>
            <div>{{ formatPrice(priceMax) }}{{ draft.priceMax == null ? '+' : '' }}</div>
          </div>
        </div>
      </section>

      <section class="py-8">
        <h3 class="mb-4 text-[22px] font-semibold">Odalar ve yataklar</h3>
        <div v-for="r in rooms" :key="r.key" class="flex items-center justify-between py-3">
          <span>{{ r.label }}</span>
          <div class="flex items-center gap-3">
            <button class="counter" :disabled="draft[r.key] === 0" @click="draft[r.key]--"><AppIcon name="Minus" :size="14" /></button>
            <span class="w-16 text-center text-sm">{{ draft[r.key] === 0 ? 'Fark etmez' : `${draft[r.key]}+` }}</span>
            <button class="counter" :disabled="draft[r.key] >= 8" @click="draft[r.key]++"><AppIcon name="Plus" :size="14" /></button>
          </div>
        </div>
      </section>

      <section class="py-8">
        <h3 class="mb-6 text-[22px] font-semibold">Olanaklar</h3>
        <div class="flex flex-wrap gap-3">
          <button
            v-for="a in amenityList"
            :key="a.key"
            class="flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition"
            :class="draft.amenities.includes(a.key) ? 'border-ink bg-soft ring-1 ring-ink' : 'border-line hover:border-ink'"
            @click="toggle<AmenityKey>(draft.amenities, a.key)"
          >
            <AppIcon :name="a.icon" :size="18" /> {{ a.label }}
          </button>
        </div>
        <button class="mt-6 font-semibold underline" @click="showAllAmenities = !showAllAmenities">
          {{ showAllAmenities ? 'Daha az göster' : 'Daha fazla göster' }}
        </button>
      </section>

      <section class="py-8">
        <h3 class="mb-6 text-[22px] font-semibold">Rezervasyon seçenekleri</h3>
        <div class="space-y-6">
          <div class="flex items-center justify-between gap-4">
            <div><div>Anında Rezervasyon</div><div class="text-sm text-muted">Ev sahibi onayı beklemeden rezervasyon yapın</div></div>
            <ToggleSwitch v-model="draft.instantBook" label="Anında rezervasyon" />
          </div>
          <div class="flex items-center justify-between gap-4">
            <div><div>Misafir favorisi</div><div class="text-sm text-muted">Misafirlerin en çok sevdiği evler</div></div>
            <ToggleSwitch v-model="draft.guestFavorite" label="Misafir favorisi" />
          </div>
          <div class="flex items-center justify-between gap-4">
            <div><div>Süper Ev Sahibi</div><div class="text-sm text-muted">Deneyimli ve yüksek puanlı ev sahipleri</div></div>
            <ToggleSwitch v-model="draft.superhost" label="Süper ev sahibi" />
          </div>
        </div>
      </section>

      <section class="py-8">
        <h3 class="mb-6 text-[22px] font-semibold">Mülk türü</h3>
        <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
          <button
            v-for="p in PROPERTY_TYPES"
            :key="p.key"
            class="flex flex-col items-start gap-8 rounded-xl border p-4 text-left font-semibold transition"
            :class="draft.propertyTypes.includes(p.key) ? 'border-ink bg-soft ring-1 ring-ink' : 'border-line hover:border-ink'"
            @click="toggle<PropertyType>(draft.propertyTypes, p.key)"
          >
            <AppIcon :name="p.icon" :size="30" :stroke-width="1.4" /> {{ p.label }}
          </button>
        </div>
      </section>
    </div>

    <template #footer>
      <div class="flex items-center justify-between">
        <button class="btn-ghost" @click="clear">Tümünü temizle</button>
        <button
          class="rounded-lg bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black disabled:opacity-50"
          :disabled="!catalog.ready"
          @click="apply"
        >
          {{ catalog.ready ? `${resultCount > 1000 ? '1.000+' : resultCount} yeri göster` : 'Yükleniyor...' }}
        </button>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.counter {
  @apply grid h-8 w-8 place-items-center rounded-full border border-[#b0b0b0] text-muted hover:border-ink hover:text-ink disabled:border-line disabled:text-line;
}
.range {
  @apply pointer-events-none absolute inset-x-0 top-0 h-6 w-full appearance-none bg-transparent;
}
.range::-webkit-slider-thumb {
  @apply pointer-events-auto h-8 w-8 cursor-grab appearance-none rounded-full border border-line bg-white shadow-md;
}
.range::-moz-range-thumb {
  @apply pointer-events-auto h-8 w-8 cursor-grab rounded-full border border-line bg-white shadow-md;
}
.range::-webkit-slider-runnable-track {
  @apply h-0.5 bg-line;
}
</style>
