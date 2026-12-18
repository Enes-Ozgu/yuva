import type { Amenity, AmenityKey, Category, PropertyType } from '#shared/types'

export const CATEGORIES: Category[] = [
  { key: 'icons', label: 'İkonik', icon: 'Crown' },
  { key: 'trending', label: 'Trend', icon: 'Flame' },
  { key: 'amazing-views', label: 'Muhteşem manzara', icon: 'Mountain' },
  { key: 'beach', label: 'Sahil', icon: 'Waves' },
  { key: 'pools', label: 'Harika havuzlar', icon: 'WavesLadder' },
  { key: 'cabins', label: 'Kulübeler', icon: 'TreePine' },
  { key: 'countryside', label: 'Kırsal', icon: 'Tractor' },
  { key: 'tiny-homes', label: 'Mini evler', icon: 'House' },
  { key: 'lakefront', label: 'Göl kenarı', icon: 'Sailboat' },
  { key: 'design', label: 'Tasarım', icon: 'Gem' },
  { key: 'omg', label: 'İnanılmaz!', icon: 'Sparkles' },
  { key: 'castles', label: 'Şatolar', icon: 'Castle' },
  { key: 'skiing', label: 'Kayak', icon: 'MountainSnow' },
  { key: 'tropical', label: 'Tropik', icon: 'Palmtree' },
  { key: 'camping', label: 'Kamp', icon: 'Tent' },
  { key: 'mansions', label: 'Malikaneler', icon: 'Landmark' },
]

export const AMENITIES: Record<AmenityKey, Amenity> = {
  wifi: { key: 'wifi', label: 'Kablosuz internet', icon: 'Wifi', group: 'essentials' },
  kitchen: { key: 'kitchen', label: 'Mutfak', icon: 'CookingPot', group: 'essentials' },
  washer: { key: 'washer', label: 'Çamaşır makinesi', icon: 'WashingMachine', group: 'essentials' },
  dryer: { key: 'dryer', label: 'Kurutma makinesi', icon: 'Wind', group: 'essentials' },
  ac: { key: 'ac', label: 'Klima', icon: 'AirVent', group: 'essentials' },
  heating: { key: 'heating', label: 'Isıtma', icon: 'Thermometer', group: 'essentials' },
  workspace: { key: 'workspace', label: 'Özel çalışma alanı', icon: 'Laptop', group: 'essentials' },
  tv: { key: 'tv', label: 'TV', icon: 'Tv', group: 'essentials' },
  pool: { key: 'pool', label: 'Havuz', icon: 'WavesLadder', group: 'features' },
  'hot-tub': { key: 'hot-tub', label: 'Jakuzi', icon: 'Bath', group: 'features' },
  parking: { key: 'parking', label: 'Ücretsiz otopark', icon: 'Car', group: 'features' },
  'ev-charger': { key: 'ev-charger', label: 'Elektrikli araç şarjı', icon: 'PlugZap', group: 'features' },
  gym: { key: 'gym', label: 'Spor salonu', icon: 'Dumbbell', group: 'features' },
  bbq: { key: 'bbq', label: 'Mangal', icon: 'Beef', group: 'features' },
  fireplace: { key: 'fireplace', label: 'Şömine', icon: 'Flame', group: 'features' },
  beachfront: { key: 'beachfront', label: 'Denize sıfır', icon: 'Waves', group: 'location' },
  waterfront: { key: 'waterfront', label: 'Su kenarı', icon: 'Sailboat', group: 'location' },
  'ski-in': { key: 'ski-in', label: 'Kayakla giriş/çıkış', icon: 'MountainSnow', group: 'location' },
  'smoke-alarm': { key: 'smoke-alarm', label: 'Duman alarmı', icon: 'AlarmSmoke', group: 'safety' },
  'co-alarm': { key: 'co-alarm', label: 'Karbonmonoksit alarmı', icon: 'ShieldAlert', group: 'safety' },
  pets: { key: 'pets', label: 'Evcil hayvan kabul edilir', icon: 'PawPrint', group: 'features' },
  'self-checkin': { key: 'self-checkin', label: 'Kendi kendine giriş', icon: 'KeyRound', group: 'essentials' },
}

export const AMENITY_GROUP_LABELS: Record<Amenity['group'], string> = {
  essentials: 'Temel olanaklar',
  features: 'Öne çıkan olanaklar',
  location: 'Konum özellikleri',
  safety: 'Güvenlik',
}

export const PROPERTY_TYPES: { key: PropertyType; label: string; icon: string }[] = [
  { key: 'house', label: 'Ev', icon: 'House' },
  { key: 'apartment', label: 'Daire', icon: 'Building2' },
  { key: 'guesthouse', label: 'Misafirhane', icon: 'DoorOpen' },
  { key: 'hotel', label: 'Otel', icon: 'Hotel' },
]

export const POPULAR_DESTINATIONS = [
  { name: 'Yakındaki yerler', hint: 'Çevrenizde neler olduğunu keşfedin', icon: 'Compass' },
  { name: 'İstanbul', hint: 'Tarihi ve kültürel zenginlikleri için', icon: 'Building2' },
  { name: 'Kapadokya', hint: 'Masalsı peri bacaları', icon: 'Mountain' },
  { name: 'Bodrum', hint: 'Sahil ve gece hayatı için popüler', icon: 'Waves' },
  { name: 'Antalya', hint: 'Plajları için popüler', icon: 'Palmtree' },
  { name: 'Uludağ', hint: 'Kış sporları için', icon: 'MountainSnow' },
  { name: 'Paris', hint: 'Mimarisi ve sanatıyla bilinir', icon: 'Landmark' },
] as const

export const LANGUAGES = [
  { code: 'tr', label: 'Türkçe', region: 'Türkiye' },
  { code: 'en', label: 'English', region: 'United States' },
  { code: 'en-GB', label: 'English', region: 'United Kingdom' },
  { code: 'de', label: 'Deutsch', region: 'Deutschland' },
  { code: 'fr', label: 'Français', region: 'France' },
  { code: 'es', label: 'Español', region: 'España' },
  { code: 'it', label: 'Italiano', region: 'Italia' },
  { code: 'ar', label: 'العربية', region: 'السعودية' },
] as const

export const CURRENCIES = [
  { code: 'TRY', label: 'Türk lirası', symbol: '₺' },
  { code: 'USD', label: 'ABD doları', symbol: '$' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'GBP', label: 'İngiliz sterlini', symbol: '£' },
] as const
