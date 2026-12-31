// The only file of the path lesson that imports three (loaded lazily by PathFollow.tsx).
// Map frame (x east, y north, z up, REP 103) -> three (x right, y up, z toward viewer).
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { Cell } from './pathplan'
import { orbitPos, orbitStep, type Pose } from './pathfollow'

interface Props { w: number; h: number; cell: number; box: Cell[]; path: Cell[]; goal: Cell; pose: Pose; onFail: () => void }

export default function PathFollow3D(p: Props) {
  const el = useRef<HTMLDivElement>(null)
  const robot = useRef<THREE.Group | null>(null)
  const draw = useRef<() => void>(() => {})
  const fail = useRef(p.onFail)
  fail.current = p.onFail

  useEffect(() => {
    const box = el.current!
    let r: THREE.WebGLRenderer
    try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { fail.current(); return }
    const css = getComputedStyle(box)
    const col = (v: string, d: string) => new THREE.Color(css.getPropertyValue(v).trim() || d)
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    r.domElement.setAttribute('aria-hidden', 'true')
    box.appendChild(r.domElement)
    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight(0xeaf5ff, 0x97a9cc, 1.9))
    const sun = new THREE.DirectionalLight(0xffffff, 1.55)
    sun.position.set(-3, 7, 4)
    scene.add(sun)
    const W = p.w * p.cell, H = p.h * p.cell, c = p.cell
    const at = (x: number, y: number, z: number) => new THREE.Vector3(x - W / 2, z, -(y - H / 2))
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ color: col('--mist', '#edf4ff') }))
    floor.rotation.x = -Math.PI / 2
    scene.add(floor)
    const occ = new THREE.MeshStandardMaterial({ color: col('--rim', '#6489c6') })
    for (const b of p.box) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(c, c, c), occ)
      m.position.copy(at((b.x + 0.5) * c, (b.y + 0.5) * c, c / 2))
      scene.add(m)
    }
    const accent = col('--robot', '#2a7')
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p.path.map((q) => at((q.x + 0.5) * c, (q.y + 0.5) * c, 0.01))), new THREE.LineBasicMaterial({ color: accent })))
    const goal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 24), new THREE.MeshStandardMaterial({ color: accent }))
    goal.position.copy(at((p.goal.x + 0.5) * c, (p.goal.y + 0.5) * c, 0.01))
    scene.add(goal)
    const g = new THREE.Group()
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.15, 32), new THREE.MeshStandardMaterial({ color: 0xddeaff, roughness: .36 }))
    body.position.y = 0.075
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), new THREE.MeshStandardMaterial({ color: accent }))
    nose.position.set(0.08, 0.16, 0) // heading marker along robot +x
    g.add(body, nose)
    const band = (radius: number, h: number, y: number, color: number) => {
      const part = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, h, 32), new THREE.MeshStandardMaterial({ color }))
      part.position.y = y
      g.add(part)
    }
    band(.103,.022,.055,0x244eae)
    band(.102,.035,.115,0x142d51)
    band(.05,.032,.167,0x193355)
    band(.052,.012,.189,0x328afa)
    for (const side of [-1,1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.041,.041,.022,24), new THREE.MeshStandardMaterial({ color: 0x162c48 }))
      wheel.rotation.x = Math.PI/2
      wheel.position.set(0,.041,side*.095)
      g.add(wheel)
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), new THREE.MeshBasicMaterial({ color: 0x60ffcd }))
      eye.position.set(.098,.116,side*.023)
      g.add(eye)
    }
    scene.add(g)
    robot.current = g
    const cam = new THREE.PerspectiveCamera(35, 1, 0.05, 50)
    let orbit = { yaw: 0, pitch: 0.75 }
    const R = Math.max(W, H) * 1.6
    const aim = () => { cam.position.set(...orbitPos(orbit, R)); cam.lookAt(0, 0, 0) }
    aim()
    // Drag (mouse or one finger) orbits; touch-action none on the canvas keeps the page from scrolling mid-drag.
    let last: { x: number; y: number } | null = null
    const cv = r.domElement
    cv.style.touchAction = 'none'
    const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (!last) return; orbit = orbitStep(orbit, e.clientX - last.x, e.clientY - last.y); last = { x: e.clientX, y: e.clientY }; aim(); draw.current() }
    const up = () => { last = null }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    const size = () => { const w = box.clientWidth || 320; const h = Math.round(w * 0.62); r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
    draw.current = () => r.render(scene, cam)
    const lost = (e: Event) => { e.preventDefault(); fail.current() }
    r.domElement.addEventListener('webglcontextlost', lost)
    const ro = new ResizeObserver(() => { size(); draw.current() })
    ro.observe(box)
    size()
    return () => { cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); ro.disconnect(); r.domElement.removeEventListener('webglcontextlost', lost)
      scene.traverse(o => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      r.dispose(); box.removeChild(r.domElement); robot.current = null; draw.current = () => {} }
  }, [p.w, p.h, p.cell, p.box, p.path, p.goal])

  useEffect(() => {
    const g = robot.current
    if (!g) return
    const W = p.w * p.cell, H = p.h * p.cell
    g.position.set(p.pose.x - W / 2, 0, -(p.pose.y - H / 2))
    g.rotation.y = p.pose.yaw
    draw.current()
  }, [p.pose, p.w, p.h, p.cell])

  return <div ref={el} className="pathfollow-3d" />
}
