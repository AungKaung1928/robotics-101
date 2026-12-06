export type Status = 'SUCCESS' | 'FAILURE' | 'RUNNING'
export type BtNode =
  | { kind: 'action'; id: string; run: () => Status }
  | { kind: 'sequence' | 'fallback'; id: string; children: BtNode[] }
  | { kind: 'recovery'; id: string; retries: number; main: BtNode; recovery: BtNode }

/** One tick of the tree; trace gets [id, status] for every node ticked, in order (drives the lit boxes). */
export function tick(n: BtNode, trace: [string, Status][] = []): Status {
  let s: Status
  if (n.kind === 'action') s = n.run()
  else if (n.kind === 'sequence' || n.kind === 'fallback') {
    const stopOn: Status = n.kind === 'sequence' ? 'FAILURE' : 'SUCCESS'
    s = n.kind === 'sequence' ? 'SUCCESS' : 'FAILURE'
    for (const c of n.children) {
      const r = tick(c, trace)
      if (r === 'RUNNING' || r === stopOn) { s = r; break }
    }
  } else {
    s = 'FAILURE'
    for (let i = 0; i <= n.retries; i++) {
      const r = tick(n.main, trace)
      if (r !== 'FAILURE') { s = r; break }
      if (i === n.retries || tick(n.recovery, trace) === 'FAILURE') break
    }
  }
  trace.push([n.id, s])
  return s
}
