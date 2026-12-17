# Brief 116: LOOP STORYBOARDS, three concepts as stills on the REAL fight frame (THE HAUL, SHADOW AUTO, THE ON-RIDE PHOTO). Written 2026-12-16 15:09 UTC by Opus 5.5 (owner entry 167; DECISIONS 2026-12-16 15:09; method atlas/CREATIVITY.md step 6).
GOAL (what he will SEE): three short picture-stories, 5-6 stills each, showing how a boss fight could PAY into the next fight; THE HAUL is the lead concept, the other two are far-apart alternatives. STILLS ONLY: nothing is built into the fight (his 159 parked in-game staging until the reveals are finished).
THE FIRST THING HIS EYE SHOULD SEE (in THE HAUL): a chest glowing under the water off our rail, on a chain, with a big LUCK number on the capstan.

## His words (verbatim)
- "A GOOD CORE-LOOP, if a game doesnt have a good/great core-loop the game dies out." (146)
- "having all these luck aspects might be the exact dopamine players want" (155)
- "the numbers might go up like 12345, then a jump to like 12, then it goes even higher and higher" (161)
- "fully auto, or a manual mode that lets them choose when to time their skills etc." (90)
- "how will I know if a golden chest is good, compared to like KRAKEN chest or something?" (165)

## Read first (only these)
1. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (all rules incl. R0-R26), `docs/REVEAL-BIBLE.md` sections 3, 4, 10.
2. `docs/atlas/ideas/POOL-loop.md` concepts C31 (THE LIFT HILL), C28 (SHADOW AUTO), C15 (THE ON-RIDE PHOTO) only, and `docs/DECISIONS.md` (its last section: THE HAUL hybrid).
3. Skim: `docs/redesign/v3/fxkit/pages/fight/lab/chest/boards2.js` (how earlier storyboards composited real frames + drawn overlays); `chest/evo/chestbig.js` (CHESTBIG.bake for chests); `slice2/slice.js` lines 1430-1475 (the SLICE test API: state(), test.* hooks; `?boss=1` starts at the boss).

## Files you own (and ONLY these)
NEW folder `docs/redesign/v3/fxkit/pages/fight/lab/loopboards/`: `loopboards.html`, `loopboards.js`, `NOTES-loopboards.md`, `loopboards-haul.png`, `loopboards-shadow.png`, `loopboards-photo.png`, and raw frames. Do NOT edit any other file (slice2/ and chest/ are read-only).

## The frames (numbers are the spec; each still 1280x720, captioned with ms and one line)
### THE HAUL (6 stills)
1. BOSS STAGE I, wide (a real frame of the boss fight): a capstan on OUR side of the deck (behind the crew, off the fight band y 400-520), its chain running over the rail into the sea; under the water a chest-shaped glow (no type visible yet: a neutral silhouette); a plate on the capstan reads LUCK x1 (36-48 px, outlined).
2. A CARD LANDS IN HIS BREAK KNEEL: the capstan turns one notch, the chain clanks taut, the glow rises one whole step toward the surface, the plate ticks x1 -> x2 (the number pops 1.15x and settles; held >= 500 ms).
3. NOTCHES 3-4 (later in the fight): x3, x5; the glow is nearer the surface, the water bulges.
4. THE JUMP: notch 5 lands in a window: the plate does not tick to x6, it JUMPS to x12 (his 161 shape), a ring of foam bursts off the chain; one coloured impact frame (never white).
5. HE FALLS: the chain snaps taut, the chest is hauled clear of the water (its LUCK still on the plate), swings over the rail (the chest is a CHESTBIG neutral chest, wrapped in chain, type still hidden).
6. THE SLAM (style A): the chest lands on the deck in a close-up (whole-scene push, 4x), the chain falls away; the tier TELL begins (light under the lid in the rolled tier's colour). Caption: "the reveal continues as reveal v3".
Also one small inset table on the sheet: notches -> luck (x1, x2, x3, x5, x12, x20, x30 ...) and what AUTO typically hauls (state it as an assumption: about 3 notches).

### SHADOW AUTO (5 stills)
1. MANUAL: the player taps a card into his kneel; behind the captain a faint teal outline of the captain appears, doing the same pose half a beat later (no words).
2. The card's frame gains a small teal corner mark (learned), held.
3. NEXT FIGHT, AUTO on: at the next kneel the shadow moves FIRST (half a beat early), then AUTO fires the same card into the window.
4. The fight is visibly cleaner (a kill in the window), the shadow fades.
5. A wide: several cards with teal marks = your style learned.

### THE ON-RIDE PHOTO (5 stills)
1. A card lands in a window: a flash-safe camera beat (coloured frame, never white): the hit frozen as a slanted manga panel (like our skill cards).
2. HE FALLS: the panel flies to the main sail and is painted on (gold rope border = it landed in a window; plain wood = it did not).
3. NEXT FIGHT: that card wears a gold border and its clip fires in the photo's colours.
4. After several bosses: the sail is a comic strip of 3-4 panels (your run's best moments).
5. A close-up of the sail strip, held.

## Do NOT
No changes to the Warden's look (owner 113: no boss art). No sound. No phone. No new HUD panels or words beyond the LUCK plate number and the card marks. No arrows or "THIS IS YOU" signs. Overlays on the game's 2-px grid (pixlint: outline dark >= 95%, orphans <= 3%). No publishing.

## COST RULES
Read only the files listed. One contact sheet per concept, one round (a second only if a frame fails its own spec).

## Check
0 page errors on loopboards.html (Playwright); `python3 tools/pixlint.py` on the capstan/chain/plate overlay and the shadow captain; LOOK at the three sheets enlarged before reporting.

## Report (under 120 words, weakest first)
What reads worst in each concept, the measured lint numbers, files, what you did NOT check.
