import { defineStore } from 'pinia'
import { ref } from 'vue'
import { collection, getDocsFromServer, query, where } from 'firebase/firestore'
import type { ID, UserReview } from '#shared/types'
import { today } from '#shared/utils/date'
import { useFirebase } from '~/composables/useFirebase'
import { useUserCollection } from '~/composables/useUserCollection'
import { formatFirestoreError, readLocalJson } from '~/utils/firestore'
import { useAuthStore } from './auth'
import { useOrdersStore } from './orders'
import { useUiStore } from './ui'

export interface SaveReviewInput {
  id?: ID
  listingId: ID
  orderId: ID
  rating: number
  text: string
}

/**
 * Kullanıcı değerlendirmeleri (`reviews/{id}`).
 * Yalnızca tamamlanmış ve iptal edilmemiş konaklamalara, sipariş başına bir yorum yazılabilir.
 * İlan bazlı okuma herkese açıktır (`loadForListing`).
 */
export const useReviewsStore = defineStore('reviews', () => {
  const auth = useAuthStore()
  const orders = useOrdersStore()
  const ui = useUiStore()
  const firebase = useFirebase()

  const { items, ready, error: syncError, upsert, remove: removeDoc } = useUserCollection<UserReview>('reviews')
  const byListing = ref<Record<ID, UserReview[]>>({})

  const byOrder = (orderId: ID): UserReview | undefined =>
    items.value.find((r) => r.orderId === orderId)

  const forListing = (listingId: ID): UserReview[] =>
    byListing.value[listingId] ?? []

  function canReviewOrder(orderId: ID): boolean {
    const trip = orders.trips.find((t) => t.id === orderId)
    if (!trip) return false
    return trip.status !== 'cancelled' && trip.checkOut < today()
  }

  function syncListingCache(review: UserReview): void {
    const list = byListing.value[review.listingId] ?? []
    const next = [review, ...list.filter((r) => r.id !== review.id)].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    )
    byListing.value[review.listingId] = next
  }

  async function save(input: SaveReviewInput): Promise<UserReview> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')

    const trip = orders.trips.find((t) => t.id === input.orderId)
    if (!trip || trip.listingId !== input.listingId) {
      throw new Error('Bu ilana ait geçerli bir konaklama rezervasyonu bulunamadı.')
    }
    if (trip.status === 'cancelled' || trip.checkOut >= today()) {
      throw new Error('Yalnızca tamamlanmış ve iptal edilmemiş konaklamalara yorum yazabilirsiniz.')
    }

    if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
      throw new Error('Puan 1 ile 5 arasında tam sayı olmalıdır.')
    }

    const trimmed = input.text.trim()
    if (trimmed.length < 10 || trimmed.length > 1000) {
      throw new Error('Yorum metni 10 ile 1000 karakter arasında olmalıdır.')
    }

    const existingForOrder = byOrder(input.orderId)
    let existing: UserReview | undefined

    if (input.id) {
      existing = items.value.find((r) => r.id === input.id)
      if (!existing) throw new Error('Düzenlenecek yorum bulunamadı.')
      if (existing.orderId !== input.orderId || existing.listingId !== input.listingId) {
        throw new Error('Yorumun bağlı olduğu sipariş veya ilan değiştirilemez.')
      }
    } else if (existingForOrder) {
      throw new Error('Bu konaklama için zaten bir değerlendirme yazdınız.')
    }

    const now = new Date().toISOString()
    const authorName = `${auth.user.firstName} ${auth.user.lastName}`.trim() || auth.user.firstName

    const review: UserReview = {
      id: existing?.id ?? input.orderId,
      listingId: input.listingId,
      orderId: input.orderId,
      rating: input.rating,
      text: trimmed,
      authorName,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    const saved = await upsert(review)
    syncListingCache(saved)
    return saved
  }

  async function remove(id: ID): Promise<void> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')
    const existing = items.value.find((r) => r.id === id)
    await removeDoc(id)
    if (existing && byListing.value[existing.listingId]) {
      byListing.value[existing.listingId] = (byListing.value[existing.listingId] ?? []).filter(
        (r) => r.id !== id,
      )
    }
  }

  function readLocalListingReviews(listingId: ID): UserReview[] {
    const collected = new Map<ID, UserReview>()
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith('yuva:reviews:')) continue
        const list = readLocalJson<UserReview[]>(key) ?? []
        for (const r of list) {
          if (r.listingId === listingId) collected.set(r.id, r)
        }
      }
    } catch {
      /* ignore */
    }
    for (const r of items.value) {
      if (r.listingId === listingId) collected.set(r.id, r)
    }
    return [...collected.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async function loadForListing(listingId: ID): Promise<UserReview[]> {
    if (import.meta.server) return []

    if (!firebase) {
      const sorted = readLocalListingReviews(listingId)
      byListing.value[listingId] = sorted
      return sorted
    }

    try {
      const q = query(collection(firebase.db, 'reviews'), where('listingId', '==', listingId))
      const snap = await getDocsFromServer(q)
      const loaded = snap.docs
        .map((d) => ({ ...(d.data() as Omit<UserReview, 'id'>), id: d.id }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      byListing.value[listingId] = loaded
      return loaded
    } catch (e) {
      const local = byListing.value[listingId] ?? readLocalListingReviews(listingId)
      if (!byListing.value[listingId] && local.length > 0) {
        byListing.value[listingId] = local
      }
      const msg = formatFirestoreError(e, 'Değerlendirmeler yüklenemedi.')
      syncError.value = msg
      ui.toast(msg, 'error')
      console.warn(`[yuva] reviews (${listingId}) okunamadı.`, e)
      return local
    }
  }

  return {
    items,
    ready,
    syncError,
    byListing,
    byOrder,
    forListing,
    canReviewOrder,
    save,
    remove,
    loadForListing,
  }
})
