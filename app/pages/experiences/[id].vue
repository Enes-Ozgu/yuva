<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import CounterRow from '~/components/molecules/CounterRow.vue'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useOrdersStore } from '~/stores/orders'
import { useCartStore } from '~/stores/cart'
import { addDays, formatLong, parseISODate, today } from '#shared/utils/date'
import { formatPrice, formatRating } from '#shared/utils/format'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'
import { ApiError, api } from '~/services/api'
import type { Experience } from '#shared/types'

definePageMeta({ name: 'experience', compactHeader: true, hideMobileNav: true, title: 'Deneyim' })

const props = usePageParams<{ id: string }>()
const catalog = useCatalogStore()
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()
const orders = useOrdersStore()
const cart = useCartStore()

const { data: expData, status, error, refresh } = await useAsyncData(
  () => `experience:${props.id}`,
  async () => {
    try {
      const [exp, all] = await Promise.all([
        api.experience(props.id),
        api.experiences().catch(() => [] as Experience[]),
      ])
      if (all.length) catalog.upsertExperiences(all)
      catalog.upsertExperiences([exp])
      return { id: exp.id, allIds: all.map((e) => e.id) }
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        throw createError({ statusCode: 404, message: 'Deneyim bulunamadı', fatal: true })
      }
      throw e
    }
  },
)

if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, message: 'Deneyim bulunamadı', fatal: true })
}

const loading = computed(() => status.value === 'pending')
const exp = computed(() => (expData.value ? catalog.getExperience(expData.value.id) : undefined))
const others = computed<Experience[]>(() =>
  (expData.value?.allIds ?? [])
    .map((id) => catalog.getExperience(id))
    .filter((e): e is Experience => !!e && e.id !== props.id && (e.city === exp.value?.city || e.category === exp.value?.category))
    .slice(0, 4),
)

usePageSeo({
  title: () => (exp.value ? `${exp.value.title} · ${exp.value.city}` : 'Deneyim'),
  description: () => (exp.value ? `${exp.value.city} — ${exp.value.description.slice(0, 150)}` : 'Yuva yerel deneyimleri.'),
  image: () => exp.value?.image,
  type: 'article',
})

const weekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' })
const days = computed(() => Array.from({ length: 10 }, (_, i) => addDays(today(), i + 1)))
const date = ref(days.value[0] ?? today())
const time = ref<string | null>(null)
const guests = ref(1)
const booking = ref(false)
const total = computed(() => (exp.value?.price ?? 0) * guests.value)

const book = (): void => {
  const current = exp.value
  const selectedTime = time.value
  if (!current || !selectedTime) return
  ui.requireAuth(auth.isLoggedIn, async () => {
    booking.value = true
    try {
      await new Promise((r) => setTimeout(r, 800))
      await orders.bookExperience({ experienceId: current.id, date: date.value, time: selectedTime, guests: guests.value, total: total.value })
      ui.toast('Deneyim rezervasyonunuz onaylandı!', 'success')
      void router.push({ name: 'trips', query: { tab: 'experiences' } })
    } catch {
      if (!orders.syncError) ui.toast('Deneyim rezervasyonu tamamlanamadı.', 'error')
    } finally {
      booking.value = false
    }
  })
}

/** Deneyimi (gün + saat + kişi) sepete ekler. */
const addToCart = (): void => {
  if (!cart.ready || !exp.value || !time.value) return
  cart.addExperience({ experienceId: exp.value.id, date: date.value, time: time.value, guests: guests.value })
  ui.toast('Deneyim sepete eklendi', 'success')
  cart.drawerOpen = true
}
</script>

