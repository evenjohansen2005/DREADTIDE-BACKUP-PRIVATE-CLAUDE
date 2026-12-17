# Defeat screen v2 (brief 080, lane I), 2026-12-15. Desk 1280x720 only.

Repeat: from `/home/user/Ny mappe`, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-defeat2.js` (about 1.5 min). Numbers in `run-defeat2.json`, strip frames in `shots2/df/`.
Files: `defeat.js`, `defeat.css` (rewritten), `run-defeat2.js`, this file. slice.js not touched. In the page: key L (or `SLICE.test.lose()`), then the next hit.

## What it does (times from the killing blow, real ms)
- 0-700 dark red vignette closes in (alpha to 0.45), HUD dims (brightness 45%, saturation 40%). The canvas greying to 35% is slice.js's own (render, 500 ms); defeat.js only eases it back over 300 ms on hop.
- 700 title DEFEATED (76 px, wording kept) slams 1.7 -> 1.0 in 180 ms, then a 6 px decaying shake, on a dark band y 104-200.
- 900 DOWNED BY plate: face, name, "WITH HIS SWING/THROW/REACH/SLAM" (boss: last `boss_move` within 4 s), "WITH A HEAVY BLOW" (regular, `heavy` within 1.5 s) or "WITH A CUTLASS/FLINTLOCK/BOMB/CHAIN". Left out when the fight does not know who.
- 1100 six rows 220 ms apart, each counts up over 300 ms and pops: WAVE REACHED, ENEMIES DEFEATED, BOSSES DEFEATED, BIGGEST HIT (+ what), TOTAL DAMAGE, TIME SURVIVED. WAVE REACHED gets a gold BEST stamp (1.4 -> 1, 120 ms) after its count when it beats an earlier best; the old best is struck through to the LEFT of the number.
- 2650 near-miss line (gold, 36 px): boss fight "THE WARDEN HAD N% LEFT" + his 3-segment bar draining to N; best beaten (and an earlier best exists) "N WAVES PAST YOUR BEST"; else "N WAVES FROM THE BOSS" / "THE BOSS WAS NEXT". Pips: done gold, current red-outlined, missing dark, 5th a skull.
- 2950 THIS RUN vs BEST (OLD BEST when beaten) bars, 400 ms fill.
- 3400 foot: crew (left), HOP BACK IN (centre, pulses 1 -> 1.04, 900 ms), coins and captain level (right). AUTO: ring drains 5 s, "HOPPING BACK IN 5..1"; click on the screen pauses it. MANUAL: waits; Enter/Space or the button hops.
- A click or key after 600 ms jumps to the finished panel. Hop: everything slides 60 px down and fades in 250 ms, vignette out in 300 ms.

## Numbers (last run)
0 errors (page, console, requests, slice). 0 overlapping boxes, 0 texts under 20 px, 4/4 restarts at wave 1 full HP.
Step times (wave 3): title 712, plate 903, rows 1104/1334/1544/1770/1993/2211, near 2658, bars 2959, button 3414. Blow to countdown start measured 3.44-3.58 s (AUTO). MANUAL held 6 s untouched. Click at 300 ms ignored, at 800 ms skips.

## Not there / faults
- Not in the fight's numbers, so left out: stored bests for any row but WAVE (only `bestReached` exists), boss move of the killing blow (taken from the last `boss_move` event), enemy display names (ids shown, `c2_` prefix stripped), boss HP bar shown only in a boss fight.
- Dropped to keep 6 rows: SKILLS FIRED, the XP bar (level shown, XP not).
- HOP BACK IN moved from y 446-498 to y 594-650 (still bottom centre) to make room for the sequence.
- `BEST` with no earlier best reads NONE YET; the first run's "new best" gets no stamp (nothing to beat).
- The HUD under the foot is dimmed, not hidden; a dark gradient sits behind the foot.

---
# Lane J: the PAINTED SCENE (brief 080, 2026-12-15). Where this differs from the text above, this part is true.
Repeat: same command (`run-defeat2.js`); pictures now `dj-wave.png`, `dj-best.png`, `dj-boss.png`, `dj-strip.png` (frames in `shots2/dj/`). Lane I's df-* pictures are kept. slice.js not touched.
## Layout (stage px)
Title band y 2-84 (76 px title) | DOWNED BY y 90-128 | panel x 286-994, y 134-582: scene canvas 680x220 (y 142-362), six rows as 2 columns x 3 (32 px high, y 367-469), near-miss line 30 px + bar/pips (y 473-529), THIS RUN vs BEST (y 533-576) | foot and HOP BACK IN unchanged (y 594-650). The panel now arrives at 700 ms with the title (was 950); every other step time unchanged.
## The scene (defeat.js `sceneSetup` / `sceneDraw`, pure function of the sequence time t)
- Backdrop: the fight canvas at the killing blow (x 290-990, y 0-232), blurred 1.5 px, brightness 46%, navy wash. Camera settles 1.06 -> 1.0 over 1.4 s.
- Right: who downed you. Boss: the Warden rig (`WARDEN.draw` at T = 1e9 + t, his own idle breathing), drawn offscreen and scaled to 200 px tall, anchor planted. Regular: his sprite, `victory` frame 3 (weapon raised), 2.2x, breathing 1.6% (2 px). Unknown (THE SEA): no victor.
- Left: the captain, `getup` frame 0 with no weapon, 2.2x, shoulders heaving 1 px (700 ms); his cutlass stuck in the deck at his hand. Living crew (from `SLICE.state().crew[].down`) behind him in `getup` 3/4, dimmed 78-86%.
- A broken mast with a snapped yard and a torn black flag with a skull, waving (820 ms / 1900 ms sines).
- 4 god-rays on the captain, alpha <= 0.25, from 800 ms; turn gold over 400 ms when the BEST stamp lands (1400 ms). A 12-ray star + laurel burst pops (1.3 -> 1.0) behind the stamp.
- Weather: no boss 12 falling embers; boss stage 1 26 embers; stage 2 rain 60 + 10 embers; stage 3 slanted rain 110 + 16 embers.
- Frame: vignette, rope border (6 px, #5a3a12/#c8962a/#ffc83a) on navy #0f1a3a, 4 pixel knots.
## Numbers (last run)
0 errors, 0 overlapping boxes (scene added to the pairs), 0 texts under 20 px, 4/4 restarts. Blow to countdown 3.49-3.50 s. Steps: title 701-715, rows from 1122, near 2652-2681, bars 2953-2962, button 3419-3455.
## Not there / faults
- No real kneel frame exists; `getup` 0 is a low crouch with his hand on the hilt. The crew stand close but do not touch him (no hold pose in the sprites).
- The Warden is downscaled from 2.6 to about 2.26 with smoothing on, so he is a little softer than the pixel sprites.
- The sky snapshot is the fight's frame, so enemy masts/rigging show in it, darkened.
- The burst's leaves sit partly behind the new wave number.
- `WARDEN.draw` is called with a far-future time; it moves the rig's `lastT`, which slice.js resets on its next draw (it always passes S.g).
