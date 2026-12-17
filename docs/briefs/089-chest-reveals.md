# Brief 089: THREE CHEST REVEALS you can click (the boss chest's dopamine moment), at every rarity from COMMON to CALAMITY.
Written 2026-12-15 20:35 UTC by Opus 5.5 (entry 147: "building for dopamine"; brainstorm 54). Helper: Opus 5.5, medium effort.
GOAL (one sentence, what he will SEE differently): a lab page where he picks a reveal style (A, B or C) and a rarity (or a random roll) and watches a pirate chest give up a real weapon from the game, with the show growing with the rarity.

## His words (verbatim, with OWNER-LOG entry numbers; never paraphrase as a quote)
- "Is it after a boss that it like drops equipment, or a chest, and the chest has random loot, with some INSANE dopamine effect?" (146)
- His old rejections of reveals (docs/DISLIKES.md row 12-08/09, read it): a reveal "from a stone" made no sense to him; a top-tier ("secret") result felt underwhelming when it should be the biggest WOW moment; text-led, generic, "AI made" looks.

## What is known (read: docs/DOPAMINE.md in full; research/2026-12-15-brainstorm-48-the-roll-page-in-depth.md "The ladder of the show"; research_notes/Roblox loot leveling and crew loops/reward_science_and_rules.md section on reveal design)
- The dopamine is in the CUE and the WAIT, not the item: an HONEST signal that climbs (it only goes up and stops at the truth; never a fake near miss) and a build-up whose SIZE matches the rarity. No feedback and extreme feedback are both worse than a middle level; shake only for the top tiers; allow a skip (tap) after the first time a tier is seen.
- ONE rarity ladder for the game: COMMON (grey), UNCOMMON (green), RARE (blue), EPIC (purple), LEGENDARY (gold), MYTHICAL (red), CALAMITY (the screen turns paper-and-ink: white on black).
- Weapons with art already exist: m4's 36 weapons, by rarity (common: rustcut, belaypin, boathook, cleaver, mop; rare: spyglass, lantern, tideglass, compass, coral, boardaxe; epic: fanfold, piston, lodestone, clamshell, skysail, quill; legendary: lighthouse, starglass, belltoll, helm, figurehead, hourglass; mythical: watcher, serpent, comet, shadowspear, aurora, starforge; calamity: mainmast, worldanchor, whale, horizon, mimic, frameblade). There is no UNCOMMON m4 weapon: use a common one with a green band for the sample.

## Read first (only these)
1. docs/briefs/COMMON.md, docs/DISLIKES.md, docs/DOPAMINE.md.
2. `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/` NOTES.md, weapons.js (the rasteriser: how a weapon is drawn at any angle), arts.js (the drawings), base.js (what m4 needs loaded), index.html (script order). Load them read-only.
3. `docs/redesign/v3/fxkit/pages/fight/lab/whatsnew/index.html` (the START HERE page: you will add one card to it).

## Files you own (and ONLY these)
- NEW folder `docs/redesign/v3/fxkit/pages/fight/lab/chest/` (index.html, chest.js, NOTES.md, any PNGs you make).
- `docs/redesign/v3/fxkit/pages/fight/lab/whatsnew/index.html`: ADD one card (number 6, "THE BOSS CHEST: 3 REVEALS", same layout as the others: picture, where = tab CHEST, look for, what works, what is still wrong, one question "A, B or C?").
- Do NOT edit: anything in slice2/, the m4 files, people.js, any other page.

## What to change (numbers are the spec)
1. A 1280x720 page (desk only), the fight page's deck at dusk behind it (a static picture of the real deck is fine), the captain standing on the left at fight size (people.js avatar, 116 px).
2. THE CHEST: a pirate sea chest drawn as pixel art in code (wood, iron bands, a lock), about 140 x 110 screen px. Its rarity light leaks through the gaps of the lid and the keyhole (one focal glow: the light is the star of the show).
3. THREE REVEAL STYLES (variations; he picks):
   - A SLAM: the chest drops from above onto the deck; the landing's weight (dust, deck bounce, 0-6 px shake) and the first light colour are the first cue; it shakes and the leaking light climbs the ladder; the lid blows open.
   - B HAUL: the crew hauls the chest up from the sea on a rope (like the fishing pull); the rope and the water glow and climb the ladder as it rises; epic and up: the water goes still for a beat (the hold) before it breaks the surface.
   - C BREAK THE LOCK: the chest lands, and the player TAPS the lock 1-3 times; each tap cracks it and steps the light up the ladder; the last tap opens it (agency: the research says a near-miss only motivates when the player feels in control; here the control is real, the outcome is still honest).
4. SHOW SIZE BY RARITY (total time from start to the item in hand): COMMON 0.8 s, UNCOMMON 1.0 s, RARE 1.4 s, EPIC 2.2 s (with a hold), LEGENDARY 3.2 s (the scene recolours gold), MYTHICAL 4.5 s (the sea and sky react), CALAMITY 6 s (paper-and-ink inversion, then colour returns). Shake only from LEGENDARY. Tap to skip, available after a rarity has been seen once.
5. THE ITEM: the weapon flies from the chest into the captain's hand (use m4's rasteriser at his hand, or draw it big beside him), then a short ITEM STAMP: the weapon drawn big, the rarity band, a GRADE with its roll (e.g. "S 97.4") and a SERIAL (e.g. "#3158"). These numbers are SAMPLES: label the stamp area "sample numbers" in small text.
6. CONTROLS (small, bottom): A / B / C, the seven rarities, and ROLL (random rarity by these sample odds: COMMON 50%, UNCOMMON 25%, RARE 15%, EPIC 7%, LEGENDARY 2.5%, MYTHICAL 0.45%, CALAMITY 0.05%; show the odds on hover/press, Roblox-style). The weapon is random within the rarity.
7. Words on screen: only the item name, the band, the grade and serial, and the control labels. No paragraphs.

## Do NOT
No sound (his rule: no new sounds), no phone, no image generators or paid tools, no WANTED posters, no text walls, no edits outside the owned files, no publish, no new systems on the fight page (this is a lab page).

## Check (desk 1280x720; from /home/user/Ny mappe; server 8765 serves docs/redesign/v3)
- Page errors, console errors, failed requests all 0 for each style x rarity.
- Strips: 16 frames spread over the whole reveal for A, B and C at LEGENDARY and at CALAMITY, plus one COMMON strip (7 strips). LOOK at each enlarged. Ask yourself, in the report, for each style: would a player want to see this again tomorrow? Is the CALAMITY one the biggest WOW, or underwhelming?
- The START HERE page still loads with 0 errors and the new card shows a real picture from your strips.

## Report (under 150 words, weakest first)
Which style is weakest and why, what looks generic, timings measured, files changed, what you did NOT check. No praise. One round, then stop.

## After the report (for me, not the helper)
Look at all 7 strips, play each style myself at 2 rarities, ship with tools/wb/ship.py prepare "fxkit/pages/fight/lab/chest/index.html" "fxkit/pages/fight/lab/whatsnew/index.html", add the tab CHEST after START HERE, tell him.

## Rules added 2026-12-15 (brainstorm 43, entry 138)
- What HIS EYE should see first: the chest's light climbing, then the weapon in the captain's hand.
- DO NOT INVENT: no new system, button, currency or label the brief does not name.
- VARIATIONS: A, B, C.
- After the report (me): read the output, verify two claims, look at the pictures enlarged, md5-check what a publish would send, log "checked: yes, how".
