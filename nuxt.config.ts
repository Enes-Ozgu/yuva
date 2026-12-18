import tailwindcss from '@tailwindcss/vite'
import { INFO_PAGES } from './app/constants/pages'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },

  modules: ['@pinia/nuxt'],

  css: ['leaflet/dist/leaflet.css', '~/assets/css/main.css'],

  /** Atomic design: atoms → molecules → organisms → templates. Bileşen adları klasör öneki almaz. */
  components: [{ path: '~/components', pathPrefix: false }],

  /** Pinia store'ları app/stores altında; useXStore otomatik import edilir. */
  pinia: { storesDirs: ['./app/stores/**'] },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'Yuva | Kiralık tatil yerleri, kulübeler, sahil evleri ve daha fazlası',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Yuva | Kiralık tatil yerleri, kulübeler, sahil evleri ve daha fazlası' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  routeRules: {
    // SSR — herkese açık katalog sayfaları
    '/': { ssr: true },
    '/s': { ssr: true },
    '/all': { ssr: true },
    '/services': { ssr: true },
    '/rooms/**': { ssr: true },
    '/experiences': { ssr: true },
    '/experiences/**': { ssr: true },
    '/users/show/**': { ssr: true },
    '/kampanyalar': { ssr: true },
    '/kampanyalar/**': { ssr: true },
    '/kategori/**': { ssr: true },

    // SSG — statik bilgi sayfaları
    '/help': { prerender: true },
    '/host': { prerender: true },
    '/sitemap': { prerender: true },
    '/hakkimizda': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik': { prerender: true },
    '/iade-kosullari': { prerender: true },
    '/kullanim-kosullari': { prerender: true },
    ...Object.fromEntries(INFO_PAGES.map((p) => [`/info/${p.slug}`, { prerender: true }])),

    // Eski bilgi sayfalarından yeni SSG rotalarına yönlendirmeler
    '/info/gizlilik': { redirect: '/gizlilik' },
    '/info/kosullar': { redirect: '/kullanim-kosullari' },
    '/info/iptal-secenekleri': { redirect: '/iade-kosullari' },

    // CSR — kullanıcıya özel sayfalar
    '/cart': { ssr: false },
    '/checkout': { ssr: false },
    '/order-confirmation/**': { ssr: false },
    '/book/**': { ssr: false },
    '/login': { ssr: false },
    '/register': { ssr: false },
    '/forgot-password': { ssr: false },
    '/credits': { ssr: false },
    '/wishlists': { ssr: false },
    '/wishlists/**': { ssr: false },
    '/trips': { ssr: false },
    '/trips/**': { ssr: false },
    '/inbox': { ssr: false },
    '/notifications': { ssr: false },
    '/account-settings': { ssr: false },
    '/account-settings/**': { ssr: false },
    '/become-a-host': { ssr: false },
  },

  nitro: {
    prerender: {
      crawlLinks: false,
    },
  },

  /**
   * Firebase ayarları .env dosyasından okunur (bkz. .env.example).
   * Boş bırakılırsa uygulama "yerel mod"da çalışır: giriş ve sepet localStorage'da tutulur.
   */
  runtimeConfig: {
    public: {
      /** Express API adresi (server-api). NUXT_PUBLIC_API_BASE ile değişir. */
      apiBase: 'http://localhost:3001/api',
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: '',
        useEmulator: '',
      },
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    tsConfig: {
      compilerOptions: {
        noUncheckedIndexedAccess: true,
      },
    },
  },
})
