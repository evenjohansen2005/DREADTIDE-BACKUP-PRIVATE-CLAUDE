# S1 BLADES (swarm lane, brief 039, 2026-12-14 20:39 UTC)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/s1-blades/index.html (`?item=keelF` opens one item; PLAY ALL cycles all 22).
Built on the dojo engine (`../../dojo/engine.js` + `clips.js` for BEATS), loaded, never edited. My files: `kit.js` (deck dress, extra weapons, new fx, timeline helper), `blades_a.js`, `blades_b.js` (the 11 skills), `page.js` (switcher), `shoot.js` (strips, sheets, check).
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/s1-blades/shoot.js` (all) or `shoot.js keel needle` / `--sheet` / `--phone` / `--check`.
Outputs: `sheet.png` (22 items at their best frame, 1950 px), `sheet_phone.png` (4 items at 844 x 390), `strips/<id>S.png` and `strips/<id>F.png` (every key frame, real ms).

## What is new under every item
- THE DECK DRESS (kit.js): mast + sail on the left, a moon, a far island, three rail lanterns, an optional ship on the horizon. Skills act on it: lanterns go out, the sail is cut, the moon cracks and falls, the ship sinks. Drawn per palette, so scene recolours keep it.
- Three weapons added at run time to the builder's item table (no builder file touched): `s1rapier`, `s1sickle` (scythe head on a short rope pole), `s1ribbon`.
- 11 skills x 2 forms = 22 items. Full form = the short form + a NEW BEAT (a second move or phase), never a bigger flash.

## Items (idea it tests / what is weak / port)
| # | item | rarity | real ms S / F | the idea it tests | full form's new beat | weak | port (COMMON 12) |
|---|---|---|---|---|---|---|---|
| 1-2 | LANTERN SNUFF (draw-cut) | legendary | 1040 / 1470 | the cut happens in the DARK: lanterns go out one by one (a countable rhythm), one hair line crosses the black, lights on, he is already behind the foe | lights on, the foe still stands; he sheathes, CLICK, the line opens through the foe AND the sail (its lower half drops) | the hero's pale outline in the dark is thin at phone size | easy: black overlay, lantern sprite swap, one line sprite, one outline copy of one hero frame, a second sail sprite |
| 3-4 | SCISSOR SNAP (twin blades) | epic | 950 / 1680 | twin blades as ONE tool: an X of light opens on the foe and snaps shut into one white line | the snap throws him up; the hero vaults over, a vertical pair closes in the air | the open X covers the foe's face for 150 ms; hero and foe still touch at the snap | easy: two blade sprites rotated about one pivot |
| 5-6 | KEEL BREAKER (greatsword) | legendary | 1260 / 2700 | weight: drag (sparks), lift, leap, slam the deck IN FRONT of him; the plank flips up like a catapult and fires him off screen | he comes back down: his shadow grows on the deck, batting stance, home run to the horizon (a twinkle) | the plank is brown on brown, reads only in motion; full form is long (2.7 s) | easy: plank sprite rotated about its end, shadow sprite scaled, gold deck pre-made |
| 7-8 | GULL'S TETHER (chain-sickle) | rare | 1224 / 2164 | a weapon that ties: sickle whirls, orbits him twice, leaves coils on his body, a yank spins him in onto the blade | hammer throw: he swings the bound foe round himself two turns and lets go; the foe crashes on the far side | the chain's hand point is guessed (2-3 px off the hand); in the swing the foe passes over the hero's head | medium: chain = 10-20 link labels per frame; coils = 3 ring sprites |
| 9-10 | NEEDLEPOINT (rapier) | legendary | 1835 / 2665 | a rapier makes POINTS: seven pokes leave seven stars, they join into an anchor constellation and burst | the anchor lifts into the night sky as a star sign; he points up and the whole constellation DROPS ANCHOR onto the foe | seven thrusts reuse two poses; the short form's star points are small | easy: star sprite + 6 stretched 1 px line sprites, night palette |
| 11-12 | BOOMERANG GULLS (thrown blades) | rare | 1435 / 1805 | empty hands are the anticipation: two gull-shaped blades loop out (high and low), cut, hang glinting, cut coming home, CLICK in his hands | they hit the rail lantern instead (it goes out), ricochet into the sky, rain down in an X that pins him, he runs in and rips both out | WEAK: blades are 9 px; the out-pass reads as sparks at phone size | easy: 2 blade sprites on paths, 2 trail dots each |
| 13-14 | STILL WATER (sheath counter) | epic | 1430 / 2180 | the FOE moves first; the hero does nothing (dim, ripples); parry spark, the foe's sword spins into the sky, one low cut | the sword falls back and he CATCHES it: two blades crossed, dash through, X; he tosses the borrowed sword back where its owner stood | the foe keeps his own sword in his sprite while another flies away (no unarmed foe frames) | easy: one flying sword sprite, foe attack frames, overlay |
| 15-16 | MOONWELL (moon-reflecting slash) | MYTHICAL | 1210 / 2700 | cut the reflection, hurt the real thing: he stabs the moon in a deck puddle; a crescent rises through the foe into the sky moon, which cracks | own cut-in (moon over black water); the moon splits, the halves fall, growing, and clap on the foe (9999 count-up); a new moon grows back (the world mends) | the puddle reflection is small (10 x 4 px) before the stab | medium: crescent, two moon halves at 1x/2x, puddle, one pre-made cut-in sheet |
| 17-18 | TREASURE MARK (map route; mine) | common | 910 / 2120 | a pirate map in motion: a dotted red route loops round the foe on the deck, he runs it (dots turn gold), X marks the spot ON the foe | the X slides down to the deck, he stabs it, a treasure chest bursts out under the foe and throws him; coins fly into the counter | the run passes in front of the foe's legs (one crowded frame) | easy: dots, X and chest sprites; coins = label pool on tweened arcs |
| 19-20 | TIDE RIBBON (whip-sword; mine) | epic | 1316 / 1916 | the sword comes apart: a ribbon of plates snakes out in a travelling wave, wraps him three times and SNAPS back, sparks along every wrap | a huge ring over his head, then one straight line from the sky through the foe; deck cracks, a water column | the hero holds no hilt while the ribbon is out (empty fist) | medium: 20-30 plate labels for one effect |
| 21-22 | RETURN TO SENDER (cannonball riposte; mine) | rare | 1500 / 2708 | the world shoots first: a ship on the horizon fires, he bats the red-hot ball back, PING, through the foe, the ship explodes | the ship breaks in two and sinks; its loot arcs back across the sea onto the deck and into the counter | WEAK: the full form's coin flight is many tiny dots and 1.2 s of idle hero; the ball is 4-8 px | easy: ship = 3 sprites lowered behind the sea strip, ball 1x/2x, coin pool |

## Weakest (my own look at the enlarged sheet; not a ranking of winners)
1. RETURN TO SENDER FULL: the coin flight is small dots and the hero just stands for over a second; the payoff is the explosion, not the loot.
2. BOOMERANG GULLS (short): the blades are tiny, the first pass is unreadable at phone size; only the hang at the far end reads.
3. NEEDLEPOINT (short): seven star points on a dark foe are small until they join; the full form (the anchor in the sky dropping) is the item.
Also: SCISSOR SNAP and STILL WATER still have a frame where hero and foe touch; the camera 2x on the epics crops figures for 110 ms (dojo rule 7 applied: numbers wait 130 ms).

## Numbers (2026-12-14 20:39 UTC)
- check (shoot.js --check): all 22 items cycled live at 1x at 1600 x 900: page errors 0, PEOPLE errors 0, fps 61 (58.5 on the first run).
- real lengths: shorts 910-1835 ms (median ~1300), fulls 1470-2708 ms.

## Not checked
Sound (none); 1280 x 720 inside the real shell; how they read next to the farm loop at 2 kills/s; a second judge (I wrote them); Roblox port (only estimated); the shake reduce option.
