import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { Address, ID } from '#shared/types'
import { uid } from '#shared/utils/random'
import { useUserCollection } from '~/composables/useUserCollection'
import { useAuthStore } from './auth'

export type AddressInput = Omit<Address, 'id'> & { id?: ID }

/** Kullanıcının kayıtlı adresleri (`addresses/{id}`) — tek varsayılan kuralı korunur. */
export const useAddressesStore = defineStore('addresses', () => {
  const auth = useAuthStore()
  const { items, ready, error: syncError, upsert, remove: removeDoc } = useUserCollection<Address>('addresses')

  const defaultAddress = computed<Address | null>(
    () => items.value.find((a) => a.isDefault) ?? items.value[0] ?? null,
  )

  async function save(input: AddressInput): Promise<Address> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')

    const id = input.id ?? uid('addr')
    const others = items.value.filter((a) => a.id !== id)
    const isDefault = input.isDefault || others.length === 0

    if (isDefault) {
      for (const other of others) {
        if (other.isDefault) {
          await upsert({ ...other, isDefault: false })
        }
      }
    }

    const address: Address = {
      id,
      title: input.title.trim(),
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      district: input.district.trim(),
      line: input.line.trim(),
      postalCode: input.postalCode.trim(),
      isDefault,
    }

    return upsert(address)
  }

  async function remove(id: ID): Promise<void> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')

    const target = items.value.find((a) => a.id === id)
    await removeDoc(id)

    if (target?.isDefault && items.value.length > 0) {
      const next = items.value[0]
      if (next && !next.isDefault) {
        await upsert({ ...next, isDefault: true })
      }
    }
  }

  async function setDefault(id: ID): Promise<void> {
    if (!auth.user) throw new Error('AUTH_REQUIRED')

    const target = items.value.find((a) => a.id === id)
    if (!target) return

    for (const other of items.value) {
      if (other.id !== id && other.isDefault) {
        await upsert({ ...other, isDefault: false })
      }
    }

    if (!target.isDefault) {
      await upsert({ ...target, isDefault: true })
    }
  }

  return {
    items,
    ready,
    syncError,
    defaultAddress,
    save,
    remove,
    setDefault,
  }
})
