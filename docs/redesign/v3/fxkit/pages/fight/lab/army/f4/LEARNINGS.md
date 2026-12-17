# f4 LEARNINGS (the HUD plays along; 2026-12-16)

## What worked
- Filming the real game in stepped time (`SLICE.pause(true)` + `SLICE.test.adv(50)`), world canvas and HUD layer apart. 1:1 for free, and every HUD widget becomes a cuttable sprite (21 boxes; the dock needs the cards and HP cleared out of it).
- A HUD piece with a JOB stays and the rest leave: DMG/S -> LUCK is the strongest idea here. It is already in the player's eye, it already shows a number, and the owner loves the number going up.
- The stage plate as the event's voice: its skulls crack and fall at the kill, it becomes BOSS DEFEATED, gets SEA 1 CLEARED stamped on it, comes back as REWARD!, then names the chest. One object carries five beats.
- The FIGHT tab becoming CLAIM: the tap happens on the real HUD, bottom centre, where the thumb already is.
- Real numbers sell the victory: gold 366 -> 556 and XP 0 -> 80 are what the game really did after this kill.
- Putting the new weapon through the game's own pipeline (a runtime raster swap + setWeapon) gave a 1:1 return with the game's own NEW tag; no file of the game was touched.
- The return as a reverse of the exit, with ONE change landing last (the WEAPON card big at the centre, then into its slot, then NEW stamps). The player sees what changed.

## What failed (and the numbers)
- v1's `SLICE.test.hold(true)` froze moves: 3 s of a roaring boss. `pause` is the right freeze.
- v1 sent the HUD away at the kill and went straight to the chest: he said he had no time to feel "I killed a boss" (189). v2 keeps the HUD through 2.3 s of kill + 1.9 s of victory.
- v1's luck rose on every tap and streamed into the seals: that made luck look like a cause (and a grind). After 190 it rises only after a paid step.
- 4 brightness flips in 1 s where my cut met b13's blast (40.5-41.0 s in v2): cut 1.15 s before a borrowed piece's impact.
- The flow is 60.5 s; the kill-to-card stretch is 50 s. Four 2.3 s luck moments + the claim + the victory cost ~12 s.

## Surprises
- The real game already had most of the parts: the cracked-skull stage pips, a gold coin arc, a NEW tag on the weapon card, a weapon swap API.
- The sea 2 deck is overcast: DIAMOND's weather is the real next sea.

## 3 things the next army should try
1. Make the luck moment shorter for small rises (x11 -> x13 in ~1.2 s: no leap, the reels in the dock at 2x) and full size only for the big ones (x24 -> x90).
2. Put the chest's arrival and the luck x11 in ONE beat (the tag flies out of the forming ice) to win back 2 s.
3. Give the weapon its own clip in the game before the return, so the first swing with it on deck is a Noonblade swing (now it fires the Lance's beam).

## 3 things never to do
1. Never film the real game with `hold`: nothing moves.
2. Never stream luck INTO the seals: luck follows results, it never causes them (190).
3. Never let a piece leave without a direction from a cause (a lazy global fade); and never bring it back without showing what changed.
