# AGENTS.md — Yuva proje kuralları

Bu dosya, projede çalışan yapay zekâ ajanlarının (Claude Code, Gemini/Antigravity) uyması gereken kuralları içerir.

## Teknoloji yığını

Nuxt 4 (Vue 3, `<script setup lang="ts">`) · TypeScript strict · Pinia · Tailwind CSS v4 · Express 5 (`server-api/`, port 3001, `.json` veri) · Firebase Auth + Firestore · Vitest

## Komutlar

| Komut | İş |
| --- | --- |
| `npm run dev` | Express API (3001) + Nuxt (3000) birlikte |
| `npm run api` / `npm run dev:web` | Yalnızca API / yalnızca Nuxt |
| `npm run typecheck` | Nuxt ve Express tip kontrolü |
| `npm run test` | Vitest |
| `npm run build` / `npm run generate` | API'yi geçici olarak açıp derler |

## Veri sınırları

- **Herkese açık katalog** (ilan, kategori, ev sahibi, şehir, kampanya, deneyim, hizmet, yorum) → yalnızca Express. Tek istemci: `app/services/api.ts`.
- **Kullanıcıya özel veri** → Firestore: `users`, `carts`, `orders`, `favorites`, `addresses`, `reviews`. Firebase yapılandırılmamışsa aynı store'lar localStorage ile çalışır.
- Bileşenler Firestore'u veya `$fetch`'i doğrudan çağırmaz.

## Atomic Design

| Katman | Yer | İzinli | Yasak |
| --- | --- | --- | --- |
| Atom | `components/atoms` | prop, emit, slot | başka bileşen, store, router, API |
| Molecule | `components/molecules` | atom (ve molecule), prop, emit | store, API, organism |
| Organism | `components/organisms` | atom, molecule, store, composable | page, layout |
| Template | `app/layouts` | yerleşim, slot, organism yerleştirme | veri çekme, store |
| Page | `app/pages` | `useAsyncData`, store, organism | `$fetch`'i doğrudan çağırmak |

Bağımlılık yalnızca yukarı doğrudur: atom → molecule → organism → layout/page.

## Render kuralları

- Modlar yalnızca `nuxt.config.ts` içindeki `routeRules` ile belirlenir. Katalog sayfaları SSR, bilgi sayfaları SSG, kullanıcıya özel sayfalar CSR.
- SSR/SSG sayfalarında veri `useAsyncData` ile çekilir; setup içinde `window`, `document`, `localStorage` kullanılmaz.
- Sunucu ile istemcinin ilk çıktısı aynı olmalıdır. localStorage verisi hidrasyondan **sonra** yüklenir (`usePersisted` bunu yapar).
- Herkese açık her sayfa `usePageSeo()` ile başlık, açıklama ve Open Graph etiketi tanımlar.
- Veri çeken her sayfada yükleme, hata (tekrar dene) ve boş durum bulunur.

## TypeScript ve isimlendirme

- `any`, `@ts-ignore` ve gerekçesiz `!` yasak. Ortak tipler `shared/types/` altında.
- Bileşen `PascalCase.vue`, composable `useXxx.ts`, store `useXxxStore`, rota dosyası `kebab-case.vue`.
- Arayüz metinleri Türkçe, kod adları İngilizce.

## Yapılmaması gerekenler

- Hedef sitenin logosunu, fotoğraflarını veya metinlerini kopyalamak; hedef sitenin API'sine istek atmak.
- Gerçek ödeme almak, kart numarası veya CVV saklamak/loglamak (Firestore'a yalnızca son 4 hane yazılır).
- `.env` ya da gizli anahtar commit etmek, ajan bağlamına koymak.
- Görevde istenmeyen dosyayı değiştirmek, yeni paket eklemek, testleri gevşeterek geçirmek.
- Çalıştırılıp doğrulanmamış kodu commit etmek.

## İş akışı

1. Mimari karar ve görev tanımı `docs/ai/` altına yazılır.
2. Geliştirici ajan görevi uygular.
3. Tip kontrolü, test, derleme ve tarayıcı kontrolü yapılır; hatalar geri bildirilir.
4. Değişiklik küçük, anlamlı commit'lere bölünür ve `AI-LOG.md` güncellenir.
