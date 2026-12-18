<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import DateRangePicker from '~/components/molecules/DateRangePicker.vue'
import SaveButton from '~/components/organisms/SaveButton.vue'
import ReservationCard from '~/components/organisms/ReservationCard.vue'
import ListingTile from '~/components/organisms/ListingTile.vue'
import ListingsMap from '~/components/organisms/ListingsMap.vue'
import { useCatalogStore } from '~/stores/catalog'
import { useSearchStore } from '~/stores/search'
import { useUiStore } from '~/stores/ui'
import { useAuthStore } from '~/stores/auth'
import { useFavoritesStore } from '~/stores/favorites'
import { useReviewsStore } from '~/stores/reviews'
import { useInboxStore } from '~/stores/inbox'
import { usePageSeo } from '~/composables/usePageSeo'
import { useAfterHydration } from '~/composables/useAfterHydration'
import { api, ApiError } from '~/services/api'
import { AMENITIES, AMENITY_GROUP_LABELS } from '~/constants/catalog'
import { formatPrice, formatRating } from '#shared/utils/format'
import { formatMonthYear, formatShort, toISODate } from '#shared/utils/date'
import { priceBreakdown, isListingEligibleForCampaign } from '~/utils/pricing'
import type { Amenity, Campaign, Listing, RatingBreakdown, Review } from '#shared/types'

definePageMeta({ name: 'listing', compactHeader: true, hideMobileNav: true })

const props = usePageParams<{ id: string }>()
const route = useRoute()
const catalog = useCatalogStore()
const router = useRouter()
const search = useSearchStore()
const ui = useUiStore()
const auth = useAuthStore()
const favorites = useFavoritesStore()
const reviewsStore = useReviewsStore()
const inbox = useInboxStore()

const campaignSlug = computed(() => {
  const raw = route.query.campaign
  return typeof raw === 'string' && raw.length > 0 ? raw : null
})

const { data: roomData, status, error, refresh } = await useAsyncData(
  () => `room:${props.id}:${campaignSlug.value ?? ''}`,
  async () => {
    try {
      const slug = campaignSlug.value
      const [det, sim, cmp] = await Promise.all([
        catalog.detail(props.id),
        catalog.similar(props.id).catch(() => [] as Listing[]),
        slug
          ? Promise.resolve(catalog.getCampaign(slug)).then((cached) => cached ?? api.campaign(slug).catch(() => null))
          : Promise.resolve<Campaign | null>(null),
      ])
      return {
        listingId: det.listing.id,
        hostId: det.host.id,
        reviews: det.reviews,
        similarIds: sim.map((l) => l.id),
        campaign: cmp,
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        throw createError({ statusCode: 404, message: 'İlan bulunamadı', fatal: true })
      }
      throw e
    }
  },
)

if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, message: 'İlan bulunamadı', fatal: true })
}

const loading = computed(() => status.value === 'pending')
const listing = computed(() => (roomData.value ? catalog.getListing(roomData.value.listingId) : undefined))
const host = computed(() => (roomData.value ? catalog.getHost(roomData.value.hostId) : undefined))
const userListingReviews = computed<Review[]>(() =>
  reviewsStore.forListing(props.id).map((r) => ({
    id: r.id,
    listingId: r.listingId,
    author: r.authorName,
    avatar: '',
    location: 'Yuva misafiri',
    date: toISODate(new Date(r.createdAt)),
    rating: r.rating,
    text: r.text,
  })),
)
const reviews = computed<Review[]>(() => {
  const apiReviews = roomData.value?.reviews ?? []
  const userIds = new Set(userListingReviews.value.map((r) => r.id))
  return [...userListingReviews.value, ...apiReviews.filter((r) => !userIds.has(r.id))].sort((a, b) =>
    b.date.localeCompare(a.date),
  )
})
const displayReviewsCount = computed(() =>
  Math.max(reviews.value.length, (listing.value?.reviewsCount ?? 0) + userListingReviews.value.length),
)
const similar = computed<Listing[]>(() =>
  (roomData.value?.similarIds ?? []).map((id) => catalog.getListing(id)).filter((l): l is Listing => !!l),
)

