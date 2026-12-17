# FIGHT CORE gen 1: NUMBERS (brief 064, step MEASURE)
Measured 2026-12-15 07:00-07:54 UTC. Headless Chromium (Playwright), one browser and one page at a time; machine load 0.7-7 on 4 cores, much lower than in the builders' own runs. No variant was edited.
Repeat (from `/home/user/Ny mappe`): `node docs/reviews/fightcore-gen1/tools/measure.js <l> <framesDir>` for each letter, then `node .../tools/manual.js <l>`, then `node .../tools/kreward.js <framesDir>` (K only), then `python3 docs/reviews/fightcore-gen1/tools/analyse.py`. Raw logs and per-run data: `raw/<l>.json`. Computed numbers: `raw/numbers.json`.

## How it was measured
- Every variant got four fresh loads: (1) 1280x720 with a screenshot burst for 9 s, used for the visible-start time and `<l>-first5.png`; (2) 1280x720 AUTO for 100 page seconds, which gives every number in the table except the MANUAL column; (3) 1280x720 MANUAL for 40 page seconds; (4) 844x390 with one frame at about 20 page seconds (`<l>-phone.png`). Every load listened for pageerror, console error, failed request and HTTP >= 400.
- **Clocks.** All times are the page's own log clock, read from `CORE2.log()`. The variants do not share one clock. A, B, C, F, G, I, K and L use the log `t` field (B and L count from when the fight starts, the others from page open or their own T0). D and E use the log `g` field (fight clock), because their `t` is wall time. H logs `performance.now()`, so H's times are given minus its first event (wave 1, about 0.1 s after navigation). J's `t` is real time since its start. The game ran at 1x throughout, and game time and wall time agreed within 2.3% in every run (100.0-100.3 page s against 100.3-102.3 wall s).
- **drawn / moving**: ms from navigation to the first screenshot with content, and to the first pair of drawn screenshots that differ (the fight is visibly moving). When the moment fell between two slow screenshots, it is shown as a range. Screenshot spacing was 50-190 ms, except A at about 400 ms, because A's screenshots are slow.
- **boss in**: the first `boss_in` that names a boss (A logs a `boss_in` countdown number every wave, and its 0 is the arrival). **reward**: the first `reward` after `boss_dead` (K logs a `reward` after every wave). **kills /10 s** = kills in 100 s / 10; the bins in brackets are kills in each 10 s. The gaps are measured from 0 to 100 s, and "from" is when the gap began.
- **lowest HP %** = lowest polled hero HP (polled every 250 ms) / max HP. Max HP comes from `CORE2.KN`/`kn`, `heroMax` or `hero.max` where the page exposes it. `*` = not exposed, so the highest observed HP (1000) was used (B, E, J).
- **MANUAL**: `CORE2.auto(false)`, then for 40 page seconds every card that read full on two polls in a row was tapped through the API `CORE2.tap(i)`, not with a mouse click. A tap counts as *fired* if the card's charge dropped within 1 s, and as *queued* if the page's state flags it queued. Anything else is *no fire in 1 s*, and the card is tapped again after 1 s, the way a player keeps tapping. The value `tap()` returned is shown in brackets. On-screen feedback such as a wiggle or a "NEXT" or "GO" label could not be measured. A `true`/`'queued'`/`'fire'` return without a state flag means the page accepted the tap and fired the card later, so it is not a dead tap. `false`/`'wait'` means the page refused it.

