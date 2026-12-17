# b02 LEGENDARY (focus FREE, rule 6: the sky): "THE SKY ANSWERS"
Army round 2, soldier b02, Opus 5.5. Written 2026-12-16 18:41 UTC.
Files: `index.html`, `piece.js` (all art is procedural, plus the shared r2a rung 4 and rung 5 chests; no new PNGs), `film.mp4` (10.57 s, 30 fps), `watch.png` (every 250 ms), `strip.png` (36 frames around the crowning, 6.55-7.72 s).
Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b02/index.html

## The idea in one line
LEGENDARY is the first tier where **the sky answers you**. The chest fires ONE gold signal flare up into the dusk. The camera follows it up into the clouds. The clouds glow from inside, tear open and burst, and **heaven's own ship**, a golden galleon with cream sails, sails out of the sun. It answers the one flare with a three-shot salute (three bursts), lowers a crown on its anchor chain, and the camera follows the crown back DOWN to the deck. The ship lets go and leaves, the crown drops onto the chest, the chest becomes LEGENDARY, and the crew cheer while the ship sails away small into the light.
b01 takes the chest UP to heaven (a09 + a08). Mine brings heaven DOWN to the ship. The place is still the sky (rule 6), but the event is a different KIND: a guest from the sky that gives, not a climb that takes. The guest is a pirate ship, so it is this game's heaven (a09 asked for "a celestial ship in the sky").

