# Brief 141: THE EVERYDAY CHEST, for real, inside the real fight page (f4 lessons added; launch on his go)
GOAL (what he will SEE): in the real fight page, when the Harbour Warden dies, the game gives the kill its moment, says SEA N CLEARED, offers a sealed boss chest with CLAIM, and a tap plays the everyday reveal (REGULAR or GOLD chest, COMMON to RARE, live code, honest odds), ends on the weapon card, and EQUIP NOW puts the new weapon in the captain's hand and on the WEAPON card as the next wave starts.

## His words (verbatim; OWNER-LOG entries)
- "I didn't really have time to process okay I killed a boss, okay I get a reward." (189)
- "if the luck is at 512x thats your weapon rarity, and then you have the grade number on top of that right" (190)
- "It should be clear like stage 15 --> 1.15x luck" (191)
- "We only use what we really can use on the page, and we dont have that yet." (192)
- All of his words about the reveal: docs/army/HIS-WORDS.md (153-185) + OWNER-LOG 186-192.

## Read first (in this order)
1. docs/army/PLAN-AFTER-FLOWS.md (the 12 lessons of the flows; the plan; the time budgets).
2. The flows: fight/lab/army/f1 (THE model for this brief: GOLD -> RARE; NOTES.md, LEARNINGS.md, STORYBOARD.png, film.mp4 frames), f2 and f3 (the HUD return into the WEAPON slot; the breath), f4 (pending).
3. docs/DECISIONS.md: the entries of 2026-12-16 from 16:26 on (every chest starts at COMMON; no odds on screen; 1 in N; the ladder of places; LUCK = how lucky you are (190); ENDLESS PROGRESS = STARTING LUCK (191)).
4. The real page: fight/lab/slice2/NOTES.md, NOTES-hud.md, NOTES-defeat.md, plunder.js (how ?loot=1 hooks the boss death without editing slice.js), wpn.js (how ?wpn= swaps the weapon), hud.js (the WEAPON card).
5. The pieces to port as live code: army/b11 (seals), army/b12 kit.js (the honest counter), army/b15 (the REGULAR and GOLD arrivals + the close shot), army/w1 + w2 weapons (the mixed set: Cutlass w1, Sea-Glass Machete w2, Harpoon w1, Drowned Anchor w1, Noonblade w2, Kraken's Fang w1, The Great Wave w2), reveal4/model.js (the honest roll), atlas/CLIMB.md 3b (step odds).

## Files you own (and ONLY these)
- NEW: fight/lab/slice2/reward.js (+ reward.css if needed, + a folder fight/lab/slice2/reward/ for its art), loaded ONLY when the page URL has ?reward=1 (one script line in slice2/index.html, modelled on the ?loot=1 line).
- Do NOT edit: slice.js, hud.js, defeat.js, defeat.css (lane J: never shipped), plunder.js, sound.js, or any other file. Hook through the page's public objects (SLICE, HUD, M4) the way plunder.js and wpn.js do; if a hook is impossible without editing a core file, STOP and report what is needed.
- PRE-MORTEM (me): slice2/defeat.js in the source is unreviewed lane-J work; the ship guard restores v2; the new files must not depend on defeat.js.

## What to build (numbers are the spec)
1. THE BREATH (189): the kill beat 2.0-2.5 s (the finisher freezes 3-4 frames on the hit, the fall at ~0.25x, the game's own plate split and ribbon), the crew cheer (their real sprites, no pasted busts), BOSS DEFEATED holds >= 1.2 s; a VICTORY beat 1.5-2 s (SEA N CLEARED stamp, gold and XP tick into the real HUD); REWARD!; the sealed boss chest appears ON THE DECK at the game's own scale with a CLAIM button (AUTO on: it claims itself after a 3 s ring). The HUD stays through all of this.
2. THE DOOR: on CLAIM the HUD leaves piece by piece (each to its nearest edge, 1.2-1.4 s in all, the WEAPON card last), letterbox in.
3. THE ROLL (honest, live): chest type by chain-sim shares (REGULAR 62%, GOLD 25%; for this brief only REGULAR and GOLD play; DIAMOND+ keep the current chest until their modules exist), the climb by CLIMB.md 3b step odds, the grade by chain-sim shares. LUCK (190, 191): starts at 1 + (highest endless stage)/100 (show it once: "STAGE 15 -> LUCK x1.15"), x the chest type's rarity (REGULAR x1, GOLD x4), x 1/p for every stage climbed (a certain step adds nothing); the stage bonus truly raises each step's chance; the card shows LUCK big + the weapon's base "1 in N" (equal when there is no bonus).
4. THE CLIMB (COMMON -> UNCOMMON -> RARE max in this brief; an EPIC result stops at RARE's place with a placeholder until the EPIC module exists, said in the report): the close shot (chest >= 300 px, f1's numbers), seals (b11: the strain identical for every outcome; the sigh; a surge = one tier; a DOUBLE = one seal's +2), the BIG CENTRE LUCK on every rise (b12 kit: the cause tag with its 1/p multiplier, reels that show only true digits, pop, dock), RARE as light on things (f1's facing-edge rule).
5. THE WEAPON: silhouette -> ignite -> the captain holds it (>= 1/3 of the screen) -> the temper F -> grade (b13; the fill mask of the w1/w2 sprite) -> the end card (POWER, "+N% vs yours", LUCK xN, "1 in N", EQUIP NOW / COLLECT, no timer).
6. THE RETURN: EQUIP NOW -> the end card shrinks into the WEAPON slot (f2), the HUD returns WEAPON card first, the real captain fights with the new weapon (wpn.js style hook), the next wave starts. COLLECT keeps the old weapon (the new one goes to the bag: a placeholder line is fine).
7. FROM f4 (added after it landed): the stage plate is the announcer (skulls crack off -> BOSS DEFEATED -> SEA N CLEARED -> REWARD!); the FIGHT tab becomes CLAIM; LUCK gets its OWN chip (never take DMG/S's place); the big centre LUCK stands ABOVE the chest, never over it; the whole reveal, weapon included, stays in the dusk deck's world (no noon deck).
8. TIME BUDGETS (the boss's fall to the end card, breath included): REGULAR -> COMMON <= 12 s; GOLD -> RARE <= 18 s. Measure and print them.

## Do NOT
No phone, no sound, no new systems beyond this brief (no shop, no bag UI, no currencies), no luck from fighting (190), no odds or NEXT text, no number on screen that is not real, no full-screen white, at most 3 big brightness flips per second, one pixel size per shot (whole-step zooms only under an impact frame), nothing outside the owned files, no publish.

## Check (desk 1280x720; servers 8765/8767)
- 20 everyday chests in a row with ?reward=1&seed=N (N = 1..20): page/console errors and failed requests 0; print each chest's type, path, luck, grade and boss-to-card time; the shares must look like the odds.
- HONESTY: for a surge vs a sigh at the same seal, the frames are pixel-identical until the snap (f1's method, 60 fps hashes).
- SIZE: chest px at each climax; the captain px in the pose.
- gpucost: run `python3 tools/wb/ship.py prepare fxkit/pages/fight/lab/slice2/index.html?reward=1` and report the GPU-cost verdict (do NOT publish).
- A watch sheet (every 250 ms) and a strip (consecutive frames at the RARE surge) of one GOLD -> RARE run; film.mp4 of it.

## Report (under 150 words, weakest first)
The numbers (times, sizes, honesty boundary, 20-run shares), the files made, what still looks wrong, what was NOT checked.
