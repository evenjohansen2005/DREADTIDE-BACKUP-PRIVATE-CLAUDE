# Production pipelines and style guides (C6): how individual pixel assets become one world

Scope: pipelines, style guides and art bibles, consistency across many assets, 3D-to-pixel (Dead Cells), procedural and generated pixel art. Single-image technique (ramps, AA, dithering) belongs to C1 and is not repeated here.

Format note: every important finding below uses the brief's 9 fields: (1) claim, (2) source, (3) date, (4) kind, (5) establishes, (6) does not establish, (7) limits, (8) confidence, (9) implication for our game. The required three sub-sections (Takeaway / Cited Findings / Inferences / Gaps) are kept for each key question.

Source-quality note: the strongest primary sources found are Motion Twin's own two Dead Cells deep dives (2018), the 80.lv Dead Cells interview (2017), the Battle for Wesnoth unit-art wiki (a community art bible still in use), the pixel-sprite-generator source code (a port of Dave Bollinger's "pixel spaceships" algorithm), and a Gen Jam 2016 write-up of a part-recombination sprite generator. I found NO primary source describing Sea of Stars' (Sabotage) sprite pipeline or Supergiant's review process; those are recorded as gaps. Some items came only from search-result summaries and are marked so.

---

## Q1. What do professional 2D teams' pipelines look like step by step? What is in a style guide or art bible?

### Takeaway
Documented 2D pipelines are short and concrete: a few named "pillars" decide every later choice, then a fixed technical spec (canvas, foot line, light direction, outline colour, frame counts, file naming) lets many hands match; the public art bibles that work best for pixel art are specifications with numbers, not mood essays.

### Cited Findings

