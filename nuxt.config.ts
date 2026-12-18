import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },

  /**
   * SPA modu: oturum, favoriler ve sepet tarayıcıda (localStorage / Firebase) tutulduğu için
   * sayfalar istemcide render edilir. Veriler yine Nuxt'ın kendi sunucusundaki /api uçlarından gelir.
   */
  ssr: false,

  modules: ['@pinia/nuxt'],

  css: ['leaflet/dist/leaflet.css', '~/assets/css/main.css'],

  /** Atomic design: atoms → molecules → organisms → templates. Bileşen adları klasör öneki almaz. */
  components: [{ path: '~/components', pathPrefix: false }],

  /** Pinia store'ları app/stores altında; useXStore otomatik import edilir. */
  pinia: { storesDirs: ['./app/stores/**'] },

  app: {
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
