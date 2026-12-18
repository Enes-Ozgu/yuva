/** definePageMeta ile sayfalara eklenen özel alanlar (header/footer davranışı, giriş zorunluluğu, başlık). */
declare module '#app' {
  interface PageMeta {
    requiresAuth?: boolean
    /** Büyük arama çubuğu yerine kompakt header */
    compactHeader?: boolean
    hideFooter?: boolean
    hideMobileNav?: boolean
    title?: string
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    compactHeader?: boolean
    hideFooter?: boolean
    hideMobileNav?: boolean
    title?: string
  }
}

export {}
