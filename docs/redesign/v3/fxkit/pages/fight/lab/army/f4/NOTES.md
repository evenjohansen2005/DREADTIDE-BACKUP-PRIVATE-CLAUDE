# f4 THE HUD PLAYS ALONG (flow builder f4, Opus 5.5, 2026-12-16 18:58-20:05 UTC)

One continuous film (60.5 s, 1280x720, `film.mp4`; playable `index.html`) from the REAL fight to the chest and back to the REAL fight.
My free focus: the HUD is not just removed, it is part of the cinematic. Path: a DIAMOND chest climbing to LEGENDARY. Weapon: THE NOONBLADE (army/w2, the lead's pick, 19:08).

His words it answers: 186 ("from the regular game to this with all the buttons and stuff 1:1 ... They should dissapear during cinematic"), 188 ("what happened to like the BIG luck that was in the middle"), 189 ("I didn't really have time to process okay I killed a boss, okay I get a reward"), 190 (LUCK = how lucky you are, it rises with every stage; the final luck is the 1 in N; the grade is separate).

## Beat sheet (film.mp4 times)
| s | beat | what the HUD does |
|---|---|---|
| 0.0-2.0 | THE REAL FIGHT, 1:1: the Warden's last stage, BREAK!, the WEAPON card fires KEEL BREAKER (all real frames) | the real HUD, frame by frame |
| 2.0-4.2 | SLOW MOTION: the finisher (902) at 110 ms per captured frame | real |
| 4.2-4.7 | THE KILL: the real death flash, a 400 ms hit-stop on the slash | the stage bar drains, the last skull cracks (2 steps), all three skulls fall off the plate |
| 4.9-6.5 | the boss falls apart (real frames); the crew cheers ("!" marks hop over the real sprites) | the plate flips to BOSS DEFEATED, then drops to the centre at 2x (one whole step) |
| 6.5-8.2 | VICTORY | SEA 1 CLEARED is stamped on the plate; the real gold counter ticks 366 -> 556 as the boss's coins arc into it; the LV chip's XP bar fills 0 -> 80/96, "+80 XP" |
| 8.4-10.0 | REWARD!: overcast and snow wipe in from the left (b15's DIAMOND weather; the plate is the real SEA 2 deck, captured), a frost line spreads | the plate comes back BIG reading REWARD!, then returns to its slot |
| 10.1-12.1 | THE CHEST AS ITS OWN EVENT: close shot (5 px), 11 ice spikes grow, lean in, FUSE (2 impact frames), the DIAMOND chest (295 px) | the HUD is still up; the plate names it DIAMOND CHEST |
| 12.4-14.9 | LUCK x11 (the chest type's own luck, 190) | the DMG/S chip flips to LUCK, LEAPS to the centre, becomes the big counter (b12 kit), the tag "x11 DIAMOND CHEST" slams in from the chest, the reels lock, pop, it flies back to its dock |
| 15.2-16.5 | CLAIM | the FIGHT tab flips into CLAIM (a little chest icon), bobs and rings; the hand taps it at 16.47 (in AUTO it would open itself after a 3 s ring) |
| 16.5-17.6 | THE HUD LEAVES | a shockwave from the chest reaches each piece in turn: the dock sinks into the planks (dust), the top row hops and flies up, gold slides right, HP/crew/LV slide left, the four skill cards FLIP OVER (their backs: navy + gold star) and drop; only LUCK stays and grows to 2x (its job) |
| 18.0-32.3 | THE SEALS (b11): five seals, the hand taps each; UNCOMMON 19.1 (the ice skin shatters, frost stays on the chest), a SIGH 21.0, RARE 22.7, EPIC 26.5 (b10: the chest floats 22 px, debris floats, hangs, SLAMS 27.8 under 2 impact frames, punch 5 -> 6 px, ring, EPIC falls in), the gold seal strains 760 ms and LEGENDARY answers 32.3 (gold light from the lock gem) | LUCK's big moments after each paid step: RARE x1.18 -> x13 (23.3-25.6), EPIC x1.89 -> x24 (28.8-31.0) |
| 32.5-34.0 | the reaction | the LV chip slides back in, then zooms 1x -> 2x -> 4x into the portrait: the cut lands on the captain's face |
| 34.0-35.3 | the captain's face (5 px), purple speed lines turn gold at 35.1 | |
| 35.3-40.5 | the SUNBURST (a08): the lines become the rays, the LEGENDARY chest lands (352 px), the frost burns off as steam, coin rain, LEGENDARY slams in letter by letter | the four skill cards fly back in, flipping, as the crew's comic panels (captain, Wren, Brakka, Tide; two beats of acting each); LUCK's last big moment: LEGENDARY x3.70 -> x90 (37.5-39.8) |
| 40.5-55.7 | THE WEAPON (b13 structure via w2, weapon.js): knocks, the blast (41.6), the silhouette rises, ignites, the Noonblade falls into his fist (45.8), THE TEMPER F -> A (stops at A, honest), the card: POWER 1,540, +148% vs yours, "1 in 90" rolling up = YOUR LUCK x90, EQUIP NOW / COLLECT | |
| 55.7 | the hand taps EQUIP NOW | |
| 55.9-58.0 | BACK IN THE REAL GAME (real frames: SEA 2, wave 6, the captain holds the Noonblade and fights with it) | every piece returns: the dock rises out of the planks, HP/crew/LV slide in, the top row drops in with a bounce, the plate reads SEA 2 WAVE 6, LUCK x90 flips back into DMG/S, STYLE/FRUIT/ULTIMATE come up as the crew's faces and turn back into skills, the WEAPON card appears big (2x) at the centre showing the captain's face, turns into the NOONBLADE, drops into its slot and the game's own NEW tag stamps on |
| 58.0-60.5 | the live HUD and the live game continue | real |

Total 60.5 s. From the kill (4.2) to the end card (54.2) = 50 s: over the 30-40 s guide. The extra 10-15 s are the beats he asked for after the first round (the kill, the victory, the claim, four big luck moments).

## The real game in this film (1:1)
- `cap.js` films the REAL fight page (slice2, never edited) in stepped game time: `SLICE.pause(true)` + `SLICE.test.adv(50)`; per frame the world canvas (`#fight`.toDataURL) and the HUD layer alone (a transparent screenshot with the world hidden). The Warden is fought to his NATURAL death (no forced kill); the last 60 frames before it are A, the 22 after are K. Then the Noonblade is put in his hand and SEA 2 wave 6 starts (C, 100 frames). `plates.js` films the empty deck (sea 1, sea 2). All stored as lossless WebP in `cap/`.
- (`SLICE.test.hold` was tried first and was wrong: it stops moves from starting, so the boss only roared. `pause` freezes the clock but lets `adv` play everything.)
- THE NOONBLADE in the real game: wpn.js asks M4 to rasterise the held weapon; `cap.js` tells the page (at runtime only, no file changed) to rasterise the Noonblade sprite (art/noonblade.png, rotated about its grip) for that one weapon, names it NOONBLADE, and calls the game's own `setWeapon` through a stand-in plunder plug-in. So the return is the real game holding the Noonblade, its WEAPON card shows it and the game's own NEW tag. Caveat: the card's attack clip is still the Lighthouse Lance's (a beam, seen at 59 s): the Noonblade has no clip yet.
- Numbers are the real ones: gold 366 before the kill and 556 after the boss's coins (the counter), XP 0/96 -> 80/96, HP 427/1100 (LAST STAND), SEA 2 wave 6.
- "SEA 1 CLEARED", not "SEA 2 CLEARED": the Warden is wave 5 of SEA 1 in this capture; the return is SEA 2.

## Pieces used, and what I fixed
- b15 (DIAMOND arrival): the weather wipe from the left, the 11 ice spikes, the fuse, the skin `type-diamond.png`. Fixed: the arrival happens on the REAL deck (the captured plate, 5 px crop) instead of the lab deck; the name plate is the HUD's own stage plate.
- b11 (seals): the seal kit mapping, straps, the tap hand, the strain frames, the snap, the sigh. Changed: five seals, one per step; the last is gold wax (the LEGENDARY step); my seals are not crowded the same way but five is still busy (weak).
- b12 (counter): `kit.js` copied unchanged (text raster, clovers, bursts, ring); its slot reels (a reel shows a blur until ITS true digit drops in). Fixed his 188: every rise is a BIG centre moment (~320 px wide for 2 digits, 330 px tall with LUCK and clovers), not a small corner counter.
- b10 (EPIC): float 22 px, floating debris, hang, two impact frames, the 5 -> 6 px punch, the ring, the word falls.
- a08 (LEGENDARY): reaction first, speed lines -> rays match cut, sunburst, coin rain (its coins.png), five-beat word. Fixed a08's weak points: the crew panels have two beats of acting, the chest is 352 px, the panels are the real skill cards.
- b13/w2 (weapon): `weapon.js` is w2's copy of b13 with three changes (LEGENDARY + grade A, the Noonblade from art/, registers as F4WEAPON) plus: YOURS = 620 (b13's 1580 made the Noonblade "-3%" with COLLECT as the main button) and "1 in N" = 90 = the final LUCK (190).
- revealkit-art: busts (captain, wren, brakka, tide), seals.

## LUCK (190), as numbers
DIAMOND x11 at the arrival; COMMON -> UNCOMMON certain (x1, no rise, no moment); RARE /0.85 -> 12.94 (x13); EPIC /0.53 -> 24.4 (x24); LEGENDARY /0.27 -> 90.4 (x90); the end card's "1 in 90". No luck from fighting. The grade (A) does not touch it.
Honesty: the counter changes only AFTER a stage has happened (its big moment follows the snap); no stream into the seals any more (in v1 the stream made luck look like the cause).

## Checks
- HONESTY (honesty.js, honesty.txt): for each of the five seals, the film with the other outcome is pixel-identical (60 fps hashes) from 1.5 s before the tap until the snap; first difference 13 ms after each snap. 5 of 5 PASS.
- SIZE: DIAMOND chest 295 px (59 art px x5), RARE 280, EPIC 348 (x6 after the punch), LEGENDARY 352 (x4, crown to feet); the luck counter 314-347 px wide, 319-339 px tall; the hero (b13/w2) 342 px.
- BRIGHTNESS: at most 3 big flips (>30/255 mean luminance in one frame) in any 1 s window (v2 had 4 at the weapon's blast; v3 cuts to the weapon 1.15 s before it).
- Every shot >= 1.2 s: the shortest is the face (1.35 s). The LV chip's zoom (0.8 s) is a transition inside the close shot.
- One pixel size per shot: the world 2 px, the close 5 px (6 px after EPIC's punch, hidden under the impact frames), the face 5 px, the sunburst 4 px, the hero 6 px. The big luck counter is drawn into the shot's own grid. The HUD pieces are the real UI at its own 1:1 resolution (whole-step 2x for the plate, the card and the chip).
- 0 page errors, 0 failed requests (film.js).

## Versions
- v1 (`versions/v1-*`, 51.4 s): the HUD left the moment the boss died (shockwave from the boss), REWARD! then straight into the chest; the boss's last 2.6 s were a roar (frames filmed with `hold`, nobody moved); luck was a tiny chip that rose with every tap.
- v2 (`versions/v2-*`, 60.2 s): recaptured a natural death; the kill, victory and CLAIM beats (189); luck per 190 with four big centre moments (188).
- v3 (`film.mp4`, `watch.png`, `strip.png` = the kill, 3.8-5.0 s): the weapon cut moved (flips), the end card held 1.5 s before the tap.

## Honest weak points
- 50 s from the kill to the end card; the weapon segment alone is 15 s (b13's pacing) and its noon deck is a different place from the real night deck.
- The big counter sits in front of the chest (dimmed behind it); the counter's leap from the chip is a jump in pixel size (chip 1x/2x -> art 5 px).
- Brakka and Tide are not in the current crew (the real crew is Wren and Sorrel; no Sorrel bust exists).
- The crew's cheer is drawn over the real sprites ("!" marks), not real cheering animation.
- During the close shot with the HUD up, the bottom of the chest's light sits under the cards.
