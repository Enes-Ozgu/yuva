import type { Service } from '#shared/types'
import { PLACEHOLDER } from '#shared/utils/placeholder'


/** Demo in-stay services (original data). */
export const SERVICES: Service[] = [
  { id: 's1', title: 'Evinizde Ege mutfağı akşam yemeği', city: 'Bodrum', category: 'Şef', price: 2400, unit: 'kişi', rating: 4.96, reviewsCount: 128, provider: 'Şef Derya', query: 'Turkish meze', image: PLACEHOLDER },
  { id: 's2', title: 'Balon eşliğinde gün doğumu fotoğraf çekimi', city: 'Kapadokya', category: 'Fotoğrafçı', price: 3500, unit: 'çekim', rating: 4.98, reviewsCount: 342, provider: 'Mehmet', query: 'Cappadocia hot air balloons', image: PLACEHOLDER },
  { id: 's3', title: 'Odanızda aromaterapi masajı', city: 'İstanbul', category: 'Masaj', price: 1800, unit: 'seans', rating: 4.91, reviewsCount: 87, provider: 'Ayşe', query: 'massage spa', image: PLACEHOLDER },
  { id: 's4', title: 'Sahilde sabah yogası ve esneme', city: 'Kaş', category: 'Antrenör', price: 900, unit: 'kişi', rating: 4.94, reviewsCount: 64, provider: 'Ece', query: 'yoga beach', image: PLACEHOLDER },
  { id: 's5', title: 'Toskana villasında özel pizza atölyesi', city: 'Toskana', category: 'Şef', price: 2900, unit: 'kişi', rating: 4.97, reviewsCount: 211, provider: 'Luca', query: 'pizza oven', image: PLACEHOLDER },
  { id: 's6', title: 'Eyfel manzaralı çift fotoğraf çekimi', city: 'Paris', category: 'Fotoğrafçı', price: 4200, unit: 'çekim', rating: 4.95, reviewsCount: 503, provider: 'Camille', query: 'Eiffel Tower Paris', image: PLACEHOLDER },
  { id: 's7', title: 'Kayak öncesi özel ısınma ve teknik dersi', city: 'Uludağ', category: 'Antrenör', price: 1500, unit: 'saat', rating: 4.89, reviewsCount: 45, provider: 'Kerem', query: 'Uludağ ski resort', image: PLACEHOLDER },
  { id: 's8', title: 'Bali tarzı geleneksel spa ritüeli', city: 'Bali', category: 'Masaj', price: 1300, unit: 'seans', rating: 4.99, reviewsCount: 389, provider: 'Made', query: 'Bali villa pool', image: PLACEHOLDER },
]
