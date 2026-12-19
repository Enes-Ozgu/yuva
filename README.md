# Yuva — Konaklama pazaryeri

Nuxt 4, TypeScript, Pinia, Express ve Firebase ile yazılmış konaklama ve deneyim rezervasyon sitesi.

## Hedef site ve seçim gerekçesi

**Hedef site:** Airbnb (airbnb.com.tr)

- Arama, filtre, harita, sepet, ödeme ve hesap akışlarını bir arada içerdiği için dersin bütün konularını gerçek bir senaryoda kullanmaya uygundur.
- Tarih aralığı, müsaitlik ve gece başı fiyat hesabı, sıradan bir ürün kataloğundan daha zengin bir durum yönetimi gerektirir.

Yalnızca sayfa düzeni ve kullanım akışı örnek alındı. Logo, metinler ve veriler bu projeye özgüdür; hedef siteden içerik çekilmez.

Konaklama alanının belgedeki e-ticaret kavramlarıyla karşılığı:

| Belgedeki kavram | Yuva'daki karşılığı |
| --- | --- |
| Ürün | İlan, deneyim |
| Marka / mağaza | Ev sahibi profili |
| Sipariş | Rezervasyon |

## Kurulum

Gereksinim: Node.js 22.21 veya üstü (ya da 24.11+) ve npm.

```bash
npm install
npm run dev
```

- Site: <http://localhost:3000>
- API: <http://localhost:3001/api/health>

`npm run dev` iki sunucuyu birlikte açar. Firebase ayarı **zorunlu değildir**; ayar yoksa hesap, sepet ve siparişler tarayıcıda (localStorage) tutulur.

**Test kullanıcısı:** `demo@yuva.dev` / `demo1234`. Giriş ekranındaki "Demo hesabıyla devam edin" düğmesi de aynı hesabı açar ve örnek bir geçmiş rezervasyon ekler.

| Komut | İş |
| --- | --- |
| `npm run dev` | Express API + Nuxt geliştirme sunucusu |
| `npm run build` / `npm run preview` | Üretim derlemesi / derlemeyi çalıştırma |
| `npm run generate` | Statik üretim |
| `npm run typecheck` | Nuxt ve Express tip kontrolü |
| `npm run test` | Vitest |
| `npm run api:data` | Örnek JSON verisini yeniden üretir |

`build`, `generate` ve `preview`, API kapalıysa onu kendileri açıp iş bitince kapatır.

### Firebase (isteğe bağlı)

1. Firebase Console'da proje ve web uygulaması oluşturun.
2. Authentication'da **E-posta/Şifre** yöntemini açın, Firestore veritabanı oluşturun.
3. `.env.example` dosyasını `.env` olarak kopyalayıp SDK değerlerini yazın. `.env` commit edilmez.
4. `firestore.rules` içeriğini Firestore → Rules bölümünde yayımlayın. Test modunu kullanmayın.

`NUXT_PUBLIC_FIREBASE_USE_EMULATOR=true` ile uygulama yerel Firebase Emulator Suite'e bağlanır; bu durumda gerçek anahtarlar kullanılmaz. Güncel Firestore emülatörü Java 25 ister.

Statik sayfalar ayarları derleme anında alır: `.env` değişince yeniden derleyin.

## Mimari

```
tarayıcı ── Nuxt 4 (3000) ── app/services/api.ts ── Express 5 (3001) ── server-api/data/*.json
    └────── Pinia store'ları ── Firebase Auth + Firestore   (ayar yoksa localStorage)
```

- **Herkese açık katalog** yalnızca Express'ten gelir.
- **Kullanıcıya özel veri** yalnızca store'lar üzerinden Firestore'a yazılır. Bileşenler Firestore'u veya `$fetch`'i doğrudan çağırmaz.

