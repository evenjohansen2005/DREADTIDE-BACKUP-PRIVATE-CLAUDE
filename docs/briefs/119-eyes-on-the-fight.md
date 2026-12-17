# Brief 119: EYES ON THE FIGHT, calm the idle HUD and light the fight, inside the existing art direction (experiment E9). Written 2026-12-16 15:23 UTC by Opus 5.5 (owner entries 167, 168).
GOAL (what he will SEE): the same fight page, same art, same card size, but the eye lands on the FIGHTERS first: the HUD is quieter when nothing in it needs him, and a warm pool of light sits on the deck where the fight is.
THE FIRST THING HIS EYE SHOULD SEE: the captain and the enemy he is hitting, lit.

## His words (verbatim)
- "Its still a bit TOO FAST, like you can't really understand what is happening" (108)
- "I liked the size of the skill buttons, im not gonna lie, what if the 4 stay like that?" (110)
- "Preserve the existing artistic direction and continue independently with the broader research and development initiative." (168)

## Baseline (measured by the lead with tools/salience.py; atlas/EXPERIMENTS E9)
The fight band (y 120-515, 55% of the screen) holds only 28-41% of visual salience; the skill cards (x1.5-1.65 their share), the HUD top and the gold FIGHT dock tab out-pull it; the Warden in stage II is nearly invisible. Research: local contrast draws the eye (Itti & Koch 2001); in pixel art the brightest pixel should belong to the story light; dark scenes need pools of light where the fight is (COMMON rule 27).

## Read first (only these)
1. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (R0-R26), `docs/briefs/COMMON.md` rules 0-11 and 14.
2. `docs/redesign/v3/fxkit/pages/fight/lab/slice2/NOTES.md` (READ THIS FIRST + the EXT plug-in contract; note `EXT.world.deck(V, t, WS)` draws after the deck and before the fighters), `slice2/hud.js` + its CSS (card states: charging / ready; the dock), `slice2/world.js` (how a plug-in draws on the deck).
3. `tools/salience.py` (run it; read its docstring).

## Files you own (and ONLY these)
NEW `slice2/eyes.js` (a plug-in: draws the light pool through an EXT hook; toggles a body class for the HUD), NEW `slice2/eyes.css` (HUD calm rules, active only under that class), NEW `slice2/NOTES-eyes.md`, outputs `slice2/eyes-*`. In `slice2/index.html` add ONLY your two tags on their own lines (another helper may have added a crewsig.js tag: leave it). Do NOT edit slice.js, hud.js, world.js or any other file. The DEFAULT page must look exactly as today: everything switches on only with `?eyes=a` (HUD calm), `?eyes=b` (light pool) or `?eyes=c` (both).

## What to change (numbers are the spec)
- A HUD CALM: cards that are charging (not ready) and the dock drop to ~70% brightness and ~70% saturation; a card becoming READY returns to full and gets its existing pop; the ACTIVE dock tab stops being the brightest gold on screen (a dark plate with a gold edge instead of a gold fill); the boss bar and top plates keep full contrast only while their number changes (then ease back over 600 ms). Every HUD number keeps a contrast ratio >= 4.5:1 against its plate (measure).
- B LIGHT POOL: a warm elliptical pool on the deck under the fighters (centre follows the midpoint of the captain and his current target, eased over 400 ms), drawn as 3-4 flat bands (no blur, no ctx.filter, no per-frame canvas creation), +10-18% brightness at the centre; the background ship and sky 8-12% darker by a flat overlay band above the rail (only in modes b/c). Rarity colours and the palette are NOT changed.
- C = A + B.

## Measure (from /home/user/Ny mappe, server 8765, desk 1280x720)
- `python3 tools/salience.py` on 20 frames per mode (default, a, b, c) sampled across a 90 s AUTO run including the boss: mean share and density of the fight band, the cards, the HUD top, the dock. TARGET: fight band >= 50% share (density >= 0.9) in mode c, while every HUD number keeps >= 4.5:1.
- `node tools/wb/gpucost.js` style check (or the ship's gpucost) on mode c: no new read-backs or filters.
- 0 page errors, 0 console errors, 0 failed requests in all modes.
- A side-by-side sheet `slice2/eyes-sheet.png`: the same 4 moments (a wave, a card hit, the boss in stage II, the boss slam) in default vs c, plus the salience heatmaps (`--out`). LOOK at it enlarged.

## Do NOT
No restyle: same sprites, same palette, same card size and layout, same fonts. No new UI elements or words. No sound, no phone, no boss art (the Warden is not redrawn or recoloured: only the light around him may change). No publishing.

## COST RULES
Read only the files listed; one round + one fix round at most.

## Report (under 150 words, weakest first)
Salience numbers per mode (fight band share/density, cards, HUD, dock), the lowest HUD text contrast, gpucost, files, what looks worse, what you did NOT check.
