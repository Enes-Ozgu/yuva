# Görev 7 — Son denetimde bulunan eksikler

Çalışan sitede 27 rota 375, 768 ve 1280 px genişlikte ölçüldü. Aşağıdakiler dışında dosyaya dokunma, yeni paket ekleme.

1. **Yatay taşma, `app/pages/users/show/[id].vue`.** 375 px'te 1529, 1280 px'te 1117 px taşıyor. Neden: ızgara sütunu `1fr`, içindeki yatay kaydırmalı yorum şeridi kadar genişliyor. Hem içerik hem yükleme ızgarasında `grid-cols-1` ve `md:grid-cols-[340px_minmax(0,1fr)]` kullan; `aside` ve `section` öğelerine `min-w-0` ver. Yorum şeridi kendi içinde kaymayı sürdürsün.
2. **Yatay taşma, `app/pages/credits.vue`.** 375 px'te 5106 px taşıyor: tek satırlık uzun yazar adı sütunu genişletiyor. `ul` için `grid-cols-1`, `li` için `min-w-0`.
3. **SEO.** `login`, `register`, `forgot-password`, `credits` ve `cart` sayfalarında Open Graph etiketi yok. `usePageSeo({ title, description })` ekle. `title`, `definePageMeta` içindeki başlıkla aynı olsun; açıklama sayfaya özel, Türkçe, tek cümle.
4. **`h1` başlığı.**
   - `app/pages/index.vue` ve `app/pages/all.vue`: normal durumda `h1` yok. Şablonun en üstüne, her durumda görünen `<h1 class="sr-only">` ekle (ana sayfa: "Yuva'da konaklama yerlerini keşfedin"; all: "Tüm evler, deneyimler ve hizmetler"). `all.vue` içindeki hata ve boş durum `h1`'lerini `h2` yap.
   - `app/pages/rooms/[id]/photos.vue`: içerik durumuna `<h1 class="sr-only">{{ listing.title }} fotoğrafları</h1>`.
   - `app/pages/rooms/[id]/index.vue`: aynı başlık iki `h1` ile yazılıyor (biri mobil, biri masaüstü). Satır 288 civarındaki mobil olanı, görünümü değiştirmeden `<p>` yapma; önce 256. satırdakinin mobilde gizli olup olmadığına bak. Her genişlikte görünür tam bir `h1` kalıyorsa dokunma.
5. **Sonsuz yükleme, `app/pages/order-confirmation/[id].vue`.** Katalog API'si hata verince sayfa sonsuza kadar iskelet gösteriyor. `useCatalogReady()` içinden `error` ve `retry` al; `error && !ready` durumunda, diğer sayfalardaki gibi (`trips/[id].vue` örnek) "Sipariş bilgileri yüklenemedi" başlığı, hata metni ve "Tekrar dene" düğmesi göster. Bu dal iskelet dalından önce gelsin.

Son mesaj en çok 6 satır: dosya ve yapılan iş.
