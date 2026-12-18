<script setup lang="ts" generic="T extends string | number = string | number">
/** ATOM — açılır seçim kutusu. */
export interface SelectOption<V extends string | number = string | number> {
  value: V
  label: string
  disabled?: boolean
}

const model = defineModel<T>({ required: true })

withDefaults(
  defineProps<{
    id?: string
    name?: string
    options?: readonly SelectOption<T>[]
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    ariaLabel?: string
    ariaDescribedby?: string
  }>(),
  {
    disabled: false,
    required: false,
    invalid: false,
  },
)
</script>

<template>
  <select
    :id="id"
    v-model="model"
    :name="name"
    :disabled="disabled"
    :required="required"
    :aria-label="ariaLabel"
    :aria-invalid="invalid || undefined"
    :aria-describedby="ariaDescribedby"
    class="input bg-white"
    :class="[
      invalid && 'border-brand focus:border-brand focus:ring-brand',
      disabled && 'bg-soft text-muted',
    ]"
  >
    <slot>
      <option v-for="opt in options" :key="String(opt.value)" :value="opt.value" :disabled="opt.disabled">
        {{ opt.label }}
      </option>
    </slot>
  </select>
</template>
