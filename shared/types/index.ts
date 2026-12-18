export type ID = string

export type CategoryKey =
  | 'icons'
  | 'beach'
  | 'cabins'
  | 'amazing-views'
  | 'pools'
  | 'countryside'
  | 'tiny-homes'
  | 'lakefront'
  | 'design'
  | 'omg'
  | 'castles'
  | 'skiing'
  | 'tropical'
  | 'camping'
  | 'mansions'
  | 'trending'

export interface Category {
  key: CategoryKey
  label: string
  icon: string
}

export type PropertyType = 'house' | 'apartment' | 'guesthouse' | 'hotel'
export type PlaceType = 'any' | 'room' | 'entire'

export type AmenityKey =
  | 'wifi'
  | 'kitchen'
  | 'washer'
  | 'dryer'
  | 'ac'
  | 'heating'
  | 'workspace'
  | 'tv'
  | 'pool'
  | 'hot-tub'
  | 'parking'
  | 'ev-charger'
  | 'gym'
  | 'bbq'
  | 'fireplace'
  | 'beachfront'
  | 'waterfront'
  | 'ski-in'
  | 'smoke-alarm'
  | 'co-alarm'
  | 'pets'
  | 'self-checkin'

export interface Amenity {
  key: AmenityKey
  label: string
  icon: string
  group: 'essentials' | 'features' | 'location' | 'safety'
}

export interface Host {
  id: ID
  name: string
  avatar: string
  joinedYear: number
  isSuperhost: boolean
  responseRate: number
  responseTime: string
  languages: string[]
  bio: string
  reviewsCount: number
  rating: number
  yearsHosting: number
  work?: string
  livesIn: string
}

export interface Review {
  id: ID
  listingId: ID
  author: string
  avatar: string
  location: string
  date: string
  rating: number
  text: string
}

export interface RatingBreakdown {
  cleanliness: number
  accuracy: number
  checkIn: number
  communication: number
  location: number
  value: number
}

export interface GeoPoint {
  lat: number
  lng: number
}

export interface Listing {
  id: ID
  title: string
  subtitle: string
  description: string
  city: string
  country: string
  coords: GeoPoint
  categories: CategoryKey[]
  propertyType: PropertyType
  placeType: Exclude<PlaceType, 'any'>
  images: string[]
  pricePerNight: number
  cleaningFee: number
  serviceFeeRate: number
  currency: 'TRY'
  rating: number
  reviewsCount: number
  ratingBreakdown: RatingBreakdown
  maxGuests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: AmenityKey[]
  hostId: ID
  isGuestFavorite: boolean
  instantBook: boolean
  minNights: number
  distanceKm: number
  bookedRanges: DateRange[]
  houseRules: string[]
  cancellationPolicy: 'flexible' | 'moderate' | 'strict'
}

export interface Experience {
  id: ID
  title: string
  city: string
  image: string
  price: number
  rating: number
  reviewsCount: number
  durationHours: number
  hostName: string
  category: string
  images: string[]
  description: string
  includes: string[]
  meetingPoint: string
  maxGuests: number
  languages: string[]
  /** Daily start times, e.g. '06:00' */
  slots: string[]
}

export interface ExperienceBooking {
  id: ID
  experienceId: ID
  date: string
  time: string
  guests: number
  total: number
  createdAt: string
  status: 'upcoming' | 'past' | 'cancelled'
  confirmationCode: string
}

export interface DateRange {
  start: string
  end: string
}

export interface GuestCounts {
  adults: number
  children: number
  infants: number
  pets: number
}

export interface SearchQuery {
  location: string
  checkIn: string | null
  checkOut: string | null
  guests: GuestCounts
}

export interface SearchFilters {
  placeType: PlaceType
  priceMin: number | null
  priceMax: number | null
  bedrooms: number
  beds: number
  baths: number
  amenities: AmenityKey[]
  propertyTypes: PropertyType[]
  instantBook: boolean
  superhost: boolean
  guestFavorite: boolean
}

export type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating'

export interface User {
  id: ID
  firstName: string
  lastName: string
  email: string
  phone?: string
  avatar: string
  joinedYear: number
  about?: string
  isHost: boolean
}

export type TripStatus = 'upcoming' | 'past' | 'cancelled'

export interface Trip {
  id: ID
  listingId: ID
  checkIn: string
  checkOut: string
  guests: GuestCounts
  total: number
  createdAt: string
  status: TripStatus
  confirmationCode: string
  messageToHost?: string
}

export type OrderStatus = 'confirmed' | 'cancelled'

export type CheckInMethod = 'smart-lock' | 'host-greets' | 'reception'

export interface CheckInPreference {
  method: CheckInMethod
  arrivalWindow: string
  note?: string
}

export interface OrderAddressSnapshot {
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
}

