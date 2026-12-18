<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed, ref, watch } from 'vue'
import type { Review } from '#shared/types'
import { api } from '~/services/api'
import AppIcon from '~/components/atoms/AppIcon.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import ListingCard from '~/components/molecules/ListingCard.vue'
import { useAuthStore } from '~/stores/auth'
import { useUserDataStore } from '~/stores/user-data'
import { formatMonthYear } from '#shared/utils/date'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

definePageMeta({ name: 'profile', compactHeader: true, title: 'Profil' })

const props = usePageParams<{ id: string }>()
const auth = useAuthStore()
const data = useUserDataStore()

const isMe = computed(() => props.id === 'me' || props.id === auth.user?.id)
const host = computed(() => (isMe.value ? undefined : catalog.getHost(props.id)))
const listings = computed(() => (host.value ? catalog.listings.filter((l) => l.hostId === host.value!.id) : []))
/** Ev sahibinin ilanlarına gelen yorumlar yerel API'den: GET /api/hosts/:id */
const reviews = ref<Review[]>([])
watch(
  () => host.value?.id,
  async (id) => {
    reviews.value = id ? (await api.host(id)).reviews.slice(0, 6) : []
  },
  { immediate: true },
)
const profile = computed(() =>
  isMe.value && auth.user
    ? { name: auth.user.firstName, last: auth.user.lastName, avatar: auth.user.avatar, about: auth.user.about, years: new Date().getFullYear() - auth.user.joinedYear, trips: data.trips.length }
    : host.value
      ? { name: host.value.name, last: '', avatar: host.value.avatar, about: host.value.bio, years: host.value.yearsHosting, trips: 0 }
      : null,
)
</script>

<template>
  <div v-if="!profile" class="container-narrow py-24 text-center">
    <h1 class="text-2xl font-semibold">Kullanıcı bulunamadı</h1>
  </div>
  <div v-else class="container-narrow grid gap-16 py-12 md:grid-cols-[340px_1fr]">
    <aside>
      <div class="sticky top-28 rounded-3xl p-8 text-center shadow-[0_6px_20px_rgba(0,0,0,0.2)]">
        <UserAvatar :src="profile.avatar" :first-name="profile.name" :last-name="profile.last" :size="104" :badge="host?.isSuperhost" />
        <h1 class="mt-3 text-[32px] font-bold">{{ profile.name }}</h1>
        <p class="text-sm font-semibold">{{ host ? (host.isSuperhost ? 'Süper Ev Sahibi' : 'Ev sahibi') : 'Misafir' }}</p>
        <dl class="mt-6 grid grid-cols-2 divide-x divide-line border-t border-line pt-4">
          <div><dt class="text-xl font-bold">{{ host ? host.reviewsCount : profile.trips }}</dt><dd class="text-xs">{{ host ? 'Değerlendirme' : 'Seyahat' }}</dd></div>
          <div><dt class="text-xl font-bold">{{ profile.years }}</dt><dd class="text-xs">Yıldır Yuva'da</dd></div>
        </dl>
      </div>
      <RouterLink v-if="isMe" to="/account-settings/personal-info" class="btn-outline mt-6 w-full">Profili düzenle</RouterLink>
    </aside>
    <section>
      <h2 class="text-[32px] font-bold">{{ profile.name }} hakkında</h2>
      <ul v-if="host" class="mt-6 space-y-3">
        <li v-if="host.work" class="flex items-center gap-3"><AppIcon name="Briefcase" :size="20" /> Mesleğim: {{ host.work }}</li>
        <li class="flex items-center gap-3"><AppIcon name="Languages" :size="20" /> {{ host.languages.join(', ') }} konuşuyor</li>
        <li class="flex items-center gap-3"><AppIcon name="MapPin" :size="20" /> {{ host.livesIn }} şehrinde yaşıyor</li>
      </ul>
      <p class="mt-6 whitespace-pre-line">{{ profile.about || 'Henüz bir şey eklenmedi.' }}</p>

      <template v-if="reviews.length">
        <hr class="my-10 border-line" />
        <h2 class="mb-6 text-[22px] font-semibold">{{ profile.name }} hakkındaki değerlendirmeler</h2>
        <div class="hide-scrollbar flex gap-4 overflow-x-auto">
          <article v-for="r in reviews" :key="r.id" class="w-[300px] shrink-0 rounded-xl border border-line p-5">
            <p class="line-clamp-4">"{{ r.text }}"</p>
            <div class="mt-4 flex items-center gap-3">
              <UserAvatar :src="r.avatar" :first-name="r.author" :size="40" />
              <div><div class="font-semibold">{{ r.author }}</div><div class="text-sm text-muted">{{ formatMonthYear(r.date) }}</div></div>
            </div>
          </article>
        </div>
      </template>

      <template v-if="listings.length">
        <hr class="my-10 border-line" />
        <h2 class="mb-6 text-[22px] font-semibold">{{ profile.name }} adlı kullanıcının ilanları</h2>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ListingCard v-for="l in listings.slice(0, 6)" :key="l.id" :listing="l" />
        </div>
      </template>
    </section>
  </div>
</template>
