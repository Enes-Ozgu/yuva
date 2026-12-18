<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import BaseModal from '~/components/molecules/BaseModal.vue'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthRedirect } from '~/composables/useAuthRedirect'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { useAuthStore, AuthError, DEMO_EMAIL, DEMO_PASSWORD } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useOrdersStore } from '~/stores/orders'

const props = withDefaults(defineProps<{ open: boolean; inline?: boolean }>(), { inline: false })
const emit = defineEmits<{ close: []; success: [] }>()

const auth = useAuthStore()
const ui = useUiStore()
const orders = useOrdersStore()
const router = useRouter()

const { query: authLinkQuery } = useAuthRedirect({ fallbackToCurrent: () => !props.inline })

function goAuthPage(name: 'register' | 'forgot-password', extraQuery: Record<string, string> = {}): void {
  emit('close')
  void router.push({ name, query: { ...authLinkQuery.value, ...extraQuery } })
}

type Step = 'email' | 'login' | 'signup'
const step = ref<Step>('email')
const loading = ref(false)
const submitError = ref('')
const showPw = ref(false)

interface AuthFormState {
  email: string
  password: string
  firstName: string
  lastName: string
  agree: boolean
}

const form = reactive<AuthFormState>({
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  agree: false,
})

const validation = useFormValidation(form, {
  email: [
    validationRules.required('E-posta adresi zorunludur.'),
    validationRules.email('Geçerli bir e-posta adresi girin.'),
  ],
  password: [
    validationRules.required('Şifre zorunludur.'),
    validationRules.custom(
      (val) => step.value !== 'signup' || val.length >= 8,
      'Şifre en az 8 karakter olmalı.',
    ),
    validationRules.custom(
      (val) => step.value !== 'signup' || /\d/.test(val) || /[^A-Za-z0-9]/.test(val),
      'Şifre bir sayı veya sembol içermeli.',
    ),
    validationRules.custom(
      (val, f) =>
        step.value !== 'signup' ||
        !f.firstName.trim() ||
        !val.toLowerCase().includes(f.firstName.trim().toLowerCase()),
      'Şifre adınızı içermemeli.',
    ),
  ],
  firstName: [validationRules.required('Ad zorunludur.')],
  lastName: [validationRules.required('Soyad zorunludur.')],
  agree: [validationRules.required('Devam etmek için koşulları kabul etmelisiniz.')],
})

watch(
  () => props.open,
  (v) => {
    if (v) {
      step.value = 'email'
      submitError.value = ''
      form.password = ''
      validation.reset()
    }
  },
)

let preserveNextError = false

watch(step, () => {
  if (preserveNextError) {
    preserveNextError = false
  } else {
    submitError.value = ''
  }
  validation.reset()
})

const pwStrength = computed(() => {
  const p = form.password
  return {
    length: p.length >= 8,
    mixed: /\d/.test(p) || /[^A-Za-z0-9]/.test(p),
    noName: !form.firstName.trim() || !p.toLowerCase().includes(form.firstName.trim().toLowerCase()),
  }
})

const signupValid = computed(
  () =>
    form.firstName.trim().length > 0 &&
    form.lastName.trim().length > 0 &&
    pwStrength.value.length &&
    pwStrength.value.mixed &&
    pwStrength.value.noName &&
    form.agree,
)

const title = computed(
  () =>
    ({
      email: 'Giriş yapın veya kaydolun',
      login: 'Giriş yapın',
      signup: 'Kaydınızı tamamlayın',
    })[step.value],
)

function continueEmail(): void {
  submitError.value = ''
  if (!validation.validate(['email'])) return
  step.value = auth.mode === 'firebase' || auth.emailExists(form.email) ? 'login' : 'signup'
}

function switchStep(next: 'login' | 'signup'): void {
  form.password = ''
  step.value = next
}

async function run(fn: () => Promise<void>): Promise<void> {
  loading.value = true
  submitError.value = ''
  try {
    await new Promise((r) => setTimeout(r, 400))
    await fn()
    if (auth.user?.email === DEMO_EMAIL) void orders.seedDemo().catch(() => undefined)
    ui.toast(`Hoş geldiniz, ${auth.user?.firstName}!`, 'success')
    emit('success')
    emit('close')
    ui.flushPending()
  } catch (e) {
    submitError.value = e instanceof Error ? e.message : 'Bir hata oluştu.'
    if (e instanceof AuthError && e.code === 'EXISTS' && step.value !== 'login') {
      preserveNextError = true
      step.value = 'login'
    }
  } finally {
    loading.value = false
  }
}

