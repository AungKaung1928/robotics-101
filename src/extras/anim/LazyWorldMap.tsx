import { Component, lazy, Suspense, type ReactNode } from 'react'
import type { Strings } from '../../i18n'

// Optional extra: its own chunk; a load or render failure shows nothing and the chapter works on.
const WorldMap = lazy(() => import('./WorldMap'))

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export default function LazyWorldMap({ t }: { t: Strings }) {
  return <Quiet><Suspense fallback={null}><WorldMap t={t} /></Suspense></Quiet>
}
