import type { Listing, PriceBreakdown } from '#shared/types'
import { nightsBetween } from '#shared/utils/date'

const TAX_RATE = 0.08
const WEEKLY_DISCOUNT = 0.1

export function priceBreakdown(listing: Listing, checkIn: string | null, checkOut: string | null): PriceBreakdown | null {
  if (!checkIn || !checkOut) return null
  const nights = nightsBetween(checkIn, checkOut)
  if (nights < 1) return null
  const gross = listing.pricePerNight * nights
  const subtotal = nights >= 7 ? Math.round(gross * (1 - WEEKLY_DISCOUNT)) : gross
  const serviceFee = Math.round((subtotal + listing.cleaningFee) * listing.serviceFeeRate)
  const taxes = Math.round((subtotal + listing.cleaningFee) * TAX_RATE)
  return {
    nights,
    nightly: listing.pricePerNight,
    subtotal,
    cleaningFee: listing.cleaningFee,
    serviceFee,
    taxes,
    total: subtotal + listing.cleaningFee + serviceFee + taxes,
  }
}

export const hasWeeklyDiscount = (b: PriceBreakdown | null): boolean => !!b && b.nights >= 7
