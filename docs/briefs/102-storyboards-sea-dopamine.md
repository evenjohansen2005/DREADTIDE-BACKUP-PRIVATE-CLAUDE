# Brief 102: STORYBOARDS 2: a SEA-BORN CALAMITY (x3), the CLIMBING NUMBER (x3), weapons WORTHY of their titles (tier dress x7 + 4 new sea weapons), CHEST AURAS (x6): stills only.
Written 2026-12-15 22:39 UTC by Opus 5.5 (brainstorm 61; his entry 161). Helper: Opus 5.5, medium effort. At the same time: 098 (chain2.*) and 100 (boards.*). Your files are new.
GOAL (one sentence, what he will SEE differently): pictures that are clearly of a pirate SEA world and clearly CRAZY: a calamity the sea itself makes, a number that climbs and jumps, weapons that look as insane as their titles, chests with auras.

## His words (verbatim)
- "like the red molten calamity thing, i just dont get it at all, why is that on the sea?" (161)
- "It should be clear tho, the numbers might go up like 12345, then a jump to like 12, then it goes even higher and higher." (161)
- "perhaps you might make some GENUINE weapons worthy of the titles they have, perhaps aura's on chest" (161)

## Read first (only these)
1. docs/briefs/HIS-TASTE.md and docs/briefs/ART-DIRECTION.md (pasted in your prompt; RULE 0 the pixel grid, RULE 3 the colours, RULE 13 THE THEME LAW).
2. docs/research/2026-12-15-brainstorm-61-sea-born-dopamine.md (all: sections 2, 4, 5, 6 are your spec).
3. Reuse (READ ONLY): chest/chest.js (deck layers deck-*.png, the captain, the SLAM chest), chest/chests.js (window.CHESTS.draw: the chests redrawn in the game's style; CHESTS.pick), swarm/m4-weapons (weapons.js, arts.js: the weapons and the pixel rasteriser; slice2/wpn.js shows how the fight page rasterises one).

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: boards2.js, boards2.html, NOTES-boards2.md, boards2-calamity.png, boards2-number.png, boards2-weapons.png, boards2-auras.png.

## What to make (numbers are the spec; STILLS ONLY)
1. CALAMITY x3 (4 key frames each: anticipation, build, the hit, the hold): K1 THE MAELSTROM, K2 THE WALL OF WATER, K3 THE DROWNED MOON (brainstorm 61 section 2); colours navy #0B1026, teal #19D3C5, foam #E8FFF9; the chest (CHESTS ruby B or the SLAM chest) the brightest thing; the word CALAMITY in teal with a foam edge.
2. THE CLIMBING NUMBER x3 (4 frames each, the number readable at 1280x720 in under 1 s): N1 THE LUCK LOG (rolls 1-5, a sea event card multiplies: TAILWIND x2 -> 12, HIGH TIDE x3, FULL MOON x5, STORM SURGE x10, KRAKEN'S FAVOUR x25; the rarity lands at thresholds), N2 THE ODDS CLIMB ("1 in 3 ... 1 in 80,000"), N3 THE DEPTH GAUGE (a brass gauge counts FATHOMS as the crew hauls the chest up on a chain). Include one "IT KEEPS GOING" frame: the counter paused, then the next jump.
3. WEAPONS: (a) THE TIER DRESS on 3 m4 weapons (one small, one medium, one huge: e.g. rustcut, lighthouse, worldanchor), each in all 7 tiers side by side (COMMON plain ... CALAMITY alive: teal veins, swirling water, foam, a small maelstrom halo); a code overlay that would work on any weapon. (b) 4 GENUINE sea-born top weapons as new pixel drawings on the game grid: THE MAELSTROM trident, LEVIATHAN'S SPINE, THE DROWNED BELL, THE LIGHTHOUSE LANCE (brainstorm 61 section 5), each at hand size next to the captain and at card size (4x).
4. CHEST AURAS x6: Regular none, Gold coin glints orbiting, Icebound frost motes rising, Ruby a red gem pulse (a gem glint, never lava), Deep-Sea bubbles + bioluminescent specks, Kraken's glowing suckers + swaying tentacle shadows; each chest at fight size AND grown 2x; plus one frame of a chest whose aura is the current RARITY colour mid-climb.
5. Four contact sheets (one per section), each frame at 320x180 with a 1-line caption, sheet width 1400 px.
6. Every OBJECT (chests, weapons, the gauge, cards) on the game's 2-px grid: run tools/pixelgrid.py on 3 crops and print the numbers.

## Do NOT
No animation, no sound, no phone, no image generators or paid tools, nothing that is not of the sea (THE THEME LAW), no molten/lava/sky fire, no bounty counter (undecided), no staging/HUD design, no edits outside the owned files, no publish.

## Check
- boards2.html renders everything with 0 errors (own server port 8780).
- LOOK at each sheet; in NOTES-boards2.md rank each section with one honest line per variant: is it CLEAR in one glance at 320x180? does it belong at sea? would a player go crazy?

## Report (under 150 words, weakest first)
Your ranking per section, the weakest and why, pixel-grid numbers, files changed, what you did NOT check. No praise. One round, then stop.
