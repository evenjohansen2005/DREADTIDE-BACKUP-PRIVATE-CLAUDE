# 284-ECONOMY-PAGE-V2: the economy, as one page he WANTS to read

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first: its hard rules bind you, NO WANTED POSTERS above all (no bounty sheets, no parchment posters, in any form). Paste-read `docs/briefs/ART-DIRECTION.md` and `docs/briefs/HIS-TASTE.md`.

## His words (verbatim, OWNER-LOG)
- "Get creative, amaze me, dont bore me." (282)
- "Do as you want, after you have ran SEVERAL RUNS." (284)
- "im just here for ideas, im the idea man, you are the planner and executor" (284)
- "How am I supposed to pick from 2 photos of each?" (277)
- "We have to monetize ALOT." (275)

He never opens markdown files. He reads pages and pictures. Short words, big pictures, things that MOVE.

## The source of truth
`docs/DECISIONS.md`, the newest section "THE ECONOMY CALLS" (12 numbered calls). Every claim on the page comes from there. Background if you need a detail: `docs/atlas/economy/MERGE-284.md`, `docs/atlas/ECONOMY-A.md` (names + the icon sheet `docs/atlas/economy/sheet.png` + `docs/atlas/economy/icons/`), `docs/atlas/STORE-CATALOGUE.md`.

## What exists
v1 of the page: `/tmp/claude-0/s/856526756403/scratchpad/econ/` (index.html + img/ + top.png + forge.png). It is mostly text with a few images: too much reading. Replace it.

## Build v2 into `/tmp/claude-0/s/856526756403/scratchpad/econ2/` (index.html + any files it loads, all relative paths)
One scrolling page, 1280 px wide on a desk, dark sea palette of the game, pixel font of the game (copy what `docs/redesign/v3/fxkit/pages/shared/` uses). Each section is a PICTURE or a small LIVE canvas first and at most 3 short lines of text. Sections, in this order:

1. **THE THREE COINS**: DOUBLOONS, PEARLS, GEMS as big pixel coins (reuse the icon art), each with "you get it from" and "you spend it on" as two rows of small icons, not sentences. Gems: the two buckets EARNED / BOUGHT.
2. **ONE BOSS = ONE NEW ITEM** (call 5): an animated grid: 8 family columns x 3 depth rows of material tiles (draw them in code, 3-px art grid, each family its own shape + colour), then a boss face with its HEART beside it. A slider or buttons 50 / 150 / 300 bosses: the hold stays ~20 tiles while the hearts row grows (85 / 185 / 335 total). The rare piece's bar filling to 25.
3. **THE FORGE, MOVING** (calls 2, 6): three small canvas loops side by side, each ~4 s, each replayable by a tap:
   - UPGRADE +6 -> +7 that FAILS: the bar rises ~33% toward +7 and falls back (THE TIDE grammar, his 278), HEAT goes up one notch, the printed chance goes up; then a SURE HAMMER try that lands.
   - ENCHANT I -> II -> III on one cutlass: glow, trail, then THE HAUNT (the boss's ghost leaves the blade for one blow). Use the enchant looks from ECONOMY-A (lantern glass green ghost-fire is the strongest).
   - THE QUENCH BARREL: the hot blade plunges, the water climbs it and stops at a grade letter.
4. **LUCK = FINDING** (call 3): a two-column picture: LUCK TOUCHES (chest climb, variants, fruit roll, crew roll, fishing, eggs) vs LUCK NEVER TOUCHES (grade, upgrade, enchant, chest type, the "1 in N" trophy). Then a live mini climb: a regular chest's rarity ladder with a luck slider x1 / x2 / x5 / x25: each rung's chance multiplies by the luck (top rung capped at a coin flip), shown as bars. LUCK numbers are never written as odds; the "1 in N" trophy stays the base rarity.
5. **WHAT GEMS BUY / NEVER BUY** (call 9): two shelves of item icons with prices from the catalogue; the "never" shelf behind a chain.
6. **TRADING, FOUR HARBOURS** (call 8): a horizontal sea chart with 4 ports (0 GUILD HOLD, 1 THE PLANK, 2 BOTTLE POST, 3 WEAPONS with PULLED BY + SEA LIMIT); one line each. Show one weapon card with its stamps: "#312 IN THE WORLD", "PULLED BY", "FIRST FORGED BY".
7. **THE BIG IDEAS** (call 12): 10 cards, each a small drawn picture + name + one line: THE HAUNT, THE QUENCH BARREL, STAMPS, WEAR THE BOSS, STIRRED SEA, SEA WEATHER, HATCHLINGS, CHIMERA ENCHANTS, BOTTLE POST, THE MORNING HAUL.
8. **WHAT THE SIMULATION FOUND** (call 10): 4 small charts from `docs/atlas/economy/runs/R6-sim.md` (AFK vs play before/after, the day-30 power gap free vs $30 vs whale, the pile-ups, CALAMITY ~50 days). Before -> after the fixes, labelled ROUGH: friends test in a month tunes it.
9. **VETO LIST**: the 12 calls as one line each with a small "my call" tag, so he can say no to any line in chat. No radio buttons, no forms.

## Rules
- All art drawn in code on canvas (no image-generation tools, no photos, no anime characters). One art-pixel size per picture (3 px), crisp (imageSmoothingEnabled false).
- Every number from DECISIONS / the runs; label rough numbers "rough". Never write a LUCK number as odds.
- No text block over 3 lines. Big type (the game's pixel font, 18 px+ body).
- Make it work offline: no external URLs, no CDN.
- Test with Playwright (Chromium is installed, require('playwright')): 0 console errors, no horizontal overflow at 1280 and at 400 px wide, every tap target works. Save screenshots of each section at 1280 wide to `econ2/shots/` and LOOK at each one yourself at full size before you call it done; fix what looks weak.
- Film the three forge loops into one ~12 s mp4 at 1280x720 (`econ2/shots/forge-reel.mp4`; ffmpeg is installed) so he sees them moving.
- Run `python3 /home/user/Ny\ mappe/tools/briefs/banned.py` on every text file you write (it must pass). Do not publish anything; the planner does that.
- Final reply, 8 lines max: weak points first, then what is on the page, then the shot to open first.
