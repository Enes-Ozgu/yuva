# Görev 3 — Atomic katmanlar, layout'lar, middleware, logo

Önce `AGENTS.md` (özellikle Atomic tablosu) oku. Yalnızca dosya araçları. Dosya silemezsin: kaldırılacak dosyaları son mesajda `SİL:` satırlarıyla listele, ben sileceğim. Davranış ve görünüm korunur.

## 1. Atomlar (store, router, başka bileşen import etmez)

- `HeartButton.vue`: props `saved: boolean`, `variant`; emit `toggle`.
- `Logo.vue`: mevcut SVG yolları hedef siteye ait, **tamamen kaldır**. Özgün Yuva logosu: çatı altında yaprak/yuva motifli basit geometrik işaret + "yuva" yazısı (metin olarak, `font-bold`). Props `compact`, link/route içermez; tıklama davranışı (arama sıfırlama, ana sayfaya gitme) `AppHeader`'a taşınır, erişilebilir adı "Yuva ana sayfa" kalır. `public/favicon.svg` aynı işaretle yenilenir.
- Yeni: `BaseInput`, `BaseTextarea`, `BaseSelect`, `BaseCheckbox` (hepsi `defineModel`, `invalid`, `id`, gerekli aria), `BaseTag`, `BaseSpinner`, `SkeletonBox`, `RatingStars` (salt okunur, yarım yıldız, inline svg).

## 2. Molecule'ler (store/API yok)

- `ListingCard`: ek props `saved`, `checkIn`, `checkOut`, `showTotalPrice`, `to`; emit `hover`, `toggle-save`, `quick-view`. "Hızlı bakış" düğmesi yalnızca masaüstünde hover/odakta görünür.
- `CartButton`: prop `count`, emit `open`. `CartItemRow`: `CartLine` tipini `#shared/types`'tan alır (tipi oraya taşı).
- `LocationSuggestions`: prop `matches: string[]`, `term`; istek atmaz.
- Yeni: `FormField` (label, hint, error, slot; `id` bağlar), `PaginationNav` (page, totalPages, emit change; aria-current), `StepIndicator` (steps, current), `EmptyState` (icon, title, text, slot), `ErrorState` (message, emit retry), `RatingInput` (1–5, klavye erişilebilir).

## 3. Organism'ler

- `ToastHost`, `UserMenu`, `GlobalOverlays` buraya taşınır. Yeni `ApiErrorBanner` (catalog.error + tekrar dene).
- Yeni `ListingTile`: `ListingCard`'ı search, favori ve ui store'larına bağlar. `ListingGrid` ve `ListingCard`'ı doğrudan kullanan sayfalar (`all`, `rooms/[id]/index`, `users/show/[id]`, `wishlists/[id]`) bunu kullanır. `HeartButton` kullanan sayfalar için `SaveButton` organism'i.
- `SearchBar` ve `MobileSearch` önerileri `composables/useLocationSuggestions.ts` ile alır (250 ms `useDebounce`, eski yanıt koruması). `composables/useDebounce.ts` yeni.
- `AuthModal` ham input yerine `BaseInput` + `FormField` kullanır; doğrulama `composables/useFormValidation.ts` ile (kurallar: required, email, minLength, matches, pattern, custom; alan bazlı hata, `validate()`, `touch()`; genel tipli, any yok).

## 4. Layout'lar (`app/layouts`, veri yok)

`default` (header, footer, mobil menü), `focus`, `auth` (yalın, ortalanmış kart), `checkout` (logo + `StepIndicator` için slot, footer yok), `account` (masaüstünde sol menü, mobilde yatay kaydırmalı; menü `organisms/AccountNav.vue`). `components/templates/*` içeriği layout'lara taşınır. Hepsi `GlobalOverlays` içerir. `account-settings/*` → `account`, `login` → `auth`, `cart` → `default`, `book/[id]` → `checkout`.

## 5. Middleware (adlandırılmış)

- `auth.ts`: sunucuda çalışmaz; `await auth.init()` (tek seferlik) sonra giriş yoksa `/login?redirect=`.
- `guest.ts`: girişliyse `redirect` sorgusu güvenliyse (tek `/` ile başlar, `//` ve `/\` değil) oraya, değilse `/`.
- `cart-not-empty.ts`: sepet boşsa `/cart`.
- `requiresAuth: true` olan sayfalar `middleware: 'auth'` kullanır; `requiresAuth` meta'sı ve `auth.global.ts` kalkar. `login` → `guest`. `stores/auth.ts` içinde `init()` tek seferlik ve tekrar çağrılabilir olsun.

Son mesaj: `SİL:` listesi, değişen dosyalar, riskler.

## Görev 2 incelemesinden düzeltmeler (bu görevde yap)

- `pages/[...slug].vue` ve bilinmeyen `/info/<slug>` HTTP 200 dönüyor; 404 durum kodu dönmeli. `[...slug].vue` `createError({ statusCode: 404, fatal: true })` fırlatsın, 404 görünümü `error.vue`'da olsun (yardımcı bağlantıları oraya taşı).
- h3 uyarısı: Türkçe uzun metin `statusMessage` yerine `message` alanında olsun (tüm `createError` çağrıları).
- `pages/s.vue` içindeki sayfalama işaretlemesi yeni `PaginationNav` molecule'üne taşınsın.
