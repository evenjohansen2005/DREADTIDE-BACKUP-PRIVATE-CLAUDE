# Brief 090: THE PLUNDER SLICE: on the fight page (?loot=1) the boss drops a chest, the reveal plays, the weapon goes into the captain's hand and the next wave looks different; enemies sometimes drop what they hold.
Written 2026-12-15 21:00 UTC by Opus 5.5 (brainstorm 55 section 10; entries 146-147). Helper: Opus 5.5, medium effort.
GOAL (one sentence, what he will SEE differently): with ?loot=1, killing the Warden drops a chest on the deck, it reveals a real weapon, the captain is holding it in the next wave and his WEAPON card plays its move: the first time the game's loop closes (fight -> loot -> equip -> the fight changes).

## His words (verbatim, with OWNER-LOG entry numbers)
- "Is it after a boss that it like drops equipment, or a chest, and the chest has random loot, with some INSANE dopamine effect?" (146)
- "A GOOD CORE-LOOP, if a game doesnt have a good/great core-loop the game dies out" (146)

## Read first (only these, in this order)
1. docs/briefs/HIS-TASTE.md (loved / hard rules / rejected with why), docs/briefs/COMMON.md, docs/DOPAMINE.md.
2. research/2026-12-15-brainstorm-55-the-core-loop.md sections 2, 3 and 10; tools/loot-sim.js (variant D's tables).
3. The CHEST lab: `docs/redesign/v3/fxkit/pages/fight/lab/chest/` (NOTES.md, chest.js): reuse its style A (SLAM) reveal: copy what you need into your own file; do not edit the lab.
4. `slice2/wpn.js` (brief 086: how ?wpn=<id> makes the captain hold an m4 weapon and makes the WEAPON card play its clip), `slice2/slice.js` (the boss's death, kills, the cards, SLICE.test).

## Files you own (and ONLY these)
- NEW `slice2/plunder.js` (+ `slice2/plunder.css` if needed): the chest in the fight, the loot roll, the bag.
- `slice2/slice.js`: only the hooks (boss death -> chest; kill -> maybe a drop) and test hooks; `slice2/wpn.js`: only what is needed to switch the held weapon at runtime; `slice2/index.html`: load plunder.js (and m4 files) ONLY when ?loot=1.
- `whatsnew/index.html`: ADD card 7 "THE LOOP CLOSES: PLUNDER" (same layout: picture from your strips, where = tab PLUNDER, look for, what works, what is still wrong, ONE question).
- Do NOT edit: the chest lab, defeat.js / defeat.css (lane J: never touch or copy), m4 files, warden.js, world.js, deaths.js, ultshow.js, engine files.
- Without ?loot=1 the page must be exactly as today.

## What to change (numbers are the spec; all odds are PLACEHOLDERS from tools/loot-sim.js variant D)
1. BOSS CHEST: when the Warden dies (each boss in Endless), a chest drops on the deck after his death plays, style A (SLAM) from the lab, sized for the fight (about 120-150 px wide), in front of the deck. Rarity table: COMMON 0, UNCOMMON 25, RARE 45, EPIC 27, LEGENDARY 2.6, MYTHICAL 0.22, CALAMITY 0.0035 (normalised); a pity: LEGENDARY guaranteed if 60 chests in a row gave less.
2. SHOW SIZE as in the lab (COMMON 0.8 s ... CALAMITY 6 s); UNCOMMON and RARE stay short (<= 1.4 s) because a chest comes every ~1.7 min; the fight keeps running behind the reveal (the next wave may start).
3. THE ITEM: a random m4 weapon of that rarity (no UNCOMMON m4 weapons: use a common one with a green band). If it is rarer than the held weapon it goes STRAIGHT INTO THE CAPTAIN'S HAND (switch the held weapon and the WEAPON card's clip, as ?wpn does); otherwise it flies into the BAG. A stamp for 1.5 s: name, rarity band, grade with its roll (D C B A S, X at 99.9+; uniform roll 0-100), serial (EPIC and up; a counter that starts at #1 per weapon in this session). Label: "sample numbers".
4. ENEMIES DROP WHAT THEY HOLD: 4% per kill (not the boss), table COMMON 70 / UNCOMMON 25 / RARE 5; the item pops out of the body, arcs to the bag (no big reveal; a 0.5 s glint).
5. THE BAG: a small icon near the HUD with a count; a tap opens a strip of the last 12 items (drawn small); tapping one equips it (the captain swaps, the card follows). Nothing is ever deleted.
6. THE NEXT WAVE LOOKS DIFFERENT: after a new weapon is equipped, the captain holds it and the WEAPON card shows its picture and plays its own clip (086's mechanics).

## Do NOT
No sound, no phone, no new systems beyond the 6 points (no forge, no gold costs, no trading, no shop), no wanted/bounty posters, no text walls, no edits outside the owned files, no publish.

## Check (desk 1280x720; from /home/user/Ny mappe; servers 8765 / 8767)
- Errors 0 / 0 / 0 over 120 s for: default (no ?loot), ?loot=1, ?loot=1&boss=1.
- A loot test hook (e.g. SLICE.test.lootRoll(n)) rolls 10,000 chests: print the rarity counts vs the table (within 10% relative for EPIC and up to LEGENDARY) and show that pity fires.
- Strips (16 frames, spread): (a) the Warden dies -> chest -> reveal -> weapon in hand (force a LEGENDARY with a test hook); (b) the next wave with the new weapon and its WEAPON card clip; (c) one enemy dropping what he holds. LOOK at each enlarged.
- `node tools/wb/gpucost.js "http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?loot=1" 30` -> PASS.

## Report (under 150 words, weakest first)
What reads worst, the loot-test numbers, files changed, what you did NOT check. No praise. One round, then stop.

## After the report (for me)
Look at the strips; play ?loot=1&boss=1 myself; ship.py prepare with "fxkit/pages/fight/lab/slice2/index.html?loot=1" and "fxkit/pages/fight/lab/whatsnew/index.html"; tab PLUNDER; tell him.
