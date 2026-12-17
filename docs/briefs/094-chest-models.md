# Brief 094: THE CHEST MODELS: five tier chests SCULPTED as real 3D-lit pixel objects, two takes each, each one unique at a glance.
Written 2026-12-15 21:56 UTC by Opus 5.5 (brainstorm 59 sections 1-2; his entry 157). Helper: Opus 5.5, medium effort. Other helpers work at the same time in the same folder (091 chain.*, 095 thunder.*, 096 kraken.*): never touch their files.
GOAL (one sentence, what he will SEE differently): a sheet and a page where each chest type is its own MODELLED object (silhouette, material, one focal glow), not one brown box recoloured.

## His words (verbatim)
- "Reminder to model like different chest types, like make a kraken / underwater chest look really cool and unique" (157)
- "You have to get insanely creative, the reveal should look really nice" (157)
- About the image he loves most (the Lantern Maw, made with the sculpt kit): "its genuinely the most cool looking thing I've ever seen on this game so far" (139)

## Read first (only these, in this order)
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/briefs/COMMON.md, docs/DISLIKES.md.
2. docs/research/2026-12-15-brainstorm-59-chests-that-are-events.md sections 0-2 (the table of the six chests: MODEL column is your spec).
3. .claude/skills/pirate-art-toolchain/SKILL.md (WHY THE MAW WORKS) and the sculpt kit: docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/NOTES-kit.md, kit.js, sculpt.js, recipes.js (READ ONLY). w.poly makes flat faces (box sides), w.ell with clip makes a rounded lid, w.tube makes bands, rope and handles, shell bumps make barnacles.
4. docs/redesign/v3/fxkit/pages/fight/lab/chest/chest.js (the current flat chest drawing and the deck scene; READ ONLY).

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: chests.js, chests.html, NOTES-chests.md, and baked PNGs named chests-*.png.
- chests.js exposes window.CHESTS = { types: ['regular','gold','diamond','ruby','deepsea'], takes: ['A','B'], draw(ctx, type, take, x, y, scale, t, state) } where state is 'closed' | 'open' and t (ms) drives the idle glow. Bake each model ONCE (kit bake) into canvases, then draw() only blits and adds the glow.
- Do NOT edit: chest.js, index.html, chain.*, calamity.*, finale.*, thunder.*, kraken.*, art/seaking/* (read only), slice2/*.
- PRE-MORTEM (me): all files are new; nothing ships until I look.

## What to change (numbers are the spec)
1. Five chest types x two takes (A, B) = 10 models, each with a closed and an open state. The MODEL column of brainstorm 59 section 2 is the design; take B is a different idea for the same chest (shape, proportion or material), not a recolour.
   - REGULAR: squat worn oak, rope handles, two iron bands, a chalk X; no glow.
   - GOLD: taller, gold-leaf corners, a fat padlock, coins leaking from the seam.
   - DIAMOND: clear blue crystal walls, frosted white core, faceted bands; cold light from the keyhole.
   - RUBY: red lacquer, black iron, a ruby EYE on the lid (closed eye on the closed chest; it is the focal glow).
   - DEEP-SEA: barnacled, kelp-draped, cyan veins that pulse; a lantern-fish LURE on a stalk over the lid that lights the chest (the Maw's one story light).
2. Sizes: at fight size the chest is about 70 px wide (the captain is ~116 px tall); at reveal size about 220 px wide. Bake at reveal size, scale down with nearest-neighbour.
3. Each model: ONE light from the upper left (the kit's), ONE focal glow at most, a dark outline so it reads on the deck and on the dusk sky.
4. chests.html: the deck scene with all 10 side by side (closed / open toggle, a SIZE toggle fight / reveal); the idle glow animating.

## Do NOT
No sound, no phone, no image generators or paid tools, no new systems, no flat rectangles pretending to be 3D (if a face is flat, it is lit as a face), no edits outside the owned files, no publish.

## Check (desk 1280x720; run your OWN server: cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8771 --bind 127.0.0.1, in the background)
- chests.html -> page errors, console errors, failed requests all 0.
- Two sheets: all 10 closed at fight size on the deck, all 10 open at reveal size. Save to /tmp/claude-0/s/856526756403/scratchpad/b094/. LOOK at each enlarged; answer honestly for each chest: can you name its type at fight size without colour (squint test)? Which take is stronger and why?
- Print: bake time per model, draw() time per frame for all 10.

## Report (under 150 words, weakest first)
The weakest models and why, A vs B per type, the numbers, files changed, what you did NOT check. No praise. One round, then stop.
