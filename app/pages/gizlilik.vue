<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'privacy', compactHeader: true, title: 'Gizlilik Politikası' })

usePageSeo({
  title: 'Gizlilik Politikası',
  description: 'Yuva uygulamasında verilerin nasıl saklandığı (Firebase Firestore ve localStorage) ve gizlilik ilkeleri.',
})

const sections = [
  {
    heading: '1. Veriler nerede saklanır?',
    body: 'Yuva iki çalışma modunu destekler. Ortam değişkenleriyle Firebase yapılandırılmışsa kimlik doğrulama Firebase Authentication üzerinden, kullanıcıya özel veriler (profil, sepet, favoriler, kayıtlı adresler, siparişler ve değerlendirmeler) ise Cloud Firestore üzerinde saklanır. Firebase yapılandırılmamışsa tüm kullanıcı verileri yalnızca kendi tarayıcınızın localStorage alanında tutulur ve harici bir sunucuya gönderilmez.',
  },
  {
    heading: '2. Hangi veriler işlenir?',
    body: 'Kayıt ve hesap yönetimi için ad, soyad ve e-posta; sepet ve rezervasyon akışı için seçilen tarihler, misafir sayıları, fatura/iletişim adresi ve giriş tercihi saklanır. Tamamlanan konaklamalara yazdığınız yorumlar, ilgili ilan sayfasında diğer ziyaretçilere adınızla birlikte gösterilir.',
  },
  {
    heading: '3. Ödeme ve kart güvenliği',
    body: 'Ödeme adımı yalnızca simülasyondur ve gerçek bir tahsilat yapılmaz. Girilen kart numarası, son kullanma tarihi ve CVV yalnızca ödeme ekranı açıkken bileşen belleğinde tutulur; asla localStorage\'a, sunucu günlüklerine veya Firestore\'a yazılmaz. Sipariş özetinde yalnızca kartın son 4 hanesi (cardLast4) saklanır.',
  },
  {
    heading: '4. Üçüncü taraf servisler',
    body: 'Harita görünümleri için OpenStreetMap / CARTO karoları, örnek profil görselleri için üçüncü taraf görsel sağlayıcılar ve özgür lisanslı ilan fotoğrafları yüklenebilir. Bu standart HTTP istekleri ilgili servislerin gizlilik politikalarına tabidir.',
  },
  {
    heading: '5. Verilerinizi silme ve kontrol etme',
    body: 'Adres ve yorumlarınızı hesap ayarlarından istediğiniz zaman düzenleyebilir veya silebilirsiniz. Yerel modda tarayıcı depolama verilerini temizleyerek veya Hesap > Giriş ve güvenlik sayfasından demo verilerini sıfırlayarak tüm kayıtları kaldırabilirsiniz.',
  },
]
</script>

<template>
  <div class="container-narrow max-w-[780px] py-12 pb-20">
    <span class="grid h-12 w-12 place-items-center rounded-2xl bg-soft text-ink">
      <AppIcon name="Lock" :size="24" />
    </span>
    <h1 class="mt-5 text-3xl font-bold tracking-tight">Gizlilik Politikası</h1>
    <p class="mt-2 text-sm text-muted">Son güncelleme: Aralık 2026</p>
    <p class="mt-4 leading-7 text-ink/90">
      Bu sayfa, Yuva uygulamasının Firebase ve yerel tarayıcı depolaması (localStorage) üzerindeki gerçek veri işleme davranışını şeffaf biçimde açıklar.
    </p>

    <div class="mt-10 space-y-8">
      <section v-for="s in sections" :key="s.heading" class="border-t border-line pt-6 first:border-0 first:pt-0">
        <h2 class="text-xl font-semibold">{{ s.heading }}</h2>
        <p class="mt-2 text-sm leading-7 text-muted">{{ s.body }}</p>
      </section>
    </div>

    <div class="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
      <RouterLink to="/kullanim-kosullari" class="btn-outline">Kullanım Koşulları</RouterLink>
      <RouterLink to="/iletisim" class="btn-ghost">Sorunuz mu var? Bize ulaşın</RouterLink>
    </div>
  </div>
</template>
