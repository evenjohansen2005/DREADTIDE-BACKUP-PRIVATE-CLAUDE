# Brief 293: THE FORGE inside the ARMORY (upgrade, enchant, the Tide grade), playable
GOAL: in the ARMORY, the owner taps a weapon, then FORGE. He sees and plays an UPGRADE that can fail from +6 (the bar rises and falls back), a SURE HAMMER try that lands, and an ENCHANT from I to III ending in THE HAUNT. Everything is saved in his weapon.

## His words (verbatim, OWNER-LOG)
- "Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too? Get creative, amaze me, dont bore me." (282)
- "I like the Tide the most as a look, if it fails it should go like 33% to the next version, then fall back down." (278)
- "Whetstone can be something on the armory page no, when you look at a weapon?" (275)
- "We have to monetize ALOT." (275)

## Read first (only these, in this order)
1. `docs/briefs/COMMON.md` (hard rules: NO WANTED POSTERS), `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md`.
2. `docs/DECISIONS.md`, newest sections: 'THE ECONOMY CALLS' (calls 2, 3, 5, 6, 9), 'THE F-S GRADE IS THE TIDE', 'THE HOOK PACE'.
3. `docs/atlas/ECONOMY-B.md` section 3 (3a UPGRADE, 3b ENCHANT, 3c REROLL GRADE, 3d TEMPER): the cost and chance tables. `docs/atlas/ECONOMY-A.md`: enchant looks and names. Costs are anchored on MYTHICAL (economy call 10; everyone has one by day 2).
4. `docs/redesign/v3/fxkit/game/DATA-CONTRACT.md`: the PLAYER fields (weapons[].plus, items: hammer, black_pearl, iron, lock).
5. The current armory: `docs/redesign/v3/fxkit/pages/armory/` (index.html, armory.js, armory.css, NOTES.md, shots/main.png).
6. REFERENCE PICTURES (look at them before you draw):
   - the economy page's forge loops: `/tmp/claude-0/s/856526756403/scratchpad/econ2/shots/s3.png`, its film `econ2/shots/forge-reel.mp4`, and its code `econ2/forge.js` + `econ2/art.js` (code-drawn on a 3-px grid);
   - THE TIDE (the owner's favourite grade look): `docs/redesign/v3/fxkit/pages/fight/lab/temper-fable/tide.js` (`TIDE.play`), which the armory already uses for REROLL GRADE.

## Files you own (and ONLY these)
- `docs/redesign/v3/fxkit/pages/armory/*`, plus new files there: `forge.js`, `forge.css`, `forge-data.js` (all costs and chances as one knob table), `forge-art.js` (art copied from econ2: COPY the code into the armory, never load files from the scratchpad).
- Do NOT edit: `pages/shared/*` (shell.js, state.js), the fight (`pages/fight/**`, including tide.js: load it read-only as the armory does today), fishing (`sea/`), rolls, or any other page.
- PRE-MORTEM (me): the integrator is changing shell.js (the window fit, his 293) and the fight right now. The armory only talks to them through PLAYER and `SHELL.*`. Back up every file you edit as `*.bak-293`.

## What to change (numbers are the spec)
1. **FORGE button** on the selected weapon's card. It opens a forge panel in the armory (same page, no new route) with three tabs: UPGRADE, ENCHANT, GRADE. GRADE is the existing REROLL GRADE + LOCK, moved here unchanged.
2. **UPGRADE +0 to +10**, costs from ECONOMY-B 3a in `forge-data.js`:
   - +1 to +5 always land.
   - From +6 the chance is printed big on the button (B: 80% at +6 down to 30% at +10).
   - A FAIL never drops a level. HEAT +10% per fail, shown as notches, reset on success; "SURE BY TRY N" is printed.
   - The SURE HAMMER (`items.hammer`, or its gem price from B 3a if you have none) makes one try certain.
   - The +5 and +10 breakthroughs need one boss HEART (`items.heart_<bossId>`; any heart works). Without one, show "BEAT A BOSS FOR HIS HEART" with a button to FIGHT (`SHELL.go('fight')`).
   - Success: `weapons[i].plus` +1 and `power` recomputed (B's formula, stated in forge-data.js). The top strip and the rack update.
3. **The upgrade's look (the moment that sells it)**:
   - the weapon on an anvil, a hammer strike, sparks;
   - a bar from +N toward +N+1;
   - SUCCESS: the bar fills, the number slams in (+7), a flash ring;
   - FAIL: the bar rises to about 33% of the gap toward the next level, holds 300 ms, falls back, cooling steam, "+6 HOLDS". This is THE TIDE grammar (his 278).
   - Each strike is 1.2-2.0 s. A tap skips to the result after 0.6 s.
4. **ENCHANT I to III**:
   - choose one boss from those that exist (Harbour Warden, Lantern Maw, Narwhal or what the code has; names from ECONOMY-A);
   - cost = family material (`items.iron` for now) + one `black_pearl` per rank, from B 3b;
   - rank I: a coloured glow on the big weapon; rank II: a trail when it swings; rank III: THE HAUNT, the boss's ghost leaves the blade for one bite;
   - saved as `weapons[i].enchant = {boss, rank}` and drawn on the big weapon every time you open it.
5. **Seed for testing** (first run only, when the items are missing): 3 hammers, 2 black pearls, 1 heart_warden, 400 iron, 2,000,000 doubloons. Write it in NOTES.md so the integrator can remove it.
6. **Art**: one art-pixel size for the whole forge panel (the armory's grid). No smooth scaling, `imageSmoothingEnabled = false`.
   - Measure with `python3 tools/pixelgrid.py <png> x0 y0 x1 y1 <grid>` on the anvil, the hammer, the bar and the haunt ghost: 85% or more, under ~64 colours per object.
   - Big readable text (the shell's pixel font, 18 px+).
7. **No weapons are given anywhere** by the forge (DECISIONS 287/288). Upgrade fails are not random items for sale: the chance is printed and nothing random is sold. The SURE HAMMER is certain.

## Do NOT
No phone layout. No new sounds. No new currencies, and nothing that touches the fight, shell or state files. No wanted posters, bounty sheets or parchment signs. No image-generation tools. No publish.

## Check (desk 1280x720; from /home/user/Ny mappe; server 8765 runs, do not stop it)
- The armory's `check.js`, extended: open with `?game=1&fresh=1`; FORGE on a MYTHICAL; upgrade to +5 (certain); try +6 until one fail and one success; one SURE HAMMER try; ENCHANT to III. Assert `PLAYER.weapons` changed exactly as shown. Reload: it is kept. 0 page errors, 0 console errors, 0 failed requests.
- A strip of the FAIL moment: 16 frames at 50 ms. Plus a strip of THE HAUNT. LOOK at both enlarged before reporting.
- A film `pages/armory/shots/forge-reel.mp4`, 1280x720, about 20 s, real clicks: two certain upgrades, a FAIL (rise and fall), a success, a SURE HAMMER, an enchant to III with THE HAUNT. ffmpeg is installed. Also an 8-frame contact sheet you look at yourself.
- Print the pixelgrid numbers and the upgrade costs you used for +1..+10.

## Report (under 120 words, weakest first)
The numbers, the files changed, the shelf pieces reused, what still looks wrong, what you did NOT check. No praise. One round, then stop.

## After the report (for me)
Look at the strips and the reel myself. Ship it inside the DREADTIDE game with the next tools/game/ship.py prepare. Tell him: what he can do, the reel, the known faults.
