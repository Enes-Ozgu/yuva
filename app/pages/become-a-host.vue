<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Logo from '~/components/atoms/Logo.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import CounterRow from '~/components/molecules/CounterRow.vue'
import { AMENITIES, PROPERTY_TYPES } from '~/constants/catalog'
import { useSettingsStore } from '~/stores/settings'
import { useUiStore } from '~/stores/ui'
import { useAuthStore } from '~/stores/auth'
import { formatPrice } from '#shared/utils/format'
import { photoPool } from '~/services/photos'
import type { AmenityKey, PropertyType } from '#shared/types'

definePageMeta({ name: 'become-host', layout: 'focus', requiresAuth: true, compactHeader: true, hideFooter: true, hideMobileNav: true, title: 'Yerinizi listeleyin' })

const router = useRouter()
const settings = useSettingsStore()
const ui = useUiStore()
const auth = useAuthStore()

interface Draft {
  propertyType: PropertyType | null
  placeType: 'entire' | 'room' | null
  address: string
  city: string
  guests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: AmenityKey[]
  photos: string[]
  title: string
  description: string
  price: number
}
const initial: Draft = {
  propertyType: null, placeType: null, address: '', city: '', guests: 4, bedrooms: 1, beds: 1, baths: 1,
  amenities: [], photos: [], title: '', description: '', price: 2500,
}
const draft = reactive<Draft>({ ...initial, ...(settings.hostDraft as Partial<Draft>) })
watch(draft, (d) => (settings.hostDraft = { ...d }), { deep: true })

const steps = ['intro', 'type', 'place', 'location', 'basics', 'amenities', 'photos', 'title', 'description', 'price', 'review'] as const
type Step = (typeof steps)[number]
const idx = ref(0)
const step = computed<Step>(() => steps[idx.value] ?? 'intro')
const progress = computed(() => (idx.value / (steps.length - 1)) * 100)

const valid = computed(() => {
  switch (step.value) {
    case 'type': return !!draft.propertyType
    case 'place': return !!draft.placeType
    case 'location': return draft.address.trim().length > 4 && draft.city.trim().length > 1
    case 'photos': return draft.photos.length >= 3
    case 'title': return draft.title.trim().length >= 5
    case 'description': return draft.description.trim().length >= 20
    case 'price': return draft.price >= 100
    default: return true
  }
})

