/**
 * Express API'yi açar, hazır olunca verilen komutu çalıştırır, bitince API'yi kapatır.
 * Derleme sırasında statik sayfalar üretilirken katalog verisi gerektiği için kullanılır.
 * Örnek: node scripts/with-api.mjs nuxt generate
 */
import { spawn } from 'node:child_process'

const port = process.env.API_PORT ?? '3001'
const health = `http://127.0.0.1:${port}/api/health`
const isUp = async () => fetch(health).then((r) => r.ok, () => false)

const [command, ...args] = process.argv.slice(2)
if (!command) throw new Error('Kullanım: node scripts/with-api.mjs <komut> [...argümanlar]')

const alreadyRunning = await isUp()
const api = alreadyRunning
  ? null
  : spawn(process.execPath, ['--import', 'tsx', 'server-api/src/index.ts'], {
      stdio: 'inherit',
      env: { ...process.env, TSX_TSCONFIG_PATH: 'server-api/tsconfig.json' },
    })

for (let i = 0; !(await isUp()); i++) {
  if (i >= 100 || (api && api.exitCode !== null)) {
    api?.kill()
    throw new Error(`Express API başlatılamadı (${health}).`)
  }
  await new Promise((r) => setTimeout(r, 200))
}

// shell: Windows'ta node_modules/.bin altındaki .cmd dosyalarını çalıştırabilmek için.
const child = spawn([command, ...args].join(' '), { stdio: 'inherit', shell: true })
child.on('exit', (code) => {
  api?.kill()
  process.exit(code ?? 1)
})
