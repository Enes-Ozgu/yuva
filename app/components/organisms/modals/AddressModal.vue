<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import FormField from '~/components/molecules/FormField.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { isValidTrPhone } from '~/utils/validators'
import { useAddressesStore } from '~/stores/addresses'
import { useUiStore } from '~/stores/ui'
import type { Address } from '#shared/types'

/** ORGANISM — adres ekleme / düzenleme modalı (telefon ve 5 haneli posta kodu doğrulaması). */
const props = withDefaults(defineProps<{ open: boolean; address?: Address | null }>(), {
  address: null,
})
const emit = defineEmits<{ close: []; saved: [address: Address] }>()

const addresses = useAddressesStore()
const ui = useUiStore()
const saving = ref(false)
const submitError = ref('')

interface AddressForm {
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
  isDefault: boolean
}

const form = reactive<AddressForm>({
  title: '',
  fullName: '',
  phone: '',
  city: '',
  district: '',
  line: '',
  postalCode: '',
  isDefault: false,
})

const validation = useFormValidation(form, {
  title: [validationRules.required('Adres başlığı zorunludur (ör. Ev, İş).')],
  fullName: [
    validationRules.required('Ad soyad zorunludur.'),
    validationRules.minLength(3, 'En az 3 karakter girin.'),
  ],
  phone: [
    validationRules.required('Telefon numarası zorunludur.'),
    validationRules.custom(
      (v) => isValidTrPhone(v),
      'Geçerli bir cep telefonu girin (ör. 05XX XXX XX XX).',
    ),
  ],
  city: [validationRules.required('İl zorunludur.')],
  district: [validationRules.required('İlçe zorunludur.')],
  line: [
    validationRules.required('Açık adres zorunludur.'),
    validationRules.minLength(10, 'Açık adres en az 10 karakter olmalı.'),
  ],
  postalCode: [
    validationRules.required('Posta kodu zorunludur.'),
    validationRules.pattern(/^\d{5}$/, 'Posta kodu 5 haneli rakam olmalı.'),
  ],
})

function resetForm(): void {
  const a = props.address
  form.title = a?.title ?? ''
  form.fullName = a?.fullName ?? ''
  form.phone = a?.phone ?? ''
  form.city = a?.city ?? ''
  form.district = a?.district ?? ''
  form.line = a?.line ?? ''
  form.postalCode = a?.postalCode ?? ''
  form.isDefault = a?.isDefault ?? addresses.items.length === 0
  submitError.value = ''
  validation.reset()
}

watch(
  () => [props.open, props.address] as const,
  ([isOpen]) => {
    if (isOpen) resetForm()
  },
  { immediate: true },
)

async function submit(): Promise<void> {
  if (saving.value) return
  submitError.value = ''
  if (!validation.validate()) return
  saving.value = true
  try {
    const saved = await addresses.save({
      id: props.address?.id,
      title: form.title,
      fullName: form.fullName,
      phone: form.phone,
      city: form.city,
      district: form.district,
      line: form.line,
      postalCode: form.postalCode,
      isDefault: form.isDefault,
    })
    ui.toast(props.address ? 'Adres güncellendi' : 'Adres kaydedildi', 'success')
    emit('saved', saved)
    emit('close')
  } catch (e) {
    submitError.value = e instanceof Error ? e.message : 'Adres kaydedilemedi.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseModal :open="open" :title="address ? 'Adresi düzenle' : 'Yeni adres ekle'" size="md" @close="emit('close')">
    <form novalidate class="space-y-4 p-6" @submit.prevent="submit">
      <div class="grid gap-4 sm:grid-cols-2">
        <FormField label="Adres başlığı" required :error="validation.fieldError('title')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.title"
              placeholder="Ev, İş…"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('title')"
            />
          </template>
        </FormField>

        <FormField label="Ad soyad" required :error="validation.fieldError('fullName')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.fullName"
              autocomplete="name"
              placeholder="Ad Soyad"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('fullName')"
            />
          </template>
        </FormField>
      </div>

      <FormField label="Telefon" required :error="validation.fieldError('phone')">
        <template #default="{ id, invalid, describedBy }">
          <BaseInput
            :id="id"
            v-model="form.phone"
            type="tel"
            autocomplete="tel"
            placeholder="05XX XXX XX XX"
            :invalid="invalid"
            :aria-describedby="describedBy"
            @blur="validation.touch('phone')"
          />
        </template>
      </FormField>

      <div class="grid gap-4 sm:grid-cols-3">
        <FormField label="İl" required :error="validation.fieldError('city')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.city"
              autocomplete="address-level1"
              placeholder="İstanbul"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('city')"
            />
          </template>
        </FormField>

        <FormField label="İlçe" required :error="validation.fieldError('district')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.district"
              autocomplete="address-level2"
              placeholder="Kadıköy"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('district')"
            />
          </template>
        </FormField>

        <FormField label="Posta kodu" required :error="validation.fieldError('postalCode')">
          <template #default="{ id, invalid, describedBy }">
            <BaseInput
              :id="id"
              v-model="form.postalCode"
              inputmode="numeric"
              autocomplete="postal-code"
              maxlength="5"
              placeholder="34710"
              :invalid="invalid"
              :aria-describedby="describedBy"
              @blur="validation.touch('postalCode')"
            />
          </template>
        </FormField>
      </div>

      <FormField label="Açık adres" required :error="validation.fieldError('line')">
        <template #default="{ id, invalid, describedBy }">
          <textarea
            :id="id"
            v-model="form.line"
            rows="3"
            placeholder="Mahalle, sokak, bina ve daire numarası"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedBy"
            class="input resize-none"
            :class="invalid && 'border-brand focus:border-brand focus:ring-brand'"
            @blur="validation.touch('line')"
          />
        </template>
      </FormField>

      <BaseCheckbox v-model="form.isDefault" class="text-sm text-ink">
        Varsayılan adres olarak ayarla
      </BaseCheckbox>

      <p v-if="submitError" role="alert" class="flex items-center gap-1.5 rounded-lg bg-brand/10 p-3 text-xs text-brand">
        <AppIcon name="CircleAlert" :size="15" class="shrink-0" />
        <span>{{ submitError }}</span>
      </p>

      <div class="flex justify-end gap-3 border-t border-line pt-4">
        <button type="button" class="btn-outline" :disabled="saving" @click="emit('close')">Vazgeç</button>
        <button type="submit" class="btn-brand" :disabled="saving">
          <BaseSpinner v-if="saving" size="sm" />
          <span v-else>{{ address ? 'Değişiklikleri kaydet' : 'Adresi kaydet' }}</span>
        </button>
      </div>
    </form>
  </BaseModal>
</template>
