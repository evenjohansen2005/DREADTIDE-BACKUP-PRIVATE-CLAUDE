# w2 WEAPONS OF THE WORLD (weapon artist w2, Opus 5.5; started 2026-12-16 18:49 UTC, written 19:05 UTC)

Seven weapons, one per rarity. Each is made of its tier's WORLD, not "a sword in a new colour". The other artist (w1) draws the classic pirate-sword family; I took the opposite road.

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/w2/index.html (b13's piece with my MYTHICAL; `?tier=COMMON|UNCOMMON|RARE|EPIC|LEGENDARY|MYTHICAL|CALAMITY` swaps in any of my seven; `?g=F..S` as b13). CALAMITY film: w2/cal/index.html (the same piece, tier forced).

## Files
- weapons/<tier>.png: the sprite, 1 px per art px, tip UP (the pose holds it upright). weapons/<tier>-fill.png: THE TEMPER mask (below). weapons/meta.json: size, grip point (where the fist closes), guard row, bbox, length.
- weapons/alt/: every version I threw away (sprites + masks), shown in alts.png.
- sheet.png: all 7 at pose size (6 screen px per art px) on the deck colour; a black-silhouette row (on bone, so black reads); a temper row (each mask filled to 50% on the night colour: the unfilled half darkened, nothing tinted).
- gen.py (all the pixels, in Python; `python3 gen.py`), px.py (the hard-pixel kit: polygons, lines, discs, auto outline, mask writer), sheet.py (`python3 sheet.py [out.png] [names...]`).
- index.html + piece.js: the copy of b13 with the sword swapped (changes marked `w2:`). film.mp4 / watch.png / strip.png (MYTHICAL, strip at the S stamp 11220 ms). cal/: the CALAMITY film (film.mp4 / watch.png / strip.png). poses.png: all seven in the captain's hand, mid-temper (8.6 s) and on the end card (17 s).

## THE TEMPER MASK (the format)
RGBA, same size as the sprite. A = 255 where the sprite has a pixel. R = fill order 1..255 from the guard (hilt end) to the tip; R = 0 on the grip and pommel (never darkened: his fist is there). G = 255 on EMISSIVE pixels (the kraken's suckers and eye, the sun's core and the blade's beam, the trapped violet lightning, the deep's lights, the sea-glass bubbles, the pearls). B unused.
How piece.js uses it: front = the heat's position as an order 0..255. Pixels with order <= front show their TRUE colours; pixels ahead are the same pixels pushed 60% toward ink (#161428); a 2-pixel hot band (#FFF4D8 / #FFB060) rides the front. Lit emissive pixels breathe a 3x3 halo of their OWN colour at 18-40% alpha. No colour is ever laid over a coloured sprite (b13's lesson: red + the v5 bands went brown). The grade materials (v5 driftwood -> white) stay on the ruler and the seal.

## The seven (design logic)
| tier | name | world | silhouette in black | length at 6x |
|---|---|---|---|---|
| COMMON #C8D0DC | THE DECKHAND'S HOOK | the ship itself: an ash boathook pole, a riveted iron socket going to rust, a rope lanyard, a gaff hook | a stick with a question-mark hook: a TOOL, not a weapon. Humble on purpose | 282 px |
| UNCOMMON #5CE06A | THE SEA-GLASS MACHETE | the green island shore: a green bottle knapped into a blade (flat facets, bubbles), the bottle's own lip is the guard, twine, a cowrie, bleached driftwood, a cork pommel | a broad leaf-machete with a bitten (knapped) edge | 294 px |
| RARE #4AA0FF | THE NARWHAL RAPIER | the open blue sea: a whale's spiral tusk with sea-blue in its grooves, a scallop-shell cup, a knuckle bow curling like a wave lip, a sea pearl | the first real fencing weapon: long, thin, a cup and a bow | 318 px |
| EPIC #B060FF | THE BROADSIDE MAUL | gravity (b10's EPIC: the hang, then the slam): a ship's cannon is the hammer head, violet light in its rings, its fuse lit, and THREE CANNONBALLS HANGING ABOVE IT where gravity let them go | a hammer with three floating dots: nothing else in the set looks like it | 312 px |
| LEGENDARY #FFD23C | THE NOONBLADE | the sky at noon (b01/b02 heaven, the golden galleon): a broad blade of sunlight with a white beam down its fuller, held in a WINGED SUN (a sun disc with rays and three tiers of gold feathers) | a sword with wings: the "heavenly" read | 324 px |
| MYTHICAL #FF2E63 | THE KRAKEN'S OATH | the sea at night and the kraken (b03/b05): the blade IS a kraken arm, night-purple skin, a row of suckers lit red down its belly, the tip curled; two arms curl into the guard around the kraken's red slit EYE | an S-curved living blade with a beaded edge and spiral guard | 336 px |
| CALAMITY navy/teal/foam | THE GREAT WAVE | the abyss: one breaking wave of the deep frozen at its crest. Navy along the spine with the deep's lights inside it, the water brightening to teal toward the edge with flow streaks, the crest curls over the tip with foam claws and a HOLLOW under the curl; the guard is the maelstrom's EYE seen from above (a three-arm spiral) | a huge hooked crest with a hole in it, over a spiral disc: the biggest and strangest shape | 342 px |

