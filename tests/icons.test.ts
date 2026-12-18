import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { ICONS } from '../app/components/atoms/icons'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const APP_DIR = join(ROOT, 'app')
const DATA_DIR = join(ROOT, 'server-api', 'data')

const OBJECT_ICON_RE = /\bicon\s*:\s*['"]([A-Za-z][A-Za-z0-9]*)['"]/g
const COMPONENT_TAG_RE = /<(?:AppIcon|EmptyState|ErrorState)\b([^>]*)>/g
const STATIC_ICON_ATTR_RE = /\s(?:name|icon)\s*=\s*['"]([A-Za-z][A-Za-z0-9]*)['"]/g

function walkFiles(dir: string, exts: readonly string[]): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, exts))
    } else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath)
    }
  }
  return results
}

function extractAppIcons(source: string): string[] {
  const names: string[] = []
  for (const match of source.matchAll(OBJECT_ICON_RE)) {
    const name = match[1]
    if (name) names.push(name)
  }
  for (const tagMatch of source.matchAll(COMPONENT_TAG_RE)) {
    const attrs = tagMatch[1]
    if (!attrs) continue
    for (const attrMatch of attrs.matchAll(STATIC_ICON_ATTR_RE)) {
      const name = attrMatch[1]
      if (name) names.push(name)
    }
  }
  return names
}

function collectJsonIcons(value: unknown, out: string[]): void {
  if (Array.isArray(value)) {
    for (const item of value) collectJsonIcons(item, out)
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, val] of Object.entries(value)) {
      if (key === 'icon' && typeof val === 'string' && val.length > 0) {
        out.push(val)
      } else {
        collectJsonIcons(val, out)
      }
    }
  }
}

describe('ICONS kayıt defteri', () => {
  it('app ve server-api verilerindeki tüm sabit simge adlarını içerir', () => {
    const found = new Set<string>()
    const missing = new Set<string>()

    const record = (file: string, name: string) => {
      found.add(name)
      if (!Object.prototype.hasOwnProperty.call(ICONS, name)) {
        const rel = relative(ROOT, file).replace(/\\/g, '/')
        missing.add(`${rel}: ${name}`)
      }
    }

    for (const file of walkFiles(APP_DIR, ['.vue', '.ts'])) {
      const content = readFileSync(file, 'utf-8')
      for (const name of extractAppIcons(content)) {
        record(file, name)
      }
    }

    for (const entry of readdirSync(DATA_DIR, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue
      const file = join(DATA_DIR, entry.name)
      const parsed: unknown = JSON.parse(readFileSync(file, 'utf-8'))
      const names: string[] = []
      collectJsonIcons(parsed, names)
      for (const name of names) {
        record(file, name)
      }
    }

    expect(found.size).toBeGreaterThanOrEqual(50)
    expect([...missing], `ICONS içinde eksik simgeler:\n${[...missing].join('\n')}`).toEqual([])
  })
})
