<script setup lang="ts">
import { computed } from 'vue'
import { INFO_PAGES } from '~/constants/pages'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'

const catalog = useCatalogStore()

definePageMeta({ name: 'sitemap', compactHeader: true, title: 'Site haritası' })

usePageSeo({
  title: 'Site haritası',
  description: 'Yuva üzerindeki tüm sayfalar, bilgi rehberleri ve popüler destinasyonlar.',
})

const groups = computed(() => [
  {
    title: 'Keşfet',
    links: [
      { label: 'Ana sayfa', to: '/' },
      { label: 'Arama ve harita', to: '/s' },
      { label: 'Deneyimler', to: '/experiences' },
      { label: 'Favoriler', to: '/wishlists' },
      { label: 'Seyahatler', to: '/trips' },
      { label: 'Mesajlar', to: '/inbox' },
    ],
  },
  { title: 'Hesap', links: [{ label: 'Hesap', to: '/account-settings' }, { label: 'Kişisel bilgiler', to: '/account-settings/personal-info' }, { label: 'Giriş ve güvenlik', to: '/account-settings/login-and-security' }, { label: 'Genel tercihler', to: '/account-settings/preferences' }] },
  { title: 'Ev sahipliği', links: [{ label: 'Ev sahibi olun', to: '/host' }, { label: 'İlan oluştur', to: '/become-a-host' }] },
  ...(['Destek', 'Ev sahipliği', 'Yuva', 'Yasal'] as const).map((g) => ({
    title: g === 'Ev sahipliği' ? 'Ev sahibi kaynakları' : g,
    links: [
      ...(g === 'Destek' ? [{ label: 'Yardım Merkezi', to: '/help' }] : []),
      ...INFO_PAGES.filter((p) => p.group === g).map((p) => ({ label: p.title, to: `/info/${p.slug}` })),
      ...(g === 'Yasal' ? [{ label: 'Görsel kaynakları', to: '/credits' }] : []),
    ],
  })),
  { title: 'Destinasyonlar', links: catalog.cities.map((c) => ({ label: `${c.city}, ${c.country}`, to: `/s?location=${encodeURIComponent(c.city)}` })) },
])
</script>

<template>
  <div class="container-narrow py-12">
    <h1 class="mb-10 text-[32px] font-semibold">Site haritası</h1>
    <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
      <section v-for="g in groups" :key="g.title">
        <h2 class="mb-3 font-semibold">{{ g.title }}</h2>
        <ul class="space-y-2 text-sm">
          <li v-for="l in g.links" :key="l.to"><RouterLink :to="l.to" class="hover:underline">{{ l.label }}</RouterLink></li>
        </ul>
      </section>
    </div>
  </div>
</template>
