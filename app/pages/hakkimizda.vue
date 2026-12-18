<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'about', compactHeader: true, title: 'Hakkımızda' })

usePageSeo({
  title: 'Hakkımızda',
  description: 'Yuva konaklama ve deneyim platformunun misyonu, teknik mimarisi ve güvenli rezervasyon yaklaşımı hakkında bilgi edinin.',
})

const pillars = [
  {
    icon: 'Compass',
    title: 'Yerel keşif odaklı',
    body: 'Türkiye ve dünyanın öne çıkan şehirlerindeki evleri, kulübeleri ve yerel deneyimleri harita ve kategori filtreleriyle kolayca karşılaştırabilirsiniz.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Şeffaf fiyatlandırma',
    body: 'Gecelik ücret, haftalık indirim, kampanya indirimi, temizlik, hizmet bedeli ve vergiler ödeme öncesinde ayrı satırlarda açıkça gösterilir.',
  },
  {
    icon: 'Layers',
    title: 'Modern hibrit mimari',
    body: 'Herkese açık katalog verileri Express API üzerinden sunulur; kullanıcı hesabı, sepet, favori, adres, sipariş ve yorumlar Firebase Auth + Firestore (veya yerel modda tarayıcı localStorage) üzerinde güvenle saklanır.',
  },
]
</script>

<template>
  <div class="container-narrow max-w-[920px] py-12 pb-20">
    <header class="max-w-2xl">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-semibold text-ink">
        <AppIcon name="House" :size="14" /> Yuva Platformu
      </span>
      <h1 class="mt-4 text-3xl font-bold tracking-tight md:text-4xl">Her yolculukta kendinizi evinizde hissedin</h1>
      <p class="mt-4 text-base leading-7 text-muted">
        Yuva, tatil evleri, doğa kulübeleri, şehir daireleri ve yerel deneyimleri tek çatı altında buluşturan bir konaklama pazaryeri uygulamasıdır. Eğitim ve portföy amaçlı geliştirilen bu proje; SSR katalog sayfaları, çok adımlı ödeme simülasyonu ve kullanıcı hesap yönetimi sunar.
      </p>
    </header>

    <section class="mt-12 grid gap-6 md:grid-cols-3">
      <article v-for="p in pillars" :key="p.title" class="rounded-2xl border border-line bg-white p-6">
        <span class="grid h-11 w-11 place-items-center rounded-xl bg-soft text-ink">
          <AppIcon :name="p.icon" :size="22" />
        </span>
        <h2 class="mt-4 text-lg font-semibold">{{ p.title }}</h2>
        <p class="mt-2 text-sm leading-6 text-muted">{{ p.body }}</p>
      </article>
    </section>

    <section class="mt-12 rounded-2xl border border-line bg-soft/50 p-6 md:p-8">
      <h2 class="text-xl font-semibold">Nasıl çalışır?</h2>
      <div class="mt-4 space-y-3 text-sm leading-6 text-muted">
        <p>
          Yuva üzerinde ilanları konum, tarih, misafir sayısı, kategori ve olanaklara göre filtreleyebilir; kampanya sayfalarından ulaştığınız uygun ilanlarda kampanya indirimini doğrudan fiyat dökümünde görebilirsiniz.
        </p>
        <p>
          Gerçek ödeme alınmaz; ödeme ekranı yalnızca doğrulama ve sipariş akışını göstermek için simülasyon olarak çalışır. Hesap verileriniz Firebase yapılandırılmışsa bulutta (Firestore), yapılandırılmamışsa yalnızca tarayıcınızda (localStorage) tutulur.
        </p>
      </div>
      <div class="mt-6 flex flex-wrap gap-3">
        <RouterLink to="/s" class="btn-brand">İlanları keşfet</RouterLink>
        <RouterLink to="/iletisim" class="btn-outline">Bize ulaşın</RouterLink>
      </div>
    </section>
  </div>
</template>