function login(): void {
  if (!validation.validate(['password'])) return
  void run(() => auth.login(form.email, form.password))
}

function signup(): void {
  if (!validation.validate(['firstName', 'lastName', 'password', 'agree'])) return
  void run(() =>
    auth.signup({
      email: form.email,
      password: form.password,
      firstName: form.firstName,
      lastName: form.lastName,
    }),
  )
}

function demo(): void {
  form.email = DEMO_EMAIL
  form.password = DEMO_PASSWORD
  void run(() => auth.login(form.email, form.password))
}

const social = (name: string) =>
  ui.toast(`${name} ile giriş bu demoda devre dışı. Demo hesabı kullanın.`)
</script>

<template>
  <component :is="inline ? 'div' : BaseModal" v-bind="inline ? {} : { open, title, size: 'md' }" @close="emit('close')">
    <div class="p-6">
      <button
        v-if="step !== 'email'"
        type="button"
        class="mb-4 flex items-center gap-1 text-sm font-semibold hover:underline"
        @click="step = 'email'"
      >
        <AppIcon name="ChevronLeft" :size="16" /> Geri
      </button>

      <!-- STEP: EMAIL -->
      <form v-if="step === 'email'" novalidate @submit.prevent="continueEmail">
        <h3 class="mb-6 text-[22px] font-semibold">Yuva'ya hoş geldiniz</h3>
        <FormField label="E-posta" sr-only-label :error="validation.fieldError('email')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.email"
              type="email"
              autocomplete="email"
              placeholder="E-posta"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('email')"
            />
          </template>
        </FormField>
        <p v-if="submitError" role="alert" class="mt-2 flex items-center gap-1 text-xs text-brand">
          <AppIcon name="CircleAlert" :size="14" /> {{ submitError }}
        </p>
        <button class="btn-brand mt-4 w-full" type="submit">Devam</button>

        <div class="my-6 flex items-center gap-4 text-xs text-muted">
          <hr class="flex-1 border-line" />veya<hr class="flex-1 border-line" />
        </div>

        <div class="space-y-4">
          <button type="button" class="social" @click="demo">
            <AppIcon name="Sparkles" :size="20" /> <span>Demo hesabıyla devam edin</span>
          </button>
          <button type="button" class="social" @click="social('Google')">
            <AppIcon name="Globe" :size="20" /> <span>Google ile devam edin</span>
          </button>
          <button type="button" class="social" @click="social('Apple')">
            <AppIcon name="Smartphone" :size="20" /> <span>Apple ile devam edin</span>
          </button>
          <button type="button" class="social" @click="social('Telefon')">
            <AppIcon name="Phone" :size="20" /> <span>Telefon ile devam edin</span>
          </button>
        </div>
        <p class="mt-6 rounded-lg bg-soft p-3 text-xs text-muted">
          Demo: <b>{{ DEMO_EMAIL }}</b> / <b>{{ DEMO_PASSWORD }}</b>.
          {{ auth.mode === 'firebase' ? 'Hesaplar Firebase Authentication ile doğrulanır.' : 'Firebase yapılandırılmadı — veriler tarayıcınızda (localStorage) saklanır.' }}
        </p>
        <div v-if="!inline" class="mt-4 flex items-center justify-between text-xs text-muted">
          <button type="button" class="font-semibold text-ink underline" @click="goAuthPage('register')">
            Yeni hesap oluştur
          </button>
          <button type="button" class="font-semibold text-ink underline" @click="goAuthPage('forgot-password')">
            Şifremi unuttum
          </button>
        </div>
      </form>

      <!-- STEP: LOGIN -->
      <form v-else-if="step === 'login'" novalidate @submit.prevent="login">
        <p class="mb-4 text-sm text-muted">{{ form.email }}</p>
        <FormField label="Şifre" sr-only-label :error="validation.fieldError('password')">
          <template #default="{ id, invalid, describedBy }">
            <div class="relative">
              <BaseInput
                :id="id"
                v-model="form.password"
                :type="showPw ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Şifre"
                :invalid="invalid"
                :aria-describedby="describedBy"
                class="pr-20"
                @blur="validation.touch('password')"
              />
              <button
                type="button"
                class="absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold underline"
                @click="showPw = !showPw"
              >
                {{ showPw ? 'Gizle' : 'Göster' }}
              </button>
            </div>
          </template>
        </FormField>
        <p v-if="submitError" role="alert" class="mt-2 flex items-center gap-1 text-xs text-brand">
          <AppIcon name="CircleAlert" :size="14" /> {{ submitError }}
        </p>
        <button type="submit" class="btn-brand mt-4 w-full" :disabled="loading || !form.password">
          <BaseSpinner v-if="loading" size="sm" />
          <span v-else>Giriş yap</span>
        </button>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            class="text-sm font-semibold underline"
            @click="goAuthPage('forgot-password', form.email ? { email: form.email } : {})"
          >
            Şifrenizi mi unuttunuz?
          </button>
          <button
            type="button"
            class="text-sm font-semibold underline"
            @click="switchStep('signup')"
          >
            Hesabınız yok mu? Kaydolun
          </button>
        </div>
      </form>

      <!-- STEP: SIGNUP -->
      <form v-else novalidate class="space-y-4" @submit.prevent="signup">
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="Ad" sr-only-label :error="validation.fieldError('firstName')">
            <template #default="{ id, invalid, describedBy }">
              <BaseInput
                :id="id"
                v-model="form.firstName"
                autocomplete="given-name"
                placeholder="Ad"
                :invalid="invalid"
                :aria-describedby="describedBy"
                @blur="validation.touch('firstName')"
              />
            </template>
          </FormField>
          <FormField label="Soyadı" sr-only-label :error="validation.fieldError('lastName')">
            <template #default="{ id, invalid, describedBy }">
              <BaseInput
                :id="id"
                v-model="form.lastName"
                autocomplete="family-name"
                placeholder="Soyadı"
                :invalid="invalid"
                :aria-describedby="describedBy"
                @blur="validation.touch('lastName')"
              />
            </template>
          </FormField>
        </div>
        <p class="-mt-2 text-xs text-muted">Resmi kimliğinizde yazan adla eşleştiğinden emin olun.</p>

        <FormField label="E-posta" sr-only-label>
          <template #default="{ id }">
            <BaseInput :id="id" :model-value="form.email" disabled />
          </template>
        </FormField>

        <FormField label="Şifre" sr-only-label :error="validation.fieldError('password')">
          <template #default="{ id, invalid, describedBy }">
            <div class="relative">
              <BaseInput
                :id="id"
                v-model="form.password"
                :type="showPw ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Şifre"
                :invalid="invalid"
                :aria-describedby="describedBy"
                class="pr-20"
                @blur="validation.touch('password')"
              />
              <button
                type="button"
                class="absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold underline"
                @click="showPw = !showPw"
              >
                {{ showPw ? 'Gizle' : 'Göster' }}
              </button>
            </div>
          </template>
        </FormField>

        <ul v-if="form.password" class="-mt-2 space-y-1 text-xs">
          <li :class="pwStrength.length ? 'text-emerald-700' : 'text-brand'">✓ En az 8 karakter</li>
          <li :class="pwStrength.mixed ? 'text-emerald-700' : 'text-brand'">✓ Bir sayı veya sembol içermeli</li>
          <li :class="pwStrength.noName ? 'text-emerald-700' : 'text-brand'">✓ Adınızı içermemeli</li>
        </ul>

        <FormField :error="validation.fieldError('agree')">
          <template #default="{ id, invalid, describedBy }">
            <BaseCheckbox
              :id="id"
              v-model="form.agree"
              :invalid="invalid"
              :aria-describedby="describedBy"
              class="text-xs text-muted"
              @change="validation.touch('agree')"
            >
              Hizmet Koşulları'nı ve Gizlilik Politikası'nı kabul ediyorum (demo).
            </BaseCheckbox>
          </template>
        </FormField>

        <p v-if="submitError" role="alert" class="text-xs text-brand">{{ submitError }}</p>
        <button type="submit" class="btn-brand w-full" :disabled="loading || !signupValid">
          <BaseSpinner v-if="loading" size="sm" />
          <span v-else>Kabul et ve devam et</span>
        </button>
        <button
          type="button"
          class="text-sm font-semibold underline"
          @click="switchStep('login')"
        >
          Zaten hesabınız var mı? Giriş yapın
        </button>
      </form>
    </div>
  </component>
</template>

<style scoped>
@reference '~/assets/css/main.css';
.social {
  @apply relative flex w-full items-center justify-center rounded-lg border border-ink px-6 py-3 text-sm font-semibold transition hover:bg-soft;
}
.social > :first-child {
  @apply absolute left-6;
}
</style>
