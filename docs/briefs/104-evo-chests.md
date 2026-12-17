# Brief 104: THE VARIATION ENGINE v1: a CHEST GENERATOR (genome -> in-style pixel chest), an EVOLVE page (pick, breed, again), and a headless SHEET maker with metrics.
Written 2026-12-15 22:57 UTC by Opus 5.5 (brainstorm 63; his entry 163). Helper: Opus 5.5, medium effort. At the same time: 101 (thunder/kraken/calamity/finale2/chain2) and 103 (hero.js, juice.js): never touch their files.
GOAL (one sentence, what he will SEE differently): a tab where 24 new chests appear, he clicks the ones he likes, presses BREED, and the next 24 are children of his picks, forever, at no cost; and I can print 100s of chests on one sheet in seconds.

## His words (verbatim)
- "it has to be generated FAST, and CHEAP, to make genuinely TONS, AND TONS, AND TONS, AND TONS of different variations for everything you are going to make" (163)
- "generate it again and again, where you learn from the good ones, the bad ones, learning and learning, so this has to be INSANELY cheap, but it NEEDS to provide good quality." (163)
- "Im not sure about that chest you have right now at all, does it even match how our game currently looks?" (160)

## COST RULES FOR YOU (this brief is complete on purpose)
- Read ONLY: docs/briefs/ART-DIRECTION.md (rules 0, 3, 13), docs/research/2026-12-15-brainstorm-63-variation-engine.md, and from chest/chests.js only enough to see how the five current chests look (to write them as SEED genomes). Do not read other files. Do not explore the repo.
- Look at your own output as CONTACT SHEETS (one image), not frame by frame.

## Files you own (and ONLY these): NEW folder docs/redesign/v3/fxkit/pages/fight/lab/chest/evo/
- genome.js: window.GENOME = { random(rng), mutate(g, rng, strength), cross(a, b, rng), seeds: [...], key(g) } (key = a short string code of a genome, copy-pasteable, and GENOME.parse(key)).
- chestgen.js: window.CHESTGEN = { render(g, artScale, t) -> canvas, idle(ctx, g, x, y, artScale, t) (draws it with its aura animating) }. Drawn at ART resolution with flat ramps + a 1-art-px dark outline, then scaled by WHOLE numbers (pixel grid by construction).
- evolve.html (+ evolve.js): the EVOLVE page (below). sheet.js: node + playwright: "node sheet.js [n] [seedKey...]" -> evo-sheet-<time>.png (n chests, 8 per row, each on a deck tile at 2x with its key under it) + evo-metrics.json. NOTES-evo.md.

## THE GENOME (every value has a range; the parts lists are SEA/PIRATE only)
- body: w 22-44 art px, h 12-24; shape: box | tapered | barrel | coffer (low, wide) | tall strongbox | clam | footed (on 4 small feet).
- lid: h ratio 0.25-0.6 of body; shape: flat | dome | arch | gable (peaked roof) | crown (notched top) | stepped.
- material (body) and lidMaterial (may differ): oak | tarred wood | driftwood | iron | gold | silver | crystal | coral | black pearl | bone | ruby lacquer | sea-glass. Each = 3 tones + 1 highlight (you choose good ramps; warm, saturated, the game's palette).
- bands: count 0-4, style: iron straps | gold trim | rope | chain | tentacles (with suckers) | kelp; material.
- corners: none | caps | spikes | shells | studs.
- lock: padlock | keyhole plate | gem EYE (big, glowing) | anchor clasp | skull clasp | beak | shell clasp | rope knot; size 0.6-1.6.
- ornaments (0-3 picked): coins spilling | barnacles | crystal spires | coral crown | lantern lure on a stalk | sea-stars | pearls | chains hanging | kelp drape | gem studs.
- aura: none | gold glints orbiting | frost motes rising | bubbles | bioluminescent specks | crackling arcs | warm halo pulse; colour from the rarity list (ART-DIRECTION rule 3) or the material.
- palette shift: hue +-20 deg, value +-10% (small).
- SEEDS: write the five current tier chests (regular A, gold B, diamond B, ruby B, deep-sea A as they look in chests.js) and the Kraken's chest (black pearl, tentacle bands, coral crown, pearl, beak) as genomes.

## THE EVOLVE PAGE (evolve.html, 1280x720, the game's font jersey25 from ../../../../shared/jersey25.woff2)
- A grid of 24 chests (6 x 4), each on a small deck tile, at 2x (fight size) with its aura idling, and a "4x" toggle for a close look.
- CLICK a chest = like (gold frame; click again = unlike). BREED: the next 24 = children of the liked ones (crossover of two liked parents + mutation; if one liked: mutations of it; 3 of the 24 are fresh randoms so it never collapses). RANDOM: 24 fresh. UNDO: back one generation. A generation counter.
- EXPORT: a box with the keys of the liked chests (copy-paste); IMPORT: paste keys to breed from them. Everything kept in localStorage.
- Big, clear buttons; no text walls (HIS-TASTE: no pages of text).

## Check (own server port 8782; desk 1280x720)
- evolve.html: 0 page / console / failed requests; 3 generations clicked through by a script (like 3, BREED) without errors.
- sheet.js: one sheet of 96 random chests and one of 48 children of the six seeds. LOOK at both (they are single images) and say honestly: how many of 96 look GOOD (would sit in the game), how many ugly, and which parts make the ugly ones ugly.
- pixelgrid.py on 3 chests on the sheet (must PASS, by construction).

## Report (under 150 words, weakest first)
The share of good vs ugly on the random sheet, the weakest parts, files made, what you did NOT check. No praise. One round, then stop.
