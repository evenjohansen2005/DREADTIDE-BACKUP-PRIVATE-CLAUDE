# BUTTON TOURNAMENT, family OBJECT (brief 025, seat toy-maker, 2026-12-14)
The offer AUTO FISH (R$ 149, one time) is never a card: it is a THING in the fishing scene that already fishes by itself, with the price on a small
dark plate with rainbow edges. Open http://127.0.0.1:8765/fxkit/pages/lab/buttons3/object/index.html (`?take=N` opens take N). The top bar has take tabs 1 to 7 and RESET (un-buys).
It is a toy: no money, no Roblox calls. In the real game Roblox's own purchase prompt would come between the press and the thank-you.
Files: index.html, object.js (everything; knobs in `K`), strips/strip.js (makes the strips), check.js (real clicks). The scene is my own mock (sunset, cut-away sea, pier,
the hero fishing BY HAND at 12 a minute, catch counter, dock bar). The hero comes from pages/shared/people.js (read only). Nothing outside this folder was touched.

## The seven takes (what each is trying to prove). I do not rank them.
1. REEL, small-medium, bolted to the end of YOUR pier: a brass reel turns by itself, reels a fish up every 1.5 s into its own basket; a rainbow glint runs round the rim.
   Hover: the hero falls ASLEEP (zz) and the reel keeps going, "40 / MIN". Proves: does "it works while you nap" sell?
2. CRATE, medium, right beside you: a crate stencilled AUTO with a stubby rod; the fish heap over its rim keeps growing. Hover: the heap erupts, "YOU 12 / MIN" over the hero vs "40 / MIN".
   Proves: does a visible pile next to my own small bucket make me want it?
3. STONE ROD, medium, on a rock out at sea: a glowing rod stuck in the stone, rainbow light running through the cracks, a light pillar; it bends and flings fish onto the rock.
   The price is a stone tablet at the waterline. Hover: the rod rattles in the stone (wants out), fish circle the rock, "!" over the hero. Proves: does a LEGEND object pull harder than a tool?
4. FISH MACHINE, a third of the screen width, on a raft: chasing marquee AUTO, a wheel of cups scooping fish, a glass tank filling, a dial, a smokestack, a rainbow coin slot.
   Hover: everything speeds up and a Robux coin hovers over the slot. Press: the coin drops, the machine shakes, the marquee turns YOURS!. Proves: does a toy-like machine read as "worth it"?
5. SHIP, whole-screen moment: a ship sails in, the price is painted on a big rainbow-banded sail (AUTO, R$ 149, Robux); its net hauls 5 fish at a time onto the deck.
   Hover: the sail fills with wind, the pennant snaps. Proves: does SIZE alone make him want it? (In a real game this would only come at a natural pause, never on load.)
6. FLOAT, tiny, on the water past the pier: a brass float with a rainbow lamp bites by itself, fish hop onto a little raft. Plate on a stick above it.
   Hover: it hops, ripples, and a dotted rainbow arc points at YOUR line. Proves: does the smallest honest object still get noticed?
7. NIGHT JAR, medium, on your pier: a glass jar holds a night; the moon crosses in 8 s and the jar fills with fish, then dawn. Plate: "ALSO WHILE AWAY".
   Hover: the lid lifts, light and fish spill, "BY MORNING +19,200" (K.auto x 60 x K.awayH). Proves: is "while you are away" the strongest want?
Every take: the press = white pop, gold rings, coins and sparks, "THANK YOU!" lands big, the hero cheers, the rainbow plate flips to a gold YOURS! plate; from 1 s later
the object's catches fly to YOUR counter instead of its own store (strips/buy.png, last column: counter 134 -> 136/139).

## Honesty
Price and the word Robux are on the object at all times before the press. No timers, no scarcity. Before buying, the object's catches go into ITS OWN basket/crate/tank/deck/jar,
never to the player's counter. Numbers are placeholders (K.hand 12/min, K.auto 40/min, 8 h away): if AUTO does not really fish faster than a hand, the "40 / MIN" lines must go.
Gold is used only after the buy (YOURS!) and on CAST; the objects are brass/wood (a material, not the UI gold). There is no free try in this family (none was faked either).

## "Same old card" warnings (mine, honest)
- 6 FLOAT and 3 STONE ROD carry a plate that is really a small card on a stick/tablet; the object is small next to it.
- 1 REEL and 2 CRATE share one idea (a helper on the pier end with a rod) and the same hanging plate; they differ in size and hover, not much in concept.
- 4 MACHINE's front panel with plate, dial and slot is close to a framed card at a glance.
- The hover pull in 2, 4, 6 leans on the text "40 / MIN" more than on a picture.

## Proof (run from "/home/user/Ny mappe")
`node docs/redesign/v3/fxkit/pages/lab/buttons3/object/strips/strip.js` -> strips/before.png (row per take: idle, +1 s, +2 s, hover 1 s in), strips/buy.png
(press +0.05, +0.3, +0.8, +1.5, owned +4.3 s), idle_N.png and hover_N.png at full size. Page errors 0.
`node docs/redesign/v3/fxkit/pages/lab/buttons3/object/check.js` (1600 x 948 window): per take a real click on the tab, a real mouse move onto the object, a real click,
RESET by a real click. Result 2026-12-14: 7 of 7 hover started, bought, reset; 61 fps each (headless Chromium); page errors 0. strips/live_1_after_click.png.
Fixed after looking: reel, crate and jar were tiny at the scene's 2 px grain (now drawn at the hero's 4 px pixel, jar at 3 px); CAST was not gold; the counter icon was
a dot; the jar was a box (now has a neck and shoulders); the float sat under the pier; the machine's hover coin covered "40 / MIN".

## Not checked
Real players or fresh judges (the conductor's job); sound (none); touch; a weak PC; an hour on screen; whether the jar's 3 px pixels clash next to 4 px ones;
the ship's arrival only plays when its tab is chosen (it is not tied to a real pause moment).

## Hard to port to Roblox (COMMON 12)
Reel spokes, the machine wheel and gears are drawn rotated per pixel (make 8 to 12 sprite frames each); the plate's rainbow shine is per pixel (a sprite strip);
the sail's billow shifts each row (pre-draw 4 frames); text outlines need TextStroke; everything else is moves, swaps and fades of sprites.
