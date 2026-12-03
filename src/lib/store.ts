/** localStorage, or an in-memory stand-in when the browser blocks site storage (reading `localStorage` then throws SecurityError). Progress and language then last for the visit only. */
export function safeStorage(get: () => Storage = () => window.localStorage): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    const s = get()
    s.getItem('r101-probe')
    return s
  } catch {
    const m = new Map<string, string>()
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)) } }
  }
}

export const store = safeStorage()
