# DECK BOSS MODEL SHEETS: GRAVEKEEL, BISHOP UNDERTOW, OLD GRUDGE (Opus 5.5, boss designer, 2026-12-16)

> **OWNER VERDICT (entry 239):** "bishop undertow looks like he could be in the game, gravekeel doesnt look like the game, nor does it make sense like any sea thing at all".
> GRAVEKEEL is REJECTED (off-style, not a sea thing) and must not be touched again. OLD GRUDGE was never shown and is dropped. BISHOP UNDERTOW passed.
> What came next is in `BISHOP-V2.md`: the v2 still, the animation, and two new sea bosses made the Bishop way.

These are designs only, with no animation. They are invented content and are not in the game. The art is code-drawn pixel art with no image-generation AI. The lead reviews these boards before anything goes to the owner (entry 226: "They dont look good AT ALL??").

## The boards (one PNG per boss)
- `board-gravekeel.png`, `board-bishop.png`, `board-grudge.png`. Each board holds four views and the design text:
  1. HERO: the boss alone at 3x on dark.
  2. DECK: the real fight page at desk 1280x720 and game scale (2 screen px per art px), with SORREL, WREN, the captain, the Harbour Warden (at his live 2.6x) and the boss.
  3. SILHOUETTE: the boss filled black.
  4. PHONE: a 9:16 crop (270x480 art px) shown at 360x640.
- `out/<boss>final-board-deck.png` and `out/<boss>final-board-phone.png` are the views as separate files. `out/<boss>final-hero.png` is the hero render. `out/<boss>final-art.png` is the art-resolution sprite (RGBA).

## The three designs
| | GRAVEKEEL | BISHOP UNDERTOW | OLD GRUDGE, THE HARPOONED |
|---|---|---|---|
| what | a ship that drowned with all hands and stood up: a hull section with its planks torn off the front, the frames (ribs) showing, a carved figurehead for a head, broken masts and a torn sail on its back, one arm dragging a mast-top club, one raised hand of grapnel hooks | a drowned squid-priest: the squid's mantle is his mitre, gold W-pupil eyes, a beard of tentacles, a cope of waterlogged sailcloth with tentacles spilling from the hem onto our deck, a whale-spine crozier with an ammonite crook | a sperm whale that walked out of the sea to settle a debt. He rears on his hind legs with the jaw dropped open, a back full of harpoons (two still carry rags of their ships), ropes trailing, squid-sucker ring scars, one milky eye and the fluke raised behind |
| home sea | THE SHIPS' GRAVEYARD | THE CATHEDRAL TRENCH | THE RED WAKE (the old whaling grounds) |
| gimmick (one line) | every hit it lands tears a plank off OUR deck and nails it over its ribs, which heals it and hides the light; snap a frame, then shoot the lantern through the gap | each censer swing lifts the tide one plank up our deck; at the third the deck floods and the crew crawl; cut the censer chain to drain it | he tears a harpoon out of his back and hurls it, and it stays in our deck as a hazard lane; hit the glowing wound and he rears, and the harpoons fall out |
| ONE story light | the ship's last lantern (amber), hung INSIDE the ribcage: light through the ribs | the censer, a ship's lantern of drowned green fire that lights his face and beard from below | the old bomb-lance wound in his flank, leaking cold blue |
| ONE focal glow | the figurehead's cold white-cyan eyes | gold eyes with W pupils | one burning red eye |
| silhouette (black-fill test) | a hunched giant with mast "horns", a sail, a club reaching forward and a hook-hand raised. It reads | a spire and triangle: mitre fins, crook spiral with the censer hanging, raised clawed hand, robe flaring to tentacles. It reads best of the three | a block head with teeth, harpoon spikes and a raised fluke. It reads, but as a "sea-rex" |
| height (art px, crew = 58) | 177 to the mast stumps, head top ~148, 209 wide | 171 (mitre + crook), 163 wide | 167, 232 wide |
| pixel grid | 100% on the 2-px grid (tools/pixelgrid.py), 182 colours | 100%, 230 colours | 100%, 153 colours |

Shared rules: the game's #0A1226 outline, ink lines where parts overlap, 5-7 flat tones per material, a 1-px dusk rim (#E8968A) on the upper-right edges, the story light in up to three flat warm/cool steps, and a flat-ring light pool on the deck under the light. Barnacles, kelp, rope twist, chain links, plate seams, wood grain, copper sheathing and cloth folds are all real pixel detail.

