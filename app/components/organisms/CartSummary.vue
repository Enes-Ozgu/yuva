<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import PriceText from '~/components/atoms/PriceText.vue'
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'

/** ORGANISM — sepet özeti: kalem sayıları, toplam, Firebase senkron durumu ve ödeme butonu. */
defineProps<{ loading?: boolean }>()
const emit = defineEmits<{ checkout: [] }>()
const cart = useCartStore()
const auth = useAuthStore()

const syncLabel = computed(() => {
  if (auth.mode !== 'firebase') return 'Sepetiniz bu tarayıcıda saklanıyor'
  if (!auth.isLoggedIn) return 'Giriş yapınca sepetiniz hesabınıza kaydedilir'
  if (cart.syncing) return 'Firebase ile senkronlanıyor…'
  return 'Sepetiniz Firebase hesabınıza kaydedildi'
})
</script>

<template>
  <aside class="rounded-xl border border-line p-6 shadow-card">
    <h2 class="text-[22px] font-semibold">Sipariş özeti</h2>
    <dl class="mt-5 space-y-3 text-[15px]">
      <div v-if="cart.stayCount" class="flex justify-between"><dt>Konaklama ({{ cart.stayCount }})</dt><dd /></div>
      <div v-if="cart.experienceCount" class="flex justify-between"><dt>Deneyim ({{ cart.experienceCount }})</dt><dd /></div>
      <div v-for="l in cart.lines" :key="l.item.id" class="flex justify-between gap-4 text-sm text-muted">
        <dt class="truncate">{{ l.title }}</dt>
        <dd class="shrink-0"><PriceText :value="l.total" /></dd>
      </div>
    </dl>
    <div class="mt-5 flex justify-between border-t border-line pt-5 text-lg font-semibold">
      <span>Toplam (TRY)</span><PriceText :value="cart.total" />
    </div>
    <p class="mt-1 text-xs text-muted">Vergiler, temizlik ve hizmet bedelleri dahildir.</p>
    <BaseButton class="mt-6" block :loading="loading" :disabled="!cart.ready || cart.isEmpty || cart.hasProblems" @click="emit('checkout')">
      {{ auth.isLoggedIn ? 'Hepsini onayla ve rezerve et' : 'Devam etmek için giriş yapın' }}
    </BaseButton>
    <p class="mt-4 flex items-center gap-2 text-xs text-muted">
      <AppIcon :name="auth.mode === 'firebase' && auth.isLoggedIn ? 'CloudCheck' : 'Info'" :size="14" />
      {{ syncLabel }}
    </p>
  </aside>
</template>
