import { reactive } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { isFutureExpiry, isValidTrPhone, luhnCheck } from '~/utils/validators'

afterEach(() => {
  vi.useRealTimers()
})

describe('form validation rules & useFormValidation', () => {
  describe('e-posta doğrulama', () => {
    const emailRule = validationRules.email()

    it('geçerli e-posta adreslerini kabul eder', () => {
      expect(emailRule('ali@ornek.com', {})).toBeNull()
      expect(emailRule('ad.soyad+test@alt.alan.com.tr', {})).toBeNull()
      expect(emailRule('  veli@yuva.tr  ', {})).toBeNull()
      expect(emailRule('', {})).toBeNull()
    })

    it('geçersiz e-posta adreslerini reddeder', () => {
      expect(emailRule('gecersiz', {})).not.toBeNull()
      expect(emailRule('ali@ornek', {})).not.toBeNull()
      expect(emailRule('@ornek.com', {})).not.toBeNull()
      expect(emailRule('ali@ornek.', {})).not.toBeNull()
      expect(emailRule('ali veli@ornek.com', {})).not.toBeNull()
      expect(emailRule(123, {})).not.toBeNull()
    })

    it('required ile birleştiğinde boş e-postayı reddeder', () => {
      const form = reactive({ email: '' })
      const v = useFormValidation(form, {
        email: [validationRules.required(), validationRules.email()],
      })

      expect(v.validate()).toBe(false)
      expect(v.fieldError('email')).toBe('Bu alan zorunludur.')

      form.email = 'yanlis-posta'
      expect(v.validate()).toBe(false)
      expect(v.fieldError('email')).toBe('Geçerli bir e-posta adresi girin.')

      form.email = 'misafir@yuva.tr'
      expect(v.validate()).toBe(true)
      expect(v.fieldError('email')).toBeNull()
    })
  })

  describe('telefon doğrulama', () => {
    const phoneRule = validationRules.custom<string>(
      (v) => isValidTrPhone(v),
      'Geçerli bir cep telefonu girin.',
    )

    it('10 (5XX), 11 (05XX) ve 12 (+905XX) haneli TR cep telefonlarını kabul eder', () => {
      expect(phoneRule('5321234567', {})).toBeNull()
      expect(phoneRule('0532 123 45 67', {})).toBeNull()
      expect(phoneRule('+90 532 123 45 67', {})).toBeNull()
      expect(phoneRule('0555-000-11-22', {})).toBeNull()
    })

    it('sabit hat, eksik veya fazla haneli numaraları reddeder', () => {
      expect(phoneRule('0212 123 45 67', {})).not.toBeNull()
      expect(phoneRule('4321234567', {})).not.toBeNull()
      expect(phoneRule('053212345', {})).not.toBeNull()
      expect(phoneRule('053212345678', {})).not.toBeNull()
      expect(phoneRule('', {})).not.toBeNull()
    })
  })

  describe('posta kodu doğrulama', () => {
    const postalRule = validationRules.pattern(/^\d{5}$/, 'Posta kodu 5 haneli rakam olmalı.')

    it('5 haneli rakamları kabul eder', () => {
      expect(postalRule('34710', {})).toBeNull()
      expect(postalRule('06100', {})).toBeNull()
      expect(postalRule('00000', {})).toBeNull()
    })

    it('5 hane dışı veya rakam dışı karakterleri reddeder', () => {
      expect(postalRule('3471', {})).not.toBeNull()
      expect(postalRule('347100', {})).not.toBeNull()
      expect(postalRule('34A10', {})).not.toBeNull()
      expect(postalRule('34 710', {})).not.toBeNull()
    })
  })

  describe('Luhn kart numarası doğrulama', () => {
    const cardRule = validationRules.custom<string>(
      (v) => luhnCheck(v),
      'Geçerli bir 16 haneli kart numarası girin.',
    )

    it('Luhn kontrolünden geçen 16 haneli kart numaralarını kabul eder', () => {
      expect(cardRule('4242 4242 4242 4242', {})).toBeNull()
      expect(cardRule('4242424242424242', {})).toBeNull()
      expect(cardRule('5555 5555 5555 4444', {})).toBeNull()
    })

    it('Luhn hatası olan veya 16 hane olmayan kart numaralarını reddeder', () => {
      expect(cardRule('4242 4242 4242 4243', {})).not.toBeNull()
      expect(cardRule('4242 4242 4242 424', {})).not.toBeNull()
      expect(cardRule('4242 4242 4242 42421', {})).not.toBeNull()
      expect(cardRule('0000 0000 0000 0001', {})).not.toBeNull()
      expect(cardRule('abcd efgh ijkl mnop', {})).not.toBeNull()
    })
  })

  describe('son kullanma tarihi doğrulama', () => {
    const formatRule = validationRules.pattern(/^\d{2}\/\d{2}$/, 'AA/YY biçiminde girin.')
    const futureRule = validationRules.custom<string>(
      (v) => isFutureExpiry(v),
      'Son kullanma tarihi geçmiş olamaz.',
    )

    it('içinde bulunulan ayı ve gelecek tarihleri kabul eder', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 5, 15)) // Haziran 2026

      expect(formatRule('06/26', {})).toBeNull()
      expect(futureRule('06/26', {})).toBeNull()
      expect(futureRule('07/26', {})).toBeNull()
      expect(futureRule('12/28', {})).toBeNull()
      expect(futureRule('01/30', {})).toBeNull()
    })

    it('geçmiş tarihleri, geçersiz ayları ve hatalı biçimleri reddeder', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 5, 15)) // Haziran 2026

      expect(futureRule('05/26', {})).not.toBeNull()
      expect(futureRule('12/25', {})).not.toBeNull()
      expect(futureRule('00/28', {})).not.toBeNull()
      expect(futureRule('13/28', {})).not.toBeNull()
      expect(formatRule('6/28', {})).not.toBeNull()
      expect(formatRule('2028/06', {})).not.toBeNull()
    })
  })

  describe('useFormValidation composable akışı', () => {
    it('touch, fieldError, matches, minLength, isValid ve reset doğru çalışır', () => {
      const form = reactive({ password: '', confirm: '' })
      const v = useFormValidation(form, {
        password: [validationRules.required(), validationRules.minLength(6)],
        confirm: [
          validationRules.required(),
          validationRules.matches<typeof form>('password', 'Şifreler eşleşmiyor.'),
        ],
      })

      expect(v.isValid.value).toBe(false)
      expect(v.fieldError('password')).toBeNull()

      expect(v.touch('password')).toBe(false)
      expect(v.fieldError('password')).toBe('Bu alan zorunludur.')

      form.password = '12345'
      expect(v.validateField('password')).toBe(false)
      expect(v.fieldError('password')).toBe('En az 6 karakter olmalı.')

      form.password = 'gizli123'
      form.confirm = 'farkli123'
      expect(v.validate()).toBe(false)
      expect(v.fieldError('password')).toBeNull()
      expect(v.fieldError('confirm')).toBe('Şifreler eşleşmiyor.')

      form.confirm = 'gizli123'
      expect(v.validate()).toBe(true)
      expect(v.isValid.value).toBe(true)

      v.reset()
      expect(v.touched.password).toBe(false)
      expect(v.errors.password).toBeNull()
    })
  })
})
