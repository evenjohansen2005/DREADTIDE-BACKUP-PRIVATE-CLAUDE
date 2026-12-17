# THE CUTAWAY SHIP (brief 038, idea 1 of brainstorm 24, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/cutaway/index.html (server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`).
Files: `index.html`, `toy.js` (everything; numbers in `KN` at the top, world geometry in the constants under it), `strip.js` (strips), `check.js` (numbers), `shot.js` (dev screenshots into the scratchpad), `strips/`.
Built from `../../cast/deck/toy.js` (the whole fight: farm, four skills, colour-climb drop, 0:40 roll, 0:60 boss, 1:18 Sea King, cut-ins). Figures: PEOPLE (`stage` for the fight, `small` for the crew below deck, the halved boss).

## What it is
The ship drawn as a cross-section like a doll's house. The fight runs on the top deck; boarders wait on the rail of an enemy ship grappled at our bow and leap across. Below the cut hull, lit by lanterns:
- GALLEY: the cook at a stove with a fire and a steaming pot, pans on hooks, a shelf of jars.
- HAMMOCKS: two crew asleep (zzz), the hammocks sway; one is empty.
- THE SHAFT: a ladder from the open hatch down to the hold. EVERY coin of every kill flies to the hatch and drops down the shaft onto the pile; it is counted when it lands.
- BRIG: a beaten boarder sits behind bars from the first frame; after the 0:60 boss, BRASSWICK is in the brig too (his fight-size sprite crammed into the cell, hat cut off by the ceiling).
- GUN ROOM: the gunner beside a bow cannon; during the boss fight it fires out of the bow port at the boss ship (smoke, splinters).
- STORE: barrels, crates, a rat that runs across now and then.
- THE HOLD: the coin pile grows with the coins (6 px at 0 coins, 27 px at 1:00, 35 px at 1:30) and its glow with it; every column drop lands on the pile as its item (gem, cutlass, fruit, compass, skull pearl) with a ring in its rarity colour; a crewman carries crates to the pile.
- Crew cheer in their rooms when an epic or better opens and when the boss falls.
THREE ZOOMS (picture buttons top left, keys 1/2/3, mouse wheel; the camera glides 700 ms, the fight never stops): DECK (the deck toy's close-up, the rooms' ceilings peek at the bottom), SHIP (opens here: the whole cutaway plus the boarders on their rail), SEA (the whole world: both ships, the boss ship on the horizon, the Sea King's shadow under the keel). At 1:18 the camera pulls out to SEA by itself: the Sea King rises from the water beside the bow (the part under the surface seen through the water), the grunt ship sails off, three crew climb out of the hatch and stand BEHIND the hero, small (helpers, not fighters); after the raid the camera goes back to the player's view.
The goal is in the picture: the boss's ship sits on the horizon from frame 1 and sails closer with every kill (no bar); at 0:60 the grunt ship sails off and the boss ship sails in; after the win it tilts and sinks and the next grunt ship comes in. The Sea King clock (his head + 1:18) is the only other top element.

## Numbers (`check.js`, 2026-12-14 20:40 UTC; repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/stage/cutaway/check.js`)
- Cold start, untouched, 92 s real time, 844 x 390: 90 kills (1.47/s), coins 2860, pile 35 px, 8 items on the pile. Drops: uncommon 2, rare 2, epic 1 (shiny), legendary 2 (giant, shiny), MYTHICAL 1. Roll 40.3 s, boss card 62.4 s, boss won 73.3 s, Brasswick in the brig 75.9 s, raid 79.1 s (camera to SEA by itself), 2 crew cut-ins, Sea King down 90.1 s; the raid chest opens at about 92.5 s (just after the window). Page errors 0, engine errors 0. Most words in one frame: 2. Smallest text 16.3 CSS px (damage digits grow when the camera pulls out: size + ceil(3.2 / css-px-per-art-px) - 2).
- fps 844 x 390 (5 s windows), two runs: 36-51 in the first 5 s while about 400 sprites are drawn into the cache, then 56-60, dips to 48-53 at the boss and raid. 1600 x 900, two runs: first run SEA 28 then 42 (still warming), SHIP 58-59, DECK 56-60, raid 60; second run 60 in every view and in the raid. Cost per frame (paused, 30 frames, 1600 x 900): deck 8.9 ms, ship 6.9, sea 5.5, raid 10.4.
- Clicks (real mouse): run 1 0 dead of 54; run 2 1 dead of 56 (a drop tapped in DECK view while still rising: the orb moved away from the click); fixed (a rising orb is also caught where it will hang); run 3 0 dead of 54. Covered: the 3 view buttons in every direction incl. during the raid, 4 skills x 3 in DECK and x 1 in SHIP, a hanging drop in SHIP and DECK, the roll chest x4, skills during the roll, 12+ raid taps, a skill during the raid, the raid chest. Fire on ready (SHIP view): 38-581 ms.

## Where each figure stands (brief 038)
Hero: our deck (the plank floor seen edge-on). Boarders: the enemy ship's deck behind its rail, then our deck. Boss: arrives on his own ship, leaps onto our deck. Cook: galley floor. Sleepers: in hammocks hung from ceiling hooks. Prisoners: brig floor. Gunner: gun-room floor beside the cannon. Carrier: the hold floor. Raid crew: our deck, behind the hero, after climbing out of the hatch. Sea King: in the sea beside the bow. Nobody on water, nobody on an unnamed boat.

## The cheapest-looking thing, and what was done
1. The hammocks were a 1-px rope curve with the sleeper sitting on it (read as a swing): now a cloth bowl that wraps the sleeper's legs, with a light edge and stripes.
2. The light shafts in the deep read as scratch marks: now wide, soft, dithered.
3. The gold glow behind the pile was a dithered RECTANGLE: now a dome shaped to the pile.
4. The brig bars (4 px every 6) hid the prisoners and a quarter-size Brasswick was red mush: thin bars every 9 px, Brasswick at fight size, cropped by the cell.
5. Skill icons in a bottom row covered the hold; on the right they hid the boarders: in SHIP and SEA they are a column on the LEFT, over the open sea behind the stern.
6. The Sea King's underwater tint was a box: now laid over his own pixels only.
Still the cheapest (not fixed): the DECK view's right side, where the leaping boarder and two waiting ones on the enemy rail stack into a crowd of big figures (as in the deck toy); and the enemy ship's hull in SEA view is a flat striped slab.

## Weakest first
1. DECK view crowd on the right (above). SHIP view fixes it by distance, DECK does not.
2. At 16:9 the HUD (made for the phone) is huge: the icon column takes 12% of the width at 1600 x 900.
3. The Sea King is the deck toy's head (150 x 160) seen at SEA distance: it reads, but it is not the intimidating boss the owner asked for (that is another builder's job; this toy only stages where he rises).
4. Screen flashes are a dither pattern over the whole world; in SEA view at 1:1 they read as a mesh for 50-90 ms.
5. The first 10 s run at 36-47 fps while about 400 sprites are drawn into the cache.
6. Rooms are only looked at, not opened: "drawers open by zooming into a room" (brainstorm 24) is not built.

## Hard to port to Roblox
The world is one big canvas seen through a moving camera: in Roblox the same = one Frame of ImageLabels (sky, sea, deep, ship back, sails a/b, ship front, enemy ship a/b, rooms' props) moved and scaled together; the glide is a tween of Position + Size. Everything that moves is a swapped or moved sprite (crew `small` frames, hammocks would need 3 frames of sway, lanterns 2 frames, pile = a few pre-made heights). Hard: the dithered glows/flashes are full-world images with holes (fine as semi-transparent images), the pile is drawn per height (pre-make 8 heights), the Sea King is built pixel by pixel at load and his underwater half uses a dither over his own pixels (pre-make a "wet" copy), the hammock cloth is drawn per frame (make it a sprite), and the paper-and-ink freeze needs ink copies of the ship front and of every visible figure frame. Number of animated figures on screen in SHIP view: about 12 (hero, 3 foes, 6 crew/prisoners, boss), over the ~10 the research named.

## Not checked
Sound by ear (files and volumes only). A real phone (only a 844 x 390 viewport). Runs past 95 s. Whether opening in SHIP (rather than DECK) is right for a stranger: both are one tap apart; a fresh judge should see both stills. Pinch zoom on touch (only wheel, keys and the buttons).
