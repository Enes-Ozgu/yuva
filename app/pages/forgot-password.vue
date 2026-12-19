<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthRedirect } from '~/composables/useAuthRedirect'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { useAuthStore } from '~/stores/auth'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'forgot-password', layout: 'auth', middleware: 'guest', title: 'Şifremi unuttum' })

usePageSeo({
  title: 'Şifremi unuttum',
  description: 'Yuva hesabınızın şifresini sıfırlamak için e-posta adresinize bağlantı isteyin.',
})

const route = useRoute()
const auth = useAuthStore()

const loading = ref(false)
const submitted = ref(false)
const submitError = ref('')

const { query: redirectQuery } = useAuthRedirect()

const form = reactive({
  email: typeof route.query.email === 'string' ? route.query.email : '',
})

const validation = useFormValidation(form, {
  email: [
    validationRules.required('E-posta adresi zorunludur.'),
    validationRules.email('Geçerli bir e-posta adresi girin.'),
  ],
})

async function submit(): Promise<void> {
  submitError.value = ''
  if (!validation.validate()) return
  loading.value = true
  try {
    await auth.resetPassword(form.email)
    submitted.value = true
  } catch (e) {
    submitError.value = e instanceof Error ? e.message : 'İstek gönderilemedi, lütfen tekrar deneyin.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="border-b border-line py-5 text-center font-bold">Şifremi unuttum</h1>

    <div v-if="submitted" class="space-y-4 p-6 text-center">
      <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">
        <AppIcon name="MailCheck" :size="24" />
      </span>
      <h2 class="text-lg font-semibold">Sıfırlama talebiniz alındı</h2>
      <p class="text-sm text-muted">
        Eğer bu e-posta adresine kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi. Gelen kutunuzu ve gereksiz e-posta klasörünüzü kontrol edin.
      </p>
      <p v-if="auth.mode === 'local'" class="rounded-lg bg-soft p-3 text-xs text-muted">
        Yerel demo modunda gerçek e-posta gönderilmez.
      </p>
      <div class="pt-2">
        <RouterLink :to="{ name: 'login', query: redirectQuery }" class="btn-brand inline-flex w-full justify-center">
          Giriş sayfasına dön
        </RouterLink>
      </div>
    </div>

    <form v-else novalidate class="space-y-4 p-6" @submit.prevent="submit">
      <p class="text-sm text-muted">
        Hesabınıza bağlı e-posta adresini girin. Şifre sıfırlama talimatlarını e-posta ile gönderelim.
      </p>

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

      <p v-if="submitError" role="alert" class="flex items-center gap-1.5 rounded-lg bg-brand/10 p-3 text-xs text-brand">
        <AppIcon name="CircleAlert" :size="15" class="shrink-0" />
        <span>{{ submitError }}</span>
      </p>

      <button type="submit" class="btn-brand w-full" :disabled="loading">
        <BaseSpinner v-if="loading" size="sm" />
        <span v-else>Sıfırlama bağlantısı gönder</span>
      </button>

      <div class="flex items-center justify-between pt-2 text-sm text-muted">
        <RouterLink :to="{ name: 'login', query: redirectQuery }" class="font-semibold text-ink underline">
          Giriş yap
        </RouterLink>
        <RouterLink :to="{ name: 'register', query: redirectQuery }" class="font-semibold text-ink underline">
          Hesap oluştur
        </RouterLink>
      </div>
    </form>
  </div>
</template>
