<script setup lang="ts">
/** ATOM — tek satır metin/sayı/e-posta/şifre girişi. */
const model = defineModel<string | number>({ default: '' })

withDefaults(
  defineProps<{
    id?: string
    type?: string
    name?: string
    placeholder?: string
    autocomplete?: string
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    maxlength?: number | string
    min?: number | string
    max?: number | string
    step?: number | string
    ariaDescribedby?: string
  }>(),
  {
    type: 'text',
    disabled: false,
    required: false,
    invalid: false,
  },
)
</script>

<template>
  <input
    :id="id"
    v-model="model"
    :type="type"
    :name="name"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :disabled="disabled"
    :required="required"
    :maxlength="maxlength"
    :min="min"
    :max="max"
    :step="step"
    :aria-invalid="invalid || undefined"
    :aria-describedby="ariaDescribedby"
    class="input"
    :class="[
      invalid && 'border-brand focus:border-brand focus:ring-brand',
      disabled && 'bg-soft text-muted',
    ]"
  />
</template>