```
app/
  components/
    atoms/        Başka bileşen, store veya API bilmeyen en küçük parçalar
    molecules/    Atom birleşimleri; yalnızca prop ve emit
    organisms/    Store'a bağlanan sayfa bölümleri ve modals/
  layouts/        default, account, auth, checkout, focus
  pages/          Dosya tabanlı yönlendirme
  middleware/     auth, guest, cart-not-empty, search-query.global
  stores/         Pinia store'ları
  composables/    useFormValidation, useUserDoc, usePageSeo, useDebounce ...
  services/       api.ts (tek API istemcisi), fotoğraf servisi
  plugins/        Firebase, katalog ve oturum başlatma
server-api/       Express uygulaması, veri üretici ve data/*.json
shared/           İki tarafın ortak tipleri ve yardımcıları
docs/ai/          Yapay zekâ ajanına verilen görev tanımları
firestore.rules   Firestore güvenlik kuralları
AGENTS.md         Ajan kuralları ve katman sınırları
AI-LOG.md         Yapay zekâ kullanım günlüğü
```

## Sayfalar ve render modları

Modlar `nuxt.config.ts` içindeki `routeRules` ile belirlenir.

| Rota | Sayfa | Mod |
| --- | --- | --- |
| `/` | Ana sayfa, kategori çubuğu, ilanlar | SSR |
| `/s` | Arama sonuçları, filtre, harita | SSR |
| `/kategori/:key` | Kategori listeleme | SSR |
| `/kampanyalar`, `/kampanyalar/:slug` | Kampanyalar ve kampanya ilanları | SSR |
| `/all`, `/services` | Tüm katalog, hizmetler | SSR |
| `/rooms/:id`, `/rooms/:id/photos` | İlan detayı, fotoğraflar | SSR |
| `/experiences`, `/experiences/:id` | Deneyimler, deneyim detayı | SSR |
| `/users/show/:id` | Ev sahibi profili | SSR |
| `/hakkimizda`, `/iletisim`, `/help` | Hakkımızda, iletişim, SSS | SSG |
| `/gizlilik`, `/iade-kosullari`, `/kullanim-kosullari` | Yasal bilgi sayfaları | SSG |
| `/host`, `/sitemap`, `/info/:slug` | Ev sahipliği tanıtımı, site haritası, yardım yazıları | SSG |
| `/cart` | Sepet | CSR |
| `/book/:id` | Tarih ve misafir onayı | CSR |
| `/checkout` 🔒 | Ödeme: adres → giriş tercihi → ödeme | CSR |
| `/order-confirmation/:id` 🔒 | Sipariş onayı | CSR |
| `/login`, `/register`, `/forgot-password` | Giriş, kayıt, şifre sıfırlama | CSR |
| `/account-settings` 🔒 | Profil, güvenlik, tercihler, `/addresses`, `/reviews` | CSR |
| `/trips`, `/trips/:id` 🔒 | Siparişler, sipariş detayı | CSR |
| `/wishlists`, `/wishlists/:id` 🔒 | Favoriler | CSR |
| `/inbox`, `/notifications` 🔒 | Mesajlar, bildirimler | CSR |
| `/become-a-host` 🔒 | İlan oluşturma sihirbazı | CSR |
| `/credits` | Fotoğraf kaynakları | CSR |
| Diğer | 404 ve genel hata (`error.vue`) | — |

🔒 = giriş gerekir (`middleware/auth`).

**Neden bu dağılım?**

- **SSR:** Katalog sayfaları arama motorlarında görünmeli ve ilk açılışta dolu gelmelidir; içerik filtreye ve sorguya göre değişir.
- **SSG:** Bilgi sayfaları nadiren değişir; derlemede HTML'e çevrilir.
- **CSR:** Kullanıcıya özel sayfaların verisi tarayıcıdaki oturuma bağlıdır ve arama motorunda yer almamalıdır. `/credits`, kaynak listesini tarayıcı önbelleğinden okuduğu için bu gruptadır.

## Store'lar

