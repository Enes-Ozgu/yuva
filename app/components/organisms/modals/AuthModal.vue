<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthStore, AuthError, DEMO_EMAIL, DEMO_PASSWORD } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { useUserDataStore } from '~/stores/user-data'

const props = withDefaults(defineProps<{ open: boolean; inline?: boolean }>(), { inline: false })
const emit = defineEmits<{ close: []; success: [] }>()

const auth = useAuthStore()
const ui = useUiStore()
const data = useUserDataStore()

type Step = 'email' | 'login' | 'signup'
const step = ref<Step>('email')
const loading = ref(false)
const error = ref('')
const showPw = ref(false)
const form = reactive({ email: '', password: '', firstName: '', lastName: '', agree: false })

watch(
  () => props.open,
  (v) => {
    if (v) {
      step.value = 'email'
      error.value = ''
      form.password = ''
    }
  },
)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const emailValid = computed(() => EMAIL_RE.test(form.email.trim()))
const pwStrength = computed(() => {
  const p = form.password
  return {
    length: p.length >= 8,
    mixed: /\d/.test(p) || /[^A-Za-z0-9]/.test(p),
    noName: !form.firstName || !p.toLowerCase().includes(form.firstName.toLowerCase()),
  }
})
const signupValid = computed(
  () => form.firstName.trim() && form.lastName.trim() && pwStrength.value.length && pwStrength.value.mixed && pwStrength.value.noName && form.agree,
)
const title = computed(() => ({ email: 'Giriş yapın veya kaydolun', login: 'Giriş yapın', signup: 'Kaydınızı tamamlayın' })[step.value])

function continueEmail(): void {
  error.value = ''
  if (!emailValid.value) {
    error.value = 'Geçerli bir e-posta adresi girin.'
    return
  }
  step.value = auth.emailExists(form.email) ? 'login' : 'signup'
}

async function run(fn: () => Promise<void>): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    await new Promise((r) => setTimeout(r, 400))
    await fn()
    if (auth.user?.email === DEMO_EMAIL) data.seedDemo()
    ui.toast(`Hoş geldiniz, ${auth.user?.firstName}!`, 'success')
    emit('success')
    emit('close')
    ui.flushPending()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Bir hata oluştu.'
    if (e instanceof AuthError && e.code === 'EXISTS') step.value = 'login'
  } finally {
    loading.value = false
  }
}

const login = () => run(() => auth.login(form.email, form.password))
const signup = () => run(() => auth.signup({ ...form }))
const demo = () => {
  form.email = DEMO_EMAIL
  form.password = DEMO_PASSWORD
  void login()
}
const social = (name: string) => ui.toast(`${name} ile giriş bu demoda devre dışı. Demo hesabı kullanın.`)
</script>

