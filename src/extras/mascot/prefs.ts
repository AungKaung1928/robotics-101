import { store } from '../../lib/store'

type KV = Pick<Storage, 'getItem' | 'setItem'>
const KEY = 'r101-mascot-hidden'

export function mascotHidden(s: KV = store): boolean {
  return s.getItem(KEY) === '1'
}

// setItem can still throw when storage is full; the choice then lasts for the visit only.
export function setMascotHidden(hidden: boolean, s: KV = store): void {
  try { s.setItem(KEY, hidden ? '1' : '0') } catch { /* visit-only */ }
}
