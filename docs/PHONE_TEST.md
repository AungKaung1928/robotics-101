# Phone test: 3D find-it view (5 minutes)

Pass = orbit p95 <= 33 ms on a real phone. A desktop or headless number does not count.

1. On the phone, open the deployed site with the flag before the hash:
   `https://robotics-101.vercel.app/?perf=1#/0/meet`
   (no `?perf=1` = no readout, nothing extra runs).
2. Scroll to the find-it figure and tap **See it in 3D**.
3. Under the 3D view a line reads `perf: drag 10 s`.
4. Drag one finger on the robot in slow circles. The line counts up: `perf: 3.2 / 10 s`. Only time while your finger is down counts; you may lift and drag again.
5. At 10 s the line freezes as `frames N | p50 … | p95 … | max … ms`.
6. Read p95. Pass if p95 <= 33.0. Write down the phone model, browser, p50, p95, max, frames.
7. To measure again: reload the page, or tap back to the flat drawing and open 3D again.

## If 3D does not open
- The flat drawing stays (or comes back) and tapping **See it in 3D** again does nothing. Your answers so far stay marked. That is the designed fallback, not a failure of this test; write down "no WebGL" and the browser.

## What the number is
- p50 / p95 / max = time between drawn frames while your finger is down on the 3D view (the view redraws every frame then, even if the finger is still), in ms (nearest-rank percentile, src/dev/perfStats.ts). 16.7 ms = 60 fps, 33.3 ms = 30 fps.

## Main flows

Fix only what blocks learning or navigation; everything else goes to the backlog.

| # | Flow | Pass / fail |
|---|------|-------------|
| 1 | Open the level map | |
| 2 | Open a chapter | |
| 3 | Finish one chapter end to end (its check) | |
| 4 | Play / Next by tap | |
| 5 | Scroll a long chapter | |
| 6 | Buttons reachable with a thumb | |
| 7 | No clipped text in EN, JA, MY | |
| 8 | Back on the level map, the chapter shows its tick | |
