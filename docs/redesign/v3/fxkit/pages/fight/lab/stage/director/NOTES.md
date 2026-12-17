# THE DIRECTOR'S CAMERA (brief 038, idea 3 of brainstorm 24, toy-maker, 2026-12-14 20:36 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/director/index.html (`?motion=still` / `?motion=on` force the switch; otherwise it starts from the saved choice, then the system's reduce-motion setting).
Files: `toy.js` (everything; camera knobs in `KN.cam`), `check.js` (numbers), `strip.js` (strips), `shot.js` / `dev.js` (dev screenshots), `strips/`.
Started as a copy of `../../cast/deck/toy.js` (the whole working fight: farm, loot fountain, colour climb, roll, sea boss, Sea King raid). What is new:

## The camera
- Three painted layers, each the world plus margins (72 x 28 art px): FAR (sky, moon, islands, the boss ship on the horizon, the sea), MID (the ship alongside, the Sea King, our deck, every figure and effect), NEAR (front rail, cannon, hanging rope). One camera (centre, zoom, roll) is applied to each layer at its depth (0.3 / 1 / 1.35), so a push makes the rail grow faster than the sea.
- Shots (`camShot`): handheld drift (about 1 px); slight LOW ANGLE (horizon at y 80 of 144, heads against the sky); a lean after dashes; CRIT punch-in 1.2x + 110 ms freeze (every 6th finishing light hit, never during a drop); slow push 1.12x toward a violet ELITE as he steps aboard, held until he falls; small pushes on skills, a harder one on TIDE BREAKER / STORM CALL plus a kick on the finisher; push on rare drops and on the roll chest; WHIP-PAN (58 px in 170 ms, streaks, 950 ms hold) to the boss ship coming alongside, then back for the strength card; 0.95x pull back for the boss, kick when he lands, punch when he falls, push on the victory pose; 0.9x pull back for the Sea King. Zooms do not stack (strongest push and strongest pull win).
- The horizon ROLLS (+-1.2 deg) and the far sea bobs: the camera rides our ship, so our deck and the hero never rotate. Two coins of every kill land on the deck, bounce and slide downhill with the roll before flying to the counter.
- Rules the camera cannot break: (1) after every blend the hero's box is pushed back inside the safe frame (and clear of the MOTION button); measured margin, never below 5.9 art px in 95 s; (2) a shot's subject can be kept above the skill icons (the roll chest); (3) nothing you read lives on a camera layer: numbers, coins in flight, drop orbs, bars, icons, the book are drawn on the fixed HUD canvas at a fixed size, at positions projected through the camera.
- REDUCE MOTION: plate bottom left (camera icon, MOTION / STILL, 65 x 54 CSS px on the phone). Off = no zoom, no roll, no bob, no drift, no whip (the strength card comes at once), shake clamped to 1 px, the rope stops swaying. Saved in localStorage.

## The richer scene
Rail with turned balusters (the sea and the enemy hull show between them), a waterway, deck planks seen from low; the mast with shrouds, furled sail with a flapping corner, lantern + a light pool on the planks; the hero always stands in a warm key light. The boarders' ship is lashed alongside: raked bow, bowsprit, hull with gunports and a trim stripe, its rail (the queue crouches on it, shaded by its sail so the boarder on our deck pops), a mast, shrouds and ratlines, a pale patched sail with a skull that billows (4 frames), a flag, a lantern, two grappling lines biting our rail. The sea: haze line, four rolling swell crests with foam, wave dashes faster the nearer they are, the moon's glitter path between the fighters. The boss ship sits on the horizon (left, red pennant) and grows as kills mount; at 0:60 the boarders' ship cuts loose and falls back, HIS ship (black hull, gold stripe, dark sail, red skull, red flag) slides alongside, the camera whips to it, Brasswick leaps from its rail; when he falls it burns and settles, and a new boarders' ship slides in.

## Numbers (`node docs/redesign/v3/fxkit/pages/fight/lab/stage/director/check.js`, 2026-12-14 20:33 UTC)
- 844 x 390 untouched 95 s: 87 kills (1.45/s), 3684 coins, drops uncommon 2 / rare 4 / epic 3 / legendary 3 / mythical 1, roll 40.1 s, boss 62.4 s -> won 75.3 s, raid 78.5 s -> won 87.8 s. fps per 5 s: 49 (load), then 50-60. Page errors 0. Hero margin min 5.9 art px. Shots: 23 skill, 8 crit, 6 elite, 4 drop, 1 each roll / whip / boss / land / bosskill / victory / raid / crewcut. Words max 3. Smallest text 16.8 CSS px (the MOTION label).
- 1600 x 900 untouched 30 s: fps 32, 47 (sprite warm-up), then 56-60. Hero margin min 15.4.
- Real clicks: 0 dead of 52 (4 skills x3, book x3, MOTION x4, a hanging drop, the roll chest x4, skills during the roll, raid taps, ult in the raid, raid chest). Fire on ready 167-392 ms.

## My look at the stills (enlarged)
- Where each figure stands: hero on our deck planks (y 112) in his key light; the boarder he fights on our deck; the waiting boarders crouch on the rail of THEIR ship lashed alongside; Brasswick leaps from his own ship's rail onto our deck; in the raid all six stand on our deck, the Sea King rises out of the sea behind our rail.
- Cheapest-looking thing: the crit number plate (first a zig-zag "postage stamp" with antenna rays, covering the foe's face). Redrawn as a pixel burst (ellipse + six spikes, ink outline) on the HUD layer. Still not judged by a fresh eye.

## Weakest first
1. Zooming mixes two pixel sizes on screen (world pixels 1.2x the HUD's during a crit punch; the far layer 0.3x as much). Kept to short punches and 1.05-1.14 pushes, but a pixel purist will see it.
2. The raid is still the deck toy's crowd (six 58 px heroes); the 0.9x pull-back makes room for the Sea King, not for the heroes. Breaks today's "one hero" rule; inherited, not fixed.
3. The horizon boss ship is a small dark silhouette left of the mast; easy to miss until the whip-pan.
4. During the whip-pan the hero sits at the left edge for about 1.3 s (in frame by the clamp, but small and not the subject).
5. Load: the first 5 s run at 32-49 fps while sprites warm.

## Hard to port to Roblox
Layers = three big ImageLabels (or frames of tiles) moved and scaled: fine. The roll is a rotation of the far frame: fine. The sea crests, glitter and baluster gaps are drawn per pixel each frame here: would be 3-4 scrolling strip images. Billowing sails = 4 pre-made frames. Light pools use alpha: fine. The ink freeze, column halo and dithered flashes are per-pixel (inherited). Camera zoom of a frame with pixel art needs nearest filtering (`ResampleMode.Pixelated`).

## Not checked
Sound by ear; a real phone; whether the drift/roll causes motion sickness over an hour; the switch's meaning to a child (icon + one word); runs past 95 s.