## The table (1280x720, AUTO, 100 page seconds; MANUAL column = separate 40 s load)
| | drawn / moving (ms from nav) | 1st kill | 1st card | boss in | boss dead | reward | kills /10 s (per-10 s bins) | longest no-kill | longest no-card | cards | hurts | lowest HP % | specials (100 s AUTO) | errors | MANUAL 40 s: taps / fired <1 s / queued / no fire in 1 s (page reply) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **A** | 334 / 649-1500 | 0.00 | 5.60 | 26.1 | 42.7 | 46.6 | 3.0 (7 4 4 0 1 2 4 5 3 0) | 17.16 (from 25.55) | 20.38 (from 34.95) | 18 | 21 | 40.9 | 7: finisher 5, new_skill:LANTERN SNUFF 1, sea_2 1 | 0 | 10 / 9 / 0 / 1 (1) |
| **B** | 230 / 515 | 1.22 | 3.93 | 35.4 | 43.5 | 52.2 | 2.8 (5 4 4 1 1 1 4 4 3 1) | 14.22 (from 43.465) | 15.68 (from 40.381) | 17 | 17 | 15.1* | 14: finisher 6, pull_out 6, new_skill 1, sea_2 1 | 0 | 9 / 8 / 1 / 0 (-) |
| **C** | 76 / 190 | 0.01 | 3.93 | 25.1 | 32.3 | 34.4 | 2.9 (6 6 1 0 3 5 4 1 0 3) | 18.05 (from 72.63) | 11.58 (from 66.33) | 22 | 4 | 62.0 | 32: finisher 13, link 12, combo_finisher 5, sea_2 1, sea_3 1 | 0 | 23 / 3 / 11 / 9 (wait) |
| **D** | 201 / 479 | 0.52 | 4.85 | 32.5 | 45.7 | 53.8 | 8.4 (6 29 2 4 2 2 5 26 5 3) | 11.46 (from 45.05) | 14.38 (from 62.08) | 20 | 6 | 62.9 | 4: finisher 2, fever 2 | 0 | 11 / 8 / 0 / 3 (queued) |
| **E** | 315 / 814 | 0.32 | 3.47 | 30.7 | 46.5 | 52.6 | 13.6 (21 19 22 0 0 7 17 21 13 16) | 25.08 (from 28.92) | 8.83 (from 44.93) | 35 | 37 | 16.8* | 23: clump_clear 16, finisher 5, new_skill 1, second_wind 1 | 0 | 21 / 18 / 0 / 3 (True) |
| **F** | 507 / 1160 | 1.71 | 3.33 | 30.3 | 38.3 | 45.0 | 1.6 (3 2 2 0 1 2 3 2 0 1) | 20.05 (from 78.51) | 12.55 (from 34.46) | 24 | 9 | 69.2 | 30: finisher 11, break 9, punish 8, new_skill 2 | 0 | 13 / 10 / 0 / 3 (fire, queued) |
| **G** | 102 / 244 | 1.35 | 4.03 | 30.1 | 49.1 | 50.7 | 3.3 (7 3 4 3 1 0 5 2 6 2) | 21.6 (from 40.81) | 16.6 (from 43.3) | 23 | 6 | 63.6 | 46: swing 13, finisher 12, sink 9, grapple 9, bigship 2, sea_2 1 | 0 | 42 / 9 / 0 / 33 (False) |
| **H** | 83 / 355 | 0.98 | 4.15 | 26.9 | 41.7 | 49.7 | 3.2 (6 5 4 0 1 6 5 4 0 1) | 15.46 (from 26.21) | 16.27 (from 63.25) | 15 | 16 | 66.3 | 15: set:SOAKED 4, steam 2, finisher 2, set:WEAK 2, set:FROZEN 2, new_skill 1, chain 1, shatter 1 | 0 | 8 / 7 / 0 / 1 (undefined) |
| **I** | 376 / 464 | 0.07 | 4.00 | 34.6 | 42.4 | 51.6 | 3.2 (7 5 1 3 0 4 4 5 3 0) | 19.58 (from 34.0) | 16.84 (from 37.41) | 17 | 10 | 53.8 | 18: chest 6, gold 3, jackpot 2, chest_rare 2, finisher 2, fountain 2, gold_escaped 1 | 0 | 12 / 8 / 0 / 4 (True) |
| **J** | 72 / 281 | 1.68 | 4.45 | 36.3 | 47.4 | 55.5 | 2.6 (3 5 3 1 1 1 3 5 3 1) | 14.36 (from 33.03) | 17.03 (from 41.23) | 11 | 7 | 62.0* | 12: finisher 3, march:BEACH 2, march:GATE 2, march:FORT 2, march:BEACON 2, march:PIER 1 | 0 | 6 / 5 / 0 / 1 (True) |
| **K** | 490 / 670 | 1.37 | 4.03 | 26.2 | 44.2 | 48.5 | 3.1 (4 5 4 2 0 4 5 3 2 2) | 11.55 (from 39.67) | 7.12 (from 43.34) | 33 | 55 | 25.0 | 46: banner 33, finisher 8, boss_tell 4, sea2 1 | 0 | 25 / 14 / 0 / 11 (undefined) |
| **L** | 188 / 523 | 1.51 | 4.25 | 28.3 | 40.2 | 47.7 | 2.7 (5 5 3 0 0 5 5 4 0 0) | 25.5 (from 27.04) | 10.58 (from 39.59) | 34 | 23 | 41.2 | 75: punch 19, slowmo 10, angle_wide 9, angle_close 9, finisher 7, angle_tilt 6, angle_low 5, angle_dark 5, eye_cam 3, boss_entrance 2 | 0 | 39 / 15 / 0 / 21 (False) |

