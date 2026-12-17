# UPGRADES page: THE DRY DOCK (2026-12-14 08:39 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/upgrades/index.html (`?fresh` = a new player with nothing built). Files: `upgrades.js` (the whole page,
`window.PAGE_UPGRADES = { open(host, api), close(), test, KNOB, PARTS }`), `index.html`, `check.js`, `sheet.js`, `lab/`.

## What was built
- ONE 320 x 180 canvas shown at x4 (4 px art grid, no blur, no gradients, no smooth shapes; particles are squares). All text is DOM, Jersey 25.
- The ship stands cut open in a drained stone basin. 33 PARTS, one per live real upgrade, with the real name, cost, growth, cap and effect
  (`RAW` in upgrades.js). Each part has three art tiers; several also change at every level (hull planks: one row per level, 40 rows; cannons, crates,
  books, fish, fruit by level).
- NOT BUILT = a dashed chalk outline. LOCKED tier = a dithered dark silhouette of the part at its GRANDEST shape. Tapping one shows boss pips.
- AT A GLANCE: one bobbing HAMMER over the best buy (the affordable part nearest its next milestone), teal twinkles over the other affordable parts, the
  best buy is already selected when the page opens and BUILD pulses.
- A LEVEL: coins fly from the purse to the part, two hammer blows with sparks, the part jolts, crabs run to it and swing, the number ticks. About 0.2 s.
- A MILESTONE (levels 1, 10, 25 for long lines; half and full for short ones): the old part bursts, movie bars close, the plates slide away with them, the
  scene dims but the part, the crane drops the next tier, it slams (110 ms freeze, shake, flash, dust), the name lands, every crab cheers. About 2.6 s,
  never blocks: taps go on working, state is written at the tap.
- BUY MAX: a montage, up to 16 blows at 60 ms, the number runs, tiers passed on the way flash, the last tier gets the crane. Hold BUILD = repeat.
- SURPRISES: MASTER STROKE (1 build in 8 gives a free level), a gull with a purse lands on the crane (tap: 8 to 40 s of income, 1 in 10 is x5).
- PROGRESS SEEN IN THE PLACE: the crew grows from 3 to 9 crabs with the number of tiers built; the far end is a striped, copper-bottomed ship.
- ONE queue for centre text; the one plate of text is the work order at the bottom.

## Measured (node check.js, prints errors [])
chrome at rest 12.5% (3 plates), 10 pieces of text, smallest 20 px, first tap to reward 23 to 67 ms, core loop (tap part, tap BUILD, number ticked)
under 0.1 s for a robot, milestone show 2.6 s. 121 control pairs, a 220-click fuzz (179 levels bought), close in mid-show keeps the level, MAX equals
the real formula (22 = 22).

