<script setup lang="ts">
import { usePageParams } from '~/composables/usePageParams'
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { getInfoPage, INFO_PAGES } from '~/constants/pages'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'info', compactHeader: true, title: 'Yardım' })

const props = usePageParams<{ slug: string }>()
const page = computed(() => getInfoPage(props.slug))
if (!page.value) {
  throw createError({ statusCode: 404, message: 'Bilgi sayfası bulunamadı.', fatal: true })
}
const siblings = computed(() => INFO_PAGES.filter((p) => p.group === page.value?.group && p.slug !== props.slug))

usePageSeo({
  title: () => page.value?.title ?? 'Bilgi',
  description: () => page.value?.intro ?? 'Yuva bilgilendirme sayfası.',
  type: 'article',
})
</script>

<template>
  <div v-if="!page" class="container-narrow py-24 text-center">
    <h1 class="text-2xl font-semibold">Sayfa bulunamadı</h1>
    <RouterLink to="/sitemap" class="btn-outline mt-6">Site haritasına git</RouterLink>
  </div>
  <div v-else class="container-narrow grid gap-12 py-12 lg:grid-cols-[1fr_300px]">
    <article class="max-w-[720px]">
      <nav class="mb-4 text-sm text-muted" aria-label="Breadcrumb">
        <RouterLink to="/help" class="hover:underline">Yardım Merkezi</RouterLink>
        <span class="mx-2">›</span>{{ page.group }}
      </nav>
      <span class="grid h-14 w-14 place-items-center rounded-2xl bg-soft"><AppIcon :name="page.icon" :size="28" /></span>
      <h1 class="mt-6 text-[32px] font-semibold">{{ page.title }}</h1>
      <p class="mt-3 text-lg text-muted">{{ page.intro }}</p>

      <section v-for="s in page.sections" :key="s.heading" class="mt-10">
        <h2 class="text-[22px] font-semibold">{{ s.heading }}</h2>
        <p class="mt-2 leading-7">{{ s.body }}</p>
        <ul v-if="s.bullets" class="mt-3 space-y-2">
          <li v-for="b in s.bullets" :key="b" class="flex gap-3"><AppIcon name="CircleCheck" :size="20" class="mt-0.5 shrink-0 text-emerald-600" /> {{ b }}</li>
        </ul>
      </section>

      <RouterLink v-if="page.cta" :to="page.cta.to" class="btn-brand mt-10">{{ page.cta.label }}</RouterLink>
    </article>

    <aside v-if="siblings.length" class="h-fit rounded-xl border border-line p-6">
      <h2 class="mb-4 font-semibold">{{ page.group }} başlığındaki diğer sayfalar</h2>
      <ul class="space-y-3 text-sm">
        <li v-for="s in siblings" :key="s.slug">
          <RouterLink :to="{ name: 'info', params: { slug: s.slug } }" class="flex items-center gap-3 hover:underline">
            <AppIcon :name="s.icon" :size="18" /> {{ s.title }}
          </RouterLink>
        </li>
      </ul>
    </aside>
  </div>
</template>