export interface StayOrder {
  id: ID
  uid: ID
  kind: 'stay'
  listingId: ID
  checkIn: string
  checkOut: string
  guests: GuestCounts
  total: number
  status: OrderStatus
  createdAt: string
  confirmationCode: string
  messageToHost?: string
  campaignSlug?: string
  checkoutId?: ID
  addressId?: ID
  addressSnapshot?: OrderAddressSnapshot
  checkInPreference?: CheckInPreference
  cardLast4?: string
}

export interface ExperienceOrder {
  id: ID
  uid: ID
  kind: 'experience'
  experienceId: ID
  date: string
  time: string
  guests: number
  total: number
  status: OrderStatus
  createdAt: string
  confirmationCode: string
  checkoutId?: ID
  addressId?: ID
  addressSnapshot?: OrderAddressSnapshot
  checkInPreference?: CheckInPreference
  cardLast4?: string
}

export type Order = StayOrder | ExperienceOrder

export interface Address {
  id: ID
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
  isDefault: boolean
}

export interface UserReview {
  id: ID
  listingId: ID
  orderId: ID
  rating: number
  text: string
  authorName: string
  createdAt: string
  updatedAt: string
}

export interface Wishlist {
  id: ID
  name: string
  listingIds: ID[]
  createdAt: string
}

export interface Message {
  id: ID
  from: 'me' | 'host'
  text: string
  at: string
}

export interface Conversation {
  id: ID
  listingId: ID
  hostId: ID
  messages: Message[]
  unread: boolean
}

export interface Notification {
  id: ID
  title: string
  body: string
  at: string
  read: boolean
}

export interface PriceBreakdown {
  nights: number
  nightly: number
  subtotal: number
  cleaningFee: number
  serviceFee: number
  taxes: number
  total: number
  weeklyDiscount?: number
  campaignDiscount?: number
  campaignRate?: number
  campaignTitle?: string
}

export type Toast = { id: number; message: string; kind: 'info' | 'success' | 'error' }

// ---------- Yerel API (server/api) tarafından dönen ek tipler ----------

export type InteriorKind = 'urban' | 'seaside' | 'aegean' | 'cave' | 'chalet' | 'wooden' | 'castle' | 'farmhouse' | 'tropical'

export interface CityVariant {
  type: PropertyType
  noun: string
}

export interface CitySeed {
  city: string
  country: string
  lat: number
  lng: number
  cats: CategoryKey[]
  basePrice: number
  /** Landmark / landscape photos of the place (used sparingly — 1 per listing) */
  photoQueries: string[]
  /** Houses / hotels at this place — the listing cover comes from here */
  stayQueries: string[]
  interior: InteriorKind
  variants: CityVariant[]
  subtitles: string[]
  /** Location-only amenities that are plausible here */
  locationAmenities: AmenityKey[]
  blurb: string
  listingCount?: number
}

export interface Service {
  id: string
  title: string
  city: string
  category: 'Şef' | 'Fotoğrafçı' | 'Masaj' | 'Antrenör' | 'Kuaför' | 'Rehber'
  price: number
  unit: string
  rating: number
  reviewsCount: number
  provider: string
  query: string
  image: string
}

/** /api/photo-queries — Wikimedia Commons'tan konuma uygun fotoğraf çekmek için sorgular */
export interface PhotoQueries {
  interior: Record<InteriorKind, readonly string[]>
  generic: readonly string[]
  experiences: Record<string, string[]>
}

export interface ListingDetail {
  listing: Listing
  host: Host
  reviews: Review[]
}

// ---------- Sepet (cart store) ----------

export interface StayCartItem {
  id: ID
  kind: 'stay'
  listingId: ID
  checkIn: string
  checkOut: string
  guests: GuestCounts
  campaignSlug?: string
  addedAt: string
}

export interface ExperienceCartItem {
  id: ID
  kind: 'experience'
  experienceId: ID
  date: string
  time: string
  guests: number
  addedAt: string
}

export type CartItem = StayCartItem | ExperienceCartItem

/** Sepette ekranda gösterilen, katalogla zenginleştirilmiş satır. */
export interface CartLine {
  item: CartItem
  title: string
  subtitle: string
  image: string
  detail: string
  total: number
  campaignDiscount?: number
  campaignTitle?: string
  to: { name: string; params: { id: string }; query?: Record<string, string> }
  /** Tarihi geçmiş / dolu tarih vb. — ödeme öncesi kullanıcı uyarılır. */
  problem: string | null
}

// ---------- Kampanya, banner ve Express API zarf tipleri ----------

export interface Campaign {
  slug: string
  title: string
  subtitle: string
  description: string
  /** 0 ile 1 arasında indirim oranı (ör. 0.15 = %15) */
  discountRate: number
  icon: string
  category: CategoryKey | null
  cities: string[]
}

export interface Banner {
  id: string
  title: string
  text: string
  cta: string
  to: string
  icon: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiResponse<T> {
  data: T
  meta?: PaginationMeta
}

export type ApiErrorCode = 'BAD_REQUEST' | 'NOT_FOUND' | 'INTERNAL'

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode
    message: string
  }
}
