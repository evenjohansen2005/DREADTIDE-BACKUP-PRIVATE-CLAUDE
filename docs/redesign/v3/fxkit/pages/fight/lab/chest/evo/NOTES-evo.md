# NOTES-evo (brief 104, 2026-12-15, Opus 5.5 helper)

Files: genome.js (21 genes, key = 'C' + 21 base-36 chars), chestgen.js (bake at art res 88x80, floor (44,72), flat ramps + 1-art-px ink outline, whole-number scale; idle auras on the art grid), evolve.html/.js (EVOLVE page; `?sheet=N[&seeds=k,..][&exact=1][&rs=n]` = sheet mode), sheet.js.

Repeat: server `cd docs/redesign/v3 && python3 -m http.server 8782 --bind 127.0.0.1`; `node sheet.js 96` (random, rs=7); `node sheet.js 48 <6 seed keys>` (children); `EVO_EXACT=1 node sheet.js 6 <keys>` (draw exactly). ~0.4 s per 96.
Seeds (regular A, gold B, diamond B, ruby B, deep-sea A, kraken): Ce40610020300300001421 Ce40720031401710015300 Cc40156500511530023420 Caa473aa00322a00066422 Ce20711120301252947820 Cg52518824705847237420

Check (23:08 UTC): evolve.html 0 page/console errors, 0 failed requests; 3 generations (like 3, BREED) + UNDO + EXPORT + reload (localStorage kept) by script. pixelgrid on the body of chests 7, 20, 63, 74 of the random sheet: 100% PASS each (a crop that includes the smooth halo/ground glow around a chest fails, as allowed for light).

Random sheet verdict (lead-helper eye, 96, rs=7): ~29 good, ~22 passable, ~31 meh, ~14 ugly. Ugly causes: clam / barrel bodies with a pointed bottom (lemon, disc, UFO silhouettes); strongbox + gable/arch = rocket or house; clashing stacks (yellow gold + green kelp + pink); too many parts on a small body (tentacles + coral + spikes). Kraken seed is busy: tentacles and coral crown fight on a dark body.
Not done: open state, idle animation judged only as stills, rarity colour not tied to chest tier.
Children sheet (48 of the six seeds): ~30 good, ~6 ugly (strongbox + arch/gable towers again: 7, 20, 29; tentacles on a narrow body: 13, 34).

## ROUND 2 (2026-12-15 23:34 UTC): BIG chests, harmony, strict score
- chestbig.js (new): body 56-104 art px wide (112-208 screen px at the 2-px grid), 5-tone ramps (k d m l h), warm rim on the left edge, cool deck bounce, a shadow band under the lid overhang, a 1-px ink outline; planks with seams, grain, knots and nails; bevelled straps with rivets, a cast shadow and hinge plates; rope twist; chain links; tentacles (a tapering tube with a sucker row, curling tip, gripping the sides); faceted gem eye with a glint; shaded barnacles, coral, kelp and coins; a banded drop shadow (in idle). v1 still works with `?v1` (sheet: EVO_V1=1).
- genome.js: HARM table + harmonize() inside the lead's tidy(); hue shift +-10. 0 clashing pairs in 1000 randoms. Coral is now red-orange reef coral; straps and trims are always hardware (no pink straps).
- Score 0-100 = silhouette 20, colours 10, contrast 15, BUSY-NESS (edge density) 25, parts budget 15, harmony 15 (pairs, candy pink, >=3 hue families, beak on a bright chest, sea-stars on gold/coral, shell corners + 2 ornaments). sheet.js: EVO_MIN=60 keeps drawing until n pass, sorted by score; the label colour is the score band.
- Evolve page: 4 x 6 big tiles at 2x, the page scrolls, 3x loupe. Script: 3 generations + UNDO + EXPORT + reload: 0 errors, 0 failed requests.
- pixelgrid: 6 big chests (3 per sheet), body crops: 100% PASS each.

### Honest verdict (my eye, strict: GOOD = would sit in a polished game next to the captain)
- Random sheet (rs 11, EVO_MIN 60; 24 of 25 passed): 8 GOOD, 12 MEDIOCRE, 4 BAD. The bad ones: overgrown kelp drapes on silver, a beak lock on pale bone/driftwood, a bone chest with green spires + beak + shells, and a pale clam with a black beak. The mediocre ones are long flat coffers whose small lock gets lost, 3-4 parts competing, and plain seaglass/silver with no focal point.
- Children of the six seeds (24): 13 GOOD, 9 MEDIOCRE, 2 BAD. The bad ones are a stone chest with a pink eye under a heavy halo and a lure, and a silver chest with coral + pearl + beak. Breeding from good parents is what makes quality; random genes alone do not.
- The SCORE is weak: it only rejected 1 of 25. It ranks the clutter lower (busy-ness separates them), but 2 of my 4 bad random chests scored 86-93. Taste rules still beat the metric: no beak off dark chests, no shells + ornaments, kelp drape only on wood.
- Still weak parts: shell corners (beige blobs), kelp drape (noise), the clam (a blob, the weakest silhouette), coral body texture (polka dots), and the Ruby seed's brick-like gable roof.

## ROUND 3 (2026-12-15 23:40 UTC): crafted parts + breeding novelty
- Parts rewritten in chestbig.js: CORAL = a recursive branching colony (thick base, thinner forks, lit round tips, a few polyps on the lit side; one colony or a big + small, off-centre; orange or deep-red sea fan). SHELL = scallop with ribs, a wavy lip, hinge ears and a pearly (white/ice-blue) sheen, 21x17. TENTACLES = round tubes (dark underside, lit upper edge) rising from the deck, hugging the sides, curling inward over the lid; sucker rows shrink toward the tip; a 3rd/4th crosses the front. CRYSTALS = faceted prisms (lit / mid / dark face + a bright edge, a lit tip) in clusters of different heights from 1-2 roots. CLAM = two radially ribbed halves with growth rings, a scalloped glowing seam and a pearl as its lock (no straps on a shell). GOLD/SILVER straps = a stronger bevel + one sharp 4-point glint per band.
- Breeding (evolve.js breed, also used by sheet.js): one big mutation (0.5) per parent, 4 of 24 fresh randoms, no ornament / band style on more than 40%. Children sheet: max share 9/24 (chains and coral crown each 38%).
- parts-before-after.png = each part OLD | NEW (one image). pixelgrid on 3 big chests: PASS.

### Strict counts (my eye; GOOD = next to the captain in a polished game)
- Random (rs 11, same 24 genomes as round 2, EVO_MIN 60, 24 of 26 passed): 10 GOOD, 11 MEDIOCRE, 3 BAD (round 2: 8 / 12 / 4). The clams went from bad to good (3 of the 10). Still bad: the kraken beak on pale driftwood, a bone chest with spires + beak + shells, and kelp drape grown over silver.
- Children of the lead's six picks (24): 11 GOOD, 10 MEDIOCRE, 3 BAD. Best: tentacles curling around the chest (3 of them), the crystal-crowned gold chest. Bad: a long flat crystal box with shells + kelp, a tiny flat silver box, a beak on a bone 'fence'.
- PART VERDICTS (before -> after): clam bad -> good; tentacles mid -> good; crystals mid -> good; shells blob -> passable (still small at fight size); coral antlers -> better but one colony still reads as 'a red tree' (needs a second species: sea fan or brain coral); gold glint is subtle.
- NEW WEAKEST PART: the CHAINS ornament draws as thin gold squiggles that read as cracks (9 of 24 children carry it). Next to fix: chains, then kelp drape, then the score (it still passes almost everything: 24 of 26).
