// The only file that imports three (loaded lazily by FindIt.tsx). Shapes come from findit3d.ts.
import { useEffect, useRef } from 'react'
import { intervalStats, perfOn, PERF_WINDOW_MS } from '../../dev/perfStats'
import * as THREE from 'three'
import { moving, pulseScale, PULSE_MS, scanRadius, SCAN_MS, WOBBLE_MS, wobbleYaw } from '../../anim/findit3d'
import { BASE_TO_SCAN } from '../../content/world'
import type { PartId } from './findit'
import { SCAN_HEIGHT, SHAPES, type Shape3D } from './findit3d'

export type Mark = 'right' | 'wrong' | undefined
interface Props {
  mark: (id: PartId) => Mark
  showScan: boolean
  onPick: (id: PartId) => void
  onFail: () => void
}

const PITCH_MIN = 0.02 // near side view: the scan plane is seen edge-on above the floor
const PITCH_MAX = 1.3

function mesh(s: Shape3D, mat: THREE.Material): THREE.Mesh {
  const g =
    s.kind === 'box'
      ? new THREE.BoxGeometry(s.size[0], s.size[2], s.size[1])
      : new THREE.CylinderGeometry(s.radius, s.radius, s.length, 32)
  const m = new THREE.Mesh(g, mat)
  if (s.kind === 'cylinder' && s.axis === 'y') m.rotation.x = Math.PI / 2
  // robot frame (x fwd, y left, z up) -> three (x right, y up, z toward viewer)
  m.position.set(s.at[0], s.at[2], -s.at[1])
  // Surface details follow the moving part. Only the original collision solids are pickable.
  const navy = 0x102748, mint = 0x62ffcb, blue = 0x326bea
  const detail = (geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
    const trim = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }))
    trim.position.set(x, y, z)
    m.add(trim)
  }
  if (s.kind === 'box') {
    const [depth, width, height] = s.size
    const front = depth / 2
    detail(new THREE.BoxGeometry(.001, .05, width * .86), navy, front, height * .23, 0)
    for (const side of [-1, 1]) {
      detail(new THREE.BoxGeometry(.001, .023, .012), mint, front + .001, height * .23, side * .025)
      detail(new THREE.BoxGeometry(depth * .8, .012, .001), blue, 0, height * .23, side * width / 2)
    }
    detail(new THREE.BoxGeometry(depth * 1.006, .009, width * 1.006), navy, 0, -.005, 0)
  } else if (s.axis === 'y') {
    const outside = -Math.sign(s.at[1]) * s.length / 2
    detail(new THREE.CylinderGeometry(s.radius * .72, s.radius * .72, .001, 32), blue, 0, outside, 0)
    detail(new THREE.CylinderGeometry(s.radius * .34, s.radius * .34, .002, 24), 0xcbeaff, 0, outside, 0)
  } else {
    const r = s.radius + .0005
    detail(new THREE.CylinderGeometry(r, r, s.length * .4, 32), navy, 0, 0, 0)
    detail(new THREE.BoxGeometry(.002, .008, .013), mint, r, 0, 0)
  }
  return m
}

