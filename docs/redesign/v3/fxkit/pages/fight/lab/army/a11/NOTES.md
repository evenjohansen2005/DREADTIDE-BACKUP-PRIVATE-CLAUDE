# a11 THE SEALS AND THE LOW LADDER: notes
Army round 1, soldier a11 (Opus 5.5), 2026-12-16, 17:48 to 18:05 UTC. Page: `http://127.0.0.1:8765/fxkit/pages/fight/lab/army/a11/index.html` (loops, 18.8 s). Film: `film.mp4` (30 fps), `watch.png` (one frame per 250 ms), `strip.png` (36 frames from 8,233 ms: the last seal's strain, the EPIC snap and the camera punch).

## What it is
Two honest paths, filmed back to back on the deck, drawn in art pixels under one integer scale per frame: 6 screen px per art px, and 8 after EPIC's punch.

**PATH A, a 5-seal chest (r2a), 0-11.3 s.** Five bone-wax seals sit in a row across the front, each locking one vertical chain strap. The fifth seal is in the middle, ON the lock, and it breaks last.
| seal | tap | snap | result |
|---|---|---|---|
| S1 (outer left) | 900 | 1,200 | snap + EXHALE (stays COMMON) |
| S2 (outer right) | 2,300 | 2,600 | SURGE -> UNCOMMON: green veins fill the chest left to right in 230 ms, sparkles, hop, the word pops |
| S3 (inner left) | 4,300 | 4,600 | SURGE -> RARE: 2-frame navy impact, a lit band sweeps out across deck, rail and hull, blue light washes in, 1 px up-kick, the word drops in with a ring echo |
| S4 (inner right) | 6,700 | 7,000 | snap + EXHALE |
| S5 (on the lock, LAST) | 8,000 | 8,650 (650 ms strain, letterbox creeps in) | SURGE -> EPIC: 3-frame purple impact with speed lines, the camera PUNCHES from 6 to 8 px per art px under it, the chest lifts 10 art px and floats, arcs crackle, 2 px shake, EPIC cracks in, the captain's eyes cut in (9,170-10,140), the lid seam glows: the lid is free |

**PATH B, a 3-seal chest (r2c), 11.3-18.8 s.**
| seal | tap | snap | result |
|---|---|---|---|
| S1 | 12,300 | 12,600 | DOUBLE!: 2-frame green impact, the chest is UNCOMMON green for 3 frames, then RARE hits (ring, light, word), "DOUBLE!" stamps beside it, a 3 px shake, twice the shards |
| S2 | 14,900 | 15,200 | snap + exhale |
| S3 (on the lock, LAST) | 16,300 | 16,950 | snap + exhale: the chest hops, a blue seam line, the lid is free (the open belongs to a13) |

Each seal, beat by beat: the next seal glows (cream ring blinking with its own wax highlight, from 450 ms before the tap); a cream pixel hand comes in and dips 2 px on the tap; the STRAIN (300 ms, 650 ms for the last seal): the seal jolts 1 px, cracks grow in 3 stages, light leaks from the cracks, cream motes are sucked INTO the seal, the strap rattles 1 px, the chest trembles 1 px; then the SNAP: hit-stop (50 ms exhale, 67 U, 83 R, 100 DOUBLE, 117 E) holding the seal split in two with a line of light in the crack; then the two seal halves fly apart and tumble in 90-degree steps, 16 chips fly (30 on a DOUBLE), the strap's two chain halves whip off (top half up and out, bottom half drops) and pile on the deck. All debris stays on the deck until the chest is done: by EPIC the chest stands in a ring of broken grey, green and blue wax and chain.

## Which of his words it serves
- "I want like the luck shaking and popping upwards whenever something happens" (182): every snap pops, kicks and throws pieces upward; the climbs hop.
- "you cannot rush" (171), "INSANELY fast I cant even process" (169): every rarity word holds about 1.5 s or more; the exhale beat is a calm 600 ms; the last seal gets 650 ms of strain.
- "Every higher tier a new kind of event" (182, in the blueprint): UNCOMMON changes the OBJECT (veins of colour), RARE changes the SPACE (light sweeps across the world), EPIC changes GRAVITY and the CAMERA (it floats; the first camera move), and the DOUBLE changes the RHYTHM (two steps in one beat).
- "I don't like the next : calamity 50% at all, why should it tell?" (182): no odds, no "next". The seal COUNT shows the number of chances, never the odds.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171): one pixel size per frame, dark outlines, hue-shifted wax ramps, hard-pixel speed lines, arcs and rings (no anti-aliased shapes), chest 378 px wide (504-568 px at EPIC), never small.
- "it felt nothing like upgrading" (169): each climb swaps the chest to its next rung of the round-2 ladder UNDER a flash or a vein wipe, and the remaining seals re-colour one by one to the reached tier, so the whole object visibly levels up.

## Blueprint ideas used, changed, dropped
- USED: seals as chains + wax seals (BS-182-3 q16), the tap beat (q17), the exhale vs SURGE (q18), the DOUBLE (q19), the longer last seal (q22), U/R/E as colour / light / gravity + camera (q23-25), hit-stop per tier (C1 technique 3), two-tone impact frames that escalate in STYLE (C1 technique 7), speed lines (C1 technique 8), the ratchet (C2 section 0).
- CHANGED: the last seal sits ON THE LOCK (mine, not in the blueprint): the row of seals reads as a countdown to the lock, and breaking it is literally freeing the lid. The impact frames are DARK (navy, purple-black, green-black) with a pale silhouette, never light, so they are not white flashes. The seals' wax colour shows the tier already reached (an honest "the chest got stronger" sign, from C2's hold-colour ladder). UNCOMMON gets no full-screen impact at all (only a 2-frame light silhouette on the chest), so the smallest climb gets the smallest hit.
- CHANGED: the DOUBLE flashes UNCOMMON on the chest only (3 frames), not as a second full-screen frame, to stay under 3 big brightness flips per second.
- DROPPED: the luck counter and the luck stream (a10 owns them; nothing on screen without a reason). The crew face is used only once, at EPIC, as a manga strip of the captain's eyes (from revealkit-art busts), not as a panel at RARE.
- DROPPED: the lid opening and the weapon (a13). My piece ends on "the lid is free".

## Files
`index.html` (the template), `piece.js` (all of it; no new art files: seals, chains, hand, sparks and rings are drawn in code; the busts come from `../../revealkit-art/busts/busts_captain.png`), `film.mp4`, `watch.png`, `strip.png`, `LEARNINGS.md`.
