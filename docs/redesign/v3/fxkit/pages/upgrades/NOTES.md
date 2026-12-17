# ROUND 3 (2026-12-14 17:04 UTC): the fresh-eyes list. This section is the newest; where it and anything below disagree, this is right.
Still: `shots/r3_main.png` (1280x720, real shell). `node check.js` ends `errors []`. upgrades.js is now edited DIRECTLY (the scratch patch pipeline of round two is dead).
1. PANEL TEXT: every text in the ledger is 22 px or more (check.js fails under 22). The list never ends on a cut row: a wooden bar "MORE BELOW" with two arrows covers the cut one; tap it for the next rows (`moreSync`). 4 to 5 rows show.
2. PLAIN WORDS: the three squares and "LV 2 / NEW" under the picture are gone; each row says "LEVEL 2 OF 10" or "NOT BUILT YET". "MAX x8" is "BUY 8 LEVELS". "1 OF 3" is gone from the hint. The master strip left the first view: it is the LAST block of each tab's list, as "A HELPER: PEARL. MONEY PARTS COST A QUARTER LESS. ALL OTHER PARTS COST A LITTLE MORE. ONE HELPER AT A TIME." with the button "PICK PEARL (COSTS NOTHING)". Too-dear rows say "CAN'T AFFORD. NEED 524K MORE" (the coordinator's wording).
3. LOCKS: every locked row says the real rule, "LOCKED: BEAT 6 BOSSES. YOU BEAT 3" (Progression: tier 2 after 6 bosses, tier 3 after 15). The grey header bars are gone.
4. SHIP: no pips, no padlocks, no red outlines. Only green outlines (affordable now) and the one gold NEXT; a tapped part still gets its white outline and name. The NEXT tag is one line. The hint is a plate on the dock floor, the hand alone stands by the part. Legend: two entries at 22 px.
5. BELI: this page no longer trickles Beli in (`KNOB.income = 0`), so the shell's counter shows the shared `PLAYER.beli` (2.5M, as on Daily) and drops when you buy. The gull's purse has its own knob (`gullBase`).
STILL WEAK: with pips gone, BUILT is shown on the ship only by full colour + ink outline versus a bare frame; the ledger carries levels. Daily mounts the shell without `persist`, so Beli spent here is NOT carried to Daily: both simply start from state.js. "MORE BELOW" can be 30 to 110 px tall. Tabs "FIGHT 3/11" were not on the list and are unchanged. `out/`, `final.png` and `lab/round2/*.png` show round two. No stranger has seen round 3.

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

# ROUND THREE: UNDERSTANDING (2026-12-14 10:11 UTC), after owner entry 61 and brainstorm 8. Where this section and the ones above disagree, this one is right.
Backup of the page before this round: `lab/round1/`. Pictures: `final.png` (first visit, real shell), `lab/round2/variants.png`, `states.png`, `after_build.png`, `fresh.png`, `focus.png`. Repeat: `node lab/round2/sheets.js`, `node check.js`.

