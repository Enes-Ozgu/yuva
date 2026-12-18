<script setup lang="ts">
import { computed } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useUiStore } from '~/stores/ui'
import { formatRating } from '#shared/utils/format'
import { useCatalogStore } from '~/stores/catalog'

const catalog = useCatalogStore()

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const ui = useUiStore()
const route = useRoute()
const listing = computed(() => catalog.getListing(String(ui.modalPayload.listingId ?? '')))
const url = computed(() => (import.meta.client ? window.location.href : route.fullPath))

const copy = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(url.value)
    ui.toast('Bağlantı kopyalandı', 'success')
  } catch {
    ui.toast('Kopyalanamadı', 'error')
  }
}
const targets = computed(() => {
  const u = encodeURIComponent(url.value)
  const t = encodeURIComponent(listing.value?.title ?? 'Yuva')
  return [
    { label: 'E-posta', icon: 'Mail', href: `mailto:?subject=${t}&body=${u}` },
    { label: 'WhatsApp', icon: 'MessageCircle', href: `https://wa.me/?text=${t}%20${u}` },
    { label: 'X', icon: 'AtSign', href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { label: 'Facebook', icon: 'Users', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  ]
})
</script>

<template>
  <BaseModal :open="open" title="" size="md" :full-on-mobile="false" @close="emit('close')">
    <div class="p-6">
      <h3 class="mb-6 text-[26px] font-semibold">Bu yeri paylaşın</h3>
      <div v-if="listing" class="mb-6 flex items-center gap-4">
        <img :src="listing.images[0]" :alt="listing.title" class="h-16 w-16 rounded-lg object-cover" />
        <p class="text-sm">
          {{ listing.title }} · <AppIcon name="Star" :size="12" class="inline fill-ink" /> {{ formatRating(listing.rating) }} ·
          {{ listing.bedrooms }} yatak odası · {{ listing.beds }} yatak
        </p>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <button class="share" @click="copy"><AppIcon name="Copy" :size="22" /> Bağlantıyı kopyala</button>
        <a v-for="t in targets" :key="t.label" :href="t.href" target="_blank" rel="noopener noreferrer" class="share">
          <AppIcon :name="t.icon" :size="22" /> {{ t.label }}
        </a>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.share {
  @apply flex items-center gap-4 rounded-xl border border-line p-4 font-semibold transition hover:bg-soft;
}
</style>