## INVENTED (the real game has none of this)
1. The ship and the mapping of each upgrade to a part. 2. Art tiers at levels 1 / 10 / 25 (no real bonus is attached: the real data has no milestones).
3. THE FLAG: one of three branches costs 20% less; a change costs 250K, doubling. The real data has NO trade-off of any kind. 4. Master stroke.
5. The gull. 6. Income ticking in on this page (30K a second). 7. "Best buy" = nearest milestone. 8. The crab crew. All numbers are in KNOB.
Not carried over from the old demo: prices in seconds of income, "YOUR HIT 1,240 > 1,290" (the card shows the upgrade's own total only).

## What is weak (blunt)
- THE FLAG IS A THIN DECISION: a discount, not a fork. War holds 17 of 33 parts, so it is nearly always the right flag. A real fork needs design
  (parts that exclude each other), which the economy work must decide.
- 33 parts on one ship is dense. Small parts (signal flags, shield rail, winch, top gun) are 40 to 56 px tap targets (padded by 12 px); neighbours can be
  mis-tapped on a phone. The smallest-box rule picks the part; overlapping boxes (anchor on hull, bunks beside guns) were not tested by a person.
- The figurehead, a showpiece, is only 16 x 13 art pixels at tier III. The crabs have no claws and no outline. No close-up variation round was done for
  the ship itself: ONE ship design was built (rule 1 asks for six). Only the crew had four variants (lab/crew.png); tier ladders are in lab/tiers*.png.
- Brass and treasure are ochre and copper, close to Legendary gold; the tree is a dull leaf green. Judged acceptable as materials, a strict judge may not.
- Within a tier many parts look the same from level to level (sails, rudder, ram, keel): only the card's pips move.
- The locked silhouettes cover a third of the ship for the demo player (3 bosses): the rest picture is darker than the finished one.
- No camera move, no real 3D: the depth is three layers with a 2 to 4 px parallax on the pointer. The stage at 1920 x 1080 is 1.5x (uneven pixels).
- The dim and the flash are flat full-screen alpha fills.
- NOT CHECKED: sound by ear (files are reused, levels guessed), motion (judged from frozen frames only, no film strip by eye at speed), a phone,
  touch, Roblox, a separate critic, people.js (no people are drawn at all).

## Roblox notes
- Scene: one ImageLabel per layer (sky, wall, hull base, scaffold), ResampleMode Pixelated. Each part = one ImageLabel with a 3-frame sprite sheet (tier),
  plus a few small sprites for per-level counts; hull planks = a clipped Frame revealing rows (ClipsDescendants, no mask needed).
- Silhouettes: the same sprite with ImageColor3 black is NOT possible for coloured art (it multiplies), so bake a silhouette sheet per part.
- Sails, flags, lantern, fish: 2 to 4 frame flipbooks. Crabs: 5-frame sheet, moved by a scripted clock.
- Sparks, dust, coins: pooled square ImageLabels (or ParticleEmitter2D with a square texture). Crane drop: TweenService, Quad In. Freeze: one clock.
- Bars, dim, flash: full-screen Frames with BackgroundTransparency. Shake: offset on the root Frame. Nothing here needs a shader, mask or blur.
- Server: `BuyUpgrade {UpgradeName, Count}` as it is (api.onBuy gets exactly that). The flag, master stroke and gull need new server rules.

## Repeat the checks
`node check.js` (robot, real clicks), `node sheet.js` (sheet.png, final.png, lab/sheet/*.png, frozen clock), `node lab/shot.js` (crew and tier close-ups).
Test hooks: `PAGE_UPGRADES.test`: state, parts, select, build, flag, set({beli, bosses, levels, all, flag}), fresh, freeze, step, seek, forceMaster, gull.
shared/state.js got three fields at the bottom: upgrades, shipFlag, flagChanges.

# ROUND TWO (2026-12-14 08:50 UTC), after the coordinator's eight points. Where this section and the one above disagree, this one is right.
1. UNBUILT (`unbuilt_variants.png`, `node lab/unbuilt.js`): four looks plus two mixes and the rejected dither. PICKED F: bare WOODEN FRAMES for what you
   can build now (a skeleton you can work on) + a PALE GHOST PLAN for locked tiers (it recedes into the sky). Lost: chalk (thin parts vanish on the sky),
   canvas-and-rope (reads as finished cloth sails), all-ghost (nothing says "start here"). `UNB` in upgrades.js; `test.unbuilt(open, locked)` switches.
2. THE SHIP (`ships.png`): six silhouettes of the finished ship. PICKED 4, THE SEA DRAGON: the galleon grown into a beast, because it has a FACE.
   The tiers now lead to it: figurehead pup > drake > horned dragon; the stern grows a tail (stub at II, curl with a fin at III); the ram becomes the
   lower jaw's teeth; the hull goes pine > oak with the master's line > red scales with a pale belly; the sails get fins and the dragon's eye.
3. TIERS: figurehead 12x10 > 20x17 > 30x24 art px (was 16x13 at most). Main sails one small > two with a band > two huge striped fin sails. Cannons at III
   are half as big again with a flared mouth. Anchor, deck guns, phoenix sail changed too. Ladders: `lab/tiers1..4.png`. STILL WEAK: keel (a colour
   change on a thin line), shield rail and bunks (only a count), bell (one level, one look).
   Crabs: 13x8 with a raised free claw; the blow is wind-up (170 ms, hammer pulled back) > up > hit. `closeup.png`.
4. TAP TARGETS: CHOSEN = every part's box is at least 64 x 64 px, the tap goes to the NEAREST CENTRE among the boxes it is in, and the work order has
   < and > buttons that STEP THROUGH THE PARTS OF THE SAME ZONE (stern, rigging, deck, hold, bow), so a wrong pick is one tap from the right one.
   Not chosen: zooming into a zone (it would hide the whole ship, which is the point of the page). Honest limit: centres of neighbours are still
   closer than 64 px in places (signal flags, shields / winch / bunks), so the arrows are needed there.
5. COLOURS: copper is now terracotta red, ochre is a dull clay, the tree is teal, the Beli coin on this page is clay (NOT the gold coin of the fishing
   page: the shell must decide which is right). Flames are still orange.
6. CAMERA: on a milestone the scene pushes in on the part in whole-pixel steps: an art pixel is 4, then 5 (while the crane drops), then 6 screen px (at
   the slam), and back. Roblox: UIScale on the scene Frame at 1, 1.25, 1.5 with the AnchorPoint on the part.
7. THE DECISION, rebuilt: THREE MASTER SHIPWRIGHTS (animals): IRONCLAW the crab (guns and armour), PEARL the pelican (cargo and bounty), INKWELL the
   octopus (sails and study). Only ONE runs the dock. His 11 parts cost 25% less and only they can get a MASTER STROKE (1 in 4); every other part costs
   10% more; changing master costs 250K, doubling. It is SEEN: he stands on the scaffold, the crabs wear his colour, sail stripes, hull line, gun bands
   and the pennant take it. Branches are now 11 / 11 / 11. BLUNT: it is a stronger tilt, still not a hard fork. A real fork (parts only one master can
   build) would lock real power (move slots, crew slots) behind an invented rule, which the economy design must decide, so it was not built.
8. POLISH PASSES (each: all 12 frames enlarged, the ugliest thing, the fix): (a) the III hull read as a brick wall > sparser scale marks; deck guns
   merged into one bar > spaced; (b) "THE DOCK IS HIS NOW" for a pelican, the hint lying on the crates, the card losing its unit > fixed;
   (c) BESIDE THE FISHING PAGE (`lab/beside_fishing.png`): pixel size matches (4 px). Palette did NOT: the dock was pale and cool next to fishing's
   sunset, so the sky is now sunset bands and the sea more saturated. STILL DIFFERENT: fishing's plates are navy with a gold line and outlined text;
   this page's are wood and parchment. One of them has to give when the shell is made. Fishing's art has dark outlines and painted light; this art is
   flatter, without outlines.
Measured again: chrome 16.1%, 12 texts, smallest 20 px, check.js errors [] (pairs now include the arrows; the fuzz presses them).
Still not done: a separate critic, a film strip at speed, sound by ear, a phone. The ship itself had a silhouette round, not six finished paintings.