## What changed
1. SHELL: index.html loads `../shared/shell.js` and mounts it (`fit:true`); the page mounts it itself only if its host has not. The page lives in y 60 to 644, draws no Beli pill, no title, no placeholder strips. `.up-root` no longer swallows clicks (pointer-events none; only the scene window and the ledger take them). The ledger ends 8 px above the dock (the dock's touch boxes). The gull's payout goes through `SHELL.coins`. `PLAYER.changed('beli')` is called 4 times a second so the shell's counter follows the trickle.
2. LAYOUT (four studied, `variants.png`): A ledger right PICKED. B ledger left: the same, but the ship's face then points away from its list and the thumb is on the wrong side. C bottom drawer: three rows visible, covers the keel. D tags on the ship without a ledger: the biggest ship, but twelve labels pile up on it, no sentence, no count. `?layout=left|drawer|tags` still opens the studies (lab only, rough).
   COST OF A: the scene is drawn at 3 screen px per art px (was 4), so the ship is 800 px wide instead of 1064. The camera steps to 4 px when a row is tapped or a level is bought, and to 4 then 5 in the crane show. The canvas is 320 x 195.
3. LEDGER (400 x 576, parchment): title, "BUILT 13 OF 33" with a bar (always visible), three tabs with counts (FIGHT 3/11, MONEY, SKILL = the three masters' branches), the tab's master in one line, then rows: the part's picture (drawn by the same code as the object), name, three tier pips, LV, ONE sentence with before > after ("DAMAGE IN FIGHTS 132% > 136%"), price green or red, "NEED 524K MORE". Only the NEXT row and the tapped row open their BUILD / MAX buttons. Locked parts are short grey rows under one bar "LOCKED: BEAT 6 BOSSES (YOU: 3)". Rows are synced, never rebuilt.
4. LINK BOTH WAYS: tap a row = white outline + brackets on the part, the camera steps in on it for 1.3 s, a name tag. Tap a part = its tab opens, the list scrolls to its row, the row lights. Tap the same part again = build (kept).
5. ONE NEXT: `nextUp()` = the cheapest unlocked level you can afford; if none, the one that needs the least more Beli ("NEED 20.0K MORE"). A part with `robux` set is never picked (no part has it today; the robot sets it to prove the rule). Shown as: a thick gold pulsing outline on the part, a gold tag on the ship (name, sentence, BUILD price; pressing it builds), the gold NEXT chip + open button on the row, a gold dot on the tab if the row is in another tab.
6. FOUR STATES on the ship (`states.png`): BUILT = full colour + ink outline + one teal pip per tier. CAN BUY = green outline. TOO DEAR = dim red outline. LOCKED = no ghost, only a padlock; and only the nearest locked tier shows padlocks (8 instead of 18). A key on the dock floor names them. Sky, dock, scaffold and the bare ship lie under one flat veil (`CALM`); the twinkles and the bobbing hammer are gone (the tag does their job).
7. WHERE DID IT GO: every build sends the camera to the part and lands a red stamp beside it (BUILT! / UPGRADED! / LEVEL UP / +9 LEVELS / FINISHED! with the part's name and level); the first level still gets the whole crane show. The pip stays, the row shows LV, the count goes up.
8. MASTERS: no portraits in a corner. The open tab shows its own master: picture, name, "ALL FIGHT PARTS -25%", HIRE FREE / HIRE 250K / HIRED. Hiring says the rest in the centre text ("THE REST +10%").
9. FIRST VISIT: a pixel hand, three steps ("1 OF 3 TAP THE GOLD ONE TO BUILD IT", "2 OF 3 BUILT. IT STAYS ON YOUR SHIP", "3 OF 3 EVERY PART IS IN THIS LIST"), never again (localStorage `up_seen`; `?seen=1` skips it; `test.tutorial('reset')`).
10. KEPT: the dock, the growing ship, the crane show with its push-in, bars, freeze and slam, the crabs, the gull, every sound, hold-to-repeat, MAX, master stroke.

## Five-second test (mine, from final.png alone; a fresh-eyes helper has NOT done it)
What page: "UPGRADES" (shell) + "SHIP UPGRADES". What to press: the gold tag under the hand, or the one green button. What it gives: "FISHING LUCK +2 > +3" on the tag and the row. What I own: "BUILT 13 OF 33", "MONEY 4/11", LV on rows. On the SHIP itself owned is the weakest of the four: a teal pip 9 px wide.

## Measured (node check.js, errors [], run three times)
first tap to reward about 100 ms; hand steps 0,1,2,gone and none on a second visit; states can 8 / dear 6 / lock 18 / done 1 all match their rows; NEXT rule (cheapest, Robux skipped, nearest when poor, always one); 225 control pairs; 220-click fuzz (about 90 levels); MAX 22 = 22; close mid-show keeps the level; smallest text 20 px; 4 rows fully visible; core loop 0.15 s; crane show 2.6 s.
THE 18% CHROME RULE IS BROKEN ON PURPOSE: the ledger is 25.3% of the stage (the added section of BRIEF-COMMON asks for a ledger).

## INVENTED in this round
The plain sentences (`PLAIN`): every real "+x%" is shown as 100% + x, which ASSUMES the player's stat starts at 100% and that this upgrade is the only bonus; the true before/after needs the server's sum. Group names FIGHT / MONEY / SKILL (the masters' branches; dodge, crit and speed sit in SKILL, which a player may look for in FIGHT). The NEXT rule. The three pips = art tiers, which carry no real bonus.

## Still weak (blunt)
- The ship is a quarter smaller on screen than before. Small parts (winch, signal flags, lantern) are about 30 px at rest; "bigger, clearer models" was NOT done: no part was redrawn. What was done for clearance is outlines, the veil, fewer shapes and the zoom.
- With the demo player almost everything is affordable, so the ship wears about twelve green outlines at once: one gold thing stands out, the rest is busy. A real economy would thin this.
- The NEXT tag (three lines) covers part of the ship beside the part, and at the mast top a tag can lie over the gull.
- The pip sits at the bottom middle of the part's drawn pixels; on L-shaped parts (hull planks, ram) it floats beside the shape.
- "Cheapest first" is a dull adviser: it sends you to a level-2 fish tank before a new figurehead. It is a rule, not a judgement of value.
- The master's "+10% on the rest" is only said after hiring. A hire is one tap, the first is free, later ones cost: no confirm step.
- Only 4 rows fit without scrolling; a tab of 11 needs the wheel or a drag. Rows are tapped with click (so a drag scrolls), buttons with pointerdown.
- The shell's top beam covers nothing of mine, but its sign (y 572 to 616, centred) can lie over the key for 1.7 s.
- Stale: `sheet.js`, `lab/shot.js`, `lab/unbuilt.js` and `out/` are from round two and were NOT updated (out/ still holds the old page). sheet.png, closeup.png and the tier sheets show the old 4 px page.
- NOT CHECKED: a fresh-eyes stranger (U11), a phone, touch scrolling of the ledger, sound by ear, motion at speed, Roblox.

## Roblox notes for the new parts
Ledger = ScrollingFrame with a UIListLayout; a row's picture = the part's own sprite. Outlines = one baked outline sprite per part and tier, tinted with ImageColor3 (the outline is one flat colour, so tinting works). Veil = one Frame with BackgroundTransparency 0.8 between the scenery layers and the parts. Camera = UIScale 1, 4/3, 5/3 on the scene Frame with the AnchorPoint on the part. Stamp = a rotated Frame, tween Size from 2.6x in 4 steps. Hand = ImageLabel, 2-frame bob.
Test hooks added: state() now has next, nextCan, nextNeed, states, built, total, tab, tut, stamp, layout (cam is 0 / 1 / 2); parts() gives stage pixels, box, name, group, state; new tab(k), focus(id), tutorial(n | 'reset'). All old hooks are kept.