usePageSeo({
  title: () => (listing.value ? `${listing.value.title} · ${listing.value.city}` : 'İlan'),
  description: () =>
    listing.value
      ? `${listing.value.subtitle} — ${listing.value.city}, ${listing.value.country}. ${listing.value.description.slice(0, 140)}`
      : 'Yuva konaklama ilanı.',
  image: () => listing.value?.images[0],
  type: 'article',
})

let active = true
let viewToken = 0

async function recordView(id: string): Promise<void> {
  const token = ++viewToken
  await auth.init()
  if (!active || token !== viewToken || props.id !== id) return
  const uid = auth.user?.id
  if (!uid) return
  await favorites.whenReady()
  if (!active || token !== viewToken || props.id !== id || auth.user?.id !== uid) return
  favorites.trackView(id)
}

onUnmounted(() => {
  active = false
})

if (import.meta.client) {
  useAfterHydration(() => {
    if (!active) return
    void recordView(props.id)
    void reviewsStore.loadForListing(props.id)
  })
}

watch(
  () => props.id,
  (id) => {
    if (import.meta.client) {
      void recordView(id)
      void reviewsStore.loadForListing(id)
    }
  },
)

const showDescription = ref(false)
const showAmenities = ref(false)
const showReviews = ref(false)

const amenityGroups = computed(() => {
  const groups: Partial<Record<Amenity['group'], Amenity[]>> = {}
  listing.value?.amenities.forEach((k) => {
    const a = AMENITIES[k]
    ;(groups[a.group] ??= []).push(a)
  })
  return groups
})
const ratingLabels: Record<keyof RatingBreakdown, { label: string; icon: string }> = {
  cleanliness: { label: 'Temizlik', icon: 'SprayCan' },
  accuracy: { label: 'Doğruluk', icon: 'CircleCheck' },
  checkIn: { label: 'Giriş', icon: 'KeyRound' },
  communication: { label: 'İletişim', icon: 'MessageSquare' },
  location: { label: 'Konum', icon: 'Map' },
  value: { label: 'Değer', icon: 'Tag' },
}
const cancellationText = computed(
  () =>
    ({
      flexible: 'Girişten 24 saat öncesine kadar ücretsiz iptal.',
      moderate: 'Girişten 5 gün öncesine kadar ücretsiz iptal. Sonrasında ilk gece ücreti iade edilmez.',
      strict: 'Rezervasyondan sonraki 48 saat içinde ücretsiz iptal. Sonrasında %50 iade.',
    })[listing.value?.cancellationPolicy ?? 'flexible'],
)
const activeCampaign = computed<Campaign | null>(() => {
  const cmp = roomData.value?.campaign ?? (campaignSlug.value ? catalog.getCampaign(campaignSlug.value) ?? null : null)
  if (!listing.value || !cmp) return null
  return isListingEligibleForCampaign(listing.value, cmp) ? cmp : null
})

const breakdown = computed(() =>
  listing.value ? priceBreakdown(listing.value, search.query.checkIn, search.query.checkOut, activeCampaign.value) : null,
)

