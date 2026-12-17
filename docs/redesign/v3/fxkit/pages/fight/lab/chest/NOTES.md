# THE BOSS CHEST: 3 REVEALS (brief 089, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/chest/index.html (desk 1280x720). Bottom bar: A SLAM / B HAUL / C LOCK, the seven rarities, ROLL (sample odds on hover or press). Tap the scene = skip (only once that rarity has been seen). In C, tap the chest to hit the lock; if nobody taps for 2.6 s it cracks by itself (nothing is taken from the player).

## Files
- `index.html`, `chest.js` (everything: timelines, chest pixel art, light, the three styles, stamp, controls, test hooks `window.CHEST`).
- `deck-sky/ship/us/deck.png`: the fight page's own backdrop layers (slice2 `buildBackdrop`, 640x360), grabbed once by running slice2 with a page.route that exposes `BD`; slice2 itself is untouched.
- m4 weapons loaded read-only: `../dojo/engine.js`, `../swarm/m4-weapons/base.js, weapons.js, arts.js`; drawn with `M4.drawW` / `M4.raster` (the stamp clones the def with a bigger `k`, so it is the same pixel grid at a bigger size).
- Captain: `PEOPLE.avatar()`, stage size on the 640 grid shown at 2x = 116 px, always drawn `noWeapon`. His hand: he is drawn with and without his cutlass; the weapon pixels give the grip and the angle.
- `strip-*.png` (7 strips, 16 frames each, 4x4, no captions), `card.png` (START HERE card), `shoot-strips.js`, `shoot-live.js`, `compose-strip.py`.

## How it works
- ONE ladder: COMMON grey, UNCOMMON green, RARE blue, EPIC purple, LEGENDARY gold, MYTHICAL red, CALAMITY white on black. The light starts grey and steps up one rung at a time to the true rarity, never past it.
- Show length to the weapon in hand: 800 / 1000 / 1400 / 2200 / 3200 / 4500 / 6000 ms. Hold (everything still) from EPIC: 350 / 450 / 600 / 900 ms. Screen shake only from LEGENDARY: 3 / 5 / 6 px.
- Scene reactions follow the current rung: gold recolour at LEGENDARY, red sky + lit sea swells + far lightning at MYTHICAL, the paper-and-ink inversion at CALAMITY (edges white, the rest black), colour returns when the weapon leaves the chest, then a pale dawn on the sky and a white ring at his feet. The scene darkens a little as the light grows (one glow, dark around it).
- A SLAM: drops from the sky; landing dust, deck bounce and (LEGENDARY+) shake grow with rarity; the chest jolts on each rung.
- B HAUL: two crew (Brakka, Tide) haul a line over the tackle on the boom; the line and the water glow and climb; in the hold the ripples freeze; it breaks the surface with a splash, swings over the rail, lands, opens.
- C LOCK: the chest lands at arm's length with a big padlock; taps (1 for COMMON/UNCOMMON, 2 for RARE/EPIC, 3 from LEGENDARY) - the captain punches it, the cracks leak the light, each tap steps the light up; the last tap breaks the lock off.
- Weapon pool (random within the rarity): the m4 drawings that are complete as a hand weapon. Left out: lantern, serpent, comet (their heads are drawn by their clips), horizon and frame (not hand weapons). UNCOMMON uses the common weapons with a green band.
- Stamp: band word, the weapon big, name, grade + roll and serial, "sample numbers".

## Check (2026-12-15)
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/chest/shoot-live.js` and `node .../shoot-strips.js <outdir> '[["A",4,11],["A",6,21],["B",4,12],["B",6,24],["C",4,15],["C",6,27],["A",0,5]]'` then `python3 .../compose-strip.py <outdir> A4 out.png`.
- All 21 style x rarity played live: page errors 0, console errors 0, failed requests 0. Measured to the weapon in hand (ms; C includes ~17-50 ms of instant test taps): A 803/994/1395/2211/3212/4512/6010; B 796/987/1405/2192/3212/4512/6008; C 812/1012/1410/2230/3244/4511/5995.
- Skip works only after a rarity was seen. ROLL odds show on hover.
- Worst frame: 50 ms once in A CALAMITY (the ink pass reads the whole canvas each frame); otherwise 17-31 ms in headless.

## Weak (my eye)
- B: the chest is far back and small while under water; the crew read as standing, not hauling.
- C and A look alike in stills except the punches; the lock is still small.
- CALAMITY: the ink beat is the biggest step, but it is one still picture for about 2 s; after colour returns the scene is plainer than MYTHICAL's red.
- The stamp is a framed plate over the enemy ship (brief-mandated content, but it is a rectangle of info).
