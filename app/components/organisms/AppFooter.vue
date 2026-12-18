<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useUiStore } from '~/stores/ui'
import { useSettingsStore } from '~/stores/settings'
import { LANGUAGES, CURRENCIES } from '~/constants/catalog'
import { INFO_PAGES } from '~/constants/pages'
import { computed } from 'vue'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

const ui = useUiStore()
const settings = useSettingsStore()
const langLabel = computed(() => LANGUAGES.find((l) => l.code === settings.language)?.label ?? 'Türkçe')
const cur = computed(() => CURRENCIES.find((c) => c.code === settings.currency) ?? CURRENCIES[0])

const catLink = (city: string, category?: string) => ({ name: 'search', query: { location: city, ...(category ? { category } : {}) } })
const count = (c: { listingCount?: number }): number => c.listingCount ?? 0
const byCats = (cats: string[]) =>
  catalog.cities.filter((c) => c.cats.some((k) => cats.includes(k))).map((c) => ({
    key: c.city,
    title: c.city,
    sub: `${c.variants[0]?.noun ?? 'Konaklama'} · ${count(c)} ilan`,
    to: catLink(c.city),
  }))

const tabs = ['Popüler', 'Sanat ve kültür', 'Sahil', 'Dağlar', 'Kırsal ve göl', 'Yapılacak şeyler'] as const
type Tab = (typeof tabs)[number]
const tab = ref<Tab>('Popüler')

const inspirations = computed(() => ({
  Popüler: catalog.cities.filter((c) => c.country === 'Türkiye').map((c) => ({ key: c.city, title: c.city, sub: `${count(c)} konaklama yeri`, to: catLink(c.city) })),
  'Sanat ve kültür': byCats(['design', 'icons', 'castles']),
  Sahil: byCats(['beach']),
  Dağlar: byCats(['skiing', 'cabins']),
  'Kırsal ve göl': byCats(['countryside', 'lakefront']),
  'Yapılacak şeyler': catalog.experiences.map((e) => ({ key: e.id, title: e.title, sub: e.city, to: { name: 'experience', params: { id: e.id } } })),
}))

const info = (group: string) => INFO_PAGES.filter((p) => p.group === group).map((p) => ({ label: p.title, to: `/info/${p.slug}` }))
const columns = [
  {
    title: 'Destek',
    links: [
      { label: 'Yardım Merkezi', to: '/help' },
      { label: 'İade ve iptal koşulları', to: '/iade-kosullari' },
      { label: 'İletişim', to: '/iletisim' },
      ...info('Destek'),
    ],
  },
  { title: 'Ev sahipliği', links: [{ label: "Evinizi Yuva'ya taşıyın", to: '/host' }, ...info('Ev sahipliği')] },
  {
    title: 'Yuva',
    links: [
      { label: 'Hakkımızda', to: '/hakkimizda' },
      { label: 'Kampanyalar', to: '/kampanyalar' },
      { label: 'Sahil evleri', to: '/kategori/beach' },
      { label: 'Kulübeler', to: '/kategori/cabins' },
      ...info('Yuva'),
    ],
  },
]
</script>

<template>
  <footer class="mt-12 bg-soft pb-20 md:pb-0">
    <section class="container-page border-b border-line py-12">
      <h2 class="text-2xl font-bold">İlham kaynağı olacak tatil yerleri</h2>
      <div class="hide-scrollbar mt-2 flex gap-6 overflow-x-auto border-b border-line">
        <button
          v-for="t in tabs"
          :key="t"
          class="shrink-0 border-b-2 py-3 text-sm font-semibold"
          :class="tab === t ? 'border-ink' : 'border-transparent text-muted hover:text-ink'"
          @click="tab = t"
        >
          {{ t }}
        </button>
      </div>
      <ul class="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 text-sm md:grid-cols-4 lg:grid-cols-6">
        <li v-for="item in inspirations[tab]" :key="item.key">
          <RouterLink :to="item.to" class="block rounded-lg hover:underline">
            <span class="block truncate font-semibold">{{ item.title }}</span>
            <span class="block truncate text-muted">{{ item.sub }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="container-page grid gap-8 py-12 md:grid-cols-3">
      <div v-for="col in columns" :key="col.title" class="border-b border-line pb-8 last:border-0 md:border-0">
        <h3 class="mb-4 text-sm font-semibold">{{ col.title }}</h3>
        <ul class="space-y-3 text-sm">
          <li v-for="l in col.links" :key="l.to"><RouterLink :to="l.to" class="hover:underline">{{ l.label }}</RouterLink></li>
        </ul>
      </div>
    </section>

    <div class="container-page flex flex-col-reverse gap-4 border-t border-line py-6 text-sm lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-x-2">
        <span>© {{ new Date().getFullYear() }} Yuva (Demo)</span>
        <span>·</span><RouterLink to="/gizlilik" class="hover:underline">Gizlilik</RouterLink>
        <span>·</span><RouterLink to="/kullanim-kosullari" class="hover:underline">Koşullar</RouterLink>
        <span>·</span><RouterLink to="/iade-kosullari" class="hover:underline">İade koşulları</RouterLink>
        <span>·</span><RouterLink to="/sitemap" class="hover:underline">Site haritası</RouterLink>
        <span>·</span><RouterLink to="/credits" class="hover:underline">Görsel kaynakları</RouterLink>
      </div>
      <div class="flex items-center gap-6 font-semibold">
        <button class="flex items-center gap-2 hover:underline" @click="ui.open('locale')">
          <AppIcon name="Globe" :size="16" /> {{ langLabel }} (TR)
        </button>
        <button class="hover:underline" @click="ui.open('locale', { tab: 'currency' })">{{ cur?.symbol }} {{ cur?.code }}</button>
      </div>
    </div>
  </footer>
</template>
