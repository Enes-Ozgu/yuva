<script setup lang="ts">
/** ATOM — çok satırlı metin alanı. */
const model = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    id?: string
    name?: string
    rows?: number
    placeholder?: string
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    maxlength?: number | string
    ariaDescribedby?: string
  }>(),
  {
    rows: 4,
    disabled: false,
    required: false,
    invalid: false,
  },
)
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    :name="name"
    :rows="rows"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :maxlength="maxlength"
    :aria-invalid="invalid || undefined"
    :aria-describedby="ariaDescribedby"
    class="input resize-none"
    :class="[
      invalid && 'border-brand focus:border-brand focus:ring-brand',
      disabled && 'bg-soft text-muted',
    ]"
  />
</template>
