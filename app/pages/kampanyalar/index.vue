<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import { api } from '~/services/api'
import { useCatalogStore } from '~/stores/catalog'
import { usePageSeo } from '~/composables/usePageSeo'
import { CATEGORIES } from '~/constants/catalog'

definePageMeta({ name: 'campaigns', title: 'Kampanyalar' })

usePageSeo({
  title: 'Kampanyalar ve fırsatlar',
  description: 'Yuva özel sezon indirimleri, şehir kampanyaları ve seçili konaklama fırsatlarını keşfedin.',
})

const catalog = useCatalogStore()

const { data, status, error, refresh } = await useAsyncData('campaigns-index', async () => {
  const list = await api.campaigns()
  catalog.campaigns = list
  return list
})

const loading = computed(() => status.value === 'pending')
const campaigns = computed(() => data.value ?? [])

function categoryLabel(key: string | null): string | null {
  if (!key) return null
  return CATEGORIES.find((c) => c.key === key)?.label ?? null
}
</script>

<template>
  <div class="container-page py-10 pb-20">
    <header class="mb-10 max-w-2xl">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
        <AppIcon name="Sparkles" :size="14" /> Özel Fırsatlar
      </span>
      <h1 class="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Kampanyalar</h1>
      <p class="mt-2 text-muted">
        Seçili kategori ve şehirlerdeki konaklamalarda geçerli kampanya indirimlerini inceleyin. Kampanya sayfasından gittiğiniz uygun ilanlarda indirim fiyat dökümüne otomatik uygulanır.
      </p>
    </header>

    <ErrorState
      v-if="error && !campaigns.length"
      title="Kampanyalar yüklenemedi"
      :message="error.message || 'Lütfen tekrar deneyin.'"
      @retry="refresh()"
    />

    <div v-else-if="loading && !campaigns.length" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in 3" :key="i" class="animate-pulse rounded-2xl border border-line p-6">
        <div class="h-12 w-12 rounded-xl bg-line/60" />
        <div class="mt-4 h-6 w-2/3 rounded bg-line/60" />
        <div class="mt-2 h-4 w-full rounded bg-line/60" />
        <div class="mt-1 h-4 w-4/5 rounded bg-line/60" />
      </div>
    </div>

    <EmptyState
      v-else-if="!campaigns.length"
      icon="Tag"
      title="Şu an aktif kampanya yok"
      text="Yeni sezon fırsatları eklendiğinde burada listelenecektir."
    >
      <RouterLink to="/s" class="btn-outline">Tüm ilanları keşfet</RouterLink>
    </EmptyState>

    <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="c in campaigns"
        :key="c.slug"
        :to="{ name: 'campaign-detail', params: { slug: c.slug } }"
        class="group flex flex-col justify-between rounded-2xl border border-line bg-white p-6 transition hover:border-ink hover:shadow-card"
      >
        <div>
          <div class="flex items-start justify-between gap-4">
            <span class="grid h-12 w-12 place-items-center rounded-xl bg-soft text-ink transition group-hover:bg-ink group-hover:text-white">
              <AppIcon :name="c.icon" :size="24" />
            </span>
            <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              %{{ Math.round(c.discountRate * 100) }} indirim
            </span>
          </div>
          <h2 class="mt-5 text-xl font-semibold group-hover:underline">{{ c.title }}</h2>
          <p class="mt-1 text-sm font-medium text-ink/80">{{ c.subtitle }}</p>
          <p class="mt-3 text-sm text-muted">{{ c.description }}</p>
        </div>

        <div class="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
          <div class="flex flex-wrap gap-1.5">
            <span v-if="categoryLabel(c.category)" class="rounded-full bg-soft px-2.5 py-1 font-medium text-ink">
              {{ categoryLabel(c.category) }}
            </span>
            <span v-for="city in c.cities.slice(0, 3)" :key="city" class="rounded-full bg-soft px-2.5 py-1">
              {{ city }}
            </span>
            <span v-if="c.cities.length > 3" class="rounded-full bg-soft px-2.5 py-1">
              +{{ c.cities.length - 3 }} şehir
            </span>
          </div>
          <span class="inline-flex items-center gap-1 font-semibold text-ink">
            İlanları gör <AppIcon name="ArrowRight" :size="14" />
          </span>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
