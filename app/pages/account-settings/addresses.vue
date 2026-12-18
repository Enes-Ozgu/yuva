<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import AddressModal from '~/components/organisms/modals/AddressModal.vue'
import { useAddressesStore } from '~/stores/addresses'
import { useUiStore } from '~/stores/ui'
import type { Address } from '#shared/types'

definePageMeta({
  name: 'account-addresses',
  layout: 'account',
  middleware: 'auth',
  compactHeader: true,
  title: 'Adreslerim',
})

const addresses = useAddressesStore()
const ui = useUiStore()

const modalOpen = ref(false)
const editing = ref<Address | null>(null)
const deleting = ref<Address | null>(null)
const busyId = ref<string | null>(null)

function openCreate(): void {
  editing.value = null
  modalOpen.value = true
}

function openEdit(addr: Address): void {
  editing.value = addr
  modalOpen.value = true
}

async function makeDefault(addr: Address): Promise<void> {
  if (addr.isDefault || busyId.value) return
  busyId.value = addr.id
  try {
    await addresses.setDefault(addr.id)
    ui.toast('Varsayılan adres güncellendi', 'success')
  } catch (e) {
    ui.toast(e instanceof Error ? e.message : 'Varsayılan adres ayarlanamadı', 'error')
  } finally {
    busyId.value = null
  }
}

async function confirmDelete(): Promise<void> {
  if (!deleting.value || busyId.value) return
  const target = deleting.value
  busyId.value = target.id
  try {
    await addresses.remove(target.id)
    ui.toast('Adres silindi')
    deleting.value = null
  } catch (e) {
    ui.toast(e instanceof Error ? e.message : 'Adres silinemedi', 'error')
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div>
    <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold md:text-[32px]">Adreslerim</h1>
        <p class="mt-1 text-sm text-muted">Ödeme sırasında hızlıca seçebileceğiniz iletişim ve fatura adreslerinizi yönetin.</p>
      </div>
      <button type="button" class="btn-brand gap-2 text-sm" @click="openCreate">
        <AppIcon name="Plus" :size="16" /> Yeni adres ekle
      </button>
    </div>

    <div v-if="!addresses.ready" class="grid gap-4 sm:grid-cols-2 animate-pulse">
      <div v-for="i in 2" :key="i" class="h-40 rounded-2xl bg-line/60" />
    </div>

    <EmptyState
      v-else-if="!addresses.items.length"
      icon="MapPin"
      title="Kayıtlı adresiniz yok"
      text="Rezervasyon ve ödeme adımlarını hızlandırmak için ilk adresinizi ekleyin."
    >
      <button type="button" class="btn-brand" @click="openCreate">İlk adresi ekle</button>
    </EmptyState>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <article
        v-for="addr in addresses.items"
        :key="addr.id"
        class="flex flex-col justify-between rounded-2xl border p-5 transition"
        :class="addr.isDefault ? 'border-ink bg-soft/30' : 'border-line bg-white'"
      >
        <div class="text-sm">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-semibold text-ink">{{ addr.title }}</h2>
            <span
              v-if="addr.isDefault"
              class="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white"
            >
              Varsayılan
            </span>
          </div>
          <p class="mt-2 font-medium text-ink">{{ addr.fullName }}</p>
          <p class="mt-0.5 text-muted">{{ addr.phone }}</p>
          <p class="mt-2 text-muted">{{ addr.line }}</p>
          <p class="text-muted">{{ addr.district }} / {{ addr.city }} · {{ addr.postalCode }}</p>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-xs font-semibold">
          <button
            v-if="!addr.isDefault"
            type="button"
            class="text-ink underline hover:text-brand disabled:opacity-50"
            :disabled="busyId === addr.id"
            @click="makeDefault(addr)"
          >
            Varsayılan yap
          </button>
          <button type="button" class="text-ink underline hover:text-brand" @click="openEdit(addr)">
            Düzenle
          </button>
          <button
            type="button"
            class="ml-auto text-brand underline hover:opacity-80 disabled:opacity-50"
            :disabled="busyId === addr.id"
            @click="deleting = addr"
          >
            Sil
          </button>
        </div>
      </article>
    </div>

    <AddressModal :open="modalOpen" :address="editing" @close="modalOpen = false" />

    <BaseModal :open="Boolean(deleting)" title="Adresi sil" size="sm" :full-on-mobile="false" @close="deleting = null">
      <p class="p-6 text-sm text-muted">
        <b>{{ deleting?.title }}</b> adresini silmek istediğinizden emin misiniz?
      </p>
      <template #footer>
        <div class="flex justify-between">
          <button type="button" class="btn-ghost" @click="deleting = null">Vazgeç</button>
          <button type="button" class="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white" @click="confirmDelete">
            Sil
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
