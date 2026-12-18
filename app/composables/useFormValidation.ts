import { computed, reactive, watch } from 'vue'

export type FieldRule<V, F = unknown> = (value: V, form: F) => string | null

export type ValidationSchema<T extends object> = {
  [K in keyof T]?: readonly FieldRule<T[K], T>[]
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validationRules = {
  required(message = 'Bu alan zorunludur.'): FieldRule<unknown> {
    return (value) => {
      if (typeof value === 'boolean') return value ? null : message
      if (typeof value === 'string') return value.trim().length > 0 ? null : message
      return value !== null && value !== undefined ? null : message
    }
  },

  email(message = 'Geçerli bir e-posta adresi girin.'): FieldRule<unknown> {
    return (value) => {
      if (typeof value !== 'string') return message
      const trimmed = value.trim()
      if (!trimmed) return null
      return EMAIL_RE.test(trimmed) ? null : message
    }
  },

  minLength(min: number, message = `En az ${min} karakter olmalı.`): FieldRule<unknown> {
    return (value) => {
      if (typeof value !== 'string') return message
      return value.length >= min ? null : message
    }
  },

  matches<F extends object>(
    otherKey: keyof F,
    message = 'Alanlar eşleşmiyor.',
  ): FieldRule<unknown, F> {
    return (value, form) => (value === form[otherKey] ? null : message)
  },

  pattern(re: RegExp, message = 'Geçersiz biçim.'): FieldRule<unknown> {
    return (value) => {
      if (typeof value !== 'string') return message
      if (!value) return null
      return re.test(value) ? null : message
    }
  },

  custom<V, F = unknown>(
    predicate: (value: V, form: F) => boolean,
    message: string,
  ): FieldRule<V, F> {
    return (value, form) => (predicate(value, form) ? null : message)
  },
}

/** Genel tipli form doğrulama composable'ı (alan bazlı hata, touch ve validate). */
export function useFormValidation<T extends object>(
  form: T,
  schema: ValidationSchema<T>,
) {
  const keys = Object.keys(schema) as (keyof T)[]
  const errors = reactive<Record<string, string | null>>({})
  const touched = reactive<Record<string, boolean>>({})

  for (const k of keys) {
    errors[String(k)] = null
    touched[String(k)] = false
  }

  function validateField<K extends keyof T>(field: K): boolean {
    const fieldRules = schema[field]
    if (!fieldRules || fieldRules.length === 0) {
      errors[String(field)] = null
      return true
    }
    for (const rule of fieldRules) {
      const msg = rule(form[field], form)
      if (msg) {
        errors[String(field)] = msg
        return false
      }
    }
    errors[String(field)] = null
    return true
  }

  function touch<K extends keyof T>(field: K): boolean {
    touched[String(field)] = true
    return validateField(field)
  }

  function validate(fields?: readonly (keyof T)[]): boolean {
    const target = fields ?? keys
    let ok = true
    for (const k of target) {
      touched[String(k)] = true
      if (!validateField(k)) ok = false
    }
    return ok
  }

  function fieldError<K extends keyof T>(field: K): string | null {
    return touched[String(field)] ? (errors[String(field)] ?? null) : null
  }

  function reset(): void {
    for (const k of keys) {
      touched[String(k)] = false
      errors[String(k)] = null
    }
  }

  watch(
    () => keys.map((k) => form[k]),
    () => {
      for (const k of keys) {
        if (touched[String(k)]) {
          validateField(k)
        }
      }
    },
  )

  function isFieldValid<K extends keyof T>(field: K): boolean {
    const fieldRules = schema[field]
    if (!fieldRules) return true
    return fieldRules.every((rule) => rule(form[field], form) === null)
  }

  const isValid = computed(() => keys.every((k) => isFieldValid(k)))

  return {
    errors,
    touched,
    isValid,
    touch,
    validate,
    validateField,
    fieldError,
    reset,
  }
}
