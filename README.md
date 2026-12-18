# Yuva — Konaklama pazaryeri (Nuxt 4 + TypeScript + Pinia + Firebase)

Konaklama / deneyim rezervasyon sitesi. **Nuxt 4 (TypeScript)** ile yazıldı. Bileşenler **atomic design** ile düzenlendi, durum yönetimi **Pinia** ile yapılıyor. Veriler Nuxt'ın kendi sunucusundaki **yerel API**'den (`server/api`) geliyor. Giriş ve sepet **Firebase** (Authentication + Firestore) ile çalışıyor.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # üretim derlemesi (.output)
npm run preview
npm run typecheck  # vue-tsc
```

Demo hesap: `demo@yuva.dev` / `demo1234` (giriş ekranında "Demo hesabıyla devam edin").

> Nuxt DevTools açık: geliştirme modunda ekranın altındaki Nuxt ikonuna basın. **Pages**, **Components**, **Pinia** sekmelerinden sayfaları, bileşen ağacını ve store'ların canlı state'ini gösterebilirsiniz. Video anlatımı için çok kullanışlı.

### Firebase kurulumu (isteğe bağlı)

1. [Firebase Console](https://console.firebase.google.com) → yeni proje → **Web uygulaması ekle**.
2. **Authentication → Sign-in method → E-posta/Şifre**'yi etkinleştirin.
3. **Firestore Database → Veritabanı oluştur** (test modu yeterli).
4. `.env.example` dosyasını `.env` olarak kopyalayıp SDK yapılandırmasındaki değerleri doldurun.
5. `npm run dev`'i yeniden başlatın. Konsolda `[yuva] Firebase bağlandı → <proje>` yazar.

`.env` boşsa uygulama **yerel mod**da çalışır: hesaplar ve sepet localStorage'da tutulur. Hiçbir sayfa değişmez, yalnızca store'ların arka ucu değişir.

Önerilen Firestore kuralları:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}  { allow read, write: if request.auth.uid == uid; }
    match /carts/{uid}  { allow read, write: if request.auth.uid == uid; }
    match /orders/{id}  { allow create: if request.auth.uid == request.resource.data.uid;
                          allow read:   if request.auth.uid == resource.data.uid; }
  }
}
```

## Klasör yapısı

```
app/
  app.vue                 <NuxtLayout><NuxtPage/></NuxtLayout> + sayfa başlığı
  layouts/                default (header+footer) · focus (tam ekran sihirbaz)
  pages/                  Dosya tabanlı yönlendirme (aşağıdaki tablo)
  components/
    atoms/                En küçük parçalar: AppIcon, BaseButton, BaseBadge, PriceText, HeartButton, Logo, UserAvatar, ToggleSwitch, NavTabIcon
    molecules/            Atomlardan oluşanlar: ListingCard, CartItemRow, CartButton, DateRangePicker, GuestPicker, CounterRow, BaseModal, UserMenu, ImageCarousel, LocationSuggestions, Breadcrumb, ToastHost
    organisms/            Bölümler: AppHeader, AppFooter, SearchBar, CategoryBar, ListingGrid, ListingsMap, ReservationCard, CartDrawer, CartSummary, MobileNav, MobileSearch, modals/*
    templates/            Sayfa iskeletleri: MainTemplate, FocusTemplate, GlobalOverlays (modallar + sepet çekmecesi + toast)
  stores/                 Pinia store'ları (aşağıda)
  plugins/                00.firebase.client.ts (Firebase başlatma) · 01.init.client.ts (katalog + oturum + fotoğraflar)
  middleware/             auth.global.ts — requiresAuth olan sayfaları /login'e yönlendirir
  composables/            useFirebase, usePersisted, usePageParams, useAsync, useWishlistToggle, …
  services/               api.ts ($fetch ile yerel API istemcisi), photos.ts, hydratePhotos.ts
  constants/              Kategoriler, olanaklar, diller, bilgi sayfaları
server/
  api/                    Yerel REST API (Nitro)
  data/                   Seed'li (deterministik) yapay zekâ ile üretilmiş veri: şehirler, ilanlar, ev sahipleri, yorumlar, deneyimler, hizmetler
shared/
  types/                  Sunucu ve istemcinin ortak tipleri (Listing, Host, CartItem, …)
  utils/                  Ortak yardımcılar: tarih, format, filtreleme (filterListings)
```

## Sayfalar

| Rota | Dosya | Açıklama |
| --- | --- | --- |
| `/` | `pages/index.vue` | Ana sayfa: kategori çubuğu, filtreler, ilan grid'i |
| `/s` | `pages/s.vue` | Arama sonuçları + harita (POST `/api/listings/search`) |
| `/all` · `/services` | `pages/all.vue` · `pages/services.vue` | Hepsi · Hizmetler |
| `/experiences` · `/experiences/:id` | `pages/experiences/*` | Deneyimler, deneyim detayı (rezervasyon / **sepete ekle**) |
| `/rooms/:id` · `/rooms/:id/photos` | `pages/rooms/[id]/*` | İlan detayı (rezervasyon kartı, **sepete ekle**), fotoğraf turu |
| `/cart` | `pages/cart.vue` | **Sepet**: kalemler, kişi sayısı, toplam, tek seferde rezervasyon |
| `/book/:id` | `pages/book/[id].vue` | Tek ilan için onayla ve öde |
| `/wishlists`, `/wishlists/:id` | `pages/wishlists/*` | Favoriler 🔒 |
| `/trips`, `/trips/:id` | `pages/trips/*` | Seyahatler 🔒 |
| `/inbox` · `/notifications` | `pages/inbox.vue` · `pages/notifications.vue` | Mesajlar · Bildirimler 🔒 |
| `/account-settings/*` | `pages/account-settings/*` | Hesap, kişisel bilgiler, güvenlik, tercihler 🔒 |
| `/users/show/:id` | `pages/users/show/[id].vue` | Ev sahibi profili (GET `/api/hosts/:id`) |
| `/host` · `/become-a-host` | `pages/host.vue` · `pages/become-a-host.vue` | Ev sahipliği landing · ilan oluşturma sihirbazı (`focus` layout) |
| `/info/:slug` · `/help` · `/sitemap` · `/credits` | `pages/…` | Bilgi sayfaları |
| `/login` · `/*` | `pages/login.vue` · `pages/[...slug].vue` | Giriş · 404 |

