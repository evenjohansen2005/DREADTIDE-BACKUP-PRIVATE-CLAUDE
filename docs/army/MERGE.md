# THE MERGE (draft; written 2026-12-16 19:19 UTC by Opus 5.5; launched after the flow mockups f1-f4 land)

Goal: ONE chest reveal he can TEST on the workbench, with every chest type, rarity and grade, built on the best of everything made on 2026-12-16 (his 176: one complete reveal; 182: crazier per tier, never the same thing recoloured; 184: 1 in N on the end card; 185/186: see the potential in everything, start in the real game and return to it).

## Chassis
- reveal4 (the Fable director's page: all 6 chest types, the honest model.js roll, controls, the end card, every number real; its NOTES.md section 8 lists its own weaknesses). It is already a workbench tab (REVEAL FABLE).
- The flow wrapper from f1-f4 (the real fight screen with its HUD leaving and returning; EQUIP NOW returns to the game with the new weapon on the WEAPON card).

## Per moment (lead picks; the flows may change them; credit every source in NOTES.md)
- Arrivals: b15 (each type changes the world; the shared close shot = the climb's first frame).
- THE BREATH BEFORE THE REWARD (19:38 UTC, his 189 "I didn't really have time to process okay I killed a boss, okay I get a reward"): (1) THE KILL beat 2-2.5 s, no chest (slow final blow, the fall, freeze-frame, the crew cheers, BOSS DEFEATED holds); (2) VICTORY beat 1.5-2 s (gold/XP tick, 'SEA N CLEARED' stamp in ENDLESS; 'CHAPTER N COMPLETE' + stars in a future STORY mode); (3) the chest appears as its own event with a CLAIM tap (AUTO: opens itself after a 3 s ring); (4) then the cinematic.
- LUCK RULES (19:45 UTC, his 190 + 191; DECISIONS.md): LUCK starts at 1 + endless stage/100 (shown: STAGE 15 -> LUCK x1.15), x the chest type's rarity (REGULAR x1, GOLD x4, DIAMOND x11, RUBY x33, DEEP-SEA x111, KRAKEN'S x1,000), x 1/p for every stage the chest climbs (certain steps add nothing); the stage bonus truly raises the odds; the card shows LUCK big + the weapon's base '1 in N'; the GRADE is separate. No luck from fighting.
- THE BIG LUCK (19:36 UTC, his 188 "what happened to like the BIG luck that was in the middle, and was big?"): every time luck RISES it takes the CENTRE, huge (about 1,000 px wide at x311,040; refs/01 + army/refs/25), the cause tag slams in and multiplies it, the reels lock digit by digit, it pops and shakes, THEN docks and the stream feeds the chest. The corner counter is only its resting place.
- Low ladder: b11 seals (big from COMMON, the sigh, the DOUBLE as one seal's +2), b12 counter (honest reels, the luck stream = the cause).
- EPIC = down: b10 (float, then the slam).
- LEGENDARY = up: b01 ascension or b02 the golden galleon, with a08's speed-lines -> sunburst and the comic page (as f2/f4 decide).
- MYTHICAL = the sea at night: b05's under-hull omen + b03's eclipse picture, or b04's print tears (as f2/f3 decide).
- The break: b06 SHATTER (or b07 SWALLOW); black about 1.25 s with a heartbeat; one screen point gem = pixel = burst = eye.
- CALAMITY arrival: b08 frozen cathedral (triumph) or b09 the sea as sky (awe), with a second light colour; the directors' alternatives (D1's giant moon, D3's water hands, D2's turning sea wall) on the table.
- Omens: b14 (each its own shot; the crew at the rail from the water).
- Weapon: b13's structure + the lead's mixed weapon set (Cutlass w1, Sea-Glass Machete w2, Harpoon w1, Drowned Anchor w1, Noonblade w2, Kraken's Fang w1, The Great Wave w2).
- End card: reveal4's / b13's (POWER, "+N% vs yours", "1 in N" rolling up, EQUIP NOW / COLLECT, no timer).

## Fixed checks (all must pass before he sees it)
- HONESTY: for every step, the "stays" outcome is pixel-identical until the resolve (army method); no number above its real value; no odds or NEXT text.
- SIZE: the chest at least 240 of 720 px at every climax; the captain at least 1/3 of the screen in the pose.
- Flash: at most 3 big brightness flips per second. One pixel size per shot. gpucost PASS (tools/wb/ship.py prepare).
- Pace: every shot at least 1.2 s; the everyday paths short (REGULAR/GOLD to the end card about 10-20 s).
