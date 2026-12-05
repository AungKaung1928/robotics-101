import { useEffect, useState } from 'react'

/** The reader asked for less motion (read once per page; figures then show their still frame). */
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Seconds of animation time: counts while `run` (one frame adds at most 0.1 s, so a hidden tab does not jump), keeps its value while paused. */
export function useClock(run: boolean): number {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (!run) return
    let id = 0, last = -1
    const tick = (n: number) => { if (last >= 0) { const d = Math.min(0.1, (n - last) / 1000); setSec((x) => x + d) } last = n; id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [run])
  return sec
}
