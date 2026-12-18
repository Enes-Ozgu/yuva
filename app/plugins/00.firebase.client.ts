import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

/**
 * Firebase'i .env'deki NUXT_PUBLIC_FIREBASE_* değerleriyle başlatır.
 * Değerler boşsa `$firebase` null olur ve store'lar yerel (localStorage) moda düşer.
 */
export default defineNuxtPlugin(() => {
  const cfg = useRuntimeConfig().public.firebase
  const enabled = Boolean(cfg.apiKey && cfg.projectId && cfg.appId)
  if (!enabled) {
    console.info('[yuva] Firebase yapılandırılmadı → yerel mod (localStorage).')
    return { provide: { firebase: null as FirebaseServices | null } }
  }
  const app = getApps()[0] ?? initializeApp({ ...cfg })
  const services: FirebaseServices = { app, auth: getAuth(app), db: getFirestore(app) }
  console.info(`[yuva] Firebase bağlandı → ${cfg.projectId}`)
  return { provide: { firebase: services as FirebaseServices | null } }
})
