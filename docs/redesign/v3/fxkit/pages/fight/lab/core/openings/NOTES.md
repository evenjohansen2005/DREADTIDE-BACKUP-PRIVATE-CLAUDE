# CORE / OPENINGS: five different first 20 seconds (brief 035, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core/openings/index.html (`?o=1..5` opens one; keys 1-5; clicking the lit number restarts it). Server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`.
Copied from `../../cast/sail/` (sim, clips, reveal, art), then changed after two coordinator notes: (1) the SAIL scene was rejected (enemies on tiny boats read as standing on water), so the scene is now a DECK: everyone stands on our deck; boarders crouch on an enemy ship's rail alongside and leap aboard one at a time; nobody ever stands on a boat or on water. (2) COMMON rule 23: arrow + YOU + ring on the hero for the first 2 s; a hand + TAP on whatever must be tapped; no full-white hit silhouettes (kill flashes are a 55 % white tint; "invert" frames became a pale dither); strips carry no captions.
Files: `index.html` (switcher), `art.js` (deck, back rail, mast with the small sail, enemy ship, barrel), `toy.js` (all knobs in `KN`; openings in `OPF`), `check.js`, `strip.js`, `strips/`.

## The switcher and the shared fight
Five big numbered buttons (phone: numbers over the sky top-left, 50 x 46 CSS px; 1100 px and wider: number + name above the scene). Each opening lasts 20 s, then `toFight()` puts every opening into the SAME fight: boarders, 4 skill buttons with the same cooldowns, a rare drop at 0:27, a glowing (violet) elite at 0:30.5, an epic at 0:35, the island growing on the horizon. A ready skill waits 1.2 s for a tap, then fires itself. One hero, at x 176 of 422 (the same spot in all five).
Sail: 72 x 74 art px = 6.5 % of the screen (rule: at most 1/6). HUD removed: book and its colour grid, chart ribbon, the King's crown clock, strength panel, skill names, drop words, second luck. HUD kept: coin counter (coins fly into it), the skill buttons that are on, the Sea King's red bar in O2 only.

## The five (what each tries to prove; not ranked)
- O1 POWER: three boarders, the hero glows gold; TAP the star: cut-in, one slash, 99999 on all three, a coin storm. Then the gold leaves him and flies to the island on the horizon; the next boarder takes "1", "1", "1"; damage numbers climb back to normal by 0:20. Proves: show the ceiling first, then the climb.
- O2 SEA KING: the Sea King is already over the rail, dark sea, his red bar; TAP the sword: one blow (4785), a notch out of his bar; he roars and dives; HE'LL BE BACK; his dark back keeps surfacing in the sea behind the ship for the rest of the run; the enemy ship sails in. Proves: the chase is shown before the farm.
- O3 THE ROLL: an open barrel glows on the deck; TAP it: the colour climbs white, green, blue, purple, gold (one ding each), LEGENDARY, the storm fruit flies into its slot; the first boarder lands; TAP the slot: STORM CALL kills him. Proves: the first thing you get is a move, and you use it at once.
- O4 SILENCE: dark; only the hero, one enemy and one button; TAP: he falls. Then one piece every ~2 s: the deck (3.5 s), the sea + enemy ship + a boarder (5.0), sailing and the queue (7.5), the sky (9.5), a second button (11.5), the boss island (13.5), buttons 3 and 4 (15.5), the sail (17.5). The counter appears when the first coins reach it. Proves: nothing is shown before it means something.
- O5 SURROUNDED: six boarders leap onto the deck around him and hit him in turn (he flinches, red edges); TAP the star: a spin, all six fly off the deck at once, coins. Proves: one tap turns losing into winning.

## Numbers
See the end of this file (pasted from `check.js`, 844 x 390, real time).

## Weakest first (my view, not checked by a fresh eye)
1. O5: the six boarders stand close to the hero; in the swing frames he is hard to pick out in the crowd (the YOU marker helps only for 2 s).
2. O2: the Sea King is cut by the back rail and half off the right edge; the dive lasts under a second and is easy to miss; the first kill comes late (about 8 s).
3. O1: the "power leaves" beat is a few small gold motes flying to the island: probably unreadable; the joke "1" works only if you saw the 99999.
4. O3: the barrel is small (20 art px); the full-screen gold dither at the top of the climb is harsh in a still.
5. The ultimate's cut-in band (O1, O5, and later in the fight) covers the middle of the screen for 0.4-0.6 s and shows only a face.
6. Launched bodies fly over the skill buttons in the fight.

## Not checked
Sound by ear. Real phones / touch. Anything after 0:40 by eye (the fight keeps going: drops at 47, 59, 71, 83 s). Whether a stranger reads any of it (that is the judges' job).

## Hard to port (COMMON 12)
Rays, rings, glow discs, the cooldown sweep, the dithered danger edge and flashes are per-pixel (make sprite sheets); the boss island growth = a sheet of sizes; the climb column = a few sprite strips; the Sea King is a 300 px rig.

## Repeat
`node docs/redesign/v3/fxkit/pages/fight/lab/core/openings/check.js` (about 6 min) and `.../strip.js [o1 .. o5 phone]` from the project root. Strip frame times (s): o1 0.5 1.4 3.45 4.2 5.7 8.7 13 19; o2 0.5 1.5 3.15 4.2 5.25 6.2 8.6 16; o3 0.5 1.5 3.3 4.6 5.6 6.95 9 16; o4 0.5 1.5 2.75 4.2 6.2 10 14 18.5; o5 0.4 1.5 2.9 3.75 4.5 6 10 16; phone = O1 1.4, O2 6.2, O3 4.6, O4 1.5, O5 1.5, O1 30 (the shared fight). `strips/wide.png` = 1600 x 900.

## Numbers (check.js, 844 x 390, real time, 2026-12-14 ~20:30 UTC)
Seconds from the start of the opening. Untouched (the toy answers its own TAP after 1.8 s): asked / first kill / first reward lands.
- O1 0.61 / 3.33 / 4.13 (coins in the counter). Clicked: 0.61 / 1.78 / 2.58.
- O2 1.01 / 7.26 / 7.79 (coins). Clicked: 1.01 / 5.76 / 6.29.
- O3 0.61 / 7.18 / 5.22 (the move lands in its slot). Clicked: 0.61 / 4.75 / 3.66.
- O4 0.51 / 2.70 / 3.25 (coins; the counter appears with them). Clicked: 0.51 / 1.14 / 1.68.
- O5 1.01 / 3.65 / 4.32 (coins). Clicked: 1.01 / 2.13 / 2.80.
Words per opening (unique, 0-20 s): O1 YOU TAP; O2 YOU TAP HE'LL BE BACK (5); O3 YOU TAP LEGENDARY; O4 YOU TAP; O5 YOU TAP. The shared fight shows none. Smallest text 32 CSS px; smallest digits 20 CSS px tall.
Fight 20-40 s: 1.40 kills/s in all five; drops at ~27.5 s (rare) and ~35.5 s (epic) in all five. FPS median 60, min 59 (O2's first sample read 0 before the fps log filled). Page errors 0, engine errors 0 (untouched and clicked). Real clicks: 23-24 per opening incl. 6 switcher clicks, 0 dead (charging skills answer "deny" with a shake).
1600 x 900: 3x (1266 x 585), switcher above the scene, no overlap, 0 errors. Sail 72 x 74 = 6.5 % of the screen.
