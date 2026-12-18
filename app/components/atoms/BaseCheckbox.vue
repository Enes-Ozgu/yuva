<script setup lang="ts">
/** ATOM — onay kutusu. */
const model = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    id?: string
    name?: string
    label?: string
    disabled?: boolean
    required?: boolean
    invalid?: boolean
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
  <label
    :for="id"
    class="inline-flex items-start gap-3 text-sm"
    :class="disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'"
  >
    <input
      :id="id"
      v-model="model"
      type="checkbox"
      :name="name"
      :disabled="disabled"
      :required="required"
      :aria-invalid="invalid || undefined"
      :aria-describedby="ariaDescribedby"
      class="mt-0.5 h-5 w-5 shrink-0 rounded accent-ink"
      :class="invalid && 'ring-2 ring-brand ring-offset-1'"
    />
    <span v-if="label || $slots.default">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
