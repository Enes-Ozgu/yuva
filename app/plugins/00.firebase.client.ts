import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

let emulatorConnected = false

/**
 * Firebase'i .env'deki NUXT_PUBLIC_FIREBASE_* değerleriyle başlatır.
 * Değerler boşsa `$firebase` null olur ve store'lar yerel (localStorage) moda düşer.
 * `useEmulator === 'true'` ise Auth (127.0.0.1:9099) ve Firestore (127.0.0.1:8080) emülatörüne bağlanır.
 */
export default defineNuxtPlugin(() => {
  const cfg = useRuntimeConfig().public.firebase
  const useEmulator = cfg.useEmulator === 'true'
  const enabled = Boolean((cfg.apiKey && cfg.projectId && cfg.appId) || (useEmulator && cfg.projectId))

  if (!enabled) {
    console.info('[yuva] Firebase yapılandırılmadı → yerel mod (localStorage).')
    return { provide: { firebase: null as FirebaseServices | null } }
  }

  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: cfg.apiKey || 'demo-api-key',
      authDomain: cfg.authDomain || `${cfg.projectId}.firebaseapp.com`,
      projectId: cfg.projectId,
      storageBucket: cfg.storageBucket,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId || '1:0:web:demo',
    })

  const auth = getAuth(app)
  const db = getFirestore(app)

  if (useEmulator && !emulatorConnected) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
    emulatorConnected = true
    console.info('[yuva] Firebase emülatörüne bağlandı → Auth 127.0.0.1:9099, Firestore 127.0.0.1:8080')
  } else {
    console.info(`[yuva] Firebase bağlandı → ${cfg.projectId}`)
  }

  const services: FirebaseServices = { app, auth, db }
  return { provide: { firebase: services as FirebaseServices | null } }
})