## Beat sheet (ms in film.mp4)
| ms | beat |
|---|---|
| 0-950 | Dusk deck, EPIC chest (r2a rung 4, 232 px tall), crew silhouettes. Purple EPIC motes rise; from 250 ms the lid seam leaks gold and the chest trembles. |
| 950 | THE FLARE: the chest squashes 2 px and fires one gold flare (a 6 px head, a cross glint and a sparkling trail). The purple motes die with it (the new tier ends the old tier's symbol). |
| 1000-1950 | TILT UP 124 art px (496 screen px), ease in-out, following the flare into the dusk cloud ceiling. One continuous move. |
| 1980-2470 | The flare enters the clouds. The ceiling glows from INSIDE in lumpy gold-rose shapes and pulses twice (2230 and 2390 ms, a heartbeat). Heaven is already visible through the little hole. |
| 2470-2600 | PINCH: the hole shrinks to 2 px (an intake of breath). |
| 2600-3200 | THE SKY OPENS in two stages: the tear (a gold-and-cream-rimmed rip, 0 to 32 px in 220 ms), then the burst (to 360 px, ease in-out). A ring of torn puffs with gold rims rides the edge. Heaven: banded sky from rose to gold, a sun with a 4-ring halo and 14 turning rays, far cloud islands at 0.7 parallax and a near cloud floor. The sun's beam falls on the chest from 2720 ms. |
| 2770-3770 | THE GALLEON sails in from the right and heaves to in front of the sun (168x118 art = 672x472 screen). Dark-wood hull with gold trim, glowing gun ports and stern windows; six bellied cream sails with a gold sun emblem; gold pennants waving in 2 frames. **The dominant picture.** |
| 3870 / 4220 / 4470 | THE SALUTE: three shots, faster each time. A muzzle flash, smoke, a shell trail, then a gold starburst (12 streaks expanding, then falling and flickering out), radius 44, 48 and 62 px. The last one is biggest, over the main mast. |
| 4720-6220 | THE CROWN comes down on the anchor chain from under the keel. From 5020 ms the camera tilts DOWN with it (one continuous move); the ship and the cloud floor slide up and out; the deck is now in golden light. |
| 6220-7020 | The crown hovers over the chest in the sun's beam, glinting. 6620: the chain lets go and is pulled up (the ship leaves). The crown hangs alone in the light for 400 ms. |
| 7020-7160 | DROP: the last 16 px, ease-in, 140 ms. The contact frame is the beat. |
| 7160-7227 | IMPACT: 1 frame of a gold field with dark rays and a black chest silhouette, then 1 frame of a dark field with a cream silhouette. Shake 5 art px. |
| 7227 | LEGENDARY: r2a rung 5 (with its baked gold rays) plus the SAME crown sprite, seated. The crew cheer (2 frames, 220 ms), sparks burst outward, soft rays from above, light motes fall. |
| 7230-7390 | The word LEGENDARY falls in (160 ms, ease-in), squashes, settles and shines every 2.2 s. It is baked at art resolution (one pixel size). |
| 7370-8170 | The beam pulls up and out (heaven closes its light). The cloud floor parts sideways from 7470 ms. |
| 7670-10070 | THE GUEST LEAVES ON SCREEN: the galleon, small and backlit, rises out of the clouds at the right and sails off into the light. |
| 10220-10570 | 4 hard steps to black (loop). |

## His words it serves
- "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171): the camera moves are continuous tilts, the dominant picture is a composed frame (sun, ship, beam, cloud floor), and every shot is on one 320x180 canvas at 4x.
- "legendary and mythical feels somewhat the same, if the higher tiers can get even crazier animation" (182): LEGENDARY is no longer a coloured ray burst. It is a story with a guest and a gift.
- "why did it upgrade, it felt nothing like upgrading?" (169): the upgrade has a visible CAUSE and a visible GIVER. The chest calls, the sky answers, the crown is handed down on a chain, and the crown landing IS the upgrade.
- "why the kraken tentacle is there at all times" (182) + round-2 lesson 10: the ship enters when it acts (after the opening) and leaves on screen (the chain is pulled up, then the small ship sails into the light).
- "Its INSANELY fast I cant even process" (169): each beat gets its own time. The tear takes 220 ms before the 440 ms burst; the crown hovers 800 ms before it drops.

## Round-1 and blueprint ideas: used, changed, dropped
- USED from a09: going up = a new place (rule 6); the crown float-hover-drop; the 2-frame two-tone impact; the golden world after. Credit: a09's numbers (ease-in contact, 2 impact frames).
- USED from a08: the baked pixel word with a hue-shifted ramp, an under-edge and a shine band; "light as hard bands, never a flood". Credit: a08's bakeWord idea (my own code).
- CHANGED: a09 sends the chest up and a08 fills the frame with a sunburst. Here the sky comes DOWN. The sunburst survives only as the sun's halo and rays behind the ship.
- USED round-2 lessons 2 (chest 300 px at the climax), 3 (one pixel size: everything is on `STAGE.shot(4)`), 4 (match-cut: the flare becomes the hole, the hole becomes the sun, the sun's light becomes the beam on the chest), 5 (EPIC's purple motes die at the flare), 8 (both camera moves are one continuous tilt), 10 (the guest exits on screen) and 11 (one crown sprite from the ship's chain to the seated chest).
- DROPPED: coin rain and comic crew panels (b01 owns them; one dominant picture plus 3 supporting beats).
- NOT USED: the shared revealkit art (the busts were tempting for a reaction shot, but they would be a 4th supporting beat).

## Honesty and size
- HONESTY CHECK: this piece has NO outcome branch. It is the LEGENDARY set piece after LEGENDARY is decided, and it shows no number. The flare is fired only on a real LEGENDARY, so it is a true promise. Note for the climb: if the flare is ever used as a hint, it must fire on EVERY path that reaches LEGENDARY, and nothing like it may appear on a path that stops at EPIC.
- SIZE CHECK: at the climax (8.0 s) the chest plus its crown is 300 px tall of 720 (art rows 95-170 at 4x). With rung 5's rays it is 352 px. Rung 4 before the crown is 232 px.
- Brightness flips: the impact (3 flips in 67 ms at 7160-7227) is the only big cluster. The opening is a 600 ms growth, not a flip.
- motionlint: one still run (167-633 ms, the establishing shot; the purple motes are too small to count). The "cuts" at 1367-1500 and 5633-5700 are the two tilts at peak speed (about 6 art px per frame); there is no cut in the film.
