<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'terms', compactHeader: true, title: 'Kullanım Koşulları' })

usePageSeo({
  title: 'Kullanım Koşulları',
  description: 'Yuva platformu kullanım koşulları, demo kapsamı, hesap sorumlulukları ve içerik kuralları.',
})

const clauses = [
  {
    heading: '1. Platformun kapsamı',
    body: 'Yuva, konaklama ve deneyim rezervasyon akışlarını göstermek amacıyla geliştirilmiş bir web uygulamasıdır. Katalogda yer alan ilanlar, fiyatlar, kampanyalar, ev sahipleri ve başlangıç yorumları örnek verilerden oluşur; gerçek konaklama sözleşmesi veya ödeme yükümlülüğü doğurmaz.',
  },
  {
    heading: '2. Hesap ve güvenlik',
    body: 'Hesap oluştururken doğru e-posta biçimi ve güçlü bir şifre kullanmanız beklenir. Firebase modunda kimlik doğrulama Firebase Authentication üzerinden yapılır; yerel modda oturum yalnızca tarayıcınızda saklanır. Gerçek bankacılık veya kredi kartı bilgilerinizi ödeme simülasyonuna girmemeniz gerekir.',
  },
  {
    heading: '3. Rezervasyon, kampanya ve fiyatlandırma',
    body: 'Kampanya indirimleri yalnızca kampanyanın tanımladığı kategori ve şehir koşullarına uyan ilanlarda geçerlidir. Fiyat dökümünde gecelik ücret, varsa haftalık ve kampanya indirimi, temizlik ücreti, hizmet bedeli ve vergiler ayrı ayrı gösterilir.',
  },
  {
    heading: '4. Kullanıcı yorumları',
    body: 'Yalnızca tamamlanmış ve iptal edilmemiş konaklamalar için sipariş başına bir değerlendirme yazılabilir. Yorumlar en az 10, en fazla 1000 karakter uzunluğunda olmalı ve topluluk kurallarına uygun dil içermelidir.',
  },
  {
    heading: '5. Görsel ve içerik hakları',
    body: 'Uygulamada kullanılan fotoğraflar özgür lisanslar kapsamında yer alır. Kaynak ve lisans detaylarına Görsel kaynakları sayfasından ulaşabilirsiniz.',
  },
]
</script>

<template>
  <div class="container-narrow max-w-[780px] py-12 pb-20">
    <span class="grid h-12 w-12 place-items-center rounded-2xl bg-soft text-ink">
      <AppIcon name="FileText" :size="24" />
    </span>
    <h1 class="mt-5 text-3xl font-bold tracking-tight">Kullanım Koşulları</h1>
    <p class="mt-2 text-sm text-muted">Son güncelleme: Aralık 2026</p>
    <p class="mt-4 leading-7 text-ink/90">
      Yuva uygulamasını kullanarak aşağıdaki demo kapsamını ve kullanım ilkelerini kabul etmiş sayılırsınız.
    </p>

    <div class="mt-10 space-y-8">
      <section v-for="c in clauses" :key="c.heading" class="border-t border-line pt-6 first:border-0 first:pt-0">
        <h2 class="text-xl font-semibold">{{ c.heading }}</h2>
        <p class="mt-2 text-sm leading-7 text-muted">{{ c.body }}</p>
      </section>
    </div>

    <div class="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
      <RouterLink to="/gizlilik" class="btn-outline">Gizlilik Politikası</RouterLink>
      <RouterLink to="/iade-kosullari" class="btn-outline">İade Koşulları</RouterLink>
      <RouterLink to="/credits" class="btn-ghost">Görsel kaynakları</RouterLink>
    </div>
  </div>
</template>
