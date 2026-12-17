# Brief 115: THE RARITY SECOND CUE, a shape per tier that survives colour blindness. Written 2026-12-16 15:04 UTC by Opus 5.5 (owner entry 167; experiment E6; backlog B7).
GOAL (what he will SEE): seven small pixel-art rarity BADGES (COMMON to CALAMITY) whose SHAPE alone tells the tier, so a colour-blind player (about 1 in 12-20 boys) can read rarity, and so the ladder reads at a glance for everyone; shown as one sheet, normal and under three colour-blindness simulations.

## Why (facts)
- Computed 2026-12-16 (`docs/research_notes/Brain and behaviour for game design/cvd_output-rarity-palette.txt`, tool `tools/cvd_check.py`): under protanopia UNCOMMON vs LEGENDARY CIEDE2000 5.8, COMMON vs CALAMITY 7.4; under deuteranopia RARE vs EPIC 4.6, COMMON vs CALAMITY 6.4; under tritanopia UNCOMMON vs CALAMITY ~4-5. The rarest tier can look like the commonest. Guidelines (Game Accessibility Guidelines basic tier; Xbox XAG 103): never carry essential information by colour alone.
- Up to 4 pips read at a glance, 5+ must be counted (Trick 1996): tiers above four must change SHAPE or FRAME, not add pips.
- The owner: rarity is our dopamine language ("the reveals should be dopamine inducing to the ABSOLUTE (FLIPPING, not swearing, but like its the craziest word I found), MAXIMUUUUUM! It should be clear" (161)).

## Read first (only these)
1. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (rules 0, 3 and the REFINEMENTS R0-R26 at the end: binding).
2. `docs/redesign/v3/fxkit/pages/fight/lab/chest/animatic.js` lines 1-60 (palette + pixel primitives you may copy) and its function `ladder` (the chest ladder already on screen).
3. `tools/cvd_check.py` (the simulation matrices you will reuse in Python).

## Files you own (and ONLY these)
NEW `docs/redesign/v3/fxkit/pages/shared/rarity.js` (a module `window.RARITY = { tiers, colors, badge(ctx, tier, x, y, scale, opts) }`), NEW `docs/redesign/v3/fxkit/pages/shared/rarity-sheet.html`, NEW `docs/redesign/v3/fxkit/pages/shared/NOTES-rarity.md`, outputs `rarity-*.png` in that folder, and a script in `/tmp/claude-0/s/856526756403/scratchpad/` (not in the project). Do NOT edit any other file.

## What to make (numbers are the spec)
- 7 badges drawn by code on the game's art grid (draw at art resolution, show at 2x; whole pixels; 1-art-px dark hue-shifted outline, never #000), each 16x16 art px (and a 24x24 version): the tier colour stays (ART-DIRECTION rule 3), the SHAPE escalates with rank and is unique per tier. Make THREE different shape SYSTEMS (variants A, B, C) that are far apart, for example: A = a gem cut that gains facets and points (round -> square -> diamond -> hexagon -> star -> crown -> wave-spiral); B = sea objects (pebble, shell, pearl, compass, sun, anchor-crown, maelstrom eye); C = frame/border escalation (plain plate, notched, riveted, winged, crowned, flaming, breaking-wave edge). CALAMITY always shows its two-tone identity (navy body + teal light + foam edge), so it can never be mistaken for COMMON's pale grey.
- A sheet: rows = variants A/B/C, columns = the 7 tiers, at 2x, shown four times: normal, protanopia, deuteranopia, tritanopia (simulate in Python with the Machado matrices from tools/cvd_check.py, applied to the PNG pixels).
- MEASURE per variant: (1) shape distinctness: for every pair of tiers, the share of differing pixels between their binary silhouettes (want >= 25% for every pair); (2) CIEDE2000 colour difference of the badge MEAN colour per pair under each simulation (report the minimum); (3) a silhouette-only row (all badges filled black) that must still be readable.

## Do NOT
No sound, no phone, no changes to the rarity hues, no words or pips as the only cue, no thin lines (< 3 art px for any shape-defining stroke at 24x24), no publishing, no edits outside your files.

## COST RULES
Read only the files listed. One contact sheet per round, at most two rounds.

## Check (from /home/user/Ny mappe; server 8765 serves docs/redesign/v3)
0 page errors on rarity-sheet.html (Playwright `require('playwright')`); `python3 tools/pixlint.py` on each badge PNG (outline dark >= 95%, orphans <= 3%); the sheet `shared/rarity-sheet.png` and `shared/rarity-cvd.png`. LOOK at them enlarged before reporting.

## Report (under 120 words, weakest first)
The measured numbers per variant (min silhouette difference, min colour difference per simulation), which variant you think reads best in silhouette (you may say, but the lead decides), files, what you did NOT check.