export default function FindIt3D({ mark, showScan, onPick, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const api = useRef<{ update: () => void } | null>(null)
  const props = useRef({ mark, showScan, onPick, onFail })
  props.current = { mark, showScan, onPick, onFail }

  useEffect(() => {
    const el = box.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      props.current.onFail()
      return
    }
    const css = getComputedStyle(el)
    const col = (v: string, d: string) => new THREE.Color(css.getPropertyValue(v).trim() || d)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 2.2))
    const sun = new THREE.DirectionalLight(0xffffff, 1.2)
    sun.position.set(1, 2, 1)
    scene.add(sun)
    const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 10)
    const finishes = {
      chassis: new THREE.Color('#bddaff'),
      lidar: new THREE.Color('#326bea'),
      wheels: new THREE.Color('#203453'),
    }
    const mats = new Map<PartId, THREE.MeshStandardMaterial>()
    const pickables: THREE.Mesh[] = []
    // one group per part, pivot at the mean of its shape centres, so the pulse scales in place
    const groups = new Map<PartId, THREE.Group>()
    for (const id of Object.keys(SHAPES) as PartId[]) {
      const mat = new THREE.MeshStandardMaterial({ color: finishes[id], roughness: id === 'wheels' ? 0.8 : 0.38, metalness: 0.1 })
      mats.set(id, mat)
      const g = new THREE.Group()
      const ms = SHAPES[id].map((s) => mesh(s, mat))
      ms.forEach((m) => g.position.add(m.position))
      g.position.divideScalar(ms.length)
      for (const m of ms) {
        m.position.sub(g.position)
        m.userData.id = id
        pickables.push(m)
        g.add(m)
      }
      groups.set(id, g)
      scene.add(g)
    }
    const floor = new THREE.Mesh(new THREE.CircleGeometry(0.25, 48), new THREE.MeshBasicMaterial({ color: col('--rule', '#c9d1ce'), transparent: true, opacity: 0.5 }))
    floor.rotation.x = -Math.PI / 2
    scene.add(floor)
    const scan = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.3, 64),
      new THREE.MeshBasicMaterial({ color: col('--ray', '#c4410c'), transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }),
    )
    scan.rotation.x = -Math.PI / 2
    scan.position.set(BASE_TO_SCAN.x, SCAN_HEIGHT, 0) // centred on the base_scan origin (xacro:118)
    scene.add(scan)

    let yaw = 0.7
    let pitch = 0.35
    let frame = 0
    let drag: { x: number; y: number; moved: boolean } | null = null
    let lastSig = ''
    let t0 = -Infinity
    // ?perf=1 only: frame intervals while the learner drags (phone test, docs/PHONE_TEST.md)
    const perf = perfOn(location.search) ? { d: [] as number[], last: -1, sum: 0, out: document.createElement('output') } : null
    if (perf) { perf.out.className = 'findit-perf'; perf.out.dataset.k = 'findit-perf'; perf.out.textContent = 'perf: drag 10 s'; el.appendChild(perf.out) }
    const draw = (ts?: number) => {
      frame = 0
      if (perf && drag && ts !== undefined && perf.sum < PERF_WINDOW_MS) {
        if (perf.last >= 0) { perf.d.push(ts - perf.last); perf.sum += ts - perf.last }
        perf.last = ts
        if (perf.sum < PERF_WINDOW_MS) perf.out.textContent = `perf: ${(perf.sum / 1000).toFixed(1)} / 10 s`
        else {
          const r = intervalStats(perf.d)
          perf.out.textContent = `frames ${r.frames} | p50 ${r.p50.toFixed(1)} | p95 ${r.p95.toFixed(1)} | max ${r.max.toFixed(1)} ms`
        }
      }
      const r = 0.75
      camera.position.set(r * Math.cos(pitch) * Math.sin(yaw), 0.09 + r * Math.sin(pitch), r * Math.cos(pitch) * Math.cos(yaw))
      camera.lookAt(0, 0.09, 0)
      const { mark: mk, showScan: ss } = props.current
      const now = performance.now()
      const ids = [...mats.keys()]
      const sig = ids.map((id) => mk(id) ?? '-').join()
      if (sig !== lastSig) {
        lastSig = sig
        t0 = now // a new pick starts its motion (anim/findit3d.ts)
      }
      const t = now - t0
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      for (const id of ids) {
        const m = mk(id)
        mats.get(id)!.color = m === 'right' ? col('--ok', '#2e7d32') : m === 'wrong' ? col('--no', '#c62828') : finishes[id]
        const g = groups.get(id)!
        g.scale.setScalar(m === 'right' ? pulseScale(t, reduced) : 1)
        g.rotation.y = m === 'wrong' ? wobbleYaw(t, reduced) : 0
      }
      scan.visible = ss
      const rs = ss ? Math.max(scanRadius(t, reduced), 1e-3) : 1
      scan.scale.set(rs, rs, 1)
      renderer.render(scene, camera)
      if (moving(t, Math.max(PULSE_MS, WOBBLE_MS, SCAN_MS), reduced) || (perf && drag && perf.sum < PERF_WINDOW_MS)) request()
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(draw) }
    api.current = { update: request }

    const fit = () => {
      const w = el.clientWidth || 320
      const h = Math.round(w * 0.62)
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      request()
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()

    const cv = renderer.domElement
    const down = (e: PointerEvent) => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, moved: false }; if (perf) perf.last = -1; cv.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => {
      if (!drag) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true
      drag.x = e.clientX
      drag.y = e.clientY
      yaw -= dx * 0.01
      pitch = Math.min(PITCH_MAX, Math.max(PITCH_MIN, pitch + dy * 0.01))
      request()
    }
    const ray = new THREE.Raycaster()
    const up = (e: PointerEvent) => {
      if (!drag || e.button !== 0) return // press must start on the canvas, primary button only
      const wasDrag = drag.moved
      drag = null
      if (wasDrag) return
      const r = cv.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera)
      const hit = ray.intersectObjects(pickables, false)[0]
      if (hit) props.current.onPick(hit.object.userData.id as PartId)
    }
    const lost = (e: Event) => { e.preventDefault(); props.current.onFail() }
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', () => { drag = null })
    cv.addEventListener('webglcontextlost', lost)
    cv.style.touchAction = 'none'

    return () => {
      ro.disconnect()
      if (frame) cancelAnimationFrame(frame)
      cv.removeEventListener('webglcontextlost', lost)
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          ;(o.material as THREE.Material).dispose()
        }
      })
      renderer.dispose()
      renderer.forceContextLoss() // free the context now, not at GC (the lost listener is already removed)
      cv.remove()
      perf?.out.remove()
      api.current = null
    }
  }, [])

  useEffect(() => { api.current?.update() }, [mark, showScan])

  return <div ref={box} className="findit-3d" data-k="findit-3d" />
}
