# M4 WEAPONS (swarm lane, brief 039, 2026-12-14 22:32 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m4-weapons/index.html. ALL loops through every item; `<` and `>` pick one, which then loops alone; `?item=<id>` opens a single item.
It is built on the dojo engine (`../../dojo/*.js`, loaded read-only). Files:
- `base.js`: the S2 kit (deck props, fx, composer), copied and renamed M4. Two things were added: `ctx.noMast` and a warm pass that uses the no-arc trail.
- `weapons.js`: the weapon system. Contents:
  - The GRIP PROBE: it draws the hero once with a long probe blade and once without, then reads the hand and the builder's angle for every pose from the difference (PCA; the end nearer the chest is the hand).
  - A NATIVE PIXEL RASTERISER: weapons are primitives in weapon space (u along, v across). Each one is rasterised per angle (64 steps) and per state (8) straight into whole pixels: ink outline, light from the upper left, highlight. Nothing is ever rotated or scaled, so a weapon can be drawn at x3.4 in a cut-in and still sit on the same pixel grid.
  - `M4.wpn` holds a weapon through a clip, with a 2-copy solid smear in the weapon's own silhouette.
  - The builder's swing arcs are removed: the figure is drawn twice with two marker trails and every pixel that differs is cleared.
  - `M4.cutin` (weapon portrait), `M4.inkBeat` (the calamity paper-and-ink beat), `M4.coins`, and a warm pass that rasterises every angle each clip will use.
