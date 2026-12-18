/** Türkiye cep telefonu numarası doğrulaması (10, 11 veya 12 haneli). */
export function isValidTrPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 10 && digits.startsWith('5')) return true
  if (digits.length === 11 && digits.startsWith('05')) return true
  if (digits.length === 12 && digits.startsWith('905')) return true
  return false
}

/** 16 haneli kart numarası için Luhn algoritması kontrolü. */
export function luhnCheck(raw: string): boolean {
  const digits = raw.replace(/\D/g, '')
  if (digits.length !== 16) return false
  let sum = 0
  let shouldDouble = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (shouldDouble) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    shouldDouble = !shouldDouble
  }
  return sum % 10 === 0
}

/** AA/YY biçimindeki son kullanma tarihinin içinde bulunulan ay veya gelecekte olduğunu doğrular. */
export function isFutureExpiry(raw: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(raw.trim())
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  const curYear = now.getFullYear()
  const curMonth = now.getMonth() + 1
  return year > curYear || (year === curYear && month >= curMonth)
}