The 'special' names are each variant's own, so the counts cannot be compared across variants. Every variant's boss died and its reward landed inside 100 s. Errors were 0 on all 48 loads. The *1st kill* of A (0.00) and C (0.01) is the body that is already dying when the page opens.

## Pictures (all in this folder)
- `<l>-first5.png`: 12 frames over the 5 s after the "moving" moment, 4x3 at 640x360. Each frame is labelled with +s since moving and the time since navigation. A's screenshots took about 0.4-0.5 s each, so A's sheet repeats some frames and does not cover 5 s evenly.
- `<l>-minute.png`: frames at about 8 s, 15 s, 25 s, boss arrival (first poll where `state()` shows a boss), boss low (the last frame, taken every 1.5 s, before `boss_dead`), and reward (0.7 s after the boss reward event). K's reward frame comes from a separate load by `kreward.js`, because the AUTO run caught K's wave-1 `reward`.
- `<l>-phone.png`: 844x390 at about 20 page s.

## Faults found: errors, dead taps, blank starts
**Errors:** none. pageerror, console error, failed request and HTTP >= 400 were 0 for every variant on all four loads.

**Taps the page refused (MANUAL, API taps, card full, no fire and no queue):**
- **G: 33 of 42 taps refused** (`tap()` returned `false`), 26 of them in ordinary fighting. The same full card was refused for up to about 19 s in a row: WEAPON from 18.0 to 35.7 s, FRUIT from 10.0 to 14.6 s. G's `fireCard` refuses whenever `mode !== 'live'` (a clip is playing) or no enemy is in reach, and it does not queue. Only 9 taps fired. This is the worst dead-tap result.
- **L: 21 of 39 refused** (`false`): 14 during the boss and 7 in fights, often while another card's camera shot is playing. From 35.7 s to the end of the 40 s, every tap was refused and no card fired.
- **C: 9 of 23 refused** (`'wait'`), all during the boss and the reward. Card 4 was refused 8 times in a row (29.8-37.6 s). Outside the boss, C queues every tap (11 queued).
- **K: 11 of 25 got no reply** (`tap()` returns `undefined`, and no state flag). In each case a card fired 1.1-3.3 s later, so K probably queues the tap behind the running attack, but the page does not report this, and a tap waits more than 1 s for anything to happen.
- Accepted but fired more than 1 s later (no dead tap; delay only): D 3 (`'queued'`, up to 3.5 s), E 3, F 3, I 4 (FRUIT accepted 4 times over 31-34 s, fired at 35.5 s), J 1. A 1 and H 1 are polling-edge cases: the card fired 0.01 s later.
- B: 0.

**Blank or late starts (from the start burst):**
- **A**: deck only, with no figures and no HUD, at 0.33 and 0.65 s. The first moving frame is between 0.65 and 1.50 s, so A misses the peek rule "fight visibly running within 1 s". `CORE2.ready` came at 1.03 s.
- **F**: first content at 0.51 s, first visible movement between 0.51 and 1.16 s (borderline).
- **C**: draws and moves at 0.19 s, but this is a stand-in loop (the captain swinging at a clump, with no numbers or HP bars on the enemies and blank card pictures). The real fight, the card art and `CORE2.ready` arrive at 2.4-2.5 s.
- **E, G, J**: the first drawn frame (0.24-0.32 s) is the deck without figures. Figures appear by 0.5-0.9 s.
- **B, D, H, I, K, L**: figures and motion within about 0.7 s.

**Other things the numbers show (for the judges; not errors):**
- Long no-kill stretches: every variant has a 11-26 s gap without a kill around the boss and the reward. The longest are L 25.5 s, E 25.1 s, G 21.6 s and F 20.1 s. F also kills only 1.6 per 10 s. E's horde gives 13.6 per 10 s overall (7-22 in the 10 s bins outside the boss; 0 in the two boss bins). D's 8.4 comes mostly from two fever bursts (29 and 26 kills in one 10 s bin).
- No-card stretches: 7-20 s. A has 20.4 s from 35 s, during its boss.
- Hero danger: B (15%) and E (17%) came near second wind, and only E logged one. K reached 25% and A 41%. C, D, F, G, H and J never went below 60%.
- Phone (844x390): A, B, C and K fill the screen. D, E, F, G, H, I, J and L draw a 16:9 stage with black bars at the sides (see `<l>-phone.png`).

## What could not be measured
Real mouse or finger taps, and on-screen tap feedback (wiggle, NEXT, GO): only the API `tap()` was used. Frame rate as a player sees it. Sound. A real phone (only an 844x390 viewport at DPR 1). "Boss low" is the last frame before `boss_dead` for every variant, not a measured boss HP level.
