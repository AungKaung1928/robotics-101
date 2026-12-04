# Vercel smoke test (10 min, after a deploy)

Run on the deployed URL (`https://robotics-101.vercel.app`), desktop Chrome, DevTools open (F12).
Before you start: Network tab, tick "Disable cache"; Console tab, clear it.
Tick each row. Any fail: note the row and the console line.

| # | URL path | What to do | Pass = what you see |
|---|----------|------------|---------------------|
| 0 | Vercel dashboard | Project -> Deployments -> Production: read its commit SHA | It equals the newest main commit on GitHub (the FROZEN sha in the report) |
| 1 | `/` | Load the page | Title "Robotics 101", the level map, no red line in Console |
| 2 | `/` | Click the header buttons English, Japanese, Burmese in turn | Text changes language each time; Burmese is readable, no boxes (tofu) |
| 3 | `/#/0/meet` | Load, EN | Chapter opens; "Find it on the robot" figure + parts list (LiDAR, chassis, drive wheels) |
| 4 | `/#/0/meet` | Answer question 1 with the keyboard only (Tab to the parts list, Enter on LiDAR) | Correct answer shown; explanation names `/scan` and `base_scan` |
| 5 | `/#/0/meet` | Click "See it in 3D" | 3D robot appears; Network shows ONE new JS chunk loaded (status 200, not 404) |
| 6 | `/#/0/meet` | Drag to orbit, then click "Back to the flat drawing" | Robot turns; closing brings back the flat drawing with progress kept |
| 7 | `/#/0/meet` | WebGL off: quit Chrome, start it with `--disable-webgl` (Windows: add it to the shortcut target), open the page, click "See it in 3D" | Message "3D does not work on this device; the flat drawing works the same." the button greys out, the flat figure stays usable |
| 8 | `/#/5/port` | Load, click "Delete the 3 lines that add 2π back (C++)", then "Put them back" | After the first click agree / disagree buttons appear; after the second they go away; no red line in Console |
| 9 | `/#/5/port` | Switch to Japanese and Burmese | Same page, text in that language, nothing clipped |
| 10 | any page | Phone size: DevTools device toolbar, 390 px wide, rows 3 and 8 in each language | No text cut off, buttons reachable |
| 11 | all | Console at the end | 0 errors (warnings allowed, write them down) |
| 12 | all | Network, filter "JS", look for status 404 or "failed" | None (a 404 on a chunk = stale deploy cache: redeploy) |
| 13 | `/#/3/scan` | Press F5 | Same chapter reloads (not the level map) |
| 14 | `/#/3/scan` | Paste the same URL into a new tab | That chapter opens |
| 15 | any chapter with a question | Answer one question, then switch EN -> JA -> MY | Answer and progress kept after each switch |
| 16 | `/` | Storage blocked: Chrome Settings -> Privacy and security -> Site settings -> this site -> block on-device site data, reload | Page renders and works; progress is just not kept |
| 17 | `/THIRD_PARTY_LICENSES.txt` | Load | Status 200; the text names three, react, react-dom, scheduler |

After row 7 restart Chrome without the flag.

Not covered here: the real-phone 10 s orbit timing (docs/PHONE_TEST.md, done on the phone itself).
