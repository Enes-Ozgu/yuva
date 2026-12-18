import type { Campaign, Listing, PriceBreakdown } from '#shared/types'
import { nightsBetween } from '#shared/utils/date'

const TAX_RATE = 0.08
const WEEKLY_DISCOUNT = 0.1

/** İlanın verilen kampanyaya (kategori ve şehir koşullarına) uygun olup olmadığını kontrol eder. */
export function isListingEligibleForCampaign(
  listing: Listing,
  campaign: Campaign | null | undefined,
): boolean {
  if (!campaign || campaign.discountRate <= 0) return false
  const matchesCategory = !campaign.category || listing.categories.includes(campaign.category)
  const matchesCity = campaign.cities.length === 0 || campaign.cities.includes(listing.city)
  return matchesCategory && matchesCity
}

export function priceBreakdown(
  listing: Listing,
  checkIn: string | null,
  checkOut: string | null,
  campaign?: Campaign | null,
): PriceBreakdown | null {
  if (!checkIn || !checkOut) return null
  const nights = nightsBetween(checkIn, checkOut)
  if (nights < 1) return null
  const gross = listing.pricePerNight * nights
  const weeklyDiscount = nights >= 7 ? Math.round(gross * WEEKLY_DISCOUNT) : 0
  const afterWeekly = gross - weeklyDiscount
  const eligible = isListingEligibleForCampaign(listing, campaign)
  const campaignDiscount = eligible && campaign ? Math.round(afterWeekly * campaign.discountRate) : 0
  const subtotal = Math.max(0, afterWeekly - campaignDiscount)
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
    weeklyDiscount,
    campaignDiscount,
    campaignRate: eligible && campaign ? campaign.discountRate : undefined,
    campaignTitle: eligible && campaign ? campaign.title : undefined,
  }
}

export const hasWeeklyDiscount = (b: PriceBreakdown | null): boolean => !!b && b.nights >= 7
export const hasCampaignDiscount = (b: PriceBreakdown | null): boolean => !!b && (b.campaignDiscount ?? 0) > 0
