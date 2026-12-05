import { Component, lazy, Suspense, type ComponentProps, type ReactNode } from 'react'

// Optional extra: its own chunk; a load or render failure shows nothing and the chapter works on.
const Recap = lazy(() => import('./Recap'))

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export default function LazyRecap(props: ComponentProps<typeof Recap>) {
  return <Quiet><Suspense fallback={null}><Recap {...props} /></Suspense></Quiet>
}
