# Brief 100: STORYBOARDS for the three reveals (chest TYPE, RARITY, GRADE F-S): 18 variants as 4 still key frames each, on three contact sheets. No animation yet.
Written 2026-12-15 22:22 UTC by Opus 5.5 (brainstorm 60 sections 4-6; his entries 158, 159). Helper: Opus 5.5, medium effort. Launch only when at most 3 other helpers run.
GOAL (one sentence, what he will SEE differently): many genuinely different ideas for each of the three reveals, judged cheaply as pictures, so only the best get animated.

## His words (verbatim)
- "Reminder to do tons of variations, learn, be strict, be creative, have some taste, do as much as you can! The reveals for what type of chest, what type of rarity, and then whether its F - S has to be great and dopamine." (158)
- "I want HIGH QUALITY, LOW COST, GOOD SPEED." (159)

## Read first (only these)
1. docs/briefs/HIS-TASTE.md and docs/briefs/ART-DIRECTION.md (both pasted in your prompt; RULE 0 STYLE MATCH first: the 2-px grid, run tools/pixelgrid.py), docs/DISLIKES.md, docs/SHELF.md (the live SLAM chest is the in-style base).
2. docs/research/2026-12-15-brainstorm-60-art-direction-three-reveals.md sections 3-6 (the variants are specified there; sections 2, 7, 8 are PARKED: ignore them).
3. chest/chest.js (READ ONLY): the deck layers deck-*.png, the captain drawing, and THE SLAM CHEST he picked (it is in the game's style: 91% on the pixel grid). USE THE SLAM CHEST in every frame (tint/material changes drawn on the same 2-px grid), NOT chests.js: chests.js is being redrawn right now by another helper.

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: boards.js, boards.html, NOTES-boards.md, boards-type.png, boards-rarity.png, boards-grade.png.

## What to make (numbers are the spec)
1. Each variant = 4 STILL key frames at 1280x720 on the deck scene with the SLAM chest (game style; the captain in every frame at his real fight size, so the style and the scale are judged too): (1) ANTICIPATION, (2) MID-CLIMB, (3) THE HIT at the result, (4) THE HOLD (the result read). Under each frame a 1-line caption (what happens + its timing in ms).
2. TYPE (6): T1 SILHOUETTE FLOOD, T2 THE DECK TELLS FIRST, T5 SKIN CRACKS, T3 THE LOOKOUT CALLS IT (overlay on T1), + 2 WILDCARDS of your own (different families, not tweaks).
3. RARITY (6): R3 THE MAST OF LANTERNS, R4 SKY RUNGS, R5 SHOCKWAVE RINGS, R6 THE CHEST BREATHES, + 2 WILDCARDS. Show the climb going to LEGENDARY (and frame 4 of R3 at CALAMITY too).
4. GRADE (6): G3 THE COMPASS, G4 THE FORGE, G5 THE WAX SEAL, G7 THE APPRAISER (overlay), + 2 WILDCARDS. Show a climb that ends at A after a near-miss at S.
5. Three contact sheets (one per stage): each variant one row of its 4 frames at 320x180, name on the left; sheet width 1400 px.
6. ART-DIRECTION rules apply to every frame (one focal point, the fixed rarity colours, no thin lines, big short words).

## Do NOT
No animation, no sound, no phone, no image generators or paid tools, no staging/HUD design (parked), no edits outside the owned files, no publish.

## Check
- boards.html renders all 72 frames with 0 errors (own server port 8778).
- LOOK at each sheet; in NOTES-boards.md rank the variants per stage with one honest line each (why it would or would not give dopamine; is it readable in one glance at 320x180?).

## Report (under 150 words, weakest first)
Your ranking per stage, the weakest and why, files changed, what you did NOT check. No praise. One round, then stop.
