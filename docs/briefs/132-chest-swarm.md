# Brief 132: THE CHEST SWARM, round 1 (12 designers, one lens each). Written 2026-12-16 16:22 UTC by Opus 5.5 (owner entries 173, 174).
This brief is COMPLETE on its own. Do NOT read other briefs or rule files in docs/ (many are old); everything you need is here.

## The owner, verbatim
"what you have going on just doesnt feel like a treasure chest / chest / reward chest. Like look at the one on the left. It feels way more rewarding right? Even tho that picture is very small, and the chest is small there it still wins over ours. I want size still" (173)
"your newest one feels like a chest, but its not really 2D is it? Is it the right approach? You have to decide." (174)
His reference picture: docs/research/references/chests/owner-ref-173.png (the open chest on the LEFT; for study only, never copy it).

## The decision (mine, final for this round)
The chest is FLAT 2D, seen from the FRONT (a sliver of the lid's top is fine, as in his picture), an ICON OF REWARD, drawn BIG with chunky pixels. NOT a 3/4 perspective box, NOT modelled 3D lighting: our game is a flat, side-on 2D world (a pirate ship's deck at dusk seen from the side, a chibi captain in profile), and a perspective chest does not belong in that camera.

## Why his chest feels rewarding (my reading: open the picture, zoom in, check it yourself)
1. THE TREASURE IS THE HERO: it bulges ABOVE the rim, an irregular heap that breaks the box's straight top edge.
2. JEWEL COLOURS against gold: a big round red ruby in the middle, green, white/silver, blue; saturated, complementary to the gold; each gem 3-6 px with a 1-px white highlight (sparkle = value).
3. GOLD DOMINATES the box: thick gold frame and bands with a bright top edge and a darker orange edge below; brown wood only in recessed panels.
4. ACCENTS REPEAT THE TREASURE: a red gem at the lid's centre and small red studs on corners and base.
5. ICONIC: symmetric, centred, frontal, few big shapes, a thick dark outline, no noise, no tiny rivets.
6. THE LID'S INSIDE IS DARK, so the bright treasure pops (our last chest made the lid's inside the brightest thing; it competed with the treasure).
7. CHUNKY: wide, solid, heavy proportions.
He says even tiny it beats ours. Your job: these signals (and better ones you find) at OUR size: BIG.

## The game, just enough
A 2D pixel-art pirate game (desk screen 1280x720). After a boss a chest lands on the deck. In the reveal it CLIMBS in rarity, COMMON -> UNCOMMON -> RARE -> EPIC -> LEGENDARY -> MYTHICAL (beyond: CALAMITY), and it stays THE SAME CHEST getting richer as it climbs; then it opens and a weapon comes out. Rarity colours (use them for light/accents if you like; not compulsory this round): COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63.

## What to make (Python 3 + PIL; no browser needed)
Folder: docs/redesign/v3/fxkit/pages/fight/lab/chestswarm/<your id>/ (create it). Script make.py writes PNGs at 1x (one PNG pixel = one art pixel, transparent background):
- c1-closed.png, c1-open.png ... c4-closed.png, c4-open.png: FOUR DIFFERENT chests (different ideas, not recolours, unless your lens says so), each CLOSED and OPEN (open = treasure overflowing).
- ladder-1.png ... ladder-4.png: your best chest as THE SAME chest getting richer (plain -> ... -> its richest).
- NOTES.md: per chest one line: the idea, and what makes it feel rewarding.
SIZE: each chest 44-72 art px wide (bigger than his ~36: it will be shown at 4-5x = 220-330 screen px). Chunky: no detail smaller than 2 art px except highlights and the outline.
CRAFT: place pixels deliberately like a pixel artist (author sprites as character grids, one character per palette colour, or exact shape code); hard pixels only: no anti-aliasing, no blur, no smooth gradients (stepped bands only); a dark 1-art-px outline around the silhouette; hue-shifted ramps (shadows cooler or redder, highlights warmer); at most 24 colours per chest.

## The loop (this is the job)
Run: python3 tools/chestswarm/sheet.py <your folder>   (from /home/user/Ny mappe) -> sheet.png (all your chests at one scale, HIS reference beside your open ones at the same height) and deck.png (your c1 closed and open on our dusk deck at the reveal size). LOOK at both. Ask honestly: does mine feel at least as rewarding as his? as clear at a glance? Improve, re-run, look again: at least 3 rounds. Replace your weakest chest if it stays weak. Do not report a first draft.

## Rules
Original art only (study references; never copy or trace). Never read env files or keys. No image-generation AI. Nothing that costs money. No edits outside your folder. Times from `date -u`.

## Report (under 100 words)
Your strongest chest and why; your weakest; the honest comparison with his reference.

## The lenses (your prompt says which is yours; go FAR in it, your own creativity is wanted)
s01 ICON CLASSIC: the RPG reward icon, his reference's language made bigger and richer.
s02 PIRATE GOLD: unmistakably a pirate's chest (skull lock, rope, brass, doubloons with a skull mint mark), overflowing.
s03 ROYAL HOARD: maximal bling: a crown, pearl strings hanging over the rim, a gem-encrusted lid, coins spilling.
s04 TIER FAMILY: one chest designed as a family across tiers (wood -> iron -> silver -> gold -> jewelled -> mythic): make the ladder 6 steps (ladder-1..6) as your main output, plus c1-c4.
s05 MAGIC LIGHT: the treasure glows from inside (stepped pixel glow rings, 3-tone ray wedges, runes), still flat 2D, still a reward first.
s06 CHUNKY MOBILE: Supercell-style proportions (fat bevels, big rounded shapes, an oversized lock) translated into pixel art.
s07 16-BIT CLASSIC: SNES-era RPG chest craft (rich ramps, careful clusters) at a large size.
s08 SILHOUETTES: explore FORM (domed, flat strongbox, round coffer, barrel-chest, a creature-head lid): which shape reads as REWARD fastest.
s09 COLOUR LAB: one strong shape; c1-c4 = four radically different colour and jewel schemes; find what palette screams value.
s10 THE OPEN MOMENT: the OPEN state is your focus: treasure bursting up, coins in the air, gems flying, sparkles; closed versions simple.
s11 SEA MYTH: rare top-tier chests from the deep (a kraken's chest, a mermaid's coffer, an abyss chest: pearls, teal glow, coral, tentacles), rewarding first.
s12 FREE: your own idea after studying the reference: anything that beats it.
