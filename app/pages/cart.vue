<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import CartItemRow from '~/components/molecules/CartItemRow.vue'
import CartSummary from '~/components/organisms/CartSummary.vue'
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useCatalogReady } from '~/composables/useCatalogReady'

definePageMeta({ name: 'cart', compactHeader: true, title: 'Sepetim' })

const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()
const cart = useCartStore()
const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()

const message = ref('')
const loading = ref(false)

/** Giriş yoksa önce auth modalı açılır; giriş sonrası işlem otomatik devam eder (ui.requireAuth). */
const checkout = (): void => {
  ui.requireAuth(auth.isLoggedIn, async () => {
    loading.value = true
    try {
      await new Promise((r) => setTimeout(r, 700))
      const { trips, bookings } = await cart.checkout(message.value.trim() || undefined)
      ui.toast(`${trips.length + bookings.length} rezervasyon onaylandı!`, 'success')
      await router.push({ name: 'trips', query: bookings.length && !trips.length ? { tab: 'experiences' } : {} })
    } catch (e) {
      ui.toast(e instanceof Error ? e.message : 'Rezervasyon tamamlanamadı', 'error')
    } finally {
      loading.value = false
    }
  })
}
</script>

<template>
  <div class="container-narrow py-8 md:py-12">
    <div class="mb-8 flex items-center gap-3">
      <button class="rounded-full p-2 hover:bg-soft" aria-label="Geri" @click="router.back()"><AppIcon name="ChevronLeft" :size="20" /></button>
      <h1 class="text-[32px] font-semibold">Sepetim</h1>
    </div>

    <div v-if="catalogError && !catalogReady" class="py-24 text-center">
      <AppIcon name="TriangleAlert" :size="40" class="mx-auto text-brand" />
      <h2 class="mt-4 text-xl font-semibold">Sepet verileri yüklenemedi</h2>
      <p class="mt-1 text-muted">{{ catalogError }}</p>
      <button type="button" class="btn-outline mt-6" @click="retryCatalog()">Tekrar dene</button>
    </div>

    <div v-else-if="!catalogReady" class="space-y-4 py-8 animate-pulse">
      <div class="h-24 rounded-xl bg-line/60" />
      <div class="h-24 rounded-xl bg-line/60" />
    </div>

    <div v-else-if="cart.isEmpty" class="grid place-items-center gap-3 py-24 text-center">
      <AppIcon name="ShoppingBag" :size="48" :stroke-width="1.2" class="text-muted" />
      <h2 class="text-[22px] font-semibold">Sepetiniz şu an boş</h2>
      <p class="max-w-md text-muted">İlan sayfasında tarih seçip <b>Sepete ekle</b>'ye basın; birden fazla konaklama ve deneyimi tek seferde rezerve edebilirsiniz.</p>
      <div class="mt-4 flex gap-3">
        <NuxtLink to="/" class="btn-brand">Evleri keşfet</NuxtLink>
        <NuxtLink to="/experiences" class="btn-outline">Deneyimler</NuxtLink>
      </div>
    </div>

    <div v-else class="grid gap-12 lg:grid-cols-[1fr_380px]">
      <section>
        <div class="flex items-center justify-between">
          <h2 class="text-[22px] font-semibold">{{ cart.count }} kalem</h2>
          <BaseButton variant="ghost" class="text-sm" :disabled="!cart.ready" @click="cart.clear()">Sepeti boşalt</BaseButton>
        </div>
        <div class="divide-y divide-line">
          <CartItemRow
            v-for="l in cart.lines"
            :key="l.item.id"
            :line="l"
            :disabled="!cart.ready"
            @remove="cart.remove(l.item.id)"
            @guests="(n) => cart.updateGuests(l.item.id, n)"
          />
        </div>

        <div v-if="cart.stayCount" class="mt-8 border-t border-line pt-8">
          <h3 class="text-lg font-semibold">Ev sahiplerine mesaj (isteğe bağlı)</h3>
          <p class="mt-1 text-sm text-muted">Kendinizden ve seyahatinizin amacından kısaca bahsedin.</p>
          <textarea v-model="message" rows="3" class="input mt-3 resize-none" placeholder="Merhaba! Sizinle tanışmak için sabırsızlanıyoruz…" />
        </div>
      </section>

      <div class="lg:sticky lg:top-28 lg:self-start">
        <CartSummary :loading="loading" @checkout="checkout" />
      </div>
    </div>
  </div>
</template>
