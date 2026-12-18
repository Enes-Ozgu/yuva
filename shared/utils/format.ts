import type { GuestCounts } from '#shared/types'

const currency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
})

export const formatPrice = (n: number): string => currency.format(Math.round(n))

export const formatRating = (n: number): string => n.toFixed(2).replace('.', ',')

export const pluralize = (n: number, word: string): string => `${n} ${word}`

export const totalGuests = (g: GuestCounts): number => g.adults + g.children

export const guestsLabel = (g: GuestCounts): string => {
  const total = totalGuests(g)
  if (total === 0) return ''
  const parts = [`${total} misafir`]
  if (g.infants) parts.push(`${g.infants} bebek`)
  if (g.pets) parts.push(`${g.pets} evcil hayvan`)
  return parts.join(', ')
}

export const capitalize = (s: string): string => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1)

export const initials = (first: string, last = ''): string =>
  `${first.charAt(0)}${last.charAt(0)}`.toLocaleUpperCase('tr-TR')
