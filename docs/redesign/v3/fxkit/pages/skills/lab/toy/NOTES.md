# SKILLS TOY: the training mat before the mirror (brief 016, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/skills/lab/toy/index.html (`?v=A|B|C`, `?sil=dark|ghost`, `?auto=0`). Keys: A/B/C, S (silhouette kind), 1-5 play a slot, M = master the slot that is playing, U = unlock the master. Clickable lab switch top right.
Files: `index.html`, `toy.js` (everything; knobs at the top), `strip.js` (proof), `strips/`.
`window.TOY = { variant(n, sil), sil(s), play(slot 0-4), master(slot), unlockMaster(), auto(on), state, set(), seek(), keys(), info(), rects() }`.

## What it is
A world of 424 x 212 art px at 3x. Night deck, a red training mat, a big standing mirror, the hero, a straw dummy. The mirror shows the whole action layer again, 24 px higher, under a glass checker.
FOUR SLOTS (style = fist, weapon = cutlass, fruit = tide fruit, ultimate = the same fruit glowing). Each slot is a picture: the hero (shrunk 2x) in the current evolution's final pose, with the skill's mark, and the source icon on a round badge at its corner. Touch = the clip plays at once on the dummy (and in the mirror). Names appear only as a shout.
MASTERY: three pips under each slot. Earned = a moving thumbnail (hero shrunk 3x cycling the evolution's poses); the next = its final pose as a silhouette (dark shape or ghost outline); later = an empty cell. `TOY.master(slot)` steps up: the pip flashes white for one frame, a ring, the thumbnail pops in at 2x then 1x, and the new evolution plays.
| slot | base | evo 1 | evo 2 | evo 3 (new final frame) |
|---|---|---|---|---|
| style (green wind) | GALE STEP: 2 swings + thrust | GALE RISE: 3 + uppercut jump | GALE FALL: 4 + leap and downslash, ground ring | GALE STORM: 5 with after-images + downslash + wind tornado, victory |
| weapon (cyan) | SEA CUT: dash-through, held beat, cut | CROSS CUT: two passes, two lines cut at once | TRIPLE CUT: third pass from the air | SPLIT CUT: + giant crescent, the dummy's top half slides off and pops back |
| fruit (tide) | TIDE SHOT: step back, gather, water ball, geyser | TIDE VOLLEY: three balls | TWIN GEYSER: three geysers, the hero rides a small one | GREAT WAVE: a wall of water sweeps the deck |
| ultimate (gold) | TIDE BREAKER: cut-in, 5 hits, 9999 | 7 hits, a thrust finish, 19999 | 9 hits, downslash from high, 49999 | 12 hits, the great wave, 99999 |
MASTER SLOT: a fifth plate in chains (an X of chains and a lock) showing the fruit and cutlass icons, each with a 3-segment mastery bar. `TOY.unlockMaster()`: the bars fill (if needed), the chains rattle and burst (links fly, pink flash), then MAELSTROM EDGE plays once big: the screen goes black with pink cracks running out of the slot, its own cut-in (the screen splits pink/blue, the fruit and the cutlass slam together into one emblem, hero face, shout), the sky is rewritten (crimson sky, a pink whirlpool, and the mirror shows the other world), 8 cuts round a spinning vortex, a pink-cyan column, a downslash, a pink inverted frame, 999999, a pink wave. Afterwards the slot stays alive (pulsing pink border, rippling rings, the hero in the master pose).
Variants: A = slots in a row under the mirror; B = slots hung on the mirror frame like trophies, the master as the crest on top; C = four practice dummies each wearing its source icon, pips on the mat below, the master dummy wrapped in chains at the end and its needs plate hung on the mirror's corner. The hero hops to the touched dummy (160 ms) and stays there.
It plays itself after 5 s idle: each slot, then mastery steps, then the unlock, in about 60 s.

## Measured (strip.js, 2026-12-14)
Page errors none, PEOPLE errors none, 62 fps headless. Touch to first drawn frame: 5 to 13 ms (A), 5 to 12 (B), 6 to 12 (C) (one animation frame; the hop in C starts on it). Words on screen: at most 2 (a shout) plus the lab switch letters. Figures animating at once (hero + dummies, both doubled by the mirror, + moving thumbnails): A and B 8 while playing, 11 with the master slot alive; C 16 to 19 (five dummies, mostly still, each also in the mirror). Clip lengths (real ms): weapon 1035 / 1290 / 1545 / 2045; style 1165 to 2485; fruit 1330 to 2110; ultimate 2110 to 3060; master 3414.
Stranger test (a fresh Claude, `strips/page_A.png` only): "Slot 1 (fist): your bare hands, so unarmed melee. Slot 2 (sword): the cutlass, so weapon skills. Slot 3 (blue orb): an orb or fruit-style power. Slot 4 (glowing orb): a stronger, awakened version of that orb. ... Slot 5: a locked combo skill, chained shut. It shows the orb and the sword, with progress bars that look like orb mastery filled and sword mastery partly filled." It called the pips "moves", not growth stages.

## Weakest first
1. Evolutions of one slot look alike in still frames (`strips/evolve.png`): the extra passes are quick and the hit frames match; the growth reads mostly through the bigger number and the final frame. Each evolution needs one LOOK change that holds (a colour step, a bigger arc, a trail that stays), not just more hits.
2. The fruit reads as "a blue orb" (stranger): the leaf is 3 px. It needs a fruit shape a child knows (a bite, a stem, a big leaf, the swirl drawn bigger).
3. Pips read as "moves", not "this skill grown". The silhouette of a final pose does not say "the same move, later". Idea: a thin line from the slot through its pips, or the pip thumbnail showing the slot's mark getting bigger.
4. Variant C is crowded: 5 dummies x 2 with the mirror = 16 to 19 figures (over the ~10 rule), dashes run through other dummies, the master dummy at the right edge pushes the fusion's rings and number to the edge.
5. The mirror reflection is the action shifted up, not a true reflection (fronts, not backs, no scale); it reads as "a second, ghost hero" at rest. It doubles every figure on screen.
6. Shrunk thumbnails (2x and 3x block shrink of the stage sprite) are mushy; a hand-made small sheet per final pose would be crisp.
7. The master cut-in's first 150 ms is a plain ink band before the halves slide in; the whirlpool sky outside the mirror is half hidden in A and C.
8. Sound not heard (headless): existing files at 0.25 (s_hit, s_crit, s_levelup, s_shatter, s_roar, s_rise, s_open, s_tap). Not checked on a phone, not checked against the dojo winners (not read, per brief).

## Hard to port to Roblox
- The reflection: a second copy of every figure and effect, clipped to the glass, under a checker. In Roblox: a second ImageLabel per figure inside a ClipsDescendants frame; doubles the figure count.
- Ghost after-images, outline flicker, the white hit flash, the soaked tint and the all-ink inverted frame are made at runtime here (fills/dither of the sprite). They need pre-made white, ink, blue-tint and ghost copies of each frame used.
- The split dummy is two canvas clips along a slanted line: needs two pre-cut halves.
- Shrunk thumbnails are made by code: need a small sprite sheet per final pose.
- Effects drawn per pixel (arcs, rings, wave, vortex, whirlpool sky, cracks) must become sprite-sheet animations; the wave and the whirlpool are big (full width) and would need several sheets or tiled frames.
- Rotation of the dummy and of chain links is fine (Rotation); the dim is a fade (fine).

## How to repeat
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &)
cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/skills/lab/toy/strip.js
```
Writes `strips/page_A.png`, `page_B.png`, `page_C.png`, `page_A_ghost.png`, `evolve.png` (weapon slot, base + 3 evolutions, 6 key frames each), `evolve_all.png` (other slots, base and top), `master.png` (locked, unlock, fusion, alive) and prints the numbers above.
