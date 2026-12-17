# M1 ENEMIES (swarm lane, brief 039, 2026-12-14)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m1-enemies/index.html (`?item=<id>` opens one; PLAY ALL cycles all 29).
Built on the dojo engine (`../../dojo/engine.js` + `clips.js`), loaded, never edited. Figures are the builder's rig: my 28 new recipes are added to `RIG.FOES` at run time (`m1_cast.js`), no builder file touched. The deck dress (mast, sail, moon, lanterns) is copied from `../s5-beast/kit.js`.
Files: `m1_cast.js` (recipes, each with `why`), `m1kit.js` (mobs, the 4 entrances, the 4 death verbs, elite light, coins, splash crown, rail repaint), `m1_tar.js`, `m1_brine.js`, `m1_tick.js`, `m1_gill.js` (items), `page.js`, `index.html`, `shoot.js`, `castlab.html` (all recipes on one page), `shot.js`.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/m1-enemies/shoot.js` (all) or `shoot.js <ids>` / `--sheet` / `--phone` / `--check`.
Outputs: `sheet.png` (29 items, best frame each), `sheet_phone.png` (4 items at 844 x 390), `strips/<id>.png` (every key frame, real ms).

## The lane's rule
Four ORIGINAL families. Each owns ONE ENTRANCE and ONE DEATH VERB that change the picture, so a stranger learns the family by what it does, not by a label:
| family | look | enters | dies |
|---|---|---|---|
| TARBACKS (a rival salvage crew) | tar-black coats, rust cloth; their ship sits on the horizon | SWING IN on a rope from their ship | OVERBOARD: punted up over the rail with a motion arc, a water crown behind it |
| BRINEBOUND (sailors the sea kept) | grey-green skin, kelp hair, barnacles, glowing eyes | CLIMB OVER THE RAIL: hands grip it, head rises dripping, vault into a puddle | WASH AWAY: slump into the deck as water, the puddle drains through the seams, a crab walks off with the coin |
| TICK COURT (clockwork) | brass, verdigris, lamp eyes, a wind-up key turning on the back | A CRATE drops, its walls fall open, he stands up, eyes ding on | BURST: head flies up on a spring and wobbles, body topples, gears roll away and spin down |
| GILLFOLK (reef fish people) | teal, coral, fins | LEAP from the sea in a high arc over the rail | FLOP: pop, he is a plain fish, two flops on the boards, one leap home |
ELITES = the same family in VIOLET light (a pool on the deck, a rim of light on the back edge, rising motes), the word ELITE once on landing, a violet orb to the book corner, and a NEW BEAT (never just a bigger flash).

## Items (idea it tests / weak / port to Roblox)
| # | id | item | idea it tests | weak | port |
|---|---|---|---|---|---|
| 1 | brawler | Tarback Brawler | baseline: the family read in one foe | plain on purpose | easy: rope line + crown sheet |
| 2 | powder | Powder Monkey | a death that is a weapon: his lit bomb rolls back and blows the waiting Tarback overboard (two kills) | the bomb is 5 px until it blows | easy |
| 3 | hatch | Hatch Bearer | armour as an object: clang (no number), crack, burst into planks | 4 swings is long at farm speed | easy: hatch 3 states |
| 4 | swinger | Rope Dancer Jack | a visible weakness: he never lands; the hero leaps and cuts the rope | the rope is 1 px; the cut reads by the flash | easy |
| 5 | keg | Keg Roller | a container entrance: a keg rolls aboard, wobbles, bursts, he was inside; a hoop rolls off alone | the keg is drawn plain | easy |
| 6 | gunner | Long-Eye Gunner | a telegraph you can read: a red sight line grows onto the hero, BANG, the cut sends the ball back down it | the musket is the small rifle stamp | easy: dot images |
| 7 | quarter | Tarback Quartermaster (ELITE) | new beat = a sparking BIND in slow motion, then a low chop under his guard | the bind is two figures touching; small at phone size | easy |
| 8 | domino | Domino Boarders | a crowd verb: three queued Tarbacks topple into each other and go over one-two-three, x3 | three 58 px figures overlap while they stand | easy: rotate about the feet |
| 9 | kelp | Kelp Shambler | baseline Brinebound | the slump is one clipped sprite sinking, not a drawn melt | easy: ClipsDescendants frame |
| 10 | barnacle | Barnacle Hulk | health as crust: 5 barnacle clusters knocked off one by one | clusters are 6-8 px (may read as spots) | easy |
| 11 | anchor | Anchor Widow | a throw that marks the world: the anchor smashes a hole where the hero stood; he runs the chain | the hole is 3 strokes; no splinters stay | easy |
| 12 | diver | Bell Diver | a world inside the enemy: a fish swims in his flooded helmet; crack, squirt, the helmet rolls away and the fish flops | the helmet is a drawn ball on a rig body (another hand) | easy |
| 13 | bottle | Bottle Wisp | a foe that lives in an object: pours up out of a message bottle, washes back in, the bottle hops overboard | the ghost is the builder's stripes; floats, no feet on the wood | easy |
| 14 | netter | Shroud Netter | the foe traps you, you break out: a net drops over the hero, struggle, spin cut | the net covers the hero ~450 ms (kept thin) | easy |
| 15 | captain | The Drowned Captain (ELITE) | new beat = a second phase: the puddle runs back together and he stands up; the second kill shatters him | the re-forming mound is a plain dome; the shatter is the dojo's | medium: ~60 block sprites |
| 16 | tin | Tin Swabber | baseline Tick Court | the spring head is a crop of the body sprite: the cut line shows | easy |
| 17 | dancer | Music-Box Duelist | dying is winding down: her spin slows to a stop, then she bursts | the spin is a flip of one pose (flat) | easy |
| 18 | cuckoo | Cuckoo Gunner | a countdown on the enemy: clock hands race to twelve, ONE TWO THREE, the bird shoots | the dial is 13 px: hands readable only enlarged | easy |
| 19 | watch | Watch Crab | size is the mechanic: the high cut whiffs (0), a low chop gets it; its hands run backwards | WEAK: 18 px, a gold dot at phone size | easy |
| 20 | boiler | Boiler Golem | a meter in the world: a pressure gauge on his chest climbs with each hit; at red, BOOM, the chimney rockets off | steam = the engine's small dithered puffs | easy |
| 21 | spider | Gear Spider | it ducks: scuttles under the cut; the hero drives down from above | legs are a black tangle at phone size | easy |
| 22 | regulator | Court Regulator (ELITE) | new beat = time runs back: the burst replays backwards (violet scene, a clock running anticlockwise), he stands up | rewind at 1x, no slow-down cue | easy: the same frames reversed |
| 23 | grunt | Gill Raider | baseline Gillfolk | the fish is a 14 px sprite: the change reads by the pop | easy |
| 24 | puffer | Puffer Brute | the body is the warning: three gulps, three sizes, rolls in; popped, he zips round like a balloon | the ball is drawn, the man is the rig: a cut, not a morph | easy: 3 pre-made sizes |
| 25 | angler | Lamp Angler | the enemy changes the light: lanterns go out, only his lamp lights the fight; the lamp flies to the counter, lights return | the dark is a flat veil with a hard round hole | medium: one dark image with a hole |
| 26 | flounder | Flounder Fencer | a dodge by silhouette: edge-on he is a line, the blade whiffs; dies as a flatfish skating over the rail | WEAK: the edge-on sliver is a hand-drawn stick, reads as a glitch in a still | easy |
| 27 | eel | Eel Lasher | reach + charge: sparks crawl up a long whip, it jolts the hero (zig-zag light, never a white body) | the hit costs the hero nothing visible | easy |
| 28 | hermit | Conch Hermit | a guard you open: he hides in his shell, the blade clangs, a rising cut flips the shell | the shell is a canvas polygon (smoother than the pixels) | easy |
| 29 | chief | Tide Chieftain (ELITE) | new beat = a chase after the kill: he becomes a big violet-gold fish that flops for the rail; the hero catches it in mid-air | the hero leaves his spot ~600 ms; the big fish is the plain fish at 26 px | easy |

## Cheapest-looking (my own look at the enlarged sheet; NOT a ranking of winners)
1. FLOUNDER FENCER: the edge-on frame is a stick figure-like sliver; in a still it reads as a glitch. WEAK.
2. WATCH CRAB: tiny on purpose, but at phone size it is a dot. WEAK.
3. TIN SWABBER / all Tick Court bursts: the head on the spring is a rectangular crop of the sprite, the cut edge shows; the toppled body is a rotated sprite (rotation is not whole quarter turns). WEAK until a real head piece is drawn.
Also: the splash crown is still a simple shape (judges called water columns glitches before: check it); hit-flash is a 1 px pale outline for 40 ms (no white body); damage numbers of a 3-hit string still overlap for ~200 ms.

## Hard to port (COMMON 12)
Everything is sprites moved, rotated, swapped, plus: the clip of a sinking/climbing body (a Frame with ClipsDescendants: fine); the angler's darkness (one dark image with a transparent hole); the shatter (~60 small blocks); free rotation of toppling bodies and fish (Roblox Rotation is free, but pixel art rotated by non-quarter angles looks jagged; I snap fish to 1/8 turns). Elite rim light = a pre-made violet fill copy of each frame used (one extra image per frame).

## Numbers
See the check line in the report (shoot.js --check: every item cycled live at 1x, fps per item, page errors).

## Not checked
Sound (none); farm speed (each item is a 3-6 s showcase, not a 1.5 kills/s loop); a second pair of eyes on the cast for originality (only mine); a real phone; whether the four death verbs stay readable when two enemies die at once.