**F1.1 Dead Cells: three art pillars govern all biomes.**
1. Claim: Dead Cells' art direction rests on three pillars: a saturated palette, Celtic architecture, and alchemy/magic (copper, glass, runes); gameplay and technical rules are layered on top of them. Saturation is pushed mainly in the midtones.
2. Source: Gwenaël Massé (with Thomas Vasseur), Motion Twin, "Art Design Deep Dive: Giving back colors to cryptic worlds in Dead Cells" — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-); repeated in [80.lv interview](https://80.lv/articles/interview-with-the-developers-of-dead-cells) ("three core elements" keep very different biomes coherent).
3. Date: 3 April 2018 (deep dive); 8 June 2017 (interview).
4. Kind: practitioner rule, observed in a shipped game.
5. Establishes: a small studio kept many dissimilar biomes coherent with a short list of non-negotiable pillars.
6. Does not establish: that three is a magic number, or how pillars were enforced in review.
7. Limits: self-report by the artists; backgrounds only (two artists).
8. Confidence: high (primary, two independent venues from the same team).
9. Implication: write 3 pillars for our world as testable constraints, e.g. (a) warm saturated dusk palette, saturation strongest in midtones; (b) pirate wood/rope/brass material set; (c) sea-light (one story light per scene). Every generator gets a checklist that asserts these (e.g. no colour outside the master palette; mid-tone S >= highlight S).

**F1.2 Dead Cells background pipeline: grayscale + gradient map + per-level ambience tool.**
1. Claim: parallax background textures were drawn in grayscale; colour came from a gradient map; a biome's palette could be changed by editing the gradient map without redrawing; a custom tool then tuned per-level ambience (light colour, shaders, smoke, water, mist, vegetation density). The Promenade biome was recoloured this way after it clashed with a neighbouring biome.
2. Source: Massé, [Game Developer deep dive](https://www.gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-).
3. Date: 2018-04-03.
4. Kind: practitioner rule / shipped game.
5. Establishes: separating VALUE (drawn once) from HUE (mapped late) lets a team fix colour clashes cheaply and keep all areas in one value structure.
6. Does not establish: that it suits characters (they used it for backgrounds).
7. Limits: Photoshop-era workflow; their game is not pixel-perfect in all layers.
8. Confidence: high.
9. Implication: this is directly codeable. Have every environment generator output INDEX/VALUE maps (e.g. 0..4 per material), then apply a per-area ramp table at the end. Changing an area's mood = swapping one ramp table, never editing generator code. Keep the value step count fixed (2-3 tones + 1 highlight per material, as our look already specifies).

**F1.3 Dead Cells readability hierarchy is part of the guide.**
1. Claim: collision surfaces contrast strongly with the background, which blends smoothly internally; interactive elements (ladders, platforms) sit at intermediate contrast; enemies, projectiles and spells get the highest saturation, contrast and brightness. Recurring gameplay objects share one visual structure (central object, vertical flags, circular stone symbol behind).
2. Source: Massé, [Game Developer deep dive](https://www.gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-).
3. Date: 2018-04-03.
4. Kind: practitioner rule / shipped game.
5. Establishes: a contrast ladder by gameplay role is a style-guide item, not just taste.
6. Does not establish: numeric thresholds.
7. Limits: qualitative.
8. Confidence: high.
9. Implication: encode a 3-tier contrast ladder: background layers limited to a narrow value band (e.g. max luminance difference inside a background layer <= ~25% of full range, low saturation); interactables mid band; enemies/projectiles/loot glow get the top saturation and value plus the 1-px dark outline. A test can render a scene, bucket pixels by layer tag and assert the ordering. Give recurring objects (chests, shrines, shops) one fixed silhouette template each.

**F1.4 Battle for Wesnoth "Creating Unit Art": a community pixel art bible with numbers.**
1. Claim: units are drawn on a 72x72 canvas, centred horizontally, feet about 55 px from the top; light from the artist's upper right; units face lower right; outlines use a darker shade of a similar colour and pure black #000000 must never outline a sprite; shadows at 60% opacity in a specified dark blue; attack animations at least 4 frames (about 6 optimal), defence 2 frames beyond the base frame; file names start with the unit name. Test early against three differently coloured terrains, by swapping an existing unit in-game, and NEXT TO mainline units to check style and proportions.
2. Source: [Battle for Wesnoth wiki, Creating Unit Art](https://wiki.wesnoth.org/Creating_Unit_Art) (summarised also by a secondary blog, [makko.ai](https://blog.makko.ai/what-public-game-art-bibles-say/), which I treat as the same source).
3. Date: living wiki page; undated in the fetch (project active since 2003).
4. Kind: practitioner rule (open-source shipped game with hundreds of units by many volunteers).
5. Establishes: a public example of how a project with many contributors keeps hundreds of sprites consistent: fixed canvas, fixed ground line, fixed light, fixed outline rule, minimum frame counts, and side-by-side comparison testing.
6. Does not establish: a formal review/approval workflow (the fetched page does not describe one).
7. Limits: top-down hex game; their outline rule (no pure black) differs from ours.
8. Confidence: high (primary).
9. Implication: write our equivalent spec as constants in code: CANVAS per class (figure 68 px tall box, boss 115, giant 300+), GROUND_LINE (feet row fixed per canvas), LIGHT_DIR = one fixed direction for all sprites (pick one, e.g. upper-left, and never vary it except for story lights), OUTLINE = darkest ramp step of the local material or one shared near-black (decide once; do not mix), min frame counts per action. Add an automatic "line-up sheet" render: every new figure next to 3 existing approved figures on 3 backgrounds (deck, dusk sea, night).

**F1.5 Liberated Pixel Cup (LPC) style guide: built so strangers produce matching art.**
1. Claim: the LPC guide fixes a top-down ~60-degree orthographic camera, 32x32 tiles (optional 16x16 sub-tiles), character bases in 32x48 and clothing in 48x64 frames, hue-shifted shading (shadows toward purple, highlights toward yellow), black or near-black character outlines with no selective outlining, other outlines a darker local colour; its stated purpose is letting artists who never worked together contribute coherent art.
2. Source: [LPC Style Guide on OpenGameArt](https://lpc.opengameart.org/static/LPC-Style-Guide/build/styleguide.html) (page returned 403 to me; rules taken from the [makko.ai summary](https://blog.makko.ai/what-public-game-art-bibles-say/) and the search summary).
3. Date: 2012 contest (not verified on the page itself).
4. Kind: practitioner rule (public spec; large shared asset base).
5. Establishes: a paper-doll character base + fixed-size clothing layers + one shading rule is a workable public model for many-contributor consistency.
6. Does not establish: quality of the result; it is widely reused but visually generic.
7. Limits: secondary reading only; numbers not verified against the original page.
8. Confidence: medium.
9. Implication: our hats/coats/boots/weapons on one base body should follow LPC's pattern: every equipment generator draws into the SAME frame size and anchor points as the base body, per animation frame, and uses the same shading ramp rule.

**F1.6 Other public art bibles (secondary only).**
1. Claim: 0 A.D.'s Art Design Document says "Gameplay trumps Realism"; texture budget scales with how closely the player looks at something; anything smaller than a hand is textured, not modelled. Riot's League VFX style guide: avoid 0 or 100 value/saturation extremes, one primary element defines the focal point, when complementary colours appear together one must be secondary, effects must read in gameplay. The same blog notes none of the four public bibles it surveyed covers generated art or what must stay constant across separate generations.
2. Source: [makko.ai blog "What Four Public Game Art Bibles Actually Say"](https://blog.makko.ai/what-public-game-art-bibles-say/) (an AI-tool vendor blog; primary documents not fetched).
3. Date: undated in fetch.
4. Kind: secondary summary of practitioner rules.
5. Establishes: typical art-bible contents (tie-break rule, detail budget by viewing distance, VFX hierarchy).
6. Does not establish: anything verified at the primary source.
7. Limits: vendor blog; may paraphrase.
8. Confidence: medium-low.
9. Implication: adopt Riot-style VFX rule as code: one primary effect per moment at full value/saturation; all simultaneous secondary effects capped below it (e.g. max 70% of the primary's saturation, no pure white except the primary's core). Adopt the 0 A.D. idea as "detail budget by on-screen size": sub-3-px details on a 60-px figure get no separate shading.

**F1.7 Small-team scope drives style choice.**
1. Claim: Hyper Light Drifter's creator started in a full-HD illustrated style and switched to a small-resolution pixel canvas because one developer could not produce the larger version; the later 3D game's team wrote "Style Pillars" and translated the pixel art by reducing detail and limiting choices.
2. Source: search-result summaries of [GamingBolt interview](https://gamingbolt.com/hyper-light-drifter-interview-everything-you-need-to-know-about-heart-machines-2d-action-rpg) and [Creative Bloq on Hyper Light Breaker](https://www.creativebloq.com/3d/video-game-design/from-pixels-to-polygons-making-hyper-light-breaker-s-cel-shaded-world) (not fetched in full).
3. Date: ~2015-2016 / ~2023.
4. Kind: practitioner opinion.
5. Establishes: style choices are explicitly made to fit production capacity; "limit choices" is itself a consistency tool.
6. Does not establish: the content of the pillars.
7. Limits: snippet-level evidence.
8. Confidence: medium.
9. Implication: keep the option set small on purpose: one outline width (1 art px), fixed tone count per material, one light direction, a closed master palette. Fewer choices per generator = less drift.

**F1.8 Sea of Stars / Supergiant: no pipeline detail found.**
1. Claim: Sabotage's press kit says it built a custom render pipeline for dynamic lighting over pixel art; the studio grew from 7 to 25 people during development; concept/character design was by one artist (Bryce Kho) who also illustrated the studio's earlier game. Supergiant says it is "first and foremost a game design-led team"; its art director has led art since 2010 across all its games.
2. Source: search summaries of [Sabotage press kit](https://sabotagestudio.com/presskits/sea-of-stars), [3dtotal interview intro](https://store.3dtotal.com/blogs/interviews/an-interview-with-bryce-kho) (fetched; intro only), [MCV/Develop on Hades art](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/).
3. Date: 2023 (Sea of Stars); 2020 (Hades).
4. Kind: observed / interview.
5. Establishes: both studios centralise character design in one lead designer and keep one art director across projects (a single "eye" is their consistency mechanism).
6. Does not establish: their step-by-step pipeline or review format.
7. Limits: thin evidence.
8. Confidence: medium for the facts stated, none for pipeline details.
9. Implication: we need one "on-model authority": a reference sheet (canonical figure, canonical chest, canonical monster) that every generator's output is compared against, standing in for the single art director.

### Inferences
- A typical small-team pixel pipeline, assembled from the above (not one source): pillars -> technical spec (canvas, ground line, light, outline, palette, frame counts) -> model sheet / canonical reference -> production in batches -> line-up test next to approved assets on several backgrounds -> late colour pass via gradient map / ramp table.
- For a code-drawn game, the "style guide" should exist twice: as human prose and as constants + assertions in code. The second is what prevents drift.

### Gaps
- No primary Sea of Stars or Supergiant pipeline/review document found (interviews located were promotional or intros only).
- I did not open the original LPC, 0 A.D. or Riot documents (403 or not attempted); their numbers come from one secondary summary.
- No public source found on thumbnails/silhouette passes as formal pipeline steps at a named pixel studio; this is commonly taught but I did not find a citable primary source within budget (see C2 for silhouettes).

---

## Q2. How do teams prevent style drift across hundreds of assets? How are reviews run?

### Takeaway
The documented mechanisms are: fixed specs with numbers, a closed palette organised by material ramps, late global recolouring instead of per-asset colour picking, reuse of parts, and side-by-side comparison testing against approved assets on several backgrounds. Formal review rituals are rarely documented publicly.

### Cited Findings

**F2.1 Side-by-side testing as the review.**
1. Claim: Wesnoth asks artists to test new unit art early on three terrains of different colour, by replacing an existing unit in-game, and next to mainline units to check style and proportions.
2. Source: [Wesnoth wiki, Creating Unit Art](https://wiki.wesnoth.org/Creating_Unit_Art).
3. Date: living page.
4. Kind: practitioner rule.
5. Establishes: a concrete, repeatable consistency check.
6. Does not establish: who approves.
7. Limits: community project.
8. Confidence: high.
9. Implication: build an automated "line-up" page: each new/changed asset rendered at 1x and 2x beside 3 approved reference assets of the same class, on 3 backgrounds (bright deck, dusk sea, dark night), plus a black-silhouette version. Review = look at this sheet, not at the asset alone.

**F2.2 Material ramps as the palette unit.**
1. Claim: in a sprite generator that recombined parts of a commercial 16-bit sprite set, the author normalised input colours to base shades per material (e.g. 5 cloth, 5 metal, 4 skin shades), grouped palette colours into ramps by material (primary/secondary cloth, hair, skin, metal, wood, leather, gemstone, a dark accent), because colours that suit one material look wrong on another; metal ramps span a wider light-to-dark range than cloth ramps.
2. Source: David York, "Gen Jam 2016: Procedurally generating sprites" — [Game Developer](https://www.gamedeveloper.com/programming/gen-jam-2016-procedurally-generating-sprites).
3. Date: 30 Nov 2016.
4. Kind: practitioner rule (jam project).
5. Establishes: material-keyed ramps make recolouring safe; random colour per pixel/part is not.
6. Does not establish: results at scale or a quality rate.
7. Limits: one-day jam project; used licensed art as input.
8. Confidence: medium-high.
9. Implication: our master palette should be a table MATERIAL -> ramp (wood, rope, sailcloth, brass/gold, iron, skin tones, scales, water, foam, gem per rarity). Generators may only request (material, step). Metal/gold ramps get a wider value range (e.g. 4 steps incl. specular) than cloth (3 steps). Rarity colours (#5CE06A, #4AA0FF etc.) live as their own ramps, used only for rarity signals.

**F2.3 Part reuse and shared structures.**
1. Claim: Dead Cells reused old 3D components (and attachable parts like armour) for new monsters, which the artist calls the most useful time-saver; recurring gameplay objects share one visual structure.
2. Source: Thomas Vasseur, "Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells" — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-); Massé deep dive (above).
3. Date: 25 Jan 2018.
4. Kind: practitioner rule / shipped game.
5. Establishes: reuse of parts is both a speed and a consistency tool.
6. Does not establish: how much reuse players notice.
7. Limits: self-report.
8. Confidence: high.
9. Implication: build figures from a shared part library (heads, torsos, limbs, hands, hats) with fixed anchor points; new enemies should be new combinations + 1-2 new signature parts, not new code from scratch.

**F2.4 Late, global colour control prevents clashes.**
1. Claim: Dead Cells recoloured a whole biome by editing its gradient map after it clashed with its neighbour.
2. Source: [Massé deep dive](https://www.gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-).
3. Date: 2018.
4. Kind: shipped game.
5. Establishes: consistency problems often appear only when areas sit next to each other; a single colour control point makes them cheap to fix.
6. Does not establish: anything about characters.
7. Limits: as above.
8. Confidence: high.
9. Implication: review areas in sequence (a strip of thumbnails of every area in play order, like a colour script) and keep each area's colours in one table so fixes are one edit.

### Inferences
- The common thread: consistency comes from shrinking the decision space (fixed numbers, closed palettes, shared parts) and from comparing assets to each other, not judging each in isolation.
- For a code-drawn game, linting is possible where hand-drawn teams rely on eyes: palette membership, outline continuity, foot line, bounding-box height per class, light-direction sign of the highlight offset, tone count per material.

### Gaps
- No public, detailed description found of critique/review meetings at a pixel-art studio (cadence, who signs off). Interviews mention single art directors but not the process.
- No measured study on style drift found.

---

## Q3. Dead Cells' 3D-to-pixel pipeline: how, why, limits. When do 3D blockouts help a 2D workflow?

### Takeaway
Dead Cells modelled and animated characters in 3DS Max, rendered them tiny with no anti-aliasing through an in-house tool, exported each frame with a normal map and shaded with a toon shader. It was chosen because one artist had to make many animations and wanted cheap retakes and part reuse; the cost was lower detail and flickering pixels that were never fully cleaned.

### Cited Findings

**F3.1 The pipeline, step by step.**
1. Claim: (1) draw a simple 2D pixel model sheet; (2) build a deliberately rough 3D model and skeleton from it in 3DS Max (characters are only ~50 px tall in game); (3) render with a homebrew tool at very small size with no anti-aliasing; (4) animate keyframes as in 2D, add interpolation frames only once timing/poses work ("Never in-between"); (5) export each frame as PNG plus a normal map; (6) render volume with a basic toon shader, export as a frame sequence (blend modes can be added); (7) use VFX for motion, impact and strength.
2. Source: Thomas Vasseur, Motion Twin — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-); corroborated by [80.lv interview](https://80.lv/articles/interview-with-the-developers-of-dead-cells) ("models and animation are all done in 3DS Max by one guy").
3. Date: 25 Jan 2018; 8 Jun 2017.
4. Kind: practitioner rule / shipped game.
5. Establishes: a working production route for ~50-px characters with many animations by one person.
6. Does not establish: per-animation frame counts (not given; the earlier prototype ran animations at 30 fps).
7. Limits: depends on a custom tool; the article states detail is lower than hand-drawn art.
8. Confidence: high.
9. Implication: our code-drawn figures are already "rigs": the equivalent is to animate by keyframed pose parameters (joint angles, offsets) and RASTERISE each frame without anti-aliasing at the final art resolution (640x360 canvas), never draw at high-res and downscale. Treat pose timing as data so retakes are number edits.

**F3.2 Why: staffing, retakes and reuse.**
1. Claim: the team was understaffed (the artist was the only artist for about a year and lacked the hand-drawing speed); changing a weapon's speed meant moving keyframes, so dozens of timing tweaks took minutes; reused 3D parts saved "hundreds of hours"; the 2D-hand-animated Flash prototype had been too slow.
2. Source: [Vasseur, Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-).
3. Date: 2018-01-25.
4. Kind: practitioner opinion/report.
5. Establishes: the main win is iteration speed on game feel and reuse, not looks.
6. Does not establish: that 3D looks better.
7. Limits: one artist's account.
8. Confidence: high.
9. Implication: favour procedural rigs for anything whose timing will be tuned in gameplay (attacks, boss moves); keep hand-authored pixel frames (or hand-tuned code frames) for showcase moments.

**F3.3 Limits: flicker and detail.**
1. Claim: flickering pixels were never fully solved; manual cleanup was skipped to keep the workflow fast; detail is lower than hand-drawn work, accepted in favour of animation quality.
2. Source: [Vasseur, Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-).
3. Date: 2018.
4. Kind: practitioner report.
5. Establishes: rendering rotated geometry to a tiny grid produces frame-to-frame pixel noise that a fast pipeline tolerates.
6. Does not establish: the noise level.
7. Limits: as above.
8. Confidence: high.
9. Implication: when rotating/scaling code-drawn parts per frame, expect "boiling" edges. Mitigations to code: snap part positions to whole art pixels; quantise rotation to a few angles per limb (e.g. 8-16) and cache each; keep outlines as a post-pass computed from the final silhouette (consistent 1-px) rather than per part; compare consecutive frames and flag single pixels that toggle on/off.

**F3.4 General 3D-to-pixel artefacts and fixes (secondary).**
1. Claim: the best-known artefact is pixel "creep"/flicker as objects move; fixes include snapping object/camera positions to multiples of the pixel size and sub-pixel offsets for orthographic cameras; a real-time pixel stylisation paper (Pixelat3D) notes research on this remains limited.
2. Source: search-result summaries of [Unity forum thread on "dancing" pixels](https://discussions.unity.com/t/how-would-i-pixelate-something-and-make-sure-the-pixels-stay-dont-dance/842472), [80.lv on a custom Unity pixel render pipeline](https://80.lv/articles/custom-unity-render-pipeline-transforms-3d-scenes-into-pixel-art), [SBGames paper (Pixelat3D)](https://sol.sbc.org.br/index.php/sbgames/article/download/45414/45175/). Not fetched in full.
3. Date: various, ~2021-2024.
4. Kind: practitioner reports / one academic paper.
5. Establishes: position snapping is the standard anti-flicker rule.
6. Does not establish: the paper's measured numbers (not read).
7. Limits: snippet-level.
8. Confidence: medium.
9. Implication: rule for our renderer: all sprite and camera positions are integers in art pixels at draw time (640x360 space); smooth motion is stored as floats but rounded on draw.

**F3.5 Dead Cells backgrounds are hand-drawn, with hand-drawn normal maps.**
1. Claim: backgrounds and decor are hand pixel art in Photoshop, then redrawn as normal maps feeding dynamic lighting (a torch lights a statue from the right side); 3D is used for characters only.
2. Source: [80.lv](https://80.lv/articles/interview-with-the-developers-of-dead-cells); [Massé deep dive](https://www.gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-).
3. Date: 2017-2018.
4. Kind: shipped game.
5. Establishes: hybrid pipelines are normal; 3D is used where animation count is high, hand work where composition matters.
6. Does not establish: a general rule for when to use 3D.
7. Limits: one game.
8. Confidence: high.
9. Implication: same split for us: generators/rigs for many-frame actors; composed, hand-tuned code for set pieces (the big sea monster with its lure light).

### Inferences
- When 3D blockouts help 2D: high animation counts, many weapon/armour combinations, timing that must be retuned, consistent volumes under rotation (e.g. a turning ship, a coiling sea serpent). When they hurt: tiny details, faces, anything that must read as deliberate pixel clusters, because the raster pass makes noise and loses hand placement. A middle path common in practice is using 3D only as a reference/underlay that an artist traces; I did not find a citable primary source for that in budget.
- Our analogue to Dead Cells' "rough 3D model from a 2D model sheet" is: draw the canonical sprite first (the model sheet), then build the code rig to match it, and test the rig's rest pose against that sheet pixel by pixel.

### Gaps
- Motion Twin's GDC talk was not located/read; the Game Developer deep dives are the primary written record.
- No per-animation frame counts for Dead Cells found.

---

## Q4. Procedural / generated pixel art: generators, papers, keeping output on-model, failures.

### Takeaway
Rule-based generators that work keep the randomness inside strong templates: a hand-made mask that fixes where body, empty and outline may go, enforced symmetry, a computed outline pass, and colour from limited ramps; or recombination of hand-made parts with material-normalised colours. Learned (GAN) approaches exist in papers but are not production evidence. The known failure is that unconstrained randomness yields many off-model or unreadable results, so generators need masks, part grouping and filters.

### Cited Findings

**F4.1 Mask + mirror + outline generator (Bollinger "pixel spaceships", JS port).**
1. Claim: a hand-authored 2D mask holds per-cell types: -1 always border, 0 always empty, 1 randomly empty or body, 2 randomly body or border. The top-left/left half is sampled randomly then mirrored (X and/or Y). An outline pass turns every empty cell orthogonally adjacent (4-neighbour) to a body cell into border. Colouring: one random hue per sprite (rarely changes per row with colorVariations 0.2), saturation random in [0, 0.5], brightness = 0.7*sin(pi*u/len) + 0.3*random along a random axis (bright in the middle, dark at edges), border pixels = body colour x 0.3.
2. Source: [zfedoran/pixel-sprite-generator source](https://raw.githubusercontent.com/zfedoran/pixel-sprite-generator/master/pixel-sprite-generator.js) and [repo README](https://github.com/zfedoran/pixel-sprite-generator), crediting Dave Bollinger's pixel spaceships (original archived page not reachable for me).
3. Date: original ~2006 (not verified); port ~2014.
4. Kind: practitioner rule (open-source code).
5. Establishes: the template-constrained recipe: shape freedom only where the artist allows it, symmetry for readability, automatic consistent outline.
6. Does not establish: quality rate; its colouring is random HSV, not a curated palette.
7. Limits: tiny sprites (ships ~12x12), symmetric subjects; random hue would break a curated look.
8. Confidence: high (read the code).
9. Implication: for props, items, small creatures and decorations: hand-author masks per family (chest, sword, coral, barnacle cluster, fish) with cells tagged fixed/optional; sample; mirror where the object is symmetric; compute the 1-px outline from the final silhouette; colour from our material ramps (NOT random hue): pick the material ramp, map value steps by a lighting function from the fixed light direction. Reject outputs failing checks (see F4.4).

**F4.2 Part recombination with material-normalised colour.**
1. Claim: hand-cut parts in 8 groups (torso, head, helmet, shield, feet, hair, weapon, bow), one random part per group layered; input colours normalised to base shades per material; colours swapped from randomly chosen ramps of the same material; "subject grouping" (wizard, warrior sets) declares which parts go together to steer the look.
2. Source: [David York, Game Developer](https://www.gamedeveloper.com/programming/gen-jam-2016-procedurally-generating-sprites).
3. Date: 2016-11-30.
4. Kind: practitioner rule (jam project).
5. Establishes: on-model variety comes from (a) parts drawn in one style, (b) compatibility tags, (c) colour by material slot.
6. Does not establish: failure rates (the post reports none).
7. Limits: jam scale.
8. Confidence: medium-high.
9. Implication: for crews and enemies: a part library + compatibility tags (e.g. "navy officer", "cutthroat", "drowned") + per-material ramp slots. Rules: at most one "loud" part per figure (big hat OR big weapon OR bright coat) so the silhouette stays readable; the faction ramp set fixes cloth colours so a crew reads as a crew.

**F4.3 Academic work exists but is thin.**
1. Claim: Coutinho and Chaimowicz adapt Pix2Pix GANs to generate pixel-art character sprites in new poses, evaluated visually and with FID; a TU Delft paper presents procedural texturing for pixel art by tiling small hand-made pixel elements onto surfaces; a Carleton honours project generates asset variations by varying start parameters.
2. Source: search summaries of [arXiv 2208.06413](https://arxiv.org/pdf/2208.06413.pdf), [TU Delft repository](https://repository.tudelft.nl/file/File_08448c65-f780-421c-8c7b-f2d9a64b6631), [Carleton project page](https://service.scs.carleton.ca/node/5162). Not read in full.
3. Date: 2022 (arXiv); others undated in snippets.
4. Kind: measured study (GAN, FID) / student work.
5. Establishes: research on generated pixel art is small; the texturing paper's method (stamping hand-made micro-elements) matches the practitioner approach of constrained recombination.
6. Does not establish: production readiness; GAN outputs are not guaranteed palette- or grid-clean.
7. Limits: abstracts only.
8. Confidence: medium (existence), low (results).
9. Implication: for wood grain, sail patches, scales, rock: stamp small hand-designed pixel motifs (3-6 px) on a grid with jitter and density rules instead of per-pixel noise; per-pixel noise reads as dirt at 2x.

**F4.4 Keeping generated output on-model (assembled from the above).**
1. Claim: the constraints used in the sources: fixed masks/templates (F4.1), symmetry (F4.1), computed outline (F4.1), curated material ramps (F4.2, F2.2), compatibility tags (F4.2), late global recolour via gradient maps (F1.2), side-by-side line-up tests (F2.1).
2. Source: as cited in each finding.
3. Date: 2016-2018 plus living docs.
4. Kind: synthesis of practitioner rules.
5. Establishes: a toolkit of constraints with real precedent.
6. Does not establish: which matters most; no measured comparison.
7. Limits: no source reports generator reject rates.
8. Confidence: medium.
9. Implication (generator acceptance tests, all codeable): every pixel in master palette; outline is a closed 1-px ring, no outline pixel without an adjacent body pixel; no orphan single pixels of a non-outline colour (isolated 1-px "noise"); silhouette fills >= ~35% of its bounding box and solid-black version is recognisable by class (compare to class template via IoU >= a tuned threshold); height within class band (figures 55-68 px); highlight pixels only on the light-facing side; tone count per material <= 3 + 1 highlight; seeded generation (same seed = same sprite) so approved results can be pinned.

### Inferences
- Unconstrained generators (random hue, free per-pixel noise) produce the "noisy, muddy" look the brief warns about; every working example above gives the random process a hand-made scaffold. This is reasoning from the sources, not a measured result.
- Seeds should be curated: generate many, keep a whitelist of approved seeds per asset family (a common practice in procedural games, but I found no primary citation within budget).

### Gaps
- No published reject rate or failure catalogue for rule-based pixel generators found.
- Bollinger's original page (web.archive) and the Elliot Bentine "Pixelizing 3D objects" article could not be fetched (blocked/403).
- No shipped-game postmortem specifically about keeping procedurally generated pixel characters on-model was found within budget (candidates to search later: Caves of Qud tile recolouring, Starbound/Spelunky variants, Dwarf Fortress tilesets).
