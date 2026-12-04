export interface FrameStats { frames: number; p50: number; p95: number; max: number }

/** Nearest-rank percentile (p in 0..100) of frame intervals in ms. */
export function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return NaN
  const rank = Math.ceil((p / 100) * sorted.length)
  return sorted[Math.min(sorted.length, Math.max(1, rank)) - 1]
}

/** Frame stats from rAF timestamps (ms): intervals between consecutive stamps. */
export function frameStats(stamps: readonly number[]): FrameStats {
  const d: number[] = []
  for (let i = 1; i < stamps.length; i++) d.push(stamps[i] - stamps[i - 1])
  return intervalStats(d)
}

/** Frame stats from frame intervals (ms), e.g. collected over several drags. */
export function intervalStats(intervals: readonly number[]): FrameStats {
  const d = [...intervals].sort((a, b) => a - b)
  return { frames: d.length, p50: percentile(d, 50), p95: percentile(d, 95), max: d.length ? d[d.length - 1] : NaN }
}

/** Readout is on only with ?perf=1 in the query string. */
export const perfOn = (search: string): boolean => new URLSearchParams(search).get('perf') === '1'

export const PERF_WINDOW_MS = 10_000