<template>
  <component :is="inline ? 'div' : BaseModal" v-bind="inline ? {} : { open, title, size: 'md' }" @close="emit('close')">
    <div class="p-6">
      <button v-if="step !== 'email'" class="mb-4 flex items-center gap-1 text-sm font-semibold hover:underline" @click="step = 'email'">
        <AppIcon name="ChevronLeft" :size="16" /> Geri
      </button>

      <!-- STEP: EMAIL -->
      <form v-if="step === 'email'" novalidate @submit.prevent="continueEmail">
        <h3 class="mb-6 text-[22px] font-semibold">Yuva'ya hoş geldiniz</h3>
        <label class="block">
          <span class="sr-only">E-posta</span>
          <input v-model="form.email" type="email" autocomplete="email" class="input" placeholder="E-posta" :aria-invalid="!!error" />
        </label>
        <p v-if="error" class="mt-2 flex items-center gap-1 text-xs text-brand"><AppIcon name="CircleAlert" :size="14" /> {{ error }}</p>
        <button class="btn-brand mt-4 w-full" type="submit">Devam</button>

        <div class="my-6 flex items-center gap-4 text-xs text-muted"><hr class="flex-1 border-line" />veya<hr class="flex-1 border-line" /></div>

        <div class="space-y-4">
          <button type="button" class="social" @click="demo">
            <AppIcon name="Sparkles" :size="20" /> <span>Demo hesabıyla devam edin</span>
          </button>
          <button type="button" class="social" @click="social('Google')"><AppIcon name="Globe" :size="20" /> <span>Google ile devam edin</span></button>
          <button type="button" class="social" @click="social('Apple')"><AppIcon name="Smartphone" :size="20" /> <span>Apple ile devam edin</span></button>
          <button type="button" class="social" @click="social('Telefon')"><AppIcon name="Phone" :size="20" /> <span>Telefon ile devam edin</span></button>
        </div>
        <p class="mt-6 rounded-lg bg-soft p-3 text-xs text-muted">
          Demo: <b>{{ DEMO_EMAIL }}</b> / <b>{{ DEMO_PASSWORD }}</b>. {{ auth.mode === 'firebase' ? 'Hesaplar Firebase Authentication ile doğrulanır.' : 'Firebase yapılandırılmadı — veriler tarayıcınızda (localStorage) saklanır.' }}
        </p>
      </form>

      <!-- STEP: LOGIN -->
      <form v-else-if="step === 'login'" @submit.prevent="login">
        <p class="mb-4 text-sm text-muted">{{ form.email }}</p>
        <div class="relative">
          <input v-model="form.password" :type="showPw ? 'text' : 'password'" autocomplete="current-password" class="input pr-20" placeholder="Şifre" required />
          <button type="button" class="absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold underline" @click="showPw = !showPw">
            {{ showPw ? 'Gizle' : 'Göster' }}
          </button>
        </div>
        <p v-if="error" class="mt-2 flex items-center gap-1 text-xs text-brand"><AppIcon name="CircleAlert" :size="14" /> {{ error }}</p>
        <button class="btn-brand mt-4 w-full" :disabled="loading || !form.password">
          <span v-if="loading" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          <span v-else>Giriş yap</span>
        </button>
        <button type="button" class="mt-4 text-sm font-semibold underline" @click="ui.toast('Şifre sıfırlama bu demoda devre dışı.')">Şifrenizi mi unuttunuz?</button>
      </form>

      <!-- STEP: SIGNUP -->
      <form v-else @submit.prevent="signup">
        <fieldset class="overflow-hidden rounded-lg border border-[#b0b0b0]">
          <legend class="sr-only">Yasal ad</legend>
          <input v-model="form.firstName" autocomplete="given-name" class="w-full border-b border-[#b0b0b0] px-3 py-3.5 outline-none" placeholder="Ad" required />
          <input v-model="form.lastName" autocomplete="family-name" class="w-full px-3 py-3.5 outline-none" placeholder="Soyadı" required />
        </fieldset>
        <p class="mt-2 text-xs text-muted">Resmi kimliğinizde yazan adla eşleştiğinden emin olun.</p>

        <input :value="form.email" class="input mt-4 bg-soft" disabled />

        <div class="relative mt-4">
          <input v-model="form.password" :type="showPw ? 'text' : 'password'" autocomplete="new-password" class="input pr-20" placeholder="Şifre" />
          <button type="button" class="absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold underline" @click="showPw = !showPw">
            {{ showPw ? 'Gizle' : 'Göster' }}
          </button>
        </div>
        <ul v-if="form.password" class="mt-2 space-y-1 text-xs">
          <li :class="pwStrength.length ? 'text-emerald-700' : 'text-brand'">✓ En az 8 karakter</li>
          <li :class="pwStrength.mixed ? 'text-emerald-700' : 'text-brand'">✓ Bir sayı veya sembol içermeli</li>
          <li :class="pwStrength.noName ? 'text-emerald-700' : 'text-brand'">✓ Adınızı içermemeli</li>
        </ul>

        <label class="mt-4 flex items-start gap-3 text-xs text-muted">
          <input v-model="form.agree" type="checkbox" class="mt-0.5 h-5 w-5 accent-ink" />
          Hizmet Koşulları'nı ve Gizlilik Politikası'nı kabul ediyorum (demo).
        </label>
        <p v-if="error" class="mt-2 text-xs text-brand">{{ error }}</p>
        <button class="btn-brand mt-6 w-full" :disabled="loading || !signupValid">
          <span v-if="loading" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          <span v-else>Kabul et ve devam et</span>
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
