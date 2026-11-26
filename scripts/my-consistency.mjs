// Same English, same Burmese: every English string ships with one Burmese rendering, and pinned teaching terms use
// their one word. node scripts/my-consistency.mjs -> one line per conflict; exit 1 when any is left.
// scripts/my-consistency.test.mjs runs the same check on every test run.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Same English, different meaning on the page: these may differ.
const ALLOW = new Map([
  ['stopped', 'robot result (has stopped) vs node state in a table (stopped)'],
  ['yes', 'quiz answer (polite) vs a yes/no table cell'],
  ['no', 'quiz answer (polite) vs a yes/no table cell'],
])
// One Burmese word per teaching term: where the English has the term, the Burmese has this word.
const TERMS = [
  { en: 'rule', my: 'စည်းကမ်းချက်', except: { 'l1/decide:realSensor': 'a ROS standard (REP 117), not the robot\'s decision rule' } },
  { en: 'occupied', my: 'ပိတ်', except: {} },
  { en: 'obstacle', my: 'အတားအဆီး', except: {} },
  { en: 'wheel', my: 'ဘီး', except: {} },
  { en: 'robot', my: 'စက်ရုပ်', except: {} },
  { en: 'sensor', my: 'ဆင်ဆာ', except: {} },
  { en: 'path', my: 'လမ်းကြောင်း', except: {} },
  { en: 'chassis', my: 'ကိုယ်ထည်', except: {} },
  { en: 'goal', my: 'ပန်းတိုင်', except: {} },
  { en: 'stop', my: 'ရပ်', except: {} },
  {
    en: 'map', my: 'မြေပုံ', except: Object.fromEntries([
      'core:tf.drift', 'core:tf.driftYaw', 'core:tf.driveNote', 'core:tf.lines.0', 'core:tf.mapOdom', 'core:tf.scene',
      'l3/tflab:choice.resend', 'l3/tflab:setup',
    ].map((id) => [id, 'the frame name map, kept in Latin (glossary tierA_rule)'])),
  },
  {
    en: 'distance', my: 'အကွာအဝေး', except: {
      'l1/decide:glossary.1.1': 'the variable name distance, kept in Latin',
      'l1/decide:lines.0': 'the variable name distance, kept in Latin',
    },
  },
  {
    en: 'speed', my: 'အမြန်နှုန်း', except: {
      'l0/act:glossary.1.0': 'turn speed = turn rate လှည့်နှုန်း',
      'l0/act:turn': 'turn speed = turn rate လှည့်နှုန်း',
    },
  },
  {
    en: 'wall', my: 'နံရံ', except: {
      'l1/cpp:note.int': 'the g++ flag -Wall',
      'l3/wall:avoidNote': 'the node name wall follower, kept in Latin',
      'l5/port:learn': 'the node name wall-follower, kept in Latin',
      'l5/port:setup': 'the node name wall follower, kept in Latin',
    },
  },
]

/** @param {Record<string, {status: string, en: string, my: string}>} status @returns {string[]} one line per conflict */
export function conflicts(status) {
  const live = Object.entries(status).filter(([, s]) => s.status === 'pass' || s.status === 'pass-alt')
  const out = []
  const byEn = new Map()
  for (const [id, s] of live) {
    const forms = byEn.get(s.en.trim()) ?? new Map()
    byEn.set(s.en.trim(), forms.set(s.my, [...(forms.get(s.my) ?? []), id]))
  }
  for (const [en, forms] of byEn) {
    if (forms.size > 1 && !ALLOW.has(en)) out.push(`"${en}": ${[...forms].map(([my, ids]) => `${my} <- ${ids.join(', ')}`).join(' | ')}`)
  }
  for (const t of TERMS) {
    const rx = new RegExp(`(^|[^A-Za-z0-9_/])${t.en}s?([^A-Za-z0-9_/]|$)`, 'i')
    for (const [id, s] of live) if (rx.test(s.en) && !s.my.includes(t.my) && !(id in t.except)) out.push(`term "${t.en}" must be ${t.my}: ${id}  ${s.my}`)
  }
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = conflicts(JSON.parse(readFileSync(new URL('./my-status.json', import.meta.url), 'utf8')))
  for (const line of found) console.log(line)
  console.log(`${found.length} conflicts`)
  process.exit(found.length ? 1 : 0)
}
