/** definePageMeta ile sayfalara eklenen özel alanlar (header/footer davranışı, başlık). */
declare module '#app' {
  interface PageMeta {
    /** Büyük arama çubuğu yerine kompakt header */
    compactHeader?: boolean
    hideFooter?: boolean
    hideMobileNav?: boolean
    title?: string
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    compactHeader?: boolean
    hideFooter?: boolean
    hideMobileNav?: boolean
    title?: string
  }
}

export {}