const toggleAmenity = (k: AmenityKey): void => {
  const i = draft.amenities.indexOf(k)
  if (i >= 0) draft.amenities.splice(i, 1)
  else draft.amenities.push(k)
}
const addSamplePhotos = async (): Promise<void> => {
  const pool = await photoPool(['apartment living room interior', 'holiday villa bedroom', 'apartment kitchen interior'])
  const fresh = pool.map((p) => p.src).filter((s) => !draft.photos.includes(s)).slice(0, 5)
  if (!fresh.length) ui.toast('Örnek fotoğraflar yüklenemedi, internet bağlantınızı kontrol edin.', 'error')
  draft.photos.push(...fresh)
}
const onFiles = (e: Event): void => {
  const files = Array.from((e.target as HTMLInputElement).files ?? []).slice(0, 10)
  files.forEach((f) => draft.photos.push(URL.createObjectURL(f)))
}
const publish = (): void => {
  auth.updateProfile({ isHost: true })
  settings.hostDraft = {}
  ui.toast('Tebrikler! İlanınız yayınlandı (demo).', 'success')
  void router.push('/host')
}
const saveExit = (): void => {
  ui.toast('Taslak kaydedildi')
  void router.push('/host')
}
const next = (): void => {
  if (step.value === 'review') return publish()
  idx.value++
}
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="flex h-20 items-center justify-between px-6 md:px-12">
      <Logo compact />
      <div class="flex gap-2">
        <RouterLink to="/help" class="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink">Sorularınız mı var?</RouterLink>
        <button class="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink" @click="saveExit">Kaydet ve çık</button>
      </div>
    </header>

    <main class="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-6 py-10">
      <!-- INTRO -->
      <div v-if="step === 'intro'" class="grid items-center gap-10">
        <h1 class="text-4xl font-semibold md:text-5xl">Yuva'da ev sahipliğine başlamak çok kolay</h1>
        <ol class="divide-y divide-line">
          <li v-for="(s, i) in [['Yerinizi tanıtın', 'Bazı temel bilgileri paylaşın.'], ['Öne çıkmasını sağlayın', 'Fotoğraf, başlık ve açıklama ekleyin.'], ['Bitirin ve yayınlayın', 'Fiyat belirleyin ve ilanınızı yayınlayın.']]" :key="i" class="flex gap-4 py-6">
            <span class="text-xl font-semibold">{{ i + 1 }}</span>
            <div><h3 class="text-xl font-semibold">{{ s[0] }}</h3><p class="text-muted">{{ s[1] }}</p></div>
          </li>
        </ol>
      </div>

      <!-- TYPE -->
      <div v-else-if="step === 'type'">
        <h1 class="mb-8 text-3xl font-semibold">Aşağıdakilerden hangisi yerinizi en iyi tanımlıyor?</h1>
        <div class="grid grid-cols-2 gap-4 md:grid-cols-3">
          <button v-for="p in PROPERTY_TYPES" :key="p.key" class="opt" :class="draft.propertyType === p.key && 'opt-on'" @click="draft.propertyType = p.key">
            <AppIcon :name="p.icon" :size="32" :stroke-width="1.3" /> {{ p.label }}
          </button>
        </div>
      </div>

      <!-- PLACE -->
      <div v-else-if="step === 'place'">
        <h1 class="mb-8 text-3xl font-semibold">Misafirlere ne tür bir yer sunacaksınız?</h1>
        <div class="space-y-4">
          <button class="opt-row" :class="draft.placeType === 'entire' && 'opt-on'" @click="draft.placeType = 'entire'">
            <span><b class="block text-lg">Bütün mekan</b><span class="text-muted">Misafirler mekanın tamamını kullanır.</span></span>
            <AppIcon name="House" :size="32" :stroke-width="1.3" />
          </button>
          <button class="opt-row" :class="draft.placeType === 'room' && 'opt-on'" @click="draft.placeType = 'room'">
            <span><b class="block text-lg">Oda</b><span class="text-muted">Misafirlerin kendi odası olur, ortak alanlar paylaşılır.</span></span>
            <AppIcon name="DoorOpen" :size="32" :stroke-width="1.3" />
          </button>
        </div>
      </div>

      <!-- LOCATION -->
      <div v-else-if="step === 'location'">
        <h1 class="mb-2 text-3xl font-semibold">Yeriniz nerede bulunuyor?</h1>
        <p class="mb-8 text-muted">Adresiniz yalnızca rezervasyon yapan misafirlerle paylaşılır.</p>
        <div class="overflow-hidden rounded-xl border border-[#b0b0b0]">
          <input v-model="draft.address" class="w-full border-b border-[#b0b0b0] px-4 py-4 outline-none" placeholder="Sokak adresi" />
          <input v-model="draft.city" class="w-full px-4 py-4 outline-none" placeholder="Şehir" />
        </div>
      </div>

      <!-- BASICS -->
      <div v-else-if="step === 'basics'">
        <h1 class="mb-8 text-3xl font-semibold">Yerinizle ilgili bazı temel bilgileri paylaşın</h1>
        <div class="divide-y divide-line">
          <CounterRow v-model="draft.guests" label="Misafirler" :min="1" />
          <CounterRow v-model="draft.bedrooms" label="Yatak odaları" :min="0" />
          <CounterRow v-model="draft.beds" label="Yataklar" :min="1" />
          <CounterRow v-model="draft.baths" label="Banyolar" :min="1" />
        </div>
      </div>

      <!-- AMENITIES -->
      <div v-else-if="step === 'amenities'">
        <h1 class="mb-8 text-3xl font-semibold">Misafirlere yerinizin sunduklarını anlatın</h1>
        <div class="grid grid-cols-2 gap-4 md:grid-cols-3">
          <button v-for="a in Object.values(AMENITIES)" :key="a.key" class="opt" :class="draft.amenities.includes(a.key) && 'opt-on'" @click="toggleAmenity(a.key)">
            <AppIcon :name="a.icon" :size="28" :stroke-width="1.3" /> {{ a.label }}
          </button>
        </div>
      </div>

      <!-- PHOTOS -->
      <div v-else-if="step === 'photos'">
        <h1 class="mb-2 text-3xl font-semibold">Fotoğraf ekleyin</h1>
        <p class="mb-8 text-muted">Başlamak için en az 3 fotoğraf gerekir.</p>
        <div v-if="draft.photos.length" class="mb-6 grid grid-cols-2 gap-3">
          <div v-for="(p, i) in draft.photos" :key="p" class="relative" :class="i === 0 && 'col-span-2'">
            <img :src="p" alt="" class="w-full rounded-lg object-cover" :class="i === 0 ? 'aspect-[3/2]' : 'aspect-square'" />
            <span v-if="i === 0" class="absolute top-3 left-3 rounded bg-white px-2 py-1 text-xs font-semibold">Kapak fotoğrafı</span>
            <button class="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white shadow" aria-label="Kaldır" @click="draft.photos.splice(i, 1)">
              <AppIcon name="Trash2" :size="14" />
            </button>
          </div>
        </div>
        <div class="grid place-items-center gap-4 rounded-xl border border-dashed border-[#b0b0b0] bg-soft p-10 text-center">
          <AppIcon name="Camera" :size="48" :stroke-width="1.2" />
          <label class="btn-outline cursor-pointer bg-white">Cihazdan yükle <input type="file" accept="image/*" multiple class="sr-only" @change="onFiles" /></label>
          <button class="text-sm font-semibold underline" @click="addSamplePhotos">Örnek fotoğraflar ekle</button>
        </div>
      </div>

      <!-- TITLE -->
      <div v-else-if="step === 'title'">
        <h1 class="mb-2 text-3xl font-semibold">Şimdi yerinize bir başlık verin</h1>
        <p class="mb-8 text-muted">Kısa başlıklar en iyi sonucu verir.</p>
        <textarea v-model="draft.title" maxlength="50" rows="3" class="input resize-none text-2xl" />
        <p class="mt-2 text-sm font-semibold text-muted">{{ draft.title.length }}/50</p>
      </div>

      <!-- DESCRIPTION -->
      <div v-else-if="step === 'description'">
        <h1 class="mb-2 text-3xl font-semibold">Bir açıklama oluşturun</h1>
        <p class="mb-8 text-muted">Yerinizi özel kılan şeyleri paylaşın.</p>
        <textarea v-model="draft.description" maxlength="500" rows="7" class="input resize-none" />
        <p class="mt-2 text-sm font-semibold text-muted">{{ draft.description.length }}/500</p>
      </div>

      <!-- PRICE -->
      <div v-else-if="step === 'price'" class="text-center">
        <h1 class="mb-2 text-3xl font-semibold">Şimdi fiyatınızı belirleyin</h1>
        <p class="mb-10 text-muted">İstediğiniz zaman değiştirebilirsiniz.</p>
        <div class="flex items-center justify-center gap-6">
          <button class="grid h-12 w-12 place-items-center rounded-full border border-[#b0b0b0] disabled:opacity-30" :disabled="draft.price <= 100" @click="draft.price = Math.max(100, draft.price - 100)"><AppIcon name="Minus" /></button>
          <input v-model.number="draft.price" type="number" min="100" step="50" class="w-56 rounded-xl border border-[#b0b0b0] py-4 text-center text-5xl font-bold outline-none" aria-label="Gecelik fiyat" />
          <button class="grid h-12 w-12 place-items-center rounded-full border border-[#b0b0b0]" @click="draft.price += 100"><AppIcon name="Plus" /></button>
        </div>
        <p class="mt-6 text-muted">Misafir fiyatı (hizmet bedeli dahil): <b>{{ formatPrice(draft.price * 1.14) }}</b></p>
        <p class="text-muted">Siz kazanırsınız: <b>{{ formatPrice(draft.price * 0.97) }}</b></p>
      </div>

      <!-- REVIEW -->
      <div v-else>
        <h1 class="mb-8 text-3xl font-semibold">İlanınızı gözden geçirin</h1>
        <div class="overflow-hidden rounded-xl p-4 shadow-card">
          <img :src="draft.photos[0]" alt="" class="aspect-[4/3] w-full rounded-lg object-cover" />
          <div class="mt-3 flex justify-between font-semibold"><span>{{ draft.title }}</span><span>Yeni ★</span></div>
          <p><b>{{ formatPrice(draft.price) }}</b> gece</p>
          <p class="mt-2 text-sm text-muted">{{ draft.city }} · {{ draft.guests }} misafir · {{ draft.bedrooms }} yatak odası · {{ draft.amenities.length }} olanak</p>
        </div>
      </div>
    </main>

    <footer class="sticky bottom-0 bg-white">
      <div class="h-1.5 bg-line"><div class="h-full bg-ink transition-all" :style="{ width: `${progress}%` }" /></div>
      <div class="flex items-center justify-between px-6 py-4 md:px-12">
        <button v-if="idx > 0" class="btn-ghost" @click="idx--">Geri</button>
        <span v-else />
        <button
          class="rounded-lg px-8 py-3.5 font-semibold text-white disabled:opacity-30"
          :class="step === 'intro' || step === 'review' ? 'btn-brand' : 'bg-ink'"
          :disabled="!valid"
          @click="next"
        >
          {{ step === 'intro' ? 'Başlayın' : step === 'review' ? 'Yayınla' : 'İleri' }}
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.opt {
  @apply flex flex-col items-start gap-4 rounded-xl border-2 border-line p-5 text-left font-semibold transition hover:border-ink;
}
.opt-row {
  @apply flex w-full items-center justify-between gap-4 rounded-xl border-2 border-line p-6 text-left transition hover:border-ink;
}
.opt-on {
  @apply border-ink bg-soft;
}
</style>
