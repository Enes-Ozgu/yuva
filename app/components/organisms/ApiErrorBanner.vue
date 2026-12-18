<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import { useCatalogStore } from '~/stores/catalog'

/** ORGANISM — katalog API hatası oluştuğunda üst bantta uyarı ve tekrar dene düğmesi gösterir. */
const catalog = useCatalogStore()
const retrying = ref(false)

async function retry(): Promise<void> {
  if (retrying.value) return
  retrying.value = true
  try {
    await catalog.initShell()
  } finally {
    retrying.value = false
  }
}
</script>

<template>
  <div
    v-if="catalog.error"
    role="alert"
    class="border-b border-brand/20 bg-brand/5"
  >
    <div class="container-page flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
      <div class="flex items-center gap-2 text-brand">
        <AppIcon name="CircleAlert" :size="18" class="shrink-0" />
        <span>Veriler yerel API'den alınamadı: {{ catalog.error }}</span>
      </div>
      <BaseButton variant="outline" :loading="retrying" class="px-3! py-1.5! text-xs" @click="retry">
        Tekrar dene
      </BaseButton>
    </div>
  </div>
</template>