const contactHost = (): void => {
  ui.requireAuth(auth.isLoggedIn, () => {
    if (!listing.value) return
    inbox.ensureConversation(listing.value.id, listing.value.hostId)
    void router.push({ name: 'inbox', query: { listing: listing.value.id } })
  })
}
const mobileReserve = (): void => {
  if (!breakdown.value) {
    document.getElementById('availability')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  void router.push({
    name: 'book',
    params: { id: props.id },
    query: {
      ...search.toRouteQuery(),
      ...(activeCampaign.value ? { campaign: activeCampaign.value.slug } : {}),
    },
  })
}
</script>

<template>
  <div v-if="error && !listing" class="container-narrow py-24 text-center">
    <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
    <h1 class="mt-4 text-2xl font-semibold">İlan yüklenemedi</h1>
    <p class="mt-2 text-muted">{{ error.message || 'Lütfen tekrar deneyin.' }}</p>
    <div class="mt-6 flex justify-center gap-3">
      <button type="button" class="btn-outline" @click="refresh()">Tekrar dene</button>
      <RouterLink to="/" class="btn-ghost">Ana sayfaya dön</RouterLink>
    </div>
  </div>

  <div v-else-if="loading || !listing || !host" class="container-narrow animate-pulse py-8">
    <div class="h-8 w-1/2 rounded bg-line/60" />
    <div class="mt-6 grid h-[420px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl">
      <div class="col-span-2 row-span-2 bg-line/60" /><div class="bg-line/60" /><div class="bg-line/60" /><div class="bg-line/60" /><div class="bg-line/60" />
    </div>
  </div>

  <article v-else class="pb-28 md:pb-0">
    <!-- Mobile gallery -->
    <div class="relative md:hidden">
      <div class="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        <img v-for="(src, i) in listing.images" :key="i" :src="src" :alt="`${listing.title} ${i + 1}`" class="aspect-[4/3] w-full shrink-0 snap-center object-cover" />
      </div>
      <button class="absolute top-4 left-4 grid h-9 w-9 place-items-center rounded-full bg-white shadow" aria-label="Geri" @click="router.back()">
        <AppIcon name="ChevronLeft" :size="18" />
      </button>
      <div class="absolute top-4 right-4 flex gap-2">
        <button class="grid h-9 w-9 place-items-center rounded-full bg-white shadow" aria-label="Paylaş" @click="ui.open('share', { listingId: listing.id })">
          <AppIcon name="Share" :size="16" />
        </button>
        <span class="grid h-9 w-9 place-items-center rounded-full bg-white shadow"><SaveButton :listing-id="listing.id" /></span>
      </div>
      <RouterLink :to="{ name: 'listing-photos', params: { id: listing.id } }" class="absolute right-4 bottom-4 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
        1 / {{ listing.images.length }}
      </RouterLink>
    </div>

    <div class="container-narrow pt-6">
      <!-- Title row -->
      <div class="hidden items-center justify-between md:flex">
        <h1 class="text-[26px] font-semibold">{{ listing.title }}</h1>
        <div class="flex gap-2">
          <button class="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold underline hover:bg-soft" @click="ui.open('share', { listingId: listing.id })">
            <AppIcon name="Share" :size="16" /> Paylaş
          </button>
          <SaveButton :listing-id="listing.id" variant="inline" />
        </div>
      </div>

      <!-- Desktop gallery -->
      <div class="relative mt-6 hidden h-[clamp(300px,40vw,560px)] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl md:grid">
        <RouterLink
          v-for="(src, i) in listing.images.slice(0, 5)"
          :key="i"
          :to="{ name: 'listing-photos', params: { id: listing.id }, hash: `#photo-${i}` }"
          :class="i === 0 ? 'col-span-2 row-span-2' : ''"
          class="group overflow-hidden bg-soft"
        >
          <img :src="src" :alt="`${listing.title} ${i + 1}`" class="h-full w-full object-cover transition group-hover:brightness-90" />
        </RouterLink>
        <RouterLink
          :to="{ name: 'listing-photos', params: { id: listing.id } }"
          class="absolute right-6 bottom-6 flex items-center gap-2 rounded-lg border border-ink bg-white px-4 py-1.5 text-sm font-semibold hover:bg-soft"
        >
          <AppIcon name="Grid3x3" :size="16" /> Tüm fotoğrafları göster
        </RouterLink>
      </div>

      <div class="mt-8 grid gap-16 md:grid-cols-[1fr_minmax(320px,372px)]">
        <div class="min-w-0">
          <!-- Overview -->
          <section class="pb-8">
            <h1 class="mb-2 text-[26px] font-semibold md:hidden">{{ listing.title }}</h1>
            <h2 class="text-[22px] font-semibold">
              {{ listing.placeType === 'entire' ? 'Evin tamamı' : 'Özel oda' }} · {{ listing.city }}, {{ listing.country }}
            </h2>
            <p class="mt-1">
              {{ listing.maxGuests }} misafir · {{ listing.bedrooms }} yatak odası · {{ listing.beds }} yatak · {{ listing.baths }} banyo
            </p>
            <div v-if="listing.isGuestFavorite" class="mt-6 flex items-center justify-between gap-4 rounded-xl border border-line px-6 py-5">
              <div class="flex items-center gap-2 text-center font-semibold leading-tight">
                <AppIcon name="Award" :size="28" />
                Misafir<br />favorisi
              </div>
              <p class="hidden text-sm font-semibold lg:block">Misafirlere göre en sevilen evlerden biri</p>
              <div class="text-center">
                <div class="text-lg font-semibold">{{ formatRating(listing.rating) }}</div>
                <div class="text-[10px]">★★★★★</div>
              </div>
              <span class="h-10 w-px bg-line" />
              <a href="#reviews" class="text-center">
                <div class="text-lg font-semibold">{{ listing.reviewsCount }}</div>
                <div class="text-xs underline">Değerlendirme</div>
              </a>
            </div>
            <p v-else-if="listing.reviewsCount" class="mt-2 flex items-center gap-1 font-semibold">
              <AppIcon name="Star" :size="14" class="fill-ink" /> {{ formatRating(listing.rating) }} ·
              <a href="#reviews" class="underline">{{ listing.reviewsCount }} değerlendirme</a>
            </p>
          </section>

          <!-- Host strip -->
          <section class="flex items-center gap-6 border-t border-line py-6">
            <UserAvatar :src="host.avatar" :first-name="host.name" :size="40" :badge="host.isSuperhost" />
            <div>
              <div class="font-semibold">Ev sahibi: {{ host.name }}</div>
              <div class="text-sm text-muted">{{ host.isSuperhost ? 'Süper Ev Sahibi · ' : '' }}{{ host.yearsHosting }} yıldır ev sahibi</div>
            </div>
          </section>

          <!-- Highlights -->
          <section class="space-y-6 border-t border-line py-8">
            <div v-if="listing.amenities.includes('self-checkin')" class="flex gap-6">
              <AppIcon name="DoorOpen" :size="24" class="shrink-0" />
              <div><div class="font-semibold">Kendi kendine giriş</div><div class="text-sm text-muted">Akıllı kilit ile kendi kendinize giriş yapın.</div></div>
            </div>
            <div v-if="host.isSuperhost" class="flex gap-6">
              <AppIcon name="Medal" :size="24" class="shrink-0" />
              <div><div class="font-semibold">{{ host.name }} bir Süper Ev Sahibi</div><div class="text-sm text-muted">Süper Ev Sahipleri deneyimli ve yüksek puanlı ev sahipleridir.</div></div>
            </div>
            <div class="flex gap-6">
              <AppIcon name="CalendarX" :size="24" class="shrink-0" />
              <div><div class="font-semibold">Ücretsiz iptal</div><div class="text-sm text-muted">{{ cancellationText }}</div></div>
            </div>
          </section>

          <!-- Description -->
          <section class="border-t border-line py-8">
            <p class="line-clamp-6 whitespace-pre-line">{{ listing.description }}</p>
            <button class="mt-4 flex items-center gap-1 font-semibold underline" @click="showDescription = true">
              Daha fazla göster <AppIcon name="ChevronRight" :size="16" />
            </button>
          </section>

          <!-- Sleep -->
          <section class="border-t border-line py-8">
            <h2 class="mb-6 text-[22px] font-semibold">Nerede uyuyacaksınız</h2>
            <div class="hide-scrollbar flex gap-4 overflow-x-auto">
              <div v-for="n in listing.bedrooms" :key="n" class="w-[220px] shrink-0">
                <img :src="listing.images[(n % Math.max(1, listing.images.length - 1)) + 1] ?? listing.images[0]" alt="" class="aspect-[4/3] w-full rounded-xl object-cover" />
                <div class="mt-3 font-semibold">{{ n }}. Yatak odası</div>
                <div class="text-sm text-muted">{{ n === 1 ? '1 çift kişilik yatak' : '2 tek kişilik yatak' }}</div>
              </div>
            </div>
          </section>

          <!-- Amenities -->
          <section class="border-t border-line py-8">
            <h2 class="mb-6 text-[22px] font-semibold">Bu mekanın sundukları</h2>
            <ul class="grid gap-4 sm:grid-cols-2">
              <li v-for="k in listing.amenities.slice(0, 10)" :key="k" class="flex items-center gap-4">
                <AppIcon :name="AMENITIES[k].icon" :size="24" /> {{ AMENITIES[k].label }}
              </li>
            </ul>
            <button class="btn-outline mt-8" @click="showAmenities = true">{{ listing.amenities.length }} olanağın tümünü göster</button>
          </section>

          <!-- Availability -->
          <section id="availability" class="border-t border-line py-8">
            <h2 class="text-[22px] font-semibold">
              {{ breakdown ? `${listing.city} bölgesinde ${breakdown.nights} gece` : 'Giriş tarihini seçin' }}
            </h2>
            <p class="mb-6 text-sm text-muted">
              {{ search.query.checkIn && search.query.checkOut ? `${formatShort(search.query.checkIn)} - ${formatShort(search.query.checkOut)}` : 'Kesin fiyatlandırma için seyahat tarihlerinizi ekleyin' }}
            </p>
            <DateRangePicker
              v-model:check-in="search.query.checkIn"
              v-model:check-out="search.query.checkOut"
              :blocked="listing.bookedRanges"
              :min-nights="listing.minNights"
            />
          </section>
        </div>

        <aside class="hidden md:block">
          <div class="sticky top-28 space-y-3">
            <div
              v-if="activeCampaign"
              class="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              <AppIcon :name="activeCampaign.icon" :size="20" class="shrink-0 text-emerald-700" />
              <div class="min-w-0">
                <p class="font-semibold">{{ activeCampaign.title }} · %{{ Math.round(activeCampaign.discountRate * 100) }} indirim</p>
                <p class="text-xs text-emerald-800">Tarih seçtiğinizde indirim fiyat dökümüne otomatik uygulanır.</p>
              </div>
            </div>
            <ReservationCard :listing="listing" :campaign="activeCampaign" />
          </div>
        </aside>
      </div>

      <!-- Reviews -->
      <section id="reviews" class="scroll-mt-24 border-t border-line py-12">
        <template v-if="displayReviewsCount">
          <h2 class="flex items-center gap-2 text-[22px] font-semibold">
            <AppIcon name="Star" :size="18" class="fill-ink" /> {{ formatRating(listing.rating) }} · {{ displayReviewsCount }} değerlendirme
          </h2>
          <div class="mt-8 grid grid-cols-2 gap-6 md:grid-cols-6">
            <div v-for="(v, k) in listing.ratingBreakdown" :key="k" class="md:border-r md:border-line md:pr-4 md:last:border-0">
              <div class="text-sm font-semibold">{{ ratingLabels[k].label }}</div>
              <div class="font-semibold">{{ v.toFixed(1).replace('.', ',') }}</div>
              <AppIcon :name="ratingLabels[k].icon" :size="28" :stroke-width="1.3" class="mt-4 hidden md:block" />
            </div>
          </div>
          <div class="mt-12 grid gap-x-24 gap-y-10 md:grid-cols-2">
            <article v-for="r in reviews.slice(0, 6)" :key="r.id">
              <div class="flex items-center gap-3">
                <UserAvatar :src="r.avatar" :first-name="r.author" :size="48" />
                <div><div class="font-semibold">{{ r.author }}</div><div class="text-sm text-muted">{{ r.location || 'Yuva\'da yeni' }}</div></div>
              </div>
              <div class="mt-3 text-sm">
                <span class="text-[10px] tracking-widest">{{ '★'.repeat(r.rating) }}</span> · <b>{{ formatMonthYear(r.date) }}</b>
              </div>
              <p class="mt-1 line-clamp-3">{{ r.text }}</p>
            </article>
          </div>
          <button v-if="reviews.length > 6" class="btn-outline mt-10" @click="showReviews = true">{{ displayReviewsCount }} değerlendirmenin tümünü göster</button>
        </template>
        <h2 v-else class="text-[22px] font-semibold">Henüz değerlendirme yok</h2>
      </section>

      <!-- Map -->
      <section class="border-t border-line py-12">
        <h2 class="mb-2 text-[22px] font-semibold">Nerede olacaksınız</h2>
        <p class="mb-6">{{ listing.city }}, {{ listing.country }}</p>
        <div class="h-[480px] overflow-hidden rounded-xl"><ListingsMap :listings="[listing]" single :zoom="13" /></div>
        <p class="mt-4 text-sm text-muted">Tam konum, rezervasyon onaylandıktan sonra paylaşılır.</p>
      </section>

      <!-- Host -->
      <section class="border-t border-line py-12">
        <h2 class="mb-6 text-[22px] font-semibold">Ev sahibinizle tanışın</h2>
        <div class="grid gap-12 md:grid-cols-[380px_1fr]">
          <RouterLink :to="{ name: 'profile', params: { id: host.id } }" class="grid grid-cols-[1.4fr_1fr] items-center rounded-3xl p-8 shadow-[0_6px_20px_rgba(0,0,0,0.2)]">
            <div class="text-center">
              <UserAvatar :src="host.avatar" :first-name="host.name" :size="104" :badge="host.isSuperhost" />
              <div class="mt-2 text-[28px] font-bold">{{ host.name }}</div>
              <div v-if="host.isSuperhost" class="flex items-center justify-center gap-1 text-sm font-semibold"><AppIcon name="Medal" :size="14" /> Süper Ev Sahibi</div>
            </div>
            <dl class="divide-y divide-line">
              <div class="pb-3"><dt class="text-[22px] font-bold">{{ host.reviewsCount }}</dt><dd class="text-[10px] font-semibold">Değerlendirme</dd></div>
              <div class="py-3"><dt class="text-[22px] font-bold">{{ host.rating.toFixed(2).replace('.', ',') }}★</dt><dd class="text-[10px] font-semibold">Puan</dd></div>
              <div class="pt-3"><dt class="text-[22px] font-bold">{{ host.yearsHosting }}</dt><dd class="text-[10px] font-semibold">Yıldır ev sahibi</dd></div>
            </dl>
          </RouterLink>
          <div>
            <ul class="mb-6 space-y-3">
              <li v-if="host.work" class="flex items-center gap-3"><AppIcon name="Briefcase" :size="20" /> Mesleğim: {{ host.work }}</li>
              <li class="flex items-center gap-3"><AppIcon name="Languages" :size="20" /> Konuştuğu diller: {{ host.languages.join(', ') }}</li>
              <li class="flex items-center gap-3"><AppIcon name="MapPin" :size="20" /> {{ host.livesIn }} şehrinde yaşıyor</li>
            </ul>
            <p class="mb-6">{{ host.bio }}</p>
            <h3 class="font-semibold">Ev sahibi bilgileri</h3>
            <p class="mt-2">Yanıt oranı: %{{ host.responseRate }}</p>
            <p>Yanıt süresi: {{ host.responseTime }}</p>
            <button class="mt-6 rounded-lg bg-ink px-6 py-3 font-semibold text-white hover:bg-black" @click="contactHost">Ev sahibine mesaj gönderin</button>
            <p class="mt-6 flex items-start gap-2 border-t border-line pt-6 text-xs text-muted">
              <AppIcon name="ShieldCheck" :size="20" class="shrink-0 text-brand" />
              Ödemenizi korumak için asla Yuva web sitesi veya uygulaması dışında para transferi yapmayın ya da iletişim kurmayın.
            </p>
          </div>
        </div>
      </section>

      <!-- Things to know -->
      <section class="border-t border-line py-12">
        <h2 class="mb-6 text-[22px] font-semibold">Bilmeniz gerekenler</h2>
        <div class="grid gap-8 md:grid-cols-3">
          <div>
            <h3 class="mb-3 font-semibold">Ev kuralları</h3>
            <ul class="space-y-2"><li v-for="r in listing.houseRules" :key="r">{{ r }}</li></ul>
          </div>
          <div>
            <h3 class="mb-3 font-semibold">Güvenlik ve mülk</h3>
            <ul class="space-y-2">
              <li>{{ listing.amenities.includes('co-alarm') ? 'Karbonmonoksit alarmı' : 'Karbonmonoksit alarmı yok' }}</li>
              <li>Duman alarmı</li>
              <li>Olası gürültü</li>
            </ul>
          </div>
          <div>
            <h3 class="mb-3 font-semibold">İptal politikası</h3>
            <p>{{ cancellationText }}</p>
          </div>
        </div>
      </section>

      <!-- Similar -->
      <section v-if="similar?.length" class="border-t border-line py-12">
        <h2 class="mb-6 text-[22px] font-semibold">{{ listing.city }} bölgesindeki diğer yerler</h2>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ListingTile v-for="s in similar.slice(0, 4)" :key="s.id" :listing="s" />
        </div>
      </section>
    </div>

    <!-- Mobile reserve bar -->
    <div class="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-line bg-white px-6 py-4 md:hidden">
      <div>
        <p><b>{{ formatPrice(breakdown?.total ?? listing.pricePerNight) }}</b> {{ breakdown ? 'toplam' : 'gece' }}</p>
        <p class="text-sm underline">{{ breakdown ? `${formatShort(search.query.checkIn!)} - ${formatShort(search.query.checkOut!)}` : 'Tarih ekleyin' }}</p>
      </div>
      <button class="btn-brand" @click="mobileReserve">{{ breakdown ? 'Rezervasyon yapın' : 'Uygunluk' }}</button>
    </div>

    <!-- Modals -->
    <BaseModal :open="showDescription" title="Bu mekan hakkında" size="lg" @close="showDescription = false">
      <p class="p-6 whitespace-pre-line">{{ listing.description }}</p>
    </BaseModal>
    <BaseModal :open="showAmenities" title="Bu mekanın sundukları" size="lg" @close="showAmenities = false">
      <div class="p-6">
        <section v-for="(items, g) in amenityGroups" :key="g" class="mb-8">
          <h3 class="mb-4 text-lg font-semibold">{{ AMENITY_GROUP_LABELS[g] }}</h3>
          <ul class="divide-y divide-line">
            <li v-for="a in items" :key="a.key" class="flex items-center gap-4 py-5"><AppIcon :name="a.icon" :size="24" /> {{ a.label }}</li>
          </ul>
        </section>
      </div>
    </BaseModal>
    <BaseModal :open="showReviews" :title="`${displayReviewsCount} değerlendirme`" size="xl" @close="showReviews = false">
      <div class="space-y-10 p-6">
        <article v-for="r in reviews" :key="r.id">
          <div class="flex items-center gap-3">
            <UserAvatar :src="r.avatar" :first-name="r.author" :size="48" />
            <div><div class="font-semibold">{{ r.author }}</div><div class="text-sm text-muted">{{ formatMonthYear(r.date) }}</div></div>
          </div>
          <p class="mt-3">{{ r.text }}</p>
        </article>
      </div>
    </BaseModal>
  </article>
</template>