- `arts.js`: the 36 drawings (plus the frame bar).
- `items_a.js` to `items_d.js`: the clips.
- Tools: `page.js`, `shoot.js`, `probe.html` (the grip check for all poses) and `rack.html` (every weapon at 6 angles and states; shoot it with `shot_probe.js rack.html <out>`).

Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/shoot.js [--strips|--sheet|--phone|--check] [ids]`.
Outputs: `sheet.png` (4692 x 3262, 36 items at their best frame, 6 columns), `sheet_phone.png` (rustcut, lodestone, watcher and mainmast at 844 x 390) and `strips/<id>.png` (every key frame with its real ms).

CHECK (2026-12-14 22:2x UTC):
- 36 items each played live at 1x: page errors 0, engine errors 0, fps min 60, ALL loop 60.
- The first run showed frameblade at 46.8 fps: its 500 px bar was being rasterised on first sight. The warm pass now pre-rasterises it.

Rarity = how much the weapon is allowed to change:
- common: the enemy's REACTION.
- rare: one mechanical trick.
- epic: the weapon changes shape or moves its wielder.
- legendary: the weapon changes the scene.
- mythical: the weapon is alive, with its own cut-in.
- CALAMITY: a PROPOSED tier above mythical, made of the world itself. It is shown in white on black, and its impact is a paper-and-ink beat.

## Items (the idea each one tests / weak / port)
| # | item | rarity | idea it tests | weak (my eye) | port |
|---|---|---|---|---|---|
| 1 | RUSTED CUTLASS | common | the baseline: one rising cut; rust flakes off on contact | plain by design | easy |
| 2 | BELAYING PIN | common | blunt = comedy: a bonk, a bump, stars, wobble; a tiny tap topples him | the bump is 4 px | easy |
| 3 | BOAT HOOK | common | reach: hooks his collar across the deck and heaves him onto the pole butt | the hook point is small | easy |
| 4 | GALLEY CLEAVER | common | weight has a cost: it sticks in the deck, twangs, gets wrenched out | the split death hides the stuck cleaver for a moment | easy (4 wobble angles) |
| 5 | SHIP'S OAR | common | delayed payoff: a batter's sweep, then a tiny splash on the horizon | the splash is far and small | easy |
| 6 | DECK MOP | common | the weapon changes the floor: a wet streak, the foe slips and lands flat | the wet streak is thin | easy |
| 7 | SPYGLASS BLADE | rare | length: he sights through it, then it telescopes CLICK-CLICK-CLICK across the deck | the lens glint is small | easy (4 lengths) |
| 8 | LANTERN FLAIL | rare | the weapon is the light: dark deck, the light pool and shadows swing with it | WEAK: the whirl is not overhead enough; at rest the lantern hangs in front of his legs | medium (transparent pool) |
| 9 | TIDE-GLASS SABRE | rare | physics inside: water runs to the hilt, rushes to the tip, bursts out, refills from spray | the water is 2-3 px wide | easy |
| 10 | COMPASS RAPIER | rare | the tell is on the weapon: the needle spins, then locks | WEAK at phone size: the needle is 3 px | easy |
| 11 | CORAL CLUB | rare | grows a branch every hit; the third bursts | the growth steps are small | easy |
| 12 | BOARDING AXE | rare | leaves the hand: thrown on a rope, THUNK, yanked home | the rope is 1 px | easy |
| 13 | FANFOLD CUTLASS | epic | mechanical unfold: 1 blade becomes 3, giving 3 cuts | the purple smear covers both figures | easy |
| 14 | POWDER-PISTON SWORD | epic | the weapon is an engine: a pommel blast throws him through the foe | the hero overlaps the foe in the best frame | easy |
| 15 | LODESTONE MAUL | epic | the weapon steals: coins go foe -> magnet -> your counter | the counter starts at 240 (an invented number) | easy |
| 16 | CLAMSHELL BLADE | epic | a blade that is a mouth: it opens, pearl glow, CHOMP, the pearl goes to the purse | the open shell sits over the foe's chest | easy |
| 17 | SKYSAIL GLAIVE | epic | moves its wielder: a gust drags him across the deck | the gust reads only as lines | easy |
| 18 | INK QUILL | epic | the trail is the attack: the written stroke hangs, drips, SNAPS | the stroke reads like a bow in a still | medium (revealed stroke image) |
| 19 | LIGHTHOUSE LANCE | legendary | the weapon is the light: a turning beam finds him; the sweep reveals a ship | the "A SHIP!" ship is small | medium (wedge image) |
| 20 | STARGLASS SABRE | legendary | a window: stars stay still inside the moving blade; the cut opens that sky | the stars are 1 px | HARD (needs a mask per angle) |
| 21 | BELLTOLL HAMMER | legendary | sound made visible: rings roll out, the world answers | the rings are thin | easy |
| 22 | HELM DISC | legendary | steering is the attack: the ship heels over, the wheel flies as a disc and comes back | the tilt rotates the frame (smoothing off; jaggy edges) | medium (rotate a container) |
| 23 | FIGUREHEAD SPEAR | legendary | the weapon wakes: eye, jaw, ROAR, bite, a flip over the hero's head | the roar arcs are thin | easy |
| 24 | HOURGLASS DIRK | legendary | the weapon owns time: the sand you see is the timer; 4 frozen cuts land at once | 3.4 s is long; the cut lines are small | easy |
| 25 | WATCHING BLADE | mythical | intimidation: the eye finds him, he sweats and backs off before any hit | the cut-in iris is placed by hand | easy |
| 26 | SERPENT WHIP | mythical | its own will: the serpent lifts its head before the hero moves, then strikes and wraps | the body is a thick line; the head is a box | medium (20 segments) |
| 27 | COMET FLAIL | mythical | borrowed from the sky: he catches a comet on an empty chain, whirls it, slams a crater | the long ember scene recolour | medium |
| 28 | SHADOW SPEAR | mythical | the attack is on the floor: the thrust misses, the shadow tentacle drags him down | WEAK: the tentacle is a thin dark band on a dark deck | easy |
| 29 | AURORA GLAIVE | mythical | paints the sky: 3 curtains, then the curtains drop on him | the curtains are big flat bands (bold, maybe too flat) | medium |
| 30 | STARFORGE BLADE | mythical | its own charge meter: iron -> red -> orange -> white, melts through, quenched | the heat steps are similar at phone size | easy |
| 31 | THE MAINMAST | calamity | absurd scale from the scene: rips out the mast and bats him away | the hero is small under the sail | easy |
| 32 | THE WORLD ANCHOR | calamity | a shadow as anticipation; the anchor drops, the deck bounces, the sea leaps | the anchor drops vertically (no swing in the hand) | easy |
| 33 | THE WHALE | calamity | absurd and kind: catches a breaching whale by the tail and swings it | the catch is fast; the whale goes under the hero | easy |
| 34 | THE HORIZON | calamity | the world is the weapon: lifts the sea line, the ocean tilts through him | the best frame shows the raised sea, not the swing | medium (rotated clipped frame) |
| 35 | THE MIMIC CHEST | calamity | greed made absurd: it pays coins every hit, swallows him, burps a fountain | the swallow shrinks him over the lid | easy |
| 36 | THE FRAME | calamity | breaks the frame: tears the top border off the screen and swings it | the bar reads as a stick; the frame is thin | easy (4 UI images) |

Calamity numbers are counted up from 1000 to a different number for each item. I did not use 99999 (judges called it fake).

## Not checked
- Sound (none).
- No judges: only my own eye, on the enlarged sheet and strips.
- Nothing in Roblox.
- The 1600x900 window: the page is responsive, but I only shot 844x390 and 1280x800.
- At 844 px the idea line is cut off with an ellipsis.
- Flipped weapons are only used in the hourglass dirk.
- Load time with the extra warm pass was not measured.
