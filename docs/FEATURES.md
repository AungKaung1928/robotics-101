# Features checked by scripts/verify.sh

| Route | What the page must show (EN and JA) |
|---|---|
| `#/` | h1 "Robotics 101", the level map, links into Levels 0-4 and Engineering Practice, the bring-up peek "1 / 7 · Nav2 @ 10 s" |
| `#/bringup` | h1, launch timeline, readouts: patrol start (25 s), early starts "none" at his delays |
| `#/bringup/3` | step 3 of 7: time cursor at SLAM, the 4 later stages dimmed |
| `#/tf` | h1, arena with map/odom/base_link axes, the box1 hit in map and base_scan, detector verdict "healthy" at the start values |
| `#/tf?jump=0.6` | detector verdict JUMP, ghost drawn red |
| `#/detect?th=0.5` | 3 objects found = 3 in view |
| `#/costmap?d=0.1` | cost 253 (inscribed) |
| `#/costmap?k=9.8&d=0.54` | cost 10 near the edge (the "no cliff" k) |
| `#/goal?d=0.2` | goal inside the tolerance: 0 ticks, 0.00 m to drive |
| `#/scan?x=1.2&y=2&yaw=0` | beam ahead 0.33 m to box1 (cast from base_scan, 3.2 cm behind the centre) |
| `#/scan` | h1, arena figure, readouts: beams with a return, gap between beams, distance per scan |
| `#/goal` | h1, arena with tolerance circle and tick dots, readouts: per tick, distance to drive, minimum time, ticks |
| `#/detect` | h1, arena with coloured clusters, readouts: objects found, objects in view |
| `#/grid` | h1, occupancy canvas, readouts: cells (40,000 at 0.05 m), scans added, known share |
| `#/grid?res=0.1` | 10,000 cells at 0.1 m |
| `#/grid/7` | 7 scans added (one per waypoint): known share above the 1-scan page |
| `#/costmap` | h1, cost chart, readouts: cost at the probe, cost at the inflation edge |
| `#/0/meet` | chapter 0.1 and the find-it parts list |
| `#/0/meet` 3D view | "See it in 3D" button under the find-it figure loads a three.js view in its own chunk; drag to orbit, tap a part or use the parts list. No WebGL or a lost context brings back the flat drawing with progress kept. verify.mjs checks the button; the 3D checks themselves run in headless Chrome with software GL |
| `?perf=1#/0/meet` phone readout | Off by default. With the flag, dragging the 3D view for 10 s shows frames, p50, p95, max frame interval in ms (docs/PHONE_TEST.md). Code lives in the lazy 3D chunk; entry bundle unchanged (956,512 B before and after) |
| `#/0/move` `#/0/sense` `#/0/act` `#/0/simwhat` `#/0/simpick` | chapter numbers 0.2, 0.3, 0.5, 0.7, 0.8 |
| other Level 0-5 and EP routes | the per-route checks in `scripts/verify.mjs` (the full list lives there: 58 routes, each in EN and JA) |
| `/THIRD_PARTY_LICENSES.txt` | license text of every bundled npm package (react, react-dom, scheduler, three) plus a pointer to the font OFL; verify.mjs checks it is served and names every package in `dependencies` plus scheduler |

Every page: `<html lang>` matches the language, no sideways scroll in a 390 px frame.
