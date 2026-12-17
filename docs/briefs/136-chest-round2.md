# Brief 136: THE CHEST SWARM, round 2: four winners improved + a 7-rung ladder each. Written 2026-12-16 16:48 UTC by Opus 5.5 (owner entry 173: "learn, pick best ones, if it can be improved then improve").
This brief is COMPLETE on its own. Do NOT read other briefs or rule files in docs/ (many are old). Read brief 132 (docs/briefs/132-chest-swarm.md) for the background and his words; it is current.

## What round 1 taught (my verdict on ~44 chests; contact sheets: docs/redesign/v3/fxkit/pages/fight/lab/chestswarm/contact-open-a.png, contact-open-b.png, picks: picks-round1.png)
- WON: flat, frontal, gold-dominant, treasure above the rim, big gems, a dark lid inside; on the deck at 2-3x they read as reward (chestswarm/s06/deck.png).
- LOST TO HIS REFERENCE (every designer said it): the heap is a busy texture of small gold coins, gold on gold. His chest wins with FEW, BIG, chunky treasure pieces (silver shards, cut gems, a big ruby) and SILVER/WHITE for contrast against the gold. Fix this first.

## Your base (your prompt names it; open the round-1 PNGs, keep the design's identity, rebuild it better)
r2a = s06 c1 (chunky, a huge ruby on the front) | r2b = s02 c1 (pirate's hoard, bone-white skull lock with ruby eyes, cutlass in the coins) | r2c = s01 c1 (arched classic, ruby and diamond on the centre axis) | r2d = s11 c1 (the KRAKEN'S chest: teal planks, gold frame, tentacles, a pearl): this one is the top chest of the game.

## Make (Python 3 + PIL), folder docs/redesign/v3/fxkit/pages/fight/lab/chestswarm/<your id>/ (create it)
1. c1-closed.png, c1-open.png: your base chest REBUILT: few big treasure pieces, silver and white for contrast, a dark interior, the same identity. Then c2 (closed/open): one bolder alternative of your own on the same base.
2. THE LADDER for the climb (the most important output): ladder-1.png ... ladder-7.png = the SAME chest CLOSED at COMMON, UNCOMMON, RARE, EPIC, LEGENDARY, MYTHICAL, CALAMITY: each rung visibly MORE than the one below (more gold, gems lighting in the rung's colour on the lock/bands/seams, studs, crest, light leaking from the seam in the rarity colour, the chest a little bigger or more ornate). It must stay recognisably ONE chest. Rarity colours (exact): COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY = the sea breaking: navy #0B1026 + teal #19D3C5 + foam #E8FFF9 (never orange, never a rainbow). Also ladder-open-7.png: the CALAMITY rung open.
3. NOTES.md: what you changed and why; one line per rung saying what it adds.
SIZE 56-80 art px wide; chunky; hard pixels; a dark 1-art-px outline; at most 24 colours per sprite.

## Loop
python3 tools/chestswarm/sheet.py <your folder> (from /home/user/Ny mappe) -> sheet.png (beside his reference) + deck.png. Also make ladder-strip.png yourself: the 7 closed rungs side by side at one integer scale, labelled. LOOK; improve; at least 3 rounds. If docs/research/references/chests/ANALYSIS.md exists (a study of 100+ pixel chests, being written now), read it before your last round.

## Rules
Use a scratch folder named after your id (/tmp/claude-0/s/856526756403/scratchpad/<your id>/) and ONLY your own folder: in round 1 designers overwrote each other's files. Original art only. Never read env files or keys. No image-generation AI. Nothing that costs money. Times from date -u.

## Report (under 100 words)
Does c1 now beat his reference, and why; does every ladder rung read as MORE of the same chest; your weakest rung.