## How I got here (iterations, honestly)
- PAPER STAGE: I wrote five concepts as text and checked them against the rejected six and against each other for distinct silhouettes (square, spire, arch). I did not draw thumbnails. The black-fill test on each board stands in for that step.
- HULLBREAKER, a walking ironclad (v1 to v3, `hullbreaker.py` and `hullbreaker_v1.py` / `_v2.py`): DROPPED BY ME. v1 was round ellipsoid balloons with a striped hull and a "beak". v2 made the torso a casemate whose front was a face, which turned it into a cartoon robot with an orange grin. v3 added slit eyes and a tooth grate, and it still read "cute robot / diving suit". That is the same family as the rejected OLD TOLL. I replaced it with GRAVEKEEL, which keeps the weight but gains a story and a light that does something.
- GRAVEKEEL: v1 (`gravekeel_v1.py`) had horizontal "human" ribs. They were hidden behind the arm, and the lantern was invisible. v2 turned them into a ship's frames (vertical ribs over a dark hollow), snapped one frame, and moved the lantern into the gap. The light now ignores occlusion, so it rims the ribs from inside. v3 (`gravekeel_v3.py`) gave the copper sheets lips and nails and scaled the boss to 0.8 so it fits the height band.
- BISHOP: v1 (`bishop_v1.py`) had a pink "squid hat", a censer too far away to light anything, and a wide gold band that read as a slab of light. v2 (`bishop_v2.py`) made the mantle pale lilac and taller with bigger fins, moved the censer next to the face (which now lights green), narrowed the orphrey, darkened the gold, enlarged the hem tentacles and stopped the light from flooding the robe. Final: scaled to 0.86.
- OLD GRUDGE: v1 (`grudge_v1.py`) was a knuckle-walking "whale-hippo": a dark blob barely taller than the Warden, with the wound light flooding a flat disc. v2 (`grudge_v2.py`) made him bigger, with a lighter slate skin, a curled tail with the fluke up, rags on the harpoons, a milky eye and a smaller light. It was still a hippo. v3 (`grudge_v3.py`) made him REAR (chest up, jaw dropped, a flipper reaching for the crew), added pale throat pleats and ring scars, and scaled him to 0.85.

## Self-critique against the six rejected bosses (lesson 38)
| the six had | these three |
|---|---|
| NO SCALE (barely taller than the crew) | 2.9-3.0x the crew's height, taller than the Warden (~118) by 50-60 art px, and wide stances (163-232 px). On the deck they dominate the right half |
| toy-like, flat, few colours, no weight | every form is shaded in 3D from a depth buffer (px3d.py), with ink overlaps, crevice darkening, a cast key shadow and 5-7 tones per material. The bodies stay in the dark half of their ramps, so the lights carry them |
| no strong light | one story light per boss lights its own body (ribs, face and beard, flank) and pools on the deck; each has a different hue (amber, green, blue) |
| generic shapes (trident man, doll on a cart, blob, jellyfish, diving suit, sheet ghost) | each shape carries a sea story: a walking wreck with a figurehead, a squid whose mantle is a mitre, a harpooned whale. I killed my own diving-suit-like ironclad for this reason |
| no design stage | 2-3 versions each with a written critique, plus four checks per board |

## Next to the Lantern Maw and the Harbour Warden (honest)
- The MAW still wins on drama. It fills the frame, is nearly monochrome dark teal, and has one huge glow. Our bosses must share the frame with the crew at game scale, so none of them gets that "one light in the dark" purity. GRAVEKEEL (the lantern inside the ribs) comes closest. BISHOP's green underlight on the face is the second-best moment.
- The WARDEN is simpler and flatter, and reads instantly: a clear person in a navy coat. Our three are more detailed and darker. At desk size they read. At phone size, GRAVEKEEL and BISHOP read and GRUDGE gets muddy.
- STYLE MATCH: all three are 100% on the 2-px grid with the shared outline (R25), but they are more rendered than the crew. They use 150-230 colours against the captain's 57. They will look "boss-grade" next to the crew, a step up in finish. The lead should judge whether that gap is a feature or a mismatch.

## What still looks weak (fix before anything moves)
- GRAVEKEEL: the figurehead reads "grumpy carved man" more than terrifying, and needs a stronger brow, a deeper crack, maybe a carved crown. The copper feet still read a little like tiles. Brown on the brown deck leans on the outline and rim.
- BISHOP: the near sleeve ends in a round ball under the hand. The gold hem with torn notches reads like a comb. The mitre is one flat cartoon shape. A squid face with a tentacle beard sits close to the Lovecraft look (public domain, not an IP risk), and the mitre and crozier are what make him ours.
- OLD GRUDGE: the weakest of the three. He reads "whale-rex / dinosaur" before "whale". The bone claws read as a bundle of sticks. The wound and lance get small at phone size, and the navy body melts into the dark enemy hull without the rim. If only two go forward, take GRAVEKEEL and BISHOP.
- ALL: there is no animation test yet (the poses are fixed). Frames, the "move" and "hit" poses, and the stage-2 looks are not designed. The deck pools are flat rings and fine as a still. The phone crop cuts the bosses' backs (by design, the face stays in frame).

## Files and how to rebuild
- `px3d.py` is the renderer: a numpy port of the seaking SCULPT idea with super-ellipsoids, swept tubes, flat facets, a story point light with steps, a silhouette rim, ink and outline, plus helpers for tentacles, rope and chain. `sheet.py` builds the boards. `make.py` runs the three bosses.
- `gravekeel.py`, `bishop.py` and `grudge.py` are the final designs. The `*_v*.py` files are the earlier iterations, kept for the record. They import the current px3d, so they may not reproduce their old picture exactly.
- `assets/` holds the fight page's sky, enemy ship, mast and deck layers plus the crew idle strips and `warden.png`. They were re-captured read-only from slice2 by `deck-capture.js` on 2026-12-16, and the layers are pixel-identical to the deckboss-fable capture. slice2 was not edited.
- Rebuild: `cd docs/redesign/v3/fxkit/pages/trailer/bossdesign && python3 make.py all final` (about 5 s), then copy `out/<boss>final-board.png` to `board-<boss>.png`. Grid check: `python3 tools/pixelgrid.py <2x crop> ...` (100% for all three).
