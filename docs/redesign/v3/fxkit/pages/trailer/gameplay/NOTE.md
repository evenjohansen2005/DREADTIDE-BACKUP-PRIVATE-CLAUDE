# JOB B: gameplay + a skill (brief 203), 2026-12-16

## What it is
The REAL fight page (fight/lab/slice2) staged for filming. No art is new except the overlay: the page loads slice2's scripts read-only; the
only copied files are `slice-staged.js` (slice.js with 3 marked lines: `window.GP_IN` handles, and `GP_NONUMS` checks that hide the small live
numbers in clips 2-3) and the `hud-card-*.png` pictures (the canvas loads them relative to the page). slice2 itself was not touched.

## Files
- `index.html` the staged page. `?ult=tide&clip=fight|card|ult|raw&t=<ms>` (`raw`/`full=1` = the whole canvas, no camera). `?seed=N` another run, `?lv=N` the damage level.
- `stage-pre.js` seeded Math.random + rAF stub (the page never runs on its own clock).
- `stage.js` the director: a clock of exact 1/60 s steps (`GP.seek(ms)`, deterministic: a direct `?t=8250` is pixel-identical to the filmed frame),
  scenarios (auto off; card: KEEL BREAKER tapped at level 1000; ult: TIDE BREAKER at level 2000), a camera into `#cam` (crop of the fight
  band at 2x = 4 screen px per art px; 1.5x while a card's name band shows; 3x hard punch-in for 420 ms on a big hit; 1.6x during the
  ultimate = 2x with its own 1.25 push-in), speed ramps over the waits in clip 1, and the overlay (the card tapped big, a 2-frame white
  flash, shake, the giant Jersey 25 running total + "xN HITS!").
- `films/gp1-normal-fight.mp4` 5.5 s, `films/gp2-keel-breaker-card.mp4` 3.2 s, `films/gp3-tide-breaker-ultimate.mp4` 4.0 s (1280x720, 30 fps, H.264 crf 18), each with `-watch.png` (a frame every 250 ms).
- `film-all.sh [fight|card|ult]` re-films (server on 8765), `watchsheet.py` the sheet maker.

## Honest weak points
- Clip 1 is real auto-combat: small numbers (75-151), the crew sits at the left edge, and the boarders' jump-in happens fast at the top right.
- The speed ramps in clip 1 (2.5x over two waits) make idle bobbing visibly quicker for ~0.4 s each.
- Clip 2's skill is the live page's Keel Breaker: the slash is good at 3x but short (one big hit + one small); the numbers are larped (level 1000).
- Clip 3: 0.5 s of wind-up (captain posed, nothing hitting) between the face band and the first blow.