Size and weight climb with the tier (282 -> 342 px; 13 -> 25 art px wide). Every tier carries its rarity colour as a MATERIAL (the common's iron highlight IS #C8D0DC; the epic's lightning IS #B060FF), not as a tint. Teal/navy/foam appear only on CALAMITY.

## What I tried and threw away (all in weapons/alt/ and alts.png)
- EPIC: four ANCHORS before the maul. v1 (crown spike + arms + flukes) read as a TRIDENT in black; v2 (no spike, deep U) a SLINGSHOT; v3 (shallow U, spade flukes) a Y / tuning fork; v4 (the anchor icon's own arc, arrowhead flukes) still a Y and its flukes clipped the canvas. An anchor only reads with its ring and stock ON TOP and its arms at the BOTTOM, i.e. hanging; held up as a weapon it is a fork. Replaced by the cannon maul (v5), which also ties to b10's floating cannonballs.
- CALAMITY: v1 "the maelstrom frozen" (spiral bands, wave crests off both edges) read as CORAL or a TREE BRANCH: the crests were straight twigs. v2 "the deep within" (a crystal greatsword with an abyss window) was a plain big sword in black. v3 "the kris" (a wavy twisted blade with curl-crests) read as a lump of seaweed. v4 THE GREAT WAVE kept only the parts that read (the whirlpool guard from v1) and made the whole blade ONE shape with one curl.
- MYTHICAL: v2 "the moontide" (a straight bone-rimmed blade with the night sea inside it: stars, a red moon, its reflection, tentacles at the base) is pretty in colour but a plain sword in black. v1 kept.
- UNCOMMON v1: soft "glass" streaks read as a green pickle; v2 cuts the glass into flat FACETS and uses the bottle lip as the guard.
- RARE v1: thin tusk + a smooth dome cup = a blue mushroom; v2/v3 made the cup a scallop fan with ribs; v4 thickened the tusk to 5 px with a bold spiral.
- LEGENDARY v1: a sun-disc guard on a plain blade (small, plain); v2 added the wings; its "ray notches" on the blade edges read as warts in black and were removed.

## The swap into b13 (what changed in piece.js, all marked w2:)
- THE ONE WEAPON is my PNG, drawn 1 art px = 1 shot px in both shots (A at 4x, H at 6x), never recoloured. Other angles (the spin, the 30-degree rest, the ignite) are rotated ONCE per 5.625-degree step by a RotSprite-style method (scale2x three times = 8x, nearest sample), cached; silhouettes are the same rasters filled with one colour.
- The temper reads my mask (above). The F..S span is the mask's span (guard -> tip); the ruler stands clear of the weapon's widest part.
- Draw order: b13 drew the sword BEHIND the captain; with my guards (the eye, the sun, the whirlpool) that hid the most important part behind his hair. Now the captain is drawn first, the weapon in front, clipped 2 px below the grip so the pommel does not cover his face; the 3 px grip over his wider fist reads as held.
- Tiers: all seven (chest rung 1..7, the tier colours, my names). p and base POWER for MYTHICAL/LEGENDARY are b13's; for the other five they are PLACEHOLDERS (CALAMITY p = 0.000593, so its "1 in 67,454" is not from the simulator).
- Not changed: b13's timing, honesty plan, crew panels, card, buttons.

## His words it serves
- "The ending dance animaton is nice like holding our weapon so they can see it what they got" (169): the weapon is what the pose is for; it now sits in front of him, 270-340 px tall.
- "THE MOST IMPORTANT IS GOOD LOOKING" (171) and "cant be slop at all" (81): every weapon is hand-placed pixels with a ramp per material, one outline, judged at 6x on the deck and in black.
- "Every higher tier is a NEW KIND of event, never the same thing in a new colour" (182, the pack's rule): each tier is a different OBJECT from a different place (a tool, a bottle, a tusk, a cannon, the sun, a living arm, a frozen wave).
- "legendary and mythical feels somewhat the same" (182): the Noonblade (straight, winged, gold, day) and the Kraken's Oath (curved, alive, night) share nothing but being held.

## Checks (2026-12-16 ~19:12 UTC)
- film.js w2 30 11220 and film.js w2/cal 30 11220: 592 frames each, 19.7 s, 0 page errors. dump/ deleted after.
- motionlint (MYTHICAL): the cuts it flags (10867, 11233, 11900, 13133 ms) are b13's planned cuts (the S impact, the stamp, the crew panels in/out); I changed no timing.
- Lengths at 6x (bbox): 282 / 294 / 318 / 312 / 324 / 336 / 342 px. In the pose ~270-330 px show above the fist (the grip below the fist is clipped).
- The 1-in-N for CALAMITY (67,454) and every POWER below LEGENDARY are placeholders, not simulator numbers.
