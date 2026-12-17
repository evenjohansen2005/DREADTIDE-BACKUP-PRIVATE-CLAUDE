# Brief 138: REVEAL ART, the shared contract for two artists (A: busts and seals; B: creatures and world). Written 2026-12-16 17:29 UTC by Opus 5.5 (owner entries 171-183).
This brief is COMPLETE with the files it names; do not read other briefs or rule files in docs/ (many are old).

## Why this art matters
The owner: "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171). He asked for "the most cinematic, anametic crazyness ever, it has to be super creative" (182), and "WE CANNOT RUSH THIS. It has to be done so well." (182). Three film directors will build the whole chest reveal on the design in docs/atlas/brainstorms/BS-182-1.md ... BS-182-5.md (read loops 2, 3 and 5 at least; loop 5 section C lists the art). They use YOUR art. Every big moment leans on it: the crew's faces (LEGENDARY joy, MYTHICAL terror), the fish shoal omens, the kraken's red eye, the maelstrom seen from above. If your art is weak, the films are weak.

## The look (the game's style, current and binding)
- 2D pixel art, FLAT (no 3/4 perspective, no modelled 3D light), hard pixels (no anti-aliasing, no blur, no smooth gradients: stepped bands only), a dark 1-art-px outline on characters and objects, hue-shifted ramps (shadows cooler or redder, highlights warmer), clusters not noise.
- The reveal scene: 1280x720 screen = 640x360 art px at 2 screen px per art px. Everything you draw is at 1 art px = 1 PNG px and will be shown at 2x (whole-step zooms to 3x or 4x happen only under flashes). Never mix pixel sizes inside one sprite.
- Rarity colours (fixed, the whole game): COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY = the sea breaking: navy #0B1026 + teal #19D3C5 + foam #E8FFF9 (never used below CALAMITY; never orange, never a rainbow).
- Mythic, not horror: the audience is young. Awe and power, not gore or jump-scares.
- Study before you draw: the game's characters (docs/redesign/v3/fxkit/pages/shared/people.js renders the captain and crew; see chest/finale2-hero-leg.png for the captain in a hero pose, kfilm/k3/film-ladder.png and kfilm/k4/film-ladder.png for the current (weak) cut-ins and kraken), the owner's favourite image docs/research/apl/owner-shots/19-lantern-maw-he-loves.png (the quality bar: one story light, one focal glow, the subject fills the frame), and the reference boards in docs/research/cinema/ (C1/C2/C3 .md + boards) and docs/research/references/chests/ (board-best-20.png).

## The delivery contract (so three directors can drop your art in)
- Folder: docs/redesign/v3/fxkit/pages/fight/lab/revealkit-art/<busts|seals|creatures|world>/ (created).
- Every piece: a PNG sprite sheet at 1x art px, transparent background (or a full-frame PNG for world layers), frames laid out in a row, same frame size per sheet.
- A manifest per folder: manifest.json = [{ "name": "captain_wow_goldlow", "file": "busts_captain.png", "frameW": 96, "frameH": 112, "frames": 1, "row": 2, "anchor": [48, 112], "fps": 0, "note": "..." }, ...]. Keep names stable; directors load by name.
- A preview sheet per folder: preview.png (everything at 3x on a dark background, labelled) + preview-scene.png (your key pieces placed on the deck backdrop at 2x, as they will be used: compose it from chest/deck-sky.png, deck-ship.png, deck-deck.png, deck-us.png, 640x360 layers).
- NOTES.md: what each piece is for (which tier, which beat), what is weak.
- Make it in code (Python 3 + PIL is fine; or JS canvas) with every pixel placed deliberately: character grids, shape code, stepped ramps. Keep make.py so pieces can be regenerated and recoloured.

## Quality loop
Draw, render the preview at 3x, LOOK at it as a harsh art director (is it readable in half a second? is it as good as the Lantern Maw? is the emotion clear from 1 metre?), improve, at least 3 rounds. Make 2-3 VARIATIONS of the hardest piece and say which you would pick. Do not report a first draft.

## Rules
Use only your own folder and your own scratch folder /tmp/claude-0/s/856526756403/scratchpad/<your id>/ (another artist works in parallel: never write outside your folders). Original art only (references are for study, never copied or traced). No image-generation AI. Nothing that costs money. Never read env files or keys. Times from date -u.

## Report (under 150 words)
What you made (names), the strongest and the weakest piece honestly, the preview paths, and anything a director must know to use it.

---
## ARTIST A (your id: artA): CREW BUSTS and SEALS -> busts/ and seals/
BUSTS (the most important art of the reveal): the captain (orange hair, teal scarf, see people.js), Brakka (big, bald or bandana, wrench), Tide, Wren (look at people.js and the existing films for who they are; keep their colours and identity). Each as a cut-in BUST, 80-120 art px tall, head and shoulders, big expressive anime-style face readable at 2x, with 5 expressions: GRIN (RARE), WOW / eyes wide with star highlights (EPIC, LEGENDARY), TEARS OF JOY / cheering (LEGENDARY), TERROR / gripping, sweat flying, pupils tiny (MYTHICAL), DETERMINED (the temper). Plus two lighting versions of the key expressions: lit GOLD FROM BELOW (LEGENDARY: the reaction-first tell) and lit RED FROM ABOVE (MYTHICAL). Also a 2-3 frame hair/scarf wind cycle for MYTHICAL. And the comic PANEL frame: a diagonal-edged panel border (black, with speed lines behind) in 3 shapes for 1-, 2- and 3-panel layouts.
SEALS: chains wrapped across the front of a chest, each locked by a wax seal with a skull mark; 4 qualities (iron wax, gold wax, gem seal, kraken-beak seal); per seal: idle, glowing "next" (2 frames), strain/crack (3 frames), SNAP (3-4 frames: wax shatters, chain whips loose) and the falling chain pieces; a "DOUBLE!" explosion version. Sized to sit on chests 56-80 art px wide (see docs/redesign/v3/fxkit/pages/fight/lab/chestswarm/r2a/ and r2d/ for the chests).

## ARTIST B (your id: artB): CREATURES and WORLD -> creatures/ and world/
SHOAL: fish 6-10 art px with a 2-frame swim, in normal, GOLD (LEGENDARY omen) and dark RED (MYTHICAL omen) palettes; a WHALE premium (a rare variant, 3-4 whales). KRAKEN AT MYTHICAL: a giant RED eye that opens inside a wall of water (5-6 frames: closed, opening, open, glint, closing), two framing ARMS rising from the sea at the screen sides (3 poses), and its giant SHADOW passing under the shoal. WORLD layers at 640x360: the GOLDEN HOUR zone (god-rays from top-left, gold clouds), the BLOOD NIGHT zone (storm clouds, a big red moon, the risen red-lit sea wall behind the rail, lightning forks 3 shapes, and the ship and horizon TILTED 6 degrees as a pre-drawn version), the MAELSTROM seen from ABOVE (navy ocean, a colossal spiral in teal and foam made of 3-4 ring layers that can rotate separately, bioluminescent sparks along the arms, the tiny ship at the edge, and 3 closer "fall-in" stages toward the eye with the chest's spot in the centre), and the WOODBLOCK variant of blood night (3 colours: black, blood red, bone white; hard black lines; the sea as curling claw-shaped waves, like an old Japanese print) as an alternative the owner can pick.
