import type { FirebaseServices } from '~/plugins/00.firebase.client'

/** Firebase servisleri (auth, firestore) — yapılandırılmamışsa null. */
export const useFirebase = (): FirebaseServices | null => useNuxtApp().$firebase ?? null
