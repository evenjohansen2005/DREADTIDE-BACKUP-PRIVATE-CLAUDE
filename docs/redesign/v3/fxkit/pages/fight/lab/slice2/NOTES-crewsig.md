# CREWSIG: crew signatures in the real fight (brief 118, experiment E8, backlog B11). 2026-12-16, Opus 5.5 helper.

Open: `slice2/index.html?crew=a` (JOBS ON A TRIGGER) or `?crew=b` (ONE BIG MOMENT EACH). Without `?crew=` crewsig.js defines nothing and the page is today's.

## What each variant does
- **A**: SORREL steps 24 art px off the rail and throws a spinning vial that arcs (56 art px high, 500 ms) onto the captain when he is under 60% HP: +120-170 in her green (46 px), 10 s cooldown. Her +55 / 8 s tick is off in A. WREN steps 40 art px in front of the captain's home when a card fires, shows a dotted aim line to each enemy the card hits, and when the clip ends she shoots each of them (one shot per enemy, 90 ms apart, 60-80 dmg x level). Her damage goes into the card's number for that enemy, so it counts up as one gold number (150 -> 218 in the strip). Once per card.
- **B**: once per wave per mate. SORREL, when the captain drops under 50%, steps in front of him and serves a bowl (+150-190 in green, 56 px) with a 300 ms face cut-in (her face at 4 px per art px on a green field). WREN, when one enemy is left in a wave, steps forward, aims for 400 ms, fires (a 6 px beam, then a 150 ms freeze before the hit) and kills him; the number is in her cyan, and it stays cyan as it flies to the counter. Pot-shots and the +55 tick stay in B.
- Both: a name plate (m5 style, one word) while she acts. A signature holds the action token for 1.5 s and starts only on a settled stage: token free, no shot in the air, >= 1.5 s after the last big move started and >= 0.3 s after a card ended, never from a downed mate. While she acts the Warden's countdown is frozen. She only starts if his countdown has >= 700 ms left and his rig is in WAIT/idle.

## Files
- NEW `crewsig.js` (window.EXT.crewsig + window.CREWSIG {rec, active, holdAt, setHp}: the last two are for strips only).
- `index.html`: one tag before slice.js: `<script src="crewsig.js" onerror="void 0"></script>`.
- `slice.js`: 7 hook lines, each marked "brief 118". addNum `if (o.col) n.col = o.col;`; numbers() `col = n.col ? n.col : ...`; step() `xcall('crewsig', m.tick(wdt))` before schedule(); drawCrew skips a mate that `owns(m)` claims; render `m.world(V)` before EXT.world.front and `m.top(V)` after the numbers/band; start() `m.init({...internals})`. Backups: session scratchpad `pre118/`.
- Pictures: `crewsig-a-sorrel-vial.png`, `crewsig-a-wren-cardshot.png`, `crewsig-b-sorrel-meal.png`, `crewsig-b-wren-longshot.png` (16 frames, 50 ms apart, x 120-920 of the fight band, half size) and `crewsig-sheet.png` (every second frame of each, one row per signature).

## Measured (fix round; 3 x 100 s wall AUTO per mode, about 91 s of game time each; desk 1280x720, server 8765)
| | default | A | B |
|---|---|---|---|
| Sorrel signatures per regular wave | 0 | 0 (1 vial in 3 runs; 3 in round 1) | 0 |
| Wren signatures per regular wave | 0 | 0.95 avg (0:7, 1:8, 2:4, 3:1 waves) | 0.74 avg, never > 1 |
| shortest gap between big moves (card starts + signature starts) | 1.66 s | 2.10 s | 1.64 s |
| frames with > 1 big effect (clip/band, signature, Warden slam) | 1.1% | 2.3% | 0.9% |
| lowest captain HP per wave, mean (lowest) | 0.810 (0.55) | 0.838 (0.65) | 0.845 (0.60) |
| lowest captain HP in the boss, mean of 3 | 0.286 | 0.275 | 0.198 |
| defeats | 0 | 0 | 0 |
| page / console errors / failed requests / EXT off / loop errors | 0/0/0/0/0 | 0/0/0/0/0 | 0/0/0/0/0 |
Round 1 + fix round together (6 boss fights each): boss low mean 0.347 / 0.295 / 0.271. With n = 6 the spread is about +/-0.1, so the boss numbers are mostly noise, but B's is the lowest in both rounds.
Pixel grid: vial 84% on the 2 px grid (PASS), 10 colours; bowl crop 94% (PASS). pixlint read the vial's edge colour as the sky (a gradient background), so its outline score is not usable.
Probe and strip scripts: session scratchpad `c118/probe.js`, `strip.js`, `an.py` (not in the project).

## Weak, weakest first
1. SORREL almost never acts. In regular waves the captain rarely drops under 60% / 50% (the wave low averages 0.81). In the boss he does, but the Warden is always attacking or under 700 ms from his next move (diagnosed with `?boss=1&crew=b`), so her beat never fits. Possible fixes: let her act in his open/stagger window, or lower bossLead. Neither is done (the brief allows one fix round).
2. B's boss low is lower than the default in both rounds (0.27 vs 0.35 over 6 fights). Probably noise, but not shown to be.
3. A's Wren misses 7 of 20 waves (no card fired in them) and her shots are small next to the card. B's long shot reads best.
4. The freeze before Wren's B hit is followed by the existing white kill silhouette (COMMON 34 fault, not mine), which is held for several frames by the existing death hit-stop.
5. Sorrel's plate covers part of her heal number. Her face cut-in sits over the enemy ship's sky.
## Not checked
Judges; 2x speed; ?boss=1 runs for A; ?loot/?wpn/?ult combined with ?crew; phone (not allowed); sound (none).