<template>
  <div v-if="error && !exp" class="container-narrow py-24 text-center">
    <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
    <h1 class="mt-4 text-2xl font-semibold">Deneyim yüklenemedi</h1>
    <p class="mt-2 text-muted">{{ error.message || 'Lütfen tekrar deneyin.' }}</p>
    <div class="mt-6 flex justify-center gap-3">
      <button type="button" class="btn-outline" @click="refresh()">Tekrar dene</button>
      <RouterLink to="/experiences" class="btn-ghost">Deneyimlere dön</RouterLink>
    </div>
  </div>

  <div v-else-if="loading && !exp" class="container-narrow animate-pulse py-8">
    <div class="h-8 w-2/3 rounded bg-line/60" />
    <div class="mt-6 h-[360px] rounded-xl bg-line/60" />
  </div>

  <div v-else-if="!exp" class="container-narrow py-24 text-center">
    <h1 class="text-2xl font-semibold">Deneyim bulunamadı</h1>
    <RouterLink to="/experiences" class="btn-outline mt-6">Deneyimlere dön</RouterLink>
  </div>

  <article v-else class="container-narrow py-8 pb-28 md:pb-12">
    <button type="button" class="mb-4 flex items-center gap-1 text-sm font-semibold hover:underline" @click="router.push('/experiences')">
      <AppIcon name="ChevronLeft" :size="16" /> Tüm deneyimler
    </button>
    <h1 class="text-[26px] font-semibold md:text-[32px]">{{ exp.title }}</h1>
    <p class="mt-1 flex flex-wrap items-center gap-1 text-sm">
      <AppIcon name="Star" :size="13" class="fill-ink" /> <b>{{ formatRating(exp.rating) }}</b>
      <span class="text-muted">({{ exp.reviewsCount }}) · {{ exp.city }} · {{ exp.category }}</span>
    </p>

    <div class="mt-6 grid h-[clamp(260px,38vw,480px)] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl">
      <img v-for="(src, i) in exp.images" :key="i" :src="src" :alt="exp.title" class="h-full w-full object-cover" :class="i === 0 ? 'col-span-4 row-span-2 md:col-span-2' : 'hidden md:block'" />
    </div>

    <div class="mt-10 grid gap-16 md:grid-cols-[1fr_minmax(300px,372px)]">
      <div>
        <section class="flex items-center justify-between border-b border-line pb-8">
          <div>
            <h2 class="text-[22px] font-semibold">Ev sahibi: {{ exp.hostName }}</h2>
            <p class="text-muted">{{ exp.durationHours }} saat · En fazla {{ exp.maxGuests }} kişi · {{ exp.languages.join(', ') }}</p>
          </div>
          <span class="grid h-14 w-14 place-items-center rounded-full bg-ink text-xl font-bold text-white">{{ exp.hostName.charAt(0) }}</span>
        </section>
        <section class="border-b border-line py-8">
          <h2 class="mb-3 text-[22px] font-semibold">Ne yapacaksınız</h2>
          <p class="leading-7">{{ exp.description }}</p>
        </section>
        <section class="border-b border-line py-8">
          <h2 class="mb-4 text-[22px] font-semibold">Neler dahil</h2>
          <ul class="grid gap-3 sm:grid-cols-2">
            <li v-for="x in exp.includes" :key="x" class="flex items-center gap-3"><AppIcon name="CircleCheck" :size="20" class="text-emerald-600" /> {{ x }}</li>
          </ul>
        </section>
        <section class="py-8">
          <h2 class="mb-2 text-[22px] font-semibold">Buluşma noktası</h2>
          <p class="flex items-center gap-2"><AppIcon name="MapPin" :size="18" /> {{ exp.meetingPoint }}, {{ exp.city }}</p>
          <p class="mt-4 text-sm text-muted">Başlangıçtan 24 saat öncesine kadar ücretsiz iptal.</p>
        </section>
      </div>

      <aside>
        <div class="sticky top-28 rounded-xl border border-line p-6 shadow-card">
          <p><span class="text-[22px] font-semibold">{{ formatPrice(exp.price) }}</span> / kişi</p>

          <h3 class="mt-6 mb-2 text-sm font-semibold">Tarih</h3>
          <div class="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <button
              v-for="d in days"
              :key="d"
              type="button"
              class="shrink-0 rounded-xl border px-3 py-2 text-sm"
              :class="date === d ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'"
              @click="date = d; time = null"
            >
              {{ weekday.format(parseISODate(d)) }}
            </button>
          </div>

          <h3 class="mt-5 mb-2 text-sm font-semibold">Saat</h3>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="s in exp.slots"
              :key="s"
              type="button"
              class="rounded-xl border px-3 py-3 text-left text-sm"
              :class="time === s ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink'"
              @click="time = s"
            >
              <b>{{ s }}</b><span class="block text-xs text-muted">{{ exp.durationHours }} saat</span>
            </button>
          </div>

          <div class="mt-2 border-t border-line"><CounterRow v-model="guests" label="Kişi" :min="1" :max="exp.maxGuests" /></div>

          <button type="button" class="btn-brand mt-2 w-full" :disabled="!time || booking" @click="book">
            <span v-if="booking" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            <span v-else>{{ time ? `${formatPrice(total)} · Rezervasyon yapın` : 'Saat seçin' }}</span>
          </button>
          <button type="button" class="btn-outline mt-3 w-full gap-2" :disabled="!time || !cart.ready" @click="addToCart">
            <AppIcon name="ShoppingBag" :size="18" /> Sepete ekle
          </button>
          <p v-if="time" class="mt-3 text-center text-sm text-muted">{{ formatLong(date) }} · {{ time }}</p>
        </div>
      </aside>
    </div>

    <section v-if="others.length" class="mt-12 border-t border-line pt-12">
      <h2 class="mb-6 text-[22px] font-semibold">Benzer deneyimler</h2>
      <div class="grid grid-cols-2 gap-6 lg:grid-cols-4">
        <RouterLink v-for="o in others" :key="o.id" :to="{ name: 'experience', params: { id: o.id } }" class="group">
          <img :src="o.image" :alt="o.title" class="aspect-[4/5] w-full rounded-xl object-cover transition group-hover:brightness-90" />
          <p class="mt-2 line-clamp-2 text-sm font-semibold">{{ o.title }}</p>
          <p class="text-sm text-muted">{{ formatPrice(o.price) }} / kişi</p>
        </RouterLink>
      </div>
    </section>
  </article>
</template>
