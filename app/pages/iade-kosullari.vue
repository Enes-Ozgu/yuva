<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'refund-policy', compactHeader: true, title: 'İade ve İptal Koşulları' })

usePageSeo({
  title: 'İade ve İptal Koşulları',
  description: 'Yuva konaklama ve deneyim rezervasyonlarında esnek, orta ve katı iptal politikaları ile iade süreçleri.',
})

const policies = [
  {
    name: 'Esnek',
    badge: 'En esnek',
    summary: 'Giriş tarihinden 24 saat öncesine kadar ücretsiz iptal.',
    detail: '24 saatten daha kısa süre kala yapılan iptallerde ilk gece konaklama ücreti iade edilmez; kalan geceler iade kapsamındadır.',
  },
  {
    name: 'Orta',
    badge: 'Dengeli',
    summary: 'Giriş tarihinden 5 gün öncesine kadar ücretsiz iptal.',
    detail: 'Girişe 5 günden az kala yapılan iptallerde ilk gece ve hizmet bedeli hariç kalan tutarın %50\'si iade edilir.',
  },
  {
    name: 'Katı',
    badge: 'Planlı',
    summary: 'Rezervasyondan sonraki 48 saat içinde ücretsiz iptal (girişe en az 14 gün varsa).',
    detail: 'Bu süreden sonra yapılan iptallerde konaklama toplamının %50\'si ve temizlik ücreti iade edilir.',
  },
]
</script>

<template>
  <div class="container-narrow max-w-[820px] py-12 pb-20">
    <span class="grid h-12 w-12 place-items-center rounded-2xl bg-soft text-ink">
      <AppIcon name="CalendarX" :size="24" />
    </span>
    <h1 class="mt-5 text-3xl font-bold tracking-tight">İade ve İptal Koşulları</h1>
    <p class="mt-3 leading-7 text-muted">
      Her ilanın iptal politikası ilan detay sayfasında açıkça yer alır. Yaklaşan rezervasyonlarınızı Seyahatler sayfasından tek dokunuşla iptal edebilirsiniz.
    </p>

    <section class="mt-10 grid gap-5 md:grid-cols-3">
      <article v-for="p in policies" :key="p.name" class="rounded-2xl border border-line bg-white p-5">
        <span class="rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold text-ink">{{ p.badge }}</span>
        <h2 class="mt-3 text-lg font-semibold">{{ p.name }}</h2>
        <p class="mt-2 text-sm font-medium text-ink">{{ p.summary }}</p>
        <p class="mt-2 text-xs leading-6 text-muted">{{ p.detail }}</p>
      </article>
    </section>

    <section class="mt-10 space-y-4 rounded-2xl border border-line bg-soft/40 p-6 text-sm leading-6 text-muted">
      <h2 class="text-lg font-semibold text-ink">İptal nasıl yapılır?</h2>
      <p>
        1. Hesabınıza giriş yapıp <RouterLink to="/trips" class="font-semibold text-ink underline">Seyahatler</RouterLink> sayfasına gidin.
      </p>
      <p>
        2. Yaklaşan konaklama veya deneyim rezervasyonunuzu açıp <b>Rezervasyonu iptal et</b> düğmesini seçin.
      </p>
      <p>
        3. İptal edilen siparişin durumu anında <b>İptal edildi</b> olarak güncellenir (Firebase Firestore veya yerel tarayıcı depolamasına kaydedilir). Bu uygulama bir demo olduğundan gerçek finansal iade işlemi gerçekleşmez.
      </p>
    </section>

    <div class="mt-10 flex flex-wrap gap-3">
      <RouterLink to="/trips" class="btn-brand">Seyahatlerime git</RouterLink>
      <RouterLink to="/help" class="btn-outline">Yardım Merkezi</RouterLink>
    </div>
  </div>
</template>
