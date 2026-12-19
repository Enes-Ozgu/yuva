<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthRedirect } from '~/composables/useAuthRedirect'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { useAuthStore, AuthError } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'register', layout: 'auth', middleware: 'guest', title: 'Kaydol' })

usePageSeo({
  title: 'Kaydol',
  description: 'Yeni bir Yuva hesabı oluşturarak konaklama yerleri ve deneyimler için rezervasyon yapın.',
})

const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

const showPw = ref(false)
const loading = ref(false)
const submitError = ref('')

const { target, query: redirectQuery } = useAuthRedirect()

interface RegisterForm {
  firstName: string
  lastName: string
  email: string
  password: string
  passwordConfirm: string
  agree: boolean
}

const form = reactive<RegisterForm>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  passwordConfirm: '',
  agree: false,
})

const validation = useFormValidation(form, {
  firstName: [validationRules.required('Ad zorunludur.')],
  lastName: [validationRules.required('Soyad zorunludur.')],
  email: [
    validationRules.required('E-posta adresi zorunludur.'),
    validationRules.email('Geçerli bir e-posta adresi girin.'),
  ],
  password: [
    validationRules.required('Şifre zorunludur.'),
    validationRules.minLength(8, 'Şifre en az 8 karakter olmalı.'),
    validationRules.custom(
      (val) => /\d/.test(val) || /[^A-Za-z0-9]/.test(val),
      'Şifre en az bir sayı veya sembol içermeli.',
    ),
    validationRules.custom(
      (val, f) => !f.firstName.trim() || !val.toLowerCase().includes(f.firstName.trim().toLowerCase()),
      'Şifre adınızı içermemeli.',
    ),
  ],
  passwordConfirm: [
    validationRules.required('Şifre tekrarı zorunludur.'),
    validationRules.matches<RegisterForm>('password', 'Şifreler eşleşmiyor.'),
  ],
  agree: [validationRules.required('Devam etmek için koşulları onaylamalısınız.')],
})

const pwStrength = computed(() => ({
  length: form.password.length >= 8,
  mixed: /\d/.test(form.password) || /[^A-Za-z0-9]/.test(form.password),
  noName: !form.firstName.trim() || !form.password.toLowerCase().includes(form.firstName.trim().toLowerCase()),
}))

async function submit(): Promise<void> {
  submitError.value = ''
  if (!validation.validate()) return
  loading.value = true
  try {
    await auth.signup({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      password: form.password,
    })
    ui.toast(`Hoş geldiniz, ${auth.user?.firstName}!`, 'success')
    await router.replace(target.value)
  } catch (e) {
    submitError.value =
      e instanceof AuthError ? e.message : e instanceof Error ? e.message : 'Kayıt tamamlanamadı.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="border-b border-line py-5 text-center font-bold">Yeni hesap oluştur</h1>
    <form novalidate class="space-y-4 p-6" @submit.prevent="submit">
      <div class="grid gap-3 sm:grid-cols-2">
        <FormField label="Ad" required :error="validation.fieldError('firstName')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.firstName"
              autocomplete="given-name"
              placeholder="Adınız"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('firstName')"
            />
          </template>
        </FormField>

        <FormField label="Soyad" required :error="validation.fieldError('lastName')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.lastName"
              autocomplete="family-name"
              placeholder="Soyadınız"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('lastName')"
            />
          </template>
        </FormField>
      </div>

      <FormField label="E-posta" required :error="validation.fieldError('email')">
        <template #default="{ id, invalid, describedBy }">
          <BaseInput
            :id="id"
            v-model="form.email"
            type="email"
            autocomplete="email"
            placeholder="ornek@eposta.com"
            :invalid="invalid"
            :aria-describedby="describedBy"
            @blur="validation.touch('email')"
          />
        </template>
      </FormField>

      <FormField label="Şifre" required :error="validation.fieldError('password')">
        <template #default="{ id, invalid, describedBy }">
          <div class="relative">
            <BaseInput
              :id="id"
              v-model="form.password"
              :type="showPw ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="En az 8 karakter"
              :invalid="invalid"
              :aria-describedby="describedBy"
              class="pr-20"
              @blur="validation.touch('password')"
            />
            <button
              type="button"
              class="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold underline"
              @click="showPw = !showPw"
            >
              {{ showPw ? 'Gizle' : 'Göster' }}
            </button>
          </div>
        </template>
      </FormField>

      <ul v-if="form.password" class="-mt-1 space-y-1 text-xs">
        <li :class="pwStrength.length ? 'text-emerald-700' : 'text-brand'">✓ En az 8 karakter</li>
        <li :class="pwStrength.mixed ? 'text-emerald-700' : 'text-brand'">✓ Bir sayı veya sembol içermeli</li>
        <li :class="pwStrength.noName ? 'text-emerald-700' : 'text-brand'">✓ Adınızı içermemeli</li>
      </ul>

      <FormField label="Şifre tekrar" required :error="validation.fieldError('passwordConfirm')">
        <template #default="{ id, invalid, describedBy }">
          <BaseInput
            :id="id"
            v-model="form.passwordConfirm"
            :type="showPw ? 'text' : 'password'"
            autocomplete="new-password"
            placeholder="Şifrenizi tekrar girin"
            :invalid="invalid"
            :aria-describedby="describedBy"
            @blur="validation.touch('passwordConfirm')"
          />
        </template>
      </FormField>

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
            <RouterLink to="/kullanim-kosullari" class="font-semibold text-ink underline">Kullanım Koşulları</RouterLink>'nı
            ve
            <RouterLink to="/gizlilik" class="font-semibold text-ink underline">Gizlilik Politikası</RouterLink>'nı okudum, kabul ediyorum.
          </BaseCheckbox>
        </template>
      </FormField>

      <p v-if="submitError" role="alert" class="flex items-center gap-1.5 rounded-lg bg-brand/10 p-3 text-xs text-brand">
        <AppIcon name="CircleAlert" :size="15" class="shrink-0" />
        <span>{{ submitError }}</span>
      </p>

      <button type="submit" class="btn-brand w-full" :disabled="loading">
        <BaseSpinner v-if="loading" size="sm" />
        <span v-else>Kaydol</span>
      </button>

      <p class="pt-2 text-center text-sm text-muted">
        Zaten hesabınız var mı?
        <RouterLink :to="{ name: 'login', query: redirectQuery }" class="font-semibold text-ink underline">
          Giriş yapın
        </RouterLink>
      </p>
    </form>
  </div>
</template>
