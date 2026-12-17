# Brief 105: THE ANIMATIC: three reveals as FILMS, one still per SHOT (with its ms and what moves), judged before anything is animated.
Written 2026-12-15 23:55 UTC by Opus 5.5 (brainstorm 64; docs/REVEAL-BIBLE.md; his entry 165). Helper: Opus 5.5, medium effort.
GOAL (one sentence, what he will SEE differently): a shot-by-shot film of a reveal where value is readable from the first second, every outcome has a held breath before it, and the rarer it is, the more it becomes a movie.

## His words (verbatim)
- "It needs to be WAY more cinematic, way better animations, its still lacking on the dopamine part" (165)
- "the F-S is way too quick and way too boring, then the result just happens immediately" (165)
- "how will I know if a golden chest is good, compared to like KRAKEN chest or something? Chest is still small on that page." (165)
- "It needs to get cooler and more cinematic the LONGER / RARER you get of each type, and it must be something players want to watch happen." (165)

## COST RULES (this brief is complete on purpose)
Read ONLY: docs/REVEAL-BIBLE.md (all), docs/briefs/ART-DIRECTION.md (rules 0, 3, 13-24), research/2026-12-15-brainstorm-64-cinema-and-the-brain.md sections 3-4, and the headers/APIs of the files you reuse. No repo exploring. Judge from contact sheets.

## Reuse (READ ONLY)
- chests: chest/evo/genome.js + chestgen.js + chestbig.js (GENOME.seeds 'gold B' and 'kraken' at the big size; also the regular seed).
- the deck: chest/chest.js deck layers (deck-*.png), the captain drawing.
- REACTION PANELS: slice2/hud-card-*.png (the skill-card portrait art) as the style and source for manga cut-in panels of the captain's face.
- the weapon: m4 weapons (the Lighthouse Lance 'lighthouse', the World Anchor 'worldanchor') via the m4 rasteriser (see slice2/wpn.js header), with the tier dress from chest/boards2.js if easy.
- the maelstrom CALAMITY look: chest/boards2.js (K1).

## Files you own: NEW chest/animatic.js, animatic.html, NOTES-animatic.md, animatic-*.png.

## What to make (stills only; each still = one SHOT at 1280x720 with a caption: shot type, ms range, what moves, which bible rule it serves)
1. A REGULAR chest -> COMMON -> D (~1.5-2 s, 2 shots): proves small results are quick and plain.
2. A GOLD chest -> LEGENDARY -> A (~9-10 s, 9-11 shots): the TELL (the light that says "better than Regular" before the chest is seen), THE LADDER (the six chest silhouettes, Gold lights #2), the chest landing in a CLOSE-UP that fills the frame, a DELAY RAMP before the rarity (pulses quickening), the rarity climb with ESCALATION (each step a new layer; LEGENDARY gets slow motion + letterbox), a REACTION PANEL (the captain's eyes widen), CLUES before the weapon (gold light -> a polearm silhouette in shadow -> its glow -> the grade), the GRADE as a film (the TEST CUT shot as medium -> close-ups on each cut -> the last cut in slow motion -> the near-miss at the cannon held with a reaction panel), a HELD BREATH, then the RESULT (silhouette -> name -> stats -> "+% vs yours") and a VICTORY HOLD.
3. A KRAKEN'S chest -> CALAMITY -> S (~18-22 s, 14-18 shots): everything above, bigger: an establishing shot of the still sea, the kraken's gift, the ladder's top lighting, the maelstrom as the CALAMITY world event, the longest held breath, the S as the cannon split in two (no near-miss), the crew's faces in panels, the victory hold with the weapon alive (tier dress).
4. NO sails metaphor. The chest fills 40-60% of the frame height in its close-ups. Every OBJECT on the 2-px grid. Sea-world only.
5. Three contact sheets (one per result: each shot at 400x225 with its caption), plus animatic.html to step through the shots with arrow keys.

## Do NOT
No animation, no sound, no phone, no image generators, no publish, no edits outside your files.

## Check
- 0 errors on animatic.html (own server port 8783). LOOK at each sheet and say STRICTLY per result: does the value read in the first 2 s? is there a held breath before every outcome? does it get more cinematic as it climbs? which 3 shots are weakest and why?

## Report (under 150 words, weakest first)
