import MapRobot from './MapRobot'
import { useState } from 'react'
import { LIDAR, MEASURED, NAV2, SOURCE_REPO, WORLD } from '../content/world'
import type { Strings } from '../i18n'
import { beamAngles, beamGap, castRay, movePerScan, sensorPose } from '../lib/scan'
import { sweep } from '../lib/timeline'
import Player from './Player'
import Arena from './Arena'
import Grab from './Grab'
import { routeParam } from '../lib/route'
import Slider from './Slider'
import LazyWorldMap from '../extras/anim/LazyWorldMap'

const L = LIDAR
const ANGLES = beamAngles(L.samples, L.minAngle, L.maxAngle)
const SCAN_S = 1 / L.hz // one revolution: 0.2 s at 5 Hz
const SLOW = 15 // the 0.2 s scan plays in 3 s
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ScanChapter({ t }: { t: Strings }) {
  const s = t.scan
  const [x, setX] = useState(() => routeParam(location.hash, 'x', 0.5, -4.5, 4.5))
  const [y, setY] = useState(() => routeParam(location.hash, 'y', 0.5, -4.5, 4.5))
  const [yaw, setYaw] = useState(() => routeParam(location.hash, 'yaw', 45, -180, 180))
  const [r, setR] = useState(L.maxRange)
  const [hz, setHz] = useState(L.hz)
  const pose = { x, y, yaw: (yaw * Math.PI) / 180 }
  const sp = sensorPose(pose) // rays start at base_scan, 3.2 cm behind the centre
  const beams = ANGLES.map((rel, i) => ({ i, rel, a: pose.yaw + rel, d: castRay(sp, rel, WORLD, L.minRange, L.maxRange) }))
  const hits = beams.filter((h) => h.d < Infinity)
  const [hover, setHover] = useState<number | null>(null)
  // Shown beam: the hovered one, else the return closest to straight ahead.
  const ahead = hits.reduce((b, h, i) => (b < 0 || Math.abs(h.rel) < Math.abs(hits[b].rel) ? i : b), -1)
  const sel = hover !== null && hover < hits.length ? hits[hover] : hits[ahead]
  const gap = beamGap(r, L.samples, L.minAngle, L.maxAngle)
  // '#/scan?t=0.1' opens paused mid-revolution; plain '#/scan' sweeps one scan (full scan under reduced motion).
  const deep = /[?&]t=/.test(location.hash)
  const [time, setTime] = useState(() => (deep ? routeParam(location.hash, 't', SCAN_S, 0, SCAN_S) : still() ? SCAN_S : 0))
  const sw = sweep(L.samples, time, SCAN_S)
  const shown = hits.filter((h) => h.i < sw.fired)
  // Reuse the distances that produced the return dots. A missed ray ends at
  // maximum range. The sweep never continues through a hit.
  const beamEnd = (i: number) => {
    const { a, d: distance } = beams[i]
    const d = Math.min(L.maxRange, distance)
    return `${sp.x + d * Math.cos(a)} ${sp.y + d * Math.sin(a)}`
  }
  const last = Math.max(0, sw.fired - 1)
  const fan = beams.slice(Math.max(0, sw.fired - 24), sw.fired).map(b => beamEnd(b.i))
  return (
    <>
      <div className="figure">
        <Arena label={t.chapters.scan}>
          <circle className="range" cx={sp.x} cy={sp.y} r={L.maxRange} />
          <circle className="inspect" cx={sp.x} cy={sp.y} r={r} />
          {sw.fired > 1 && sw.fired < L.samples && <polygon className="scan-fan" points={`${sp.x} ${sp.y} ${fan.join(' ')}`} />}
          <path className="rays" d={shown.map((h) => `M${sp.x} ${sp.y}L${sp.x + h.d * Math.cos(h.a)} ${sp.y + h.d * Math.sin(h.a)}`).join('')} />
          {shown.map((h) => <circle key={h.i} className="hit" style={{ opacity: Math.max(0.35, 1 - sw.age(h.i) * 1.5) }} cx={sp.x + h.d * Math.cos(h.a)} cy={sp.y + h.d * Math.sin(h.a)} r="0.035" />)}
          {sw.fired < L.samples && <path className="sweep" d={`M${sp.x} ${sp.y}L${beamEnd(last)}`} />}
          {sel && <path className="sel-ray" d={`M${sp.x} ${sp.y}L${sp.x + sel.d * Math.cos(sel.a)} ${sp.y + sel.d * Math.sin(sel.a)}`} />}
          {hits.map((h, i) => <circle key={`t${i}`} className="hit-target" cx={sp.x + h.d * Math.cos(h.a)} cy={sp.y + h.d * Math.sin(h.a)} r="0.12"
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />)}
          <MapRobot x={x} y={y} r={NAV2.robotRadius} yaw={pose.yaw} />
          <path className="heading" d={`M${x} ${y}l${0.35 * Math.cos(pose.yaw)} ${0.35 * Math.sin(pose.yaw)}`} />
          <Grab x={x} y={y} onMove={(p) => { setX(p.x); setY(p.y) }} />
        </Arena>
        <Player t={time} setT={setTime} end={SCAN_S} events={[0, SCAN_S / 4, SCAN_S / 2, (3 * SCAN_S) / 4, SCAN_S]} speed={1 / SLOW} autoplay={!deep && !still()} s={t}
          caption={<>t = {(time * 1000).toFixed(0)} / {SCAN_S * 1000} ms · {s.fired} <b data-k="fired">{sw.fired} / {L.samples}</b></>} />
      </div>
      <div className="panel">
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <Slider hint={t.drag} label={s.x} value={x} min={-4.5} max={4.5} step={0.05} onChange={setX} fmt={(v) => v.toFixed(2)} />
        <Slider label={s.y} value={y} min={-4.5} max={4.5} step={0.05} onChange={setY} fmt={(v) => v.toFixed(2)} />
        <Slider label={s.yaw} value={yaw} min={-180} max={180} step={1} onChange={setYaw} />
        <Slider label={s.range} value={r} min={0.5} max={L.maxRange} step={0.1} mark={L.maxRange} onChange={setR} fmt={(v) => v.toFixed(1)} />
        <fieldset className="seg">
          <legend>{s.rate}</legend>
          {[5, 10].map((h) => (
            <label key={h}><input type="radio" name="hz" checked={hz === h} onChange={() => setHz(h)} /> {h} Hz{h === L.hz ? ' ●' : ''}</label>
          ))}
        </fieldset>
        <dl className="readout">
          <div><dt>{s.beam}</dt><dd data-k="beam">{sel ? `${Math.round((sel.rel * 180) / Math.PI)}° → ${sel.d.toFixed(2)} m` : '–'}</dd></div>
          <div><dt>{s.noiseRes}</dt><dd data-k="noise">{L.noiseStd * 100} / {L.rangeResolution * 100} cm</dd></div>
          <div><dt>{s.hits}</dt><dd data-k="hits">{hits.length} / {L.samples}</dd></div>
          <div><dt>{s.gap} @ {r.toFixed(1)} m</dt><dd data-k="gap">{(gap * 100).toFixed(1)} cm</dd></div>
          <div><dt>{s.measured} <b className="kind">{t.kind.measured}</b></dt><dd data-k="scanhz">{MEASURED.scanHz.join('–')} Hz</dd></div>
          <div><dt>{s.moveMeasured}</dt><dd data-k="movemeasured">{[...MEASURED.scanHz].reverse().map((h) => (movePerScan(NAV2.maxVelX, h) * 100).toFixed(1)).join('–')} cm</dd></div>
          <div><dt>{s.move}</dt><dd data-k="move">{(movePerScan(NAV2.maxVelX, hz) * 100).toFixed(1)} cm</dd></div>
        </dl>
        <p className="src">{t.source}: <a href={`${SOURCE_REPO}/blob/main/description/turtlebot3_burger.urdf.xacro#L168-L188`}>turtlebot3_burger.urdf.xacro:168-188</a>, <a href={`${SOURCE_REPO}/blob/main/worlds/explorer_world.sdf#L47-L140`}>explorer_world.sdf:47-140</a>, <a href={`${SOURCE_REPO}/blob/main/README.md`}>README (measured)</a></p>
      </div>
      <LazyWorldMap t={t} />
    </>
  )
}
