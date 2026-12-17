# Brief 086: the captain HOLDS a real m4 weapon on the fight page, and the WEAPON card IS that weapon's own clip and death (4 variations: one per rarity).
Written 2026-12-15 18:10 UTC by Opus 5.5 (spree after entry 140). Helper: Opus 5.5, medium effort. LAUNCH ONLY AFTER brief 084 is shipped (same files: slice.js).
GOAL (one sentence, what he will SEE differently): with ?wpn=<id> the captain stands, walks and strikes with that m4 weapon in his hand, and the WEAPON card plays that weapon's clip and its death family.

## His words (verbatim, with OWNER-LOG entry numbers; never paraphrase as a quote)
- "I feel perhaps some of the equipment WEAPONS can be tied to some of the animation skills / rare deaths, instead of putting like FULLY random special deaths, however we do need some regular cool deaths even at the start." (entry 136)

## Read first (only these, in this order)
1. docs/briefs/COMMON.md, docs/DISLIKES.md, docs/SHELF.md (the m4 lines).
2. `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/NOTES.md` (all), `weapons.js` lines 120-192 (grip probe, handOfPose, wpn, warm, weapon, make), `base.js` lines 1-40 and 185-195 (the M4 kit, E.def('m4', id + '_s' / '_f')), `index.html` (which scripts m4 needs, in which order).
3. `docs/redesign/v3/fxkit/pages/fight/lab/slice2/slice.js`: lines 53-100 (CARD table, mkCard, cards), ~940-950 (the captain's draw: `sfig(h, {... nw: hp.nw ...})`), and the function that plays a card's clip (search `d.clip` / `.clip`), plus `hud.js` PIC map (the card picture).
4. `docs/redesign/v3/fxkit/pages/fight/lab/slice2/index.html` (script order).

## Files you own (and ONLY these)
- `slice2/slice.js` (the ?wpn switch, the captain's held weapon, the WEAPON card), `slice2/index.html` (script tags for m4 files, loaded ONLY when needed is fine but not required), `slice2/hud.js` (ONLY the card picture for an m4 weapon), NEW `slice2/wpn.js` if you want the adapter in its own file.
- m4 files are READ-ONLY (load them, never edit them). Do NOT edit: `slice2/defeat.js`, `defeat.css` (lane J, unreviewed: never touch, never copy), `world.js`, `deaths.js`, `ultshow.js`, engine files.
- PRE-MORTEM (me): the publish crawl ships every file the page loads. m4's files are NOT in the live workbench yet (checked against tools/wb/live-manifest.json: 0 m4 files), so this round adds them (unchanged copies). Load them ONLY when ?wpn is set (e.g. an inline script in index.html that document.write()s the m4 script tags before slice.js when location.search has wpn=), so the default page loads nothing new. Without ?wpn the page must be exactly as today (same files loaded, same clips, same pictures).

## What to change (numbers are the spec)
1. `?wpn=<m4 id>` (rustcut, starglass, comet, mainmast for the 4 tabs; any of the 36 ids must work). Without it: no change at all.
2. HELD: in every captain pose outside a card clip (idle, walk, basic strikes, hurt, dodge), draw him without his own weapon (`nw`) and draw the m4 weapon at `M4.handOfPose(pose)` with m4's own rasteriser (`M4.wpn` or the same raster call it uses). The weapon must follow the hand within 1 art px in every frame of the idle and basic-strike animations (print the max error from a 10 s run).
2b. MID-SWING READABILITY: my gear check (research/2026-12-15-gear-check.png, 18:15 UTC) found that with today's weapons every weapon becomes the same white streak in the swing frame. With ?wpn the m4 weapon must stay ITSELF (its own shape and colours) in at least 3 of the 4 frames of a basic strike; show it in the strip.
3. WEAPON CARD: name and word from the m4 item (e.g. "STARGLASS SABRE" / "STARGLASS"); the card picture = the weapon's own art from `arts.js` (or its cut-in frame), cropped to the card; the clip = `m4/<id>_s` for a hit and `m4/<id>_f` for a kill, with the same numbers as today's WEAPON card (power 150, splash, sec 6, pct 0.5). If an m4 clip cannot play inside the fight page as it is (different stage, foe or composer), write the smallest adapter and say exactly what it changes.
4. DEATH FAMILY: a kill by the WEAPON card ends in that weapon's own death (split / shatter / launch / sink / unique, as its m4 clip already does). Kills by anything else keep today's deaths. (This is his "tied to some of the animation skills / rare deaths".)
5. WARM-UP: grips and weapon rasters for the poses the fight uses are made at load (m4 has `M4.warm`), so no first-sight read-back happens mid-fight. `node tools/wb/gpucost.js <url with ?wpn=starglass> 30` must not be worse than without ?wpn (print both).
6. CALAMITY (mainmast) is the world-sized tier: if its clip is too big for the fight band (y 92-516), say so and show what happens; do not redesign it.

## Do NOT
No phone, no sound, no new systems (no inventory, no equip screen, no drops, no rolls, no buttons), no edit to m4 files, no change to fight rules or timing, nothing outside the owned files, no publish.

## Check (desk 1280x720 only; from /home/user/Ny mappe; servers 8765 / 8767)
- For each of rustcut, starglass, comet, mainmast and for no ?wpn: page errors, console errors, failed requests all 0 over 60 s AUTO.
- A strip per weapon: 16 frames at 50 ms of (a) idle + one basic strike, (b) the WEAPON card clip ending in a kill. LOOK at each enlarged.
- Print: hand-follow max error (point 2), the clip ids played, gpucost with and without ?wpn.

## Report (under 150 words, weakest first)
What looks wrong first (a weapon that floats, wrong scale against the captain, a clip that fights the page), the numbers, the files changed, the adapter if any, what you did NOT check. No praise, no quality adjectives. One round, then stop.

## After the report (for me, not the helper)
Look at all 4 strips enlarged; run my own probe (errors, a kill by the card); ship.py prepare -> publish -> record; tabs FIGHT: RUSTED CUTLASS / STARGLASS / COMET FLAIL / THE MAINMAST; tell him: link, what changed, faults.

## Rules added 2026-12-15 (brainstorm 43, entry 138: "make sure those helpers are insanely good")
- What HIS EYE should see first: the weapon in the captain's hand at rest, then the WEAPON card's clip and its death.
- DO NOT INVENT: no new system, button, currency or label the brief does not name.
- For anything that fights: the weapon card hurts exactly as today's WEAPON card (numbers above).
- VARIATIONS: the 4 weapons (common, legendary, mythical, calamity) are the variation set.
- After the report (me): read the output file, verify two claims in the source, look at the picture enlarged, md5-check what a publish would send, log "checked: yes, how".