🔒 = `definePageMeta({ requiresAuth: true })` → `middleware/auth.global.ts`

## Pinia store'ları

| Store | Dosya | Görevi |
| --- | --- | --- |
| `useCatalogStore` | `stores/catalog.ts` | Yerel API'den gelen ilan, ev sahibi, deneyim, şehir ve hizmet verisinin önbelleği. `init()`, `search()`, `detail()`, `getListing()` |
| `useCartStore` | `stores/cart.ts` | **Sepet** (ayrıntı aşağıda) |
| `useAuthStore` | `stores/auth.ts` | Giriş/kayıt/çıkış. Firebase Auth veya yerel mod. Profil Firestore `users/{uid}` |
| `useUserDataStore` | `stores/user-data.ts` | Kullanıcıya özel favoriler, seyahatler, deneyim rezervasyonları, mesajlar, bildirimler |
| `useSearchStore` | `stores/search.ts` | Arama sorgusu (konum, tarih, misafir), filtreler, sıralama ↔ URL |
| `useUiStore` | `stores/ui.ts` | Açık modal, toast bildirimleri, "girişten sonra şunu yap" (`requireAuth`) |
| `useSettingsStore` | `stores/settings.ts` | Dil, para birimi, ilan taslağı |

### Sepet store'u (`stores/cart.ts`)

- **State:** `items: CartItem[]`, iki tür kalem tutar:
  - `stay`: ilan + giriş/çıkış tarihi + misafirler
  - `experience`: deneyim + gün + saat + kişi
- **Getters:** `count`, `isEmpty`, `lines` (katalogdan başlık, görsel ve fiyatla zenginleştirilmiş satırlar; geçmiş/dolu tarih uyarısı), `total`, `stayCount`, `experienceCount`, `hasProblems`, `hasListing(id)`
- **Actions:** `addStay()`, `addExperience()`, `updateGuests()`, `remove()`, `clear()`, `checkout()`
- **Kalıcılık:** Misafir kullanıcının sepeti localStorage'da durur. Firebase açıksa giriş yapıldığında Firestore `carts/{uid}` ile **birleştirilir** ve her değişiklik 400 ms debounce ile senkronlanır.
- **Checkout:** Her kalemi `useUserDataStore().book()` / `bookExperience()` ile rezervasyona çevirir, Firestore'a `orders` kaydı yazar ve sepeti boşaltır. Giriş yoksa `ui.requireAuth` önce giriş modalını açar, girişten sonra işlem kendiliğinden devam eder.
- **Kullanıldığı yerler:** `ReservationCard` (Sepete ekle), deneyim detayı, `CartButton` (header rozeti), `CartDrawer` (mini sepet), `pages/cart.vue`, `MobileNav`

## Yerel API (`server/api`)

| Metot | Uç | Döner |
| --- | --- | --- |
| GET | `/api/listings` | Tüm ilanlar |
| POST | `/api/listings/search` | Filtrelenmiş/sıralanmış ilanlar (gövde: `ListingQuery`) |
| GET | `/api/listings/:id` | `{ listing, host, reviews }` |
| GET | `/api/listings/:id/similar` | Aynı şehirdeki ilanlar |
| GET | `/api/listings/price-histogram` | Fiyat dağılımı |
| GET | `/api/hosts` · `/api/hosts/:id` | Ev sahipleri · profil + ilanlar + yorumlar |
| GET | `/api/reviews?listingId=` | Yorumlar |
| GET | `/api/experiences` · `/api/experiences/:id` | Deneyimler |
| GET | `/api/cities` · `/api/services` | Şehirler · hizmetler |
| GET | `/api/locations?q=` | Arama kutusu konum önerileri |
| GET | `/api/photo-queries` | Konuma uygun fotoğraf arama sorguları |

Tarayıcıda doğrudan deneyebilirsiniz: <http://localhost:3000/api/listings/l1>. İstemci bu uçları yalnızca `app/services/api.ts` üzerinden çağırır. Gerçek bir backend'e geçerken değişecek tek dosya budur.

## Veri ve görseller

- `server/data/*.ts`: seed'li PRNG ile üretilen deterministik demo verisi (16 şehir, ~80 ilan, ev sahipleri, yorumlar, 10 deneyim, 8 hizmet). Her açılışta aynı sonuç gelir.
- İlan fotoğrafları çalışma anında **Wikimedia Commons**'tan konuma göre çekilir (`services/photos.ts`, 7 gün önbellek). Yazar ve lisans bilgileri `/credits` sayfasında. İnternet yoksa yer tutucu görünür.

## Notlar

- `ssr: false` (SPA): oturum, favoriler ve sepet tarayıcı tarafında (localStorage / Firebase) tutulduğu için sayfalar istemcide render edilir. API uçları yine Nuxt sunucusunda çalışır.
- Eski Vite sürümü `Desktop/yuva-vite-yedek` klasöründe yedekli.
