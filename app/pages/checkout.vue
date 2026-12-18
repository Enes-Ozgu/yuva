<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'
import BaseTextarea from '~/components/atoms/BaseTextarea.vue'
import SkeletonBox from '~/components/atoms/SkeletonBox.vue'
import FormField from '~/components/molecules/FormField.vue'
import StepIndicator from '~/components/molecules/StepIndicator.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ErrorState from '~/components/molecules/ErrorState.vue'
import AddressModal from '~/components/organisms/modals/AddressModal.vue'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { isFutureExpiry, luhnCheck } from '~/utils/validators'
import { useCatalogReady } from '~/composables/useCatalogReady'
import { useAddressesStore } from '~/stores/addresses'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { formatPrice } from '#shared/utils/format'
import type { Address, CheckInMethod } from '#shared/types'

definePageMeta({
  name: 'checkout',
  layout: 'checkout',
  middleware: ['auth', 'cart-not-empty'],
  title: 'Ödeme',
})

type CheckoutStep = 'adres' | 'teslimat' | 'odeme'
const STEPS: { key: CheckoutStep; label: string }[] = [
  { key: 'adres', label: 'Adres' },
  { key: 'teslimat', label: 'Giriş tercihi' },
  { key: 'odeme', label: 'Ödeme' },
]

const CHECK_IN_METHODS: { key: CheckInMethod; title: string; desc: string; icon: string }[] = [
  {
    key: 'smart-lock',
    title: 'Akıllı kilit ile kendi kendine giriş',
    desc: 'Giriş günü erişim kodunuz mesajla paylaşılır.',
    icon: 'KeyRound',
  },
  {
    key: 'host-greets',
    title: 'Ev sahibi karşılar',
    desc: 'Varış saatinizde ev sahibiniz sizi kapıda karşılayıp anahtarları teslim eder.',
    icon: 'Handshake',
  },
  {
    key: 'reception',
    title: 'Resepsiyon / danışma',
    desc: 'Kimlik doğrulaması sonrası resepsiyondan anahtarınızı teslim alırsınız.',
    icon: 'Building2',
  },
]

const ARRIVAL_WINDOWS = [
  '14:00 - 16:00',
  '16:00 - 18:00',
  '18:00 - 20:00',
  '20:00 - 22:00',
  '22:00 sonrası',
] as const

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const addresses = useAddressesStore()
const ui = useUiStore()
const { ready: catalogReady, error: catalogError, retry: retryCatalog } = useCatalogReady()

// ---------- ADIM 1: ADRES ----------
const selectedAddressId = ref<string>('')
const addressModalOpen = ref(false)
const editingAddress = ref<Address | null>(null)

watch(
  () => addresses.items,
  (list) => {
    if (!selectedAddressId.value || !list.some((a) => a.id === selectedAddressId.value)) {
      selectedAddressId.value = addresses.defaultAddress?.id ?? ''
    }
  },
  { immediate: true },
)

const selectedAddress = computed<Address | null>(
  () => addresses.items.find((a) => a.id === selectedAddressId.value) ?? null,
)
const isAddressStepValid = computed(() => Boolean(selectedAddress.value))

function openNewAddress(): void {
  editingAddress.value = null
  addressModalOpen.value = true
}

function openEditAddress(addr: Address): void {
  editingAddress.value = addr
  addressModalOpen.value = true
}

function onAddressSaved(saved: Address): void {
  selectedAddressId.value = saved.id
}

// ---------- ADIM 2: GİRİŞ TERCİHİ (TESLİMAT) ----------
const delivery = reactive<{
  method: CheckInMethod
  arrivalWindow: string
  messageToHost: string
}>({
  method: 'smart-lock',
  arrivalWindow: ARRIVAL_WINDOWS[0],
  messageToHost: '',
})

const isDeliveryStepValid = computed(
  () =>
    CHECK_IN_METHODS.some((m) => m.key === delivery.method) &&
    delivery.arrivalWindow.trim().length > 0,
)

// ---------- ADIM 3: ÖDEME (SİMÜLASYON — YALNIZCA BİLEŞEN BELLEĞİNDE) ----------
const payment = reactive({
  cardHolder: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
})

