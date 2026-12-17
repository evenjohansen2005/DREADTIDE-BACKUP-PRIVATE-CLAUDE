# CAST / SAIL: "THE SHIP SAILS THROUGH THEM" (brief 029, toy-maker, 2026-12-14 19:50 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/sail/index.html (server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`).
Files: `index.html`, `art.js` (ship, sea, islands, boats, items, clam, chest, gull, net, icons), `toy.js` (sim, clips from ../../seatoy, drops, roll, boss, raid, HUD; every number in `KN`), `check.js`, `strip.js`, `strips/`.
API: `window.TOY = { pause, advance(ms), speed, state(), words(), textSizes(), targets(), fps(), test: { jump(sec), drop(rar, luck, item), variant() } }`.

## What it is
A 422 x 195 world at whole scales (phone 844 x 390 = 2x). Our ship always sails right (waves, wake, two island layers, a palm island every ~16 s, a chart ribbon with flags). Boats and sea serpents glide in and queue; the hero on the bow cuts the front one. The boss's fortress island grows on the horizon from 0:00 (5 -> 64 px) and its marker slides along the ribbon; the Sea King's crown clock empties by 1:20 while his shadow darkens under the hull.
Every kill: 3 coins fly to the counter. About every 10 s a drop: a clam flies out of the wreck into the near water -> rarity colour (glow + light column, longer and taller the rarer) -> a gull (uncommon/rare) or the net from the yard (epic+) hauls it up -> it opens in the sky (rays; the rarity word for epic+) -> second luck: a neutral 300 ms tell (three pips, a sheen) then SHINY / GOLDEN / GIANT or a few coins -> into the book. MYTHICAL: the world stops in paper and ink, only the pink column and the item in colour.
0:39 a treasure boat; its chest is netted onto the deck: four locks (blue, purple, gold burst; the bone skull holds = near miss), gold beam, the STORM fruit flies into the fruit slot and STORM CALL fires on the next boat. 0:53 strength bars (yours gold, his red, 74%). 0:57 the ship anchors, Brasswick leaps from his island onto a rock; won by the ultimate. 1:09 five server ships sail up in the back lane; 1:20 the King erupts, their heroes leap onto our deck, every tap (theirs and ours) throws a crescent and fills five chain pips; x5 CHAIN = a six-face cut-in, then all strike; a chest for all.

## Numbers (check.js, 844 x 390, real time, 2026-12-14 19:50 UTC)
Kills 93 in 92 s; 1.60 kills/s while farming (0-38 s); 25 skills, 5 ultimate cut-ins. Drops: RARE 7.1 s, UNCOMMON+SHINY 16.2, EPIC+GOLDEN 27.0, MYTHICAL 48.5, LEGENDARY+GIANT 65.2 (boss), RARE+GIANT 74.0, EPIC+SHINY from the raid chest after 89.9.
Roll 38.6 -> open 42.4 -> done 43.9, STORM CALL first used 43.9. Boss 57.5 -> won 64.3. Raid 80.0 -> 2 chains -> won 89.0, chest 89.9. Page errors 0. FPS median 60, min 46.6. Words on screen max 2 sampled (budget 8). Smallest text 28 CSS px (EPIC); digits 20 CSS px tall. Icons 56 CSS px. Clicks: 43 real mouse clicks on 4 skills, book, chest, drop, King: 0 dead (charging skills answer with a no-shake + ring; one King click came after the raid ended: no target).

## Weakest first
1. Clutter at the bow: launched bodies, damage numbers and the reveal share the sky right of the hero; two big numbers can stack (the final chain + ultimate read "50517").
2. The raid deck is a crowd: six stage-size heroes in 170 px; the five ally hulls in the back lane overlap our sail and rail.
3. Taps rarely "fire": the auto-player fires every skill the moment it is ready, so a tap almost always meets a charging icon (answered, but not satisfying).
4. The net and the gull are small at 2x; the drop clam is 16 px.
5. Light hits show no numbers (only kills); the violet variant still reads a little pale.
6. Nothing NEW every second between 41.1 and 43.9 s except the roll ceremony (longest gap 2.75 s).
## Not checked
Sound (existing fishing files at <= 0.35 x 0.5 volume, never heard; plays only after the first tap). Real phones/touch. Runs past one cycle (cycle 2 re-rolls the drops, untested by eye). 1280 x 720 and larger (3x/4x scaling only reasoned).
## Hard to port (COMMON 12)
The mythical paper-and-ink frame needs pre-made silhouette copies of every figure frame used; the growing island = a sheet of ~60 growth sizes; rays, rings, glow discs, the cooldown sweep are drawn per pixel (make sprite sheets); the King is a full-size 300 px rig; >10 animated figures during the raid.
## Repeat
`node docs/redesign/v3/fxkit/pages/fight/lab/cast/sail/check.js` (about 2.5 min) and `.../strip.js [first60|drop|raid|phone]` from the project root.
