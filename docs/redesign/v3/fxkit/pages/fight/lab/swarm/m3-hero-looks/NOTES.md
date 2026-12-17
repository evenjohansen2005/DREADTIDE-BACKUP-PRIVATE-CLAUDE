> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# M3 HERO LOOKS (swarm lane, brief 039, 2026-12-14)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m3-hero-looks/index.html (`?item=<id>` opens one; PLAY ALL cycles all 33). The side panel shows the category, rarity and an EARNED (gold) or ROBUX (rainbow) tag.
Built on the dojo engine (`../../dojo/engine.js` + `clips.js` for BEATS), loaded, never edited. Figures are the builder's rig through `shared/people.js`; my 13 coats and 4 heat-cutlasses are added to `RIG.ITEMS` at run time (`m3_items.js`), no builder file touched. Deck dress copied (trimmed) from `../s5-beast/kit.js`.
Files: `m3_items.js` (coat recipes, the hero wearing them), `m3kit.js` (deck, ANCHORS, the showreel choreography, pixel polygons, cloth, rainbow, coins to the counter, finish sprites), `m3_outfits.js` + `m3_outfits2.js` (13 outfits), `m3_auras.js` (9 auras/trails), `m3_finish.js` (8 skill finishes), `m3_equip.js` (3 ways a look goes ON), `page.js`, `index.html`, `shoot.js`, `peek.js` (quick 4-frame look), `castlab.html` (all coats in 4 poses).
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/m3-hero-looks/shoot.js` (all; `PICK=a,b,c,d` picks the phone four) or `shoot.js <ids>` / `--sheet` / `--phone` / `--check`.
Outputs: `sheet.png` (33 items, best frame each), `sheet_phone.png` (4 items at 844 x 390), `strips/<id>.png` (every key frame, real ms).

## The lane's rules (mine)
1. One showreel for every outfit and aura (idle -> crouch -> dash in -> rising cut, low chop, lunge thrust that kills -> victory), so items differ ONLY in the look, and every look is seen in motion, on the deck, beside a foe.
2. Every look keeps HIS two marks: the copper crest (no hat covers it) and the teal scarf. Nothing worn is bigger than him; capes and sails are drawn BEHIND him.
3. Worn parts sit on HIM in every pose: `M3.anc(hero, pose)` reads the builder's own frame info (head, weapon hand, off hand, chest, pelvis, crest, plus derived neck/back points) per (anim, tick, flip, sx, sy).
4. EARNED looks carry gold (his crest sign, gold prints, gold threads). BOUGHT looks carry the ONE rainbow shimmer on the screen (lining, ribbon, rainbow after the storm, mirror frame, gems, firework).
5. Each item tests a different mechanism (what the look DOES), never a recolour.

## Items (idea it tests / weak / port to Roblox)
| # | id | item | pay | idea it tests | weak | port |
|---|---|---|---|---|---|---|
| 1 | sail | SAILCLOTH RIG | earned | cloth that answers SPEED: short cape at rest, full bellied sail on a spar on the dash, his gold crest at the kill | sail is a flat polygon with seams; spar reads as a stick behind his head | easy: 5 sail states on the shoulder anchor |
| 2 | lamp | LAMPLIGHTER'S OILSKIN | earned | the look LIGHTS the scene: night deck, rail lanterns out; his swinging lantern is the only pool of light; the kill relights the rail one by one | the pool is flat translucent ellipses; foe never truly dark | easy: lantern + 3 alpha pool images |
| 3 | bounty | BOUNTY COAT | earned | a NUMBER worn on the body: his own wanted poster flaps on the coat; the kill rolls it up, a gold stamp, +500 | digits are 3x5 px: number only reads enlarged | easy: poster + digit sprites / TextLabel |
| 4 | chart | CHARTMAKER'S JACKET | earned | PROGRESS drawn on the world: belt compass projects a chart on the planks; each hit lays route steps; the kill lands on the X | coastline reads as deck pattern until the X lights | easy: route dot sprites |
| 5 | clock | CLOCKWORK HARNESS | earned | a RHYTHM readout: back gears spin faster per hit; steam whistle + key at the kill | teeth 1 px at phone size; reads by spoke blur | easy: gear sprites rotated |
| 6 | ghost | SHROUD OF THE LOST CREW | earned | CHARACTERS in a costume: three small ghosts in the cape peek at hits, pour out cheering at the kill, dive back | ghosts are 7 px; faces only enlarged | easy: cape frames + ghost sprites on paths |
| 7 | shark | FIN-BACK DIVESUIT | earned | changes the GROUND: fin makes the deck act like water (splinter spray, bobbing planks); a splinter fin races into the foe at the kill | plank bob is 1-2 px; fin partly behind his back | easy |
| 8 | prism | ADMIRAL OF PRISMS | ROBUX | LINING REVEAL: white coat, rainbow inside only seen when it flares; throws a rainbow band on the deck | one polygon flare; band = 6 flat stripes | medium: flare sprites x 6 colour phases |
| 9 | coral | REEFGROWN PLATE | earned | GROWS during the fight: coral branch per hit, blooms at victory, a fish lives in it | branches thin; fish 4 px | easy: 4 grown states swapped |
| 10 | storm | SQUALL CAPTAIN'S COAT | ROBUX | a piece that ACTS: a pet cloud lags behind him, drizzles, throws its own bolt at the kill, clears into a rainbow over him | cloud is 4 discs; rainbow thin | easy |
| 11 | mirror | MIRRORSCALE MAIL | earned | REFLECTED LIGHT: glints run over him; the kill bounces the moon's beam into the foe; victory = mirror-ball spots on deck and sail | beam is a straight pale band; spots square | easy |
| 12 | bottle | BOTTLE-GARDEN PACK | earned | a MINIATURE WORLD on his back: tiny ship on a sloshing sea; cork pops and the tiny ship fires at the kill | ship 6 px; glass plain | easy |
| 13 | smith | FORGE-APRON | earned | the WEAPON as combo meter: the cutlass heats a step per hit (swapped sprites), cools in steam at victory | heat colour on a 3 px blade; glow is a few pixels | easy: 4 pre-made blades swapped |
| 14 | comet | COMET CREST (aura) | earned | trail from HIS OWN MARK: the hair crest streams embers when fast, flares at the kill | at rest almost nothing (on purpose); round embers, no flame shape | easy: ember sprites on crest history |
| 15 | ink | INK BRUSH | earned | a PAINTED MARK: one calligraphy stroke follows the blade, hangs, flakes to ash | follows the grip, not the true tip; reads as a black dash | medium: ~40 stamp sprites |
| 16 | gulls | GULL WAKE | earned | trail of CREATURES: three gulls ride his slipstream, wheel up at the kill, come back | gulls 7 px V shapes | easy |
| 17 | steps | GILDED STRIDE | earned | trail on the GROUND: gold bootprints that cool to bronze; a gold star at the kill stamp | prints 3x2 px, read as coins | easy |
| 18 | tide | TIDE RING | earned | aura that answers the CHARGE: ring at the feet winds up into a spiral, thrown back as a wave, bursts at the kill | spiral = flat ellipses, mostly behind his body | easy |
| 19 | stars | STAR-CHART ECHO | earned | after-image as a DRAWING: constellations of where he was, rising to the sky after the kill | abstract: reads as him only beside him | easy |
| 20 | ribbon | PRISM RIBBON | ROBUX | the bought trail: a rainbow ribbon on the sword hand lags every swing, wraps the foe at the kill | candy stripe at phone size | medium |
| 21 | pulse | HEARTBEAT DECK | earned | RHYTHM felt by the world: rings along the deck make planks hop and lanterns swing | ring is a flat ellipse, reads as a ripple | easy |
| 22 | stitch | LIGHTNING STITCH | earned | a trail that PAYS OFF: pinned sparks joined by stitches; the kill zips the seam shut | without the zip it is a doodle | easy |
| 23 | statue | GOLDEN STATUE (finish) | earned | foe BECOMES THE REWARD: gold, shine, cracks, bursts into coins to the counter | builder gold ramp is flat-ish | easy: one pre-made gold frame |
| 24 | bell | THE TOLLING BELL | earned | comic CAPTURE: bell drops, BONG rings, lifts: one coin left | bell plainer than the cast | easy |
| 25 | bottled | MESSAGE IN A BOTTLE | earned | foe becomes a COLLECTIBLE: sucked into a bottle, corked, hops over the rail, plop | shrink is scaled steps; bottle small | easy: 4 pre-shrunk frames |
| 26 | sign | SIGNATURE CREST | earned | an AUTOGRAPH: the cut writes his gold crest in the air, it falls as sparks | same polyline every time | medium |
| 27 | prismkill | PRISM SHATTER | ROBUX | bought finish: crystal foe, rainbow through him, gems of six colours to the counter | rainbow sweep drawn over the sprite | medium: needs a pre-cut silhouette mask image |
| 28 | gulp | THE SEA TAKES HIM | earned | the WORLD finishes: a huge fish bursts from the sea behind the rail and gulps the flying foe | fish head is a flat-shaded polygon, boxy | easy: 3 head frames in a clipping frame |
| 29 | poster | CASE CLOSED | earned | the kill becomes a RECORD: wanted poster slaps on, red stamp, torn in two, blown away | tear is a straight vertical cut | easy |
| 30 | firework | SKY FIREWORK | ROBUX | celebration in the SKY: foe fired up on a fuse, bursts into a rainbow firework, coins rain to the counter | the foe as a rocket is tiny; no crackle | easy: burst sheet |
| 31 | eqdrop | FROM THE SKY (equip) | earned | the look ARRIVES: rarity column, a bundle drops into his hands, swung on, gold ring | swap is one frame behind a cloth | easy |
| 32 | eqweave | WOVEN ON | earned | the look is MADE on him: a gold seam rises from boots to hair; below it the new coat | the seam is a hard line through the figure | easy: ClipsDescendants frame growing |
| 33 | eqmirror | THROUGH THE MIRROR | ROBUX | a PREVIEW you walk into: rainbow mirror, reflection already wears it, he steps through | reflection is the mirrored sprite; glass flat | easy |

## Hard to port (COMMON 12)
Everything is sprites moved, swapped, rotated; per item above. Watch: translucent light pools (lamp) and the rainbow sweep on the crystal foe (needs a pre-cut mask image); the woven seam and the mirror reflection need a clipping frame (ClipsDescendants); the ink brush and ribbon need ~16-40 small pooled images each; free rotation of gears is fine, of figures is avoided.
