// Lists every English string key with no Burmese (= English fallback on screen). Exit 1 if any.
// Usage: node scripts/my-gap.mjs   (runs my-extract.mjs into a temp file first)
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const tmp = join(mkdtempSync(join(tmpdir(), 'my-gap-')), 'items.json')
execFileSync(process.execPath, ['scripts/my-extract.mjs', tmp], { stdio: 'ignore' })
const { items } = JSON.parse(readFileSync(tmp, 'utf8'))
const cache = {}
const missing = items.filter((it) => {
  const f = `src/i18n/my/${it.out}.json`
  if (!existsSync(f)) return true
  cache[f] ??= JSON.parse(readFileSync(f, 'utf8'))
  const v = it.key.split('.').reduce((c, k) => c?.[k], cache[f])
  return typeof v !== 'string' || v.trim() === ''
})
for (const it of missing) console.log(`${it.out}:${it.key}`)
console.log(`${items.length} keys, ${missing.length} without Burmese`)
process.exit(missing.length ? 1 : 0)
