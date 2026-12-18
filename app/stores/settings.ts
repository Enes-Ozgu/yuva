import { defineStore } from 'pinia'
import { usePersisted } from '~/composables/usePersisted'

export const useSettingsStore = defineStore('settings', () => {
  const language = usePersisted('language', 'tr')
  const currency = usePersisted('currency', 'TRY')
  const hostDraft = usePersisted<Record<string, unknown>>('host-draft', {})
  return { language, currency, hostDraft }
})