| Store | Görev | Kalıcılık |
| --- | --- | --- |
| `catalog` | API'den gelen ilan, deneyim, ev sahibi önbelleği | Bellek |
| `search` | Arama, filtre, sıralama, sayfa; URL ile eşlenir | URL |
| `cart` | Sepet kalemleri, toplam, ödeme | `carts/{uid}` |
| `auth` | Oturum, kayıt, profil, şifre sıfırlama | `users/{uid}` |
| `favorites` | Favori listeleri, son görüntülenenler | `favorites/{uid}` |
| `orders` | Konaklama ve deneyim rezervasyonları, iptal | `orders/{id}` |
| `addresses` | Adresler, tek varsayılan adres | `addresses/{id}` |
| `reviews` | Rezervasyon başına bir yorum | `reviews/{id}` |
| `inbox` | Mesajlar ve bildirimler | localStorage |
| `ui` | Açık pencere, bildirim, giriş sonrası işlem | Bellek |
| `settings` | Dil, para birimi, ilan taslağı | localStorage |

**Sepet.** Misafirin sepeti localStorage'da durur, girişte hesabın sepetiyle birleşir. Geçmiş veya dolu tarihler ödeme öncesi uyarı verir. Ödeme, bütün siparişleri tek Firestore işlemiyle (`runTransaction`) yazar; sunucuya ulaşılamazsa hata gösterilir, sepet boşaltılmaz.

## Express API

Bütün uçlar `GET`'tir ve `/api` altındadır. Geçersiz parametre 400, bulunamayan kayıt 404 döner.

| Uç | Açıklama |
| --- | --- |
| `/listings` | Filtre, sıralama, sayfalama |
| `/listings/price-histogram` | Fiyat dağılımı |
| `/listings/:id` | İlan detayı |
| `/listings/:id/similar`, `/listings/:id/reviews` | Benzer ilanlar, yorumlar |
| `/hosts`, `/hosts/:id` | Ev sahipleri |
| `/experiences`, `/experiences/:id` | Deneyimler |
| `/categories`, `/categories/:key` | Kategoriler |
| `/campaigns`, `/campaigns/:slug` | Kampanyalar |
| `/reviews`, `/services`, `/cities`, `/banners` | Yorumlar, hizmetler, şehirler, banner'lar |
| `/suggestions` | Arama kutusu önerileri |
| `/photo-queries`, `/health` | Fotoğraf sorguları, durum kontrolü |

## Veri ve görseller

- Katalog verisi yapay zekâ yardımıyla yazılan bir üreticiden gelir: 119 ilan, 16 kategori, 16 ev sahibi, 851 yorum, 10 deneyim, 8 hizmet, 6 kampanya.
- İlan fotoğrafları çalışma anında Wikimedia Commons'tan konuma göre çekilir. Yazar ve lisans bilgileri `/credits` sayfasındadır. İnternet yoksa yer tutucu görünür.
- Harita karoları OpenStreetMap'ten gelir.

## Yapay zekâ kullanımı

Kodun büyük bölümünü Gemini 4 Neon yazdı; görev tanımları, inceleme ve testler Claude Code ile yapıldı. Hatalar ve düzeltmeler dahil kayıtlar [AI-LOG.md](AI-LOG.md) içindedir.

## Bilinen eksikler

- Ödeme bir simülasyondur; para çekilmez. Kart numarası ve CVV saklanmaz, siparişe yalnızca son 4 hane yazılır.
- Google, Apple ve telefonla giriş düğmeleri yalnızca görseldir.
- Mesajlar ve bildirimler Firestore'da değil, tarayıcıda tutulur. Ev sahibi yanıtları hazır metindir.
- İletişim formu ve yerel moddaki şifre sıfırlama gerçek e-posta göndermez.
- Dil seçimi arayüzü çevirmez; metinler yalnızca Türkçedir.
- Fiyat tarayıcıda hesaplanır. Gerçek bir üründe tutar sunucuda doğrulanmalıdır.
- `npm run generate` yalnızca SSG sayfalarını HTML'e çevirir; SSR sayfaları için Nuxt sunucusu ve Express gerekir.
- `firestore.rules` için ayrıntılı izin/ret denemeleri yerel Firebase emülatöründe yapıldı. Gerçek Firebase projesinde e-posta ile kayıt, demo girişi, çıkış, adres, sipariş, iptal, favori, yorum ve şifre sıfırlama e-postası denendi.
- Yorum ve sipariş gibi kayıtların sunucuya yazılması yaklaşık 1 saniye sürebilir; bu sırada sayfa yenilenirse kayıt yarıda kalabilir.