function formatCardNumberInput(val: string | number): void {
  const digits = String(val).replace(/\D/g, '').slice(0, 16)
  payment.cardNumber = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiryInput(val: string | number): void {
  const digits = String(val).replace(/\D/g, '').slice(0, 4)
  payment.expiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function formatCvvInput(val: string | number): void {
  payment.cvv = String(val).replace(/\D/g, '').slice(0, 4)
}

function fillTestCard(): void {
  const fullName = auth.user ? `${auth.user.firstName} ${auth.user.lastName}`.trim() : 'Test Kullanıcı'
  payment.cardHolder = fullName || 'Test Kullanıcı'
  payment.cardNumber = '4242 4242 4242 4242'
  const nextYear = String((new Date().getFullYear() + 2) % 100).padStart(2, '0')
  payment.expiry = `12/${nextYear}`
  payment.cvv = '424'
  paymentValidation.validate()
}

const paymentValidation = useFormValidation(payment, {
  cardHolder: [
    validationRules.required('Kart üzerindeki ad soyad zorunludur.'),
    validationRules.minLength(3, 'En az 3 karakter girin.'),
  ],
  cardNumber: [
    validationRules.required('Kart numarası zorunludur.'),
    validationRules.custom((v) => luhnCheck(v), 'Geçerli bir 16 haneli kart numarası girin.'),
  ],
  expiry: [
    validationRules.required('Son kullanma tarihi zorunludur.'),
    validationRules.pattern(/^\d{2}\/\d{2}$/, 'AA/YY biçiminde girin (ör. 12/28).'),
    validationRules.custom((v) => isFutureExpiry(v), 'Son kullanma tarihi geçmiş olamaz.'),
  ],
  cvv: [
    validationRules.required('CVV kodu zorunludur.'),
    validationRules.pattern(/^\d{3,4}$/, 'CVV 3 veya 4 rakam olmalı.'),
  ],
})

// ---------- URL ADIM YÖNETİMİ VE GUARD ----------
const rawStep = computed<CheckoutStep>(() => {
  const s = typeof route.query.step === 'string' ? route.query.step : 'adres'
  if (s === 'teslimat' || s === 'odeme') return s
  return 'adres'
})

const currentStep = computed<CheckoutStep>(() => {
  if (rawStep.value === 'teslimat') {
    return isAddressStepValid.value ? 'teslimat' : 'adres'
  }
  if (rawStep.value === 'odeme') {
    if (!isAddressStepValid.value) return 'adres'
    if (!isDeliveryStepValid.value) return 'teslimat'
    return 'odeme'
  }
  return 'adres'
})

const stepIndex = computed(() => STEPS.findIndex((s) => s.key === currentStep.value))

watch(
  [rawStep, currentStep, () => addresses.ready],
  ([requested, allowed, addrReady]) => {
    if (!addrReady) return
    if (requested !== allowed || !route.query.step) {
      void router.replace({ query: { ...route.query, step: allowed } })
    }
  },
  { immediate: true },
)

function goToStep(target: CheckoutStep): void {
  if (target === 'teslimat' && !isAddressStepValid.value) {
    ui.toast('Devam etmek için önce bir adres seçin veya ekleyin.', 'error')
    return
  }
  if (target === 'odeme') {
    if (!isAddressStepValid.value) {
      ui.toast('Önce adres adımını tamamlayın.', 'error')
      void router.replace({ query: { ...route.query, step: 'adres' } })
      return
    }
    if (!isDeliveryStepValid.value) {
      ui.toast('Önce giriş tercihini seçin.', 'error')
      return
    }
  }
  void router.push({ query: { ...route.query, step: target } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ---------- SİPARİŞ GÖNDERİMİ ----------
const submitting = ref(false)
const completing = ref(false)
const submitError = ref('')

onBeforeUnmount(() => {
  payment.cardHolder = ''
  payment.cardNumber = ''
  payment.expiry = ''
  payment.cvv = ''
})

async function completeOrder(): Promise<void> {
  if (submitting.value || completing.value) return
  submitError.value = ''
  if (!selectedAddress.value) {
    goToStep('adres')
    return
  }
  if (!isDeliveryStepValid.value) {
    goToStep('teslimat')
    return
  }
  if (cart.hasProblems) {
    submitError.value = 'Sepette güncellenmesi gereken kalemler var. Lütfen sepete dönüp tarihleri kontrol edin.'
    return
  }
  if (!paymentValidation.validate()) return

  const digits = payment.cardNumber.replace(/\D/g, '')
  const cardLast4 = digits.slice(-4)

  submitting.value = true
  try {
    const addr = selectedAddress.value
    const { checkoutId } = await cart.checkout({
      addressId: addr.id,
      addressSnapshot: {
        title: addr.title,
        fullName: addr.fullName,
        phone: addr.phone,
        city: addr.city,
        district: addr.district,
        line: addr.line,
        postalCode: addr.postalCode,
      },
      checkInPreference: {
        method: delivery.method,
        arrivalWindow: delivery.arrivalWindow,
        note: delivery.messageToHost.trim() || undefined,
      },
      cardLast4,
      messageToHost: delivery.messageToHost.trim() || undefined,
    })

    completing.value = true
    ui.toast('Rezervasyonunuz onaylandı!', 'success')
    await router.replace({ name: 'order-confirmation', params: { id: checkoutId } })
  } catch (e) {
    submitError.value = e instanceof Error ? e.message : 'Ödeme tamamlanamadı. Lütfen tekrar deneyin.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="container-narrow max-w-[1120px] py-8 pb-20">
    <!-- Üst başlık + Adım göstergesi -->
    <div class="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
      <div class="flex items-center gap-3">
        <RouterLink to="/cart" class="rounded-full p-2 hover:bg-soft" aria-label="Sepete dön">
          <AppIcon name="ChevronLeft" :size="20" />
        </RouterLink>
        <h1 class="text-2xl font-bold md:text-3xl">Ödeme ve onay</h1>
      </div>
      <StepIndicator :steps="STEPS" :current="stepIndex" />
    </div>

    <ErrorState
      v-if="catalogError && !catalogReady"
      title="Ödeme bilgileri yüklenemedi"
      :message="catalogError"
      @retry="retryCatalog()"
    />

    <div
      v-else-if="completing"
      aria-live="polite"
      class="flex flex-col items-center justify-center rounded-2xl border border-line bg-white px-6 py-20 text-center"
    >
      <BaseSpinner size="lg" label="Rezervasyonunuz tamamlanıyor" />
      <h2 class="mt-4 text-xl font-semibold text-ink">Rezervasyonunuz tamamlanıyor</h2>
      <p class="mt-2 text-sm text-muted">Onay sayfasına yönlendiriliyorsunuz, lütfen bekleyin…</p>
    </div>

    <div v-else-if="!catalogReady || !addresses.ready" class="space-y-6">
      <SkeletonBox class="h-40" rounded="2xl" />
      <SkeletonBox class="h-40" rounded="2xl" />
    </div>

    <div v-else class="grid gap-12 lg:grid-cols-[1fr_380px]">
      <!-- SOL SÜTUN: ADIMLAR -->
      <section class="min-w-0">
        <!-- ADIM 1: ADRES -->
        <div v-if="currentStep === 'adres'" class="space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-semibold">1. Fatura ve iletişim adresi</h2>
              <p class="mt-1 text-sm text-muted">Rezervasyon kaydınızda yer alacak adresi seçin veya yeni adres ekleyin.</p>
            </div>
            <button type="button" class="btn-outline gap-2 text-sm" @click="openNewAddress">
              <AppIcon name="Plus" :size="16" /> Yeni adres ekle
            </button>
          </div>

          <EmptyState
            v-if="!addresses.items.length"
            icon="MapPin"
            title="Henüz kayıtlı adresiniz yok"
            text="Ödemeye devam edebilmek için bir iletişim / fatura adresi ekleyin."
          >
            <button type="button" class="btn-brand" @click="openNewAddress">Adres ekle</button>
          </EmptyState>

          <div v-else class="space-y-3" role="radiogroup" aria-label="Kayıtlı adresler">
            <label
              v-for="addr in addresses.items"
              :key="addr.id"
              class="flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition"
              :class="
                selectedAddressId === addr.id
                  ? 'border-ink bg-soft/40 ring-1 ring-ink'
                  : 'border-line hover:border-ink/50'
              "
            >
              <div class="flex items-start gap-3">
                <input
                  v-model="selectedAddressId"
                  type="radio"
                  name="checkout-address"
                  :value="addr.id"
                  class="mt-1 h-4 w-4 accent-ink"
                />
                <div class="text-sm">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-semibold text-ink">{{ addr.title }}</span>
                    <BaseTag v-if="addr.isDefault" variant="default" size="sm">
                      Varsayılan
                    </BaseTag>
                  </div>
                  <p class="mt-1 font-medium text-ink">{{ addr.fullName }} · {{ addr.phone }}</p>
                  <p class="mt-0.5 text-muted">{{ addr.line }}</p>
                  <p class="text-muted">{{ addr.district }} / {{ addr.city }} · {{ addr.postalCode }}</p>
                </div>
              </div>
              <button
                type="button"
                class="shrink-0 text-xs font-semibold text-ink underline hover:text-brand"
                @click.prevent="openEditAddress(addr)"
              >
                Düzenle
              </button>
            </label>
          </div>

          <div class="flex justify-end border-t border-line pt-6">
            <button
              type="button"
              class="btn-brand px-8"
              :disabled="!isAddressStepValid"
              @click="goToStep('teslimat')"
            >
              Giriş tercihine devam et
            </button>
          </div>
        </div>

        <!-- ADIM 2: GİRİŞ TERCİHİ (TESLİMAT) -->
        <div v-else-if="currentStep === 'teslimat'" class="space-y-6">
          <div>
            <h2 class="text-xl font-semibold">2. Giriş tercihi</h2>
            <p class="mt-1 text-sm text-muted">Konaklamanıza nasıl giriş yapmak istediğinizi ve tahmini varış saatinizi belirtin.</p>
          </div>

          <div class="space-y-3" role="radiogroup" aria-label="Giriş yöntemi">
            <label
              v-for="m in CHECK_IN_METHODS"
              :key="m.key"
              class="flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition"
              :class="
                delivery.method === m.key
                  ? 'border-ink bg-soft/40 ring-1 ring-ink'
                  : 'border-line hover:border-ink/50'
              "
            >
              <input
                v-model="delivery.method"
                type="radio"
                name="checkin-method"
                :value="m.key"
                class="mt-1 h-4 w-4 accent-ink"
              />
              <AppIcon :name="m.icon" :size="22" class="mt-0.5 shrink-0 text-ink" />
              <div class="text-sm">
                <div class="font-semibold text-ink">{{ m.title }}</div>
                <p class="mt-0.5 text-muted">{{ m.desc }}</p>
              </div>
            </label>
          </div>

          <FormField label="Tahmini varış saati" required>
            <template #default="{ id }">
              <select :id="id" v-model="delivery.arrivalWindow" class="input bg-white">
                <option v-for="w in ARRIVAL_WINDOWS" :key="w" :value="w">{{ w }}</option>
              </select>
            </template>
          </FormField>

          <FormField
            label="Ev sahibine mesaj (isteğe bağlı)"
            hint="Seyahatiniz veya varış detaylarınız hakkında kısa bir not ekleyebilirsiniz."
          >
            <template #default="{ id, describedBy }">
              <BaseTextarea
                :id="id"
                v-model="delivery.messageToHost"
                :rows="3"
                :maxlength="1000"
                :aria-describedby="describedBy"
                placeholder="Merhaba! Öğleden sonra varış yapmayı planlıyoruz…"
              />
            </template>
          </FormField>

          <div class="flex items-center justify-between border-t border-line pt-6">
            <button type="button" class="btn-outline" @click="goToStep('adres')">Geri</button>
            <button
              type="button"
              class="btn-brand px-8"
              :disabled="!isDeliveryStepValid"
              @click="goToStep('odeme')"
            >
              Ödemeye devam et
            </button>
          </div>
        </div>

        <!-- ADIM 3: ÖDEME (SİMÜLASYON) -->
        <form v-else novalidate class="space-y-6" @submit.prevent="completeOrder">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-semibold">3. Ödeme bilgileri</h2>
              <p class="mt-1 text-sm text-muted">Siparişinizi onaylamak için test kartı bilgilerini girin.</p>
            </div>
            <button type="button" class="btn-outline gap-2 text-xs" @click="fillTestCard">
              <AppIcon name="CreditCard" :size="16" /> Test kartı doldur
            </button>
          </div>

          <!-- Zorunlu demo ödeme uyarısı -->
          <div role="note" class="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <AppIcon name="TriangleAlert" :size="20" class="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p class="font-semibold">Gerçek ödeme alınmaz, gerçek kart girmeyin</p>
              <p class="mt-0.5 text-xs text-amber-900">
                Bu ekran bir ödeme simülasyonudur. Kart numarası ve CVV saklanmaz veya loglanmaz; sipariş kaydına yalnızca kartın son 4 hanesi yazılır.
              </p>
            </div>
          </div>

          <FormField label="Kart üzerindeki ad soyad" required :error="paymentValidation.fieldError('cardHolder')">
            <template #default="{ id, invalid, describedBy }">
              <BaseInput
                :id="id"
                v-model="payment.cardHolder"
                autocomplete="cc-name"
                placeholder="AD SOYAD"
                :invalid="invalid"
                :aria-describedby="describedBy"
                @blur="paymentValidation.touch('cardHolder')"
              />
            </template>
          </FormField>

          <FormField label="Kart numarası" required :error="paymentValidation.fieldError('cardNumber')">
            <template #default="{ id, invalid, describedBy }">
              <BaseInput
                :id="id"
                :model-value="payment.cardNumber"
                inputmode="numeric"
                autocomplete="cc-number"
                maxlength="19"
                placeholder="4242 4242 4242 4242"
                :invalid="invalid"
                :aria-describedby="describedBy"
                @update:model-value="formatCardNumberInput"
                @blur="paymentValidation.touch('cardNumber')"
              />
            </template>
          </FormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <FormField label="Son kullanma (AA/YY)" required :error="paymentValidation.fieldError('expiry')">
              <template #default="{ id, invalid, describedBy }">
                <BaseInput
                  :id="id"
                  :model-value="payment.expiry"
                  inputmode="numeric"
                  autocomplete="cc-exp"
                  maxlength="5"
                  placeholder="12/28"
                  :invalid="invalid"
                  :aria-describedby="describedBy"
                  @update:model-value="formatExpiryInput"
                  @blur="paymentValidation.touch('expiry')"
                />
              </template>
            </FormField>

            <FormField label="CVV" required :error="paymentValidation.fieldError('cvv')">
              <template #default="{ id, invalid, describedBy }">
                <BaseInput
                  :id="id"
                  :model-value="payment.cvv"
                  type="password"
                  inputmode="numeric"
                  autocomplete="cc-csc"
                  maxlength="4"
                  placeholder="•••"
                  :invalid="invalid"
                  :aria-describedby="describedBy"
                  @update:model-value="formatCvvInput"
                  @blur="paymentValidation.touch('cvv')"
                />
              </template>
            </FormField>
          </div>

          <p v-if="submitError" role="alert" class="flex items-center gap-2 rounded-lg bg-brand/10 p-3 text-sm text-brand">
            <AppIcon name="CircleAlert" :size="16" class="shrink-0" />
            <span>{{ submitError }}</span>
          </p>

          <div class="flex items-center justify-between border-t border-line pt-6">
            <button type="button" class="btn-outline" :disabled="submitting" @click="goToStep('teslimat')">Geri</button>
            <button
              type="submit"
              class="btn-brand px-8"
              :disabled="submitting || cart.hasProblems"
            >
              <BaseSpinner v-if="submitting" size="sm" />
              <span v-else>Siparişi onayla ({{ formatPrice(cart.total) }})</span>
            </button>
          </div>
        </form>
      </section>

      <!-- SAĞ SÜTUN: SİPARİŞ ÖZETİ -->
      <aside>
        <div class="sticky top-28 rounded-2xl border border-line bg-white p-6">
          <h2 class="text-lg font-semibold">Sipariş özeti</h2>
          <ul class="mt-4 divide-y divide-line">
            <li v-for="line in cart.lines" :key="line.item.id" class="flex gap-3 py-4 first:pt-0">
              <img :src="line.image" :alt="line.title" class="h-16 w-16 shrink-0 rounded-lg object-cover" />
              <div class="min-w-0 flex-1 text-sm">
                <p class="truncate font-semibold text-ink">{{ line.title }}</p>
                <p class="truncate text-xs text-muted">{{ line.detail }}</p>
                <p v-if="line.campaignDiscount" class="mt-0.5 text-xs font-medium text-emerald-700">
                  {{ line.campaignTitle ?? 'Kampanya' }}: -{{ formatPrice(line.campaignDiscount) }}
                </p>
                <p v-if="line.problem" class="mt-1 text-xs font-medium text-brand">{{ line.problem }}</p>
                <p class="mt-1 font-semibold">{{ formatPrice(line.total) }}</p>
              </div>
            </li>
          </ul>

          <div v-if="selectedAddress && currentStep !== 'adres'" class="mt-4 border-t border-line pt-4 text-xs text-muted">
            <p class="font-semibold text-ink">Seçili adres: {{ selectedAddress.title }}</p>
            <p>{{ selectedAddress.fullName }} · {{ selectedAddress.district }}/{{ selectedAddress.city }}</p>
          </div>

          <div class="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span class="font-semibold">Toplam</span>
            <span class="text-xl font-bold">{{ formatPrice(cart.total) }}</span>
          </div>
        </div>
      </aside>
    </div>

    <AddressModal
      :open="addressModalOpen"
      :address="editingAddress"
      @close="addressModalOpen = false"
      @saved="onAddressSaved"
    />
  </div>
</template>
