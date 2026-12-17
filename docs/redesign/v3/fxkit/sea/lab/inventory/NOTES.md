# THE BAG and the cat that eats what is sold (lab notes, 2026-12-14)

Built file: `../../inventory.js` (`window.INVENTORY`). Harness: `real.html` (`?s=empty | many | one | few`, `?wallet=0`).
Pictures: `variants.png` (the sheet), `real.png`, `real_empty.png`, `real_many.png`, `eat_strip.png` (one fish), `sellall_strip.png` (200 fish).
Repeat: `node shot_real.js` (stills + checks), `node strip.js one eat_strip.png`, `node strip.js all sellall_strip.png '?s=many'`,
`node shot_cats.js variants.html variants.png`. The preview server must run on 8765.

## The monster-mouth cat: six designs, judged (variants.png, round 1)
Named faults: (a) scary AND funny, (b) readable at game size, (c) still clearly the same cat, (d) the mouth reads as a mouth you can throw into.
1. CHOMPER (side wedge): d yes, b yes, c yes. a weak: a profile shows one angry eye, half the face is gone, so it is less funny. The tongue hides the lower teeth.
2. FRONT MAW: the mouth IS the face. a yes (the biggest mouth, the cute ears still on top), b yes, c yes (ears, stripes, colours, whiskers), d yes
   (the black throat is an obvious target). PICKED as the open mouth.
3. SNAKE UNHINGE: fails b and c. The head breaks in two, an ear floats off, nobody would say "that is the cat".
4. SHARK GRIN: the funniest face of all (mad white eyes, a wall of teeth), b and c yes. Fails d: it is shut. PICKED as the CHOMP frame of design 2.
5. FLYTRAP SPLIT: fails a and c. Scary only, not a cat, and the mouth reads as two leaves.
6. MIMIC LID: fails c. A box with ears.
THE PICK: 2 opens, 4 bites. One parametric cat (drawCat(pose) in inventory.js) morphs cute -> maw -> shark grin -> cute, so every in-between frame
exists and the head can swell with an overshoot. Round 2 on the sheet shows the ten key poses from the real engine.
Changes after round 2: the monster made bigger (the head covers the body), the tongue drawn over the lower teeth, fewer and shorter teeth in the grin.

## The pop-up: three layouts (variants.png, bottom row; real pages)
- L, cat left with the two SELL buttons at its feet: PICKED. The cat faces the grid like it faces the sea on the pier, it is 376 px tall (the star),
  the buttons sit under the thing they feed, the grid keeps 3 rows of 4.
- R, cat right, buttons under the grid: the cat has its back to nothing and the buttons leave it; the grid loses half a row. No gain.
- T, cat on a stage across the top: the cat can only be 3 px per art pixel (smaller than the fish cards deserve) and the grid drops to 1.5 rows.
(R and T were shot through a lab hook that has been taken out of inventory.js again; `lay_R.png` and `lay_T.png` are what is left of them.)

## The film, judged as strips
Strip 1 (first cut) faults, all fixed in the strips that are here:
- the fish was tiny (the sprite's own pixel size was used, not the asked width): now 150 to 230 px wide, with two ghosts behind it;
- the monster's ears left the top of the screen: head lowered, ears and big-sale scale reduced (at a HUGE sale the ear tips still touch the top);
- "+BELI" was drawn off the top edge: now beside the Beli plate; "CHOMP!" sat on the ears: now beside the head; "burp" was too small;
- the tail in the grin was invisible (same size bug);
- "x0" showed before the first fish landed.
Beats (one fish, 2.8 s): 0 the cat sees it (wide eyes) -> 160 the head swells with an overshoot, bars and dim come in, shake -> 400 the fish is
thrown, tumbles, shrinks into the throat -> 1050 CHOMP: white flash, shake, shark grin, the tail wiggles in the teeth -> 1350 slurp, the head
shrinks, cheeks full -> 1540 GULP: the belly pops out, onSell is called -> 1780 burp: coins and a bone, the coins fly to the Beli plate which counts
up -> 2340 it licks its lips, eyes shut -> 2800 normal again, a little fatter for a few seconds.
SELL ALL: at most 30 fish are drawn, thrown inside 2.5 s, the rest are counted by the "x N" at the mouth. 200 fish: 4.98 s in all.
The ladder: 5+ fish or an Epic = bigger letters, more coins, "BURP!"; 20+ fish or a Mythical = "BUUUURP!!", fanfare, a fatter cat.

## Not judged
As MOTION: only film strips and one real-time run for the end state. Nobody has watched it at 60 frames a second. Sound: never heard (the names
and pitches are guesses). Not on a phone, not by touch, not at another stage scale. Not in Roblox.
