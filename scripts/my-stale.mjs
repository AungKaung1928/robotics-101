// Lists Burmese that is older than its English: the English changed since my-status.json recorded it,
// but the Burmese is still the recorded one. Exit 1 if any. Usage: node scripts/my-stale.mjs
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const tmp = join(mkdtempSync(join(tmpdir(), 'my-stale-')), 'items.json')
execFileSync(process.execPath, ['scripts/my-extract.mjs', tmp], { stdio: 'ignore' })
const { items } = JSON.parse(readFileSync(tmp, 'utf8'))
const status = JSON.parse(readFileSync('scripts/my-status.json', 'utf8'))
const cache = {}
const stale = items.filter((it) => {
  const s = status[it.id]
  const f = `src/i18n/my/${it.out}.json`
  if (!s || s.en === it.en || !existsSync(f)) return false
  cache[f] ??= JSON.parse(readFileSync(f, 'utf8'))
  return it.key.split('.').reduce((c, k) => c?.[k], cache[f]) === s.my
})
for (const it of stale) console.log(`${it.id}\n  was: ${status[it.id].en}\n  now: ${it.en}`)
console.log(`${items.length} keys, ${stale.length} with Burmese older than the English`)
process.exit(stale.length ? 1 : 0)
