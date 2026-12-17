# THE GOAL: a clean HUD with a visible goal, four variants (brief 046, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core/goal/index.html  (bar on top: 1 2 3 4 switch the goal display, MOTION ON/OFF; keys 1-4; `?g=N` picks one, `?bare=1` hides the bar, `?motion=still`).
Files: `toy.js` (copy of ../../stage/director/toy.js, changed), `icons.js` (copy of ../../../../lab/icons/chunky/icons.js, the CHUNKY icons), `check.js`, `strip.js`, `shot.js` / `dev.js` (dev screenshots), `strips/`.

## What changed from the director's staging
- Removed from the play screen: the MOTION box (reduce motion is now a button in the bar above the game, plus `?motion=` and the system setting), the colour grid (book), the timer with the creature head, the old voyage bar, the Sea King raid (the run stops after the boss: mode `done`, victory pose).
- THE GOAL as a rule: each enemy ship alongside has a crew of 6 (`KN.crew`). Beating the last one: our cannon flashes, the ship catches fire (burning sail), tilts by the stern and goes under behind our rail (one drawing of the ship turned and dropped; our deck does the clipping), a splash, then the next ship slides in (`KN.nextShip` 1.25 s). Ship 10 is the boss's ship (the whip-pan, VS card and boss fight of the director toy); beating him sinks it = the last step. Boss now comes from the goal, not a clock.
- Skills: the CHUNKY icons (fist, sword, fruit, ultimate; the rolled fruit is the same icon recoloured gold/sky) in framed 28 px buttons with a lip. READY = colour + gold rim + a ring when it turns ready; COOLING = grey icon under a dark wedge with a light edge sweeping clockwise; pressed = face drops onto the lip. The FIRST time each is ready: white hand + TAP + blinking gold corners, one skill at a time, and it waits 3.6 s (`KN.firstGrace`) before auto takes it.
- Hero: YOU + gold arrow for the first 2 s, then blinks out. Shadows (flat dark pools) under hero and boarders; no rings at the feet.
- Drops: the opened item now flies ONTO the hero (a ring of its colour), not into a book. Coins still fly from bodies to the counter.
- White silhouettes gone: kill flash is a 25% white tint, the boss's 'defeated' starts at tick 2 (ticks 0-1 are full white).
- Our mast moved 26 px left so the horizon between mast and hero is open (needed by G2).

## The four goal displays (all react on the frame a ship sinks: `S.sunk`, `S.sinkT`)
- G1 THE FLEET: a plate at the top with 9 small brig pictures and HIS bigger ship (red sails, skull, black flag) at the end. The one alongside is lit (cream sail, gold glow, bob); when its crew is beaten its picture tilts, burns and sinks below the plate's water line, leaving a ripple; the next one pops. The boss gets a red frame when he is alongside and sinks too.
- G2 THE HORIZON: no HUD at all. HIS ship (red sails, skull, red flag, lit gunports, red glow on the water) sits on the horizon between our mast and the hero and grows with every ship sunk (36 to 84 px long), surging with a bow wave; the ships still to come wait in a fog bank on the left horizon, nearest on the right, and the row shortens each step.
- G3 THE NUMBER: "SHIP 3/10" (the /10 red) with the chunky BOSS face after the 10, and "BOSS IN 7" under it. The number flips (old up, new drops in), the plate flashes gold. During the boss: "10/10"; after: gold, the face crossed out.
- G4 THE CHART: a rolled parchment along the top: home port, 9 islands, a red X and skull at the end; your little blue ship sails island to island along a dotted route that turns solid red behind it; beaten islands get a red X stamped on.

## Numbers (`node .../core/goal/check.js`, 2026-12-14)
- Cold 844 x 390, untouched, 95 s real: 54 kills, ships sunk at 3.8 / 9.6 / 15.3 / 21.8 / 27.4 / 35.0 / 40.9 / 49.0 / 55.5 s, roll 40.9 s, VS 57.0 s, boss sunk 69.9 s, done 72.5 s, raid never. fps per 5 s 43, 52, then 53-60 (first 10 s were shared with the clicks run). Page errors 0, engine errors 0. Words max 2 (G1 run). G3 shows SHIP + BOSS IN n (4 counted words incl. the number) plus TAP at most; not measured in a cold run. Smallest text 20.1 CSS px.
- Clicks (real mouse, 844 x 390 with the bar): 0 dead of 31 (goal buttons x8, motion x2, skills x12, a hanging drop, roll chest x4, fire-on-ready x4). Fire on ready: style 128 ms, weapon 632 ms, fruit 571 ms; ult logged a fire (queued) but no swing within 1.5 s (the click fell between two ships: nothing to hit).
- 1600 x 900, 30 s: fps 36 (warm-up), then 60. Smallest text 46.5 CSS px.

## Strips (no captions): `strips/g1.png`..`g4.png` (0:01 YOU, first TAP, ship 4 sinking +0.4 s, next ship in +1.9 s, boss alongside, his ship sinking), `still_g1..4.png` (1600 x 900, ship 5 sinking), `phone.png` (the four at 844 x 390, 2 x 2).

## Weakest first (my look, enlarged)
1. G1: sunk ships leave only a ripple, so by ship 6 the left half of the plate is empty dark; a stranger may read it as a short row, not "five gone".
2. G2 at 16:9: his ship sits behind our mast and the furled sail; small at the start (36 px) and partly covered until about ship 4. The fog queue is on the LEFT, not literally behind the ship alongside (that part of the horizon is hidden by the ship, its sail and the waiting boarders).
3. The first ship sinks at 3.8 s, on top of the YOU marker and the first TAP: three ideas in four seconds.
4. Dying boarders still look a little pale (the hit tint); inherited damage numbers (9999, 777) still pile up mid-screen.
5. Fleet ship pictures are 19 px: they read as ships enlarged, at phone size they are small.

## Hard to port to Roblox
Ship pictures, the chunky icons (and their grey copies), the parchment, the far boss (pre-made at a few sizes) are images: fine. The sinking ship is one image rotated and moved: fine. The cooldown wedge is per-pixel here (radial strip or rotating half-masks there). The fog bank and burning sail are per-pixel dithers: pre-made frames.

## Not checked
Sound by ear, a real phone, fresh judges, whether a child reads the parchment as "the way to the boss", runs past 95 s, G2 with reduce motion on.
