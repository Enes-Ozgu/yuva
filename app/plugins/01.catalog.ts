import { useCatalogStore } from '~/stores/catalog'

/**
 * Evrensel katalog kabuk eklentisi: şehirler, kategoriler, kampanyalar ve banner'ları yükler.
 * Hata uygulamayı düşürmez; `catalog.error` içine yazılır.
 */
export default defineNuxtPlugin({
  name: 'yuva-catalog',
  dependsOn: ['pinia'],
  async setup() {
    const catalog = useCatalogStore()
    await catalog.initShell()
  },
})
