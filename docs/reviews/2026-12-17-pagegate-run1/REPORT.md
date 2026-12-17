# PAGE GATE run 1: all 11 pages x NEW / MID / RICH (brief 313-G)
Run 2026-12-17 by the page-gate helper (Opus 5.5, medium). 1280x720 desk only, server 8765, every page with `?game=1`. Nothing was edited, nothing published.
How to repeat: `tools/pagegate/README.md`. Raw numbers: `scores.csv`. Stills: `shots/<page>-<state>.jpg`; anonymised judge sheets `shots/sheet-Pnn.jpg` (key: P01 skills, P02 daily, P03 pass, P04 ranks, P05 rolls, P06 armory, P07 crew, P08 fishing, P09 guild, P10 fight, P11 store).
Saves: NEW = no save; MID = level 9, 46K doubloons, 5 weapons (best EPIC), WREN+SORREL+KNOX, SALT fruit; RICH = level 64, 8.4M, 13 weapons up to a CALAMITY S, all 10 mates, MOONFALL 4 stars, in a guild (gate.js `saves()`).
Judges: the three strangers were ROLE-PLAYED by this helper from the stills, after ANSWERS.md was written from the code (not independent fresh helpers: see "not checked").

## Result: 3 of 33 page-states PASS (DAILY in all three states). 1 page of 11 passes.

| page | NEW | MID | RICH | appeal median (J1/J2/J3) | understood | the measured fails |
|---|---|---|---|---|---|---|
| daily | PASS | PASS | PASS | 9 (9/8/9) | 3 | none (EYE on RICH checked by eye) |
| armory | FAIL | FAIL | FAIL | 8 (8/8/7) | 3 | only "LATER" labels 4.46:1 (just under 4.5); RICH load 2.3 s |
| rolls | FAIL | FAIL | FAIL | 8 (9/8/8) | 3 | TWO primaries (FREE ROLL gold + ROLL 10 green) |
| fishing | FAIL | FAIL | FAIL | 8 (8/8/8) | 3 | load 4.5-4.9 s; no name / LV strip (shell differs from every other page) |
| ranks | FAIL | FAIL | FAIL | 8 (9/8/8) | 3 | #1 captain drawn at 3 px beside #2/#3 at 2 px (MIXEL); no primary button; 124 words |
| store | FAIL | FAIL | FAIL | 8 (8/8/7) | 3 | LANTERN fruit at 6 px beside the 2-px captain (MIXEL); 4 green pills; "+10%" on the VIP card 1.1-2.4:1 |
| fight | FAIL | FAIL | FAIL | 7 (9/7/7) | 3 | load 2.2-3.1 s; background rigging off the grid (55-72%); no primary (auto page); RICH shows LV 1 / BEST 1 while the save is LV 64 |
| crew | FAIL | FAIL | FAIL | 7 (7/7/7) | 2 | no primary NEXT (REST / IN FRONT / BIG equal, blue); RICH salience misses deck and card |
| pass | FAIL | FAIL | FAIL | 7 (7/7/6) | 2 | CLAIM (gold) vs PREMIUM 449 (green) = 2 primaries (RICH 3); salience top 3 miss the reward cards on NEW/MID |
| skills | FAIL | FAIL | FAIL | 5 (5/7/5) | 2 | fruit / lock shown at 9 px beside 3-px icons (MIXEL); no primary; NEW opens on an empty locked FRUIT slot; 82-103 words |
| guild | FAIL | FAIL | FAIL | 5 NEW/MID, 7 RICH | 3 / 2 RICH | NEW = text-and-rectangles menu with 4 equal gold JOIN buttons; RICH: INVITE A FRIEND is the gold primary, no visible way to HIT the boss |

All 33: 0 page errors, 0 failed requests. Honest NEW state on every page (ranks: "NOT RANKED YET", guild: "NO GUILD YET", daily: "DAY 1 / FIRST DAY", pass: TIER 1).
ACROSS PAGES (C: CONSISTENCY): ROLLS, CREW and SKILLS draw on 3 screen px per art px, every other page on 2 (each page is consistent inside itself, except the mixels above). The shell top strip (name, LV, three currencies) is the same on 9 pages; FIGHT has its own HUD (coin only) and FISHING has no name/LV.
MOST COMMON FAILURE: no single primary NEXT (9 of 11 pages: 0 on fight, crew, skills, ranks; 2-4 on rolls, pass, store, guild). Second: the SHELL steals the eye: the lit dock tab, the red dock badges or the name plate are a top-3 salience spot on 9 of 11 pages.

## Per page: top 3 fixes, in order of value (the still is `shots/<page>-new.jpg` unless named)
SAFETY VALVE kept: nothing below deletes what he liked (the ranks page 280, fishing, the Tide climb, the chests). Where a rule fails on a loved page the fix passes the rule another way.

**guild** (`shots/guild-new.jpg`, `shots/guild-rich.jpg`) - worst
1. NEW: make it a PLACE: show the guild boss (the Harbour Warden on the deck, as RICH already has) behind the four guilds, so "fight one boss together" is SEEN, not read (his rejection: "pages made of text, numbers and rectangles", 58/70).
2. One NEXT: the best-fitting guild's JOIN is the gold button; the other three JOIN quieter; CREATE stays grey until affordable (it is).
3. RICH: a big HIT THE BOSS (or "your damage today") as the gold primary next to the Warden; INVITE A FRIEND becomes secondary. Your own row should be visible in MEMBERS (pinned like ranks).

**skills** (`shots/skills-new.jpg`, `shots/skills-mid.jpg`)
1. Open on the WEAPON tab (or the tab with something owned) for a new player, not an empty locked FRUIT slot: the first frame is a big padlock.
2. Draw the preview fruit / lock on the page's 3-px grid (re-bake larger, R8) instead of 9 px beside 3-px tiles.
3. One primary NEXT: in NEW, GO TO ROLLS as the gold button (it is the only thing to do); with a fruit, the selected tile's EQUIP / IN USE.

**pass** (`shots/pass-new.jpg`, `shots/pass-rich.jpg`)
1. One NEXT: CLAIM is the primary; PREMIUM 449 keeps its BUY-BUTTONS look but smaller or after the claim (two big candy buttons compete; RICH shows three).
2. Say who "SHE" is: "29 TIERS UNTIL SHE RISES" needs the Ghost Fleet ship visible (she is a dim shape under the text) - the WOW is hidden.
3. Fix the small lowercase lines ("2 h of AFK gain: 5,800 doubloons", "300 gems + ghostlight name", ~16 px) and "1 REWARDS READY".

**crew** (`shots/crew-new.jpg`, `shots/crew-rich.jpg`)
1. The row of 10 stars floating above the deck belongs to no one: put each mate's stars under that mate (it reads as a broken bar).
2. One primary NEXT: on a mate not in front, GO IN FRONT gold; in NEW, a ROLL tile (the empty ? slots) lit as the next step.
3. RICH: the bench row of faces is tiny; the selected card is the strongest thing, the deck should be (salience misses both).

**fight** (`shots/fight-new.jpg`, `shots/fight-rich.jpg`)
1. Load: 2.2-3.1 s to the load event (the brief's bar is 2 s); find the heavy first-load files (crawl list in tools/game).
2. RICH shows LV 1, 15/60 XP and BEST 1 while every other page shows LV 64: the fight HUD does not read the save's level (STATES).
3. NEW opens with a red full-screen edge (damage vignette) on the first second a stranger sees: it reads as "you are dying" on wave 2.
(The background rigging is drawn as 1-px diagonals off the 2-px grid; low value, but the fight is the reference page.)

The near-passes:

**store** (`shots/store-new.jpg`): 1. Re-bake the LANTERN at 2 px (R8: bigger by art size, not by 6-px pixels beside the captain). 2. "+10%" on the VIP card: gold text on gold art, give it the dark plate the gems line has. 3. Four green pills: keep (a shelf), but the FEATURED pill could be the only big one.

**ranks** (`shots/ranks-new.jpg`) - LOVED (280), so nothing is removed: 1. Draw the #1 captain on the 2-px grid (re-bake larger) instead of 3 px beside #2/#3. 2. The rule "one primary" does not fit a board you tap people on: leave it (valve 49). 3. BOUNTY tab: a BOUNTY stat is "not decided, ask him" (HIS-TASTE C) - ask, do not change.

**rolls** (`shots/rolls-new.jpg`): 1. FREE ROLL and ROLL 10 are both candy-big: when a free roll exists, ROLL 10 steps down. 2. RICH: the MOONFALL icon pokes out of YOUR FRUIT over the "YOUR" label. 3. Nothing else: strong page.

**fishing** (`shots/fishing-new.jpg`) - APPROVED and frozen: 1. Load 4.5-4.9 s (largest on the game). 2. The top strip lacks the name / LV plate every other page has. 3. Do not change the scene.

**armory** (`shots/armory-rich.jpg`): 1. RICH: the giant anchor covers the captain holding it; NEW: the collection is 26 black silhouettes all labelled "SEA 1 BOSS" (a promise, but one repeated word). 2. "LATER" labels 4.46:1. 3. RICH load 2.3 s.

**daily** (PASS): keep. Only note: MID shows DAY 1 for a 3-day player because the MID save had no `daily` record (the page then starts a new road; not a page fault).

## Judges' lines (from the stills, before re-reading code; J1 kid / J2 idle fan / J3 art director)
- daily: all three: "a daily gift, haul the chest up, bigger chests on day 15 and 30". Screenshot: the chest on the chain over the kraken chest. Pulls down: nothing big.
- rolls: "spin for a fruit, odds under it". Screenshot: the moon pod. Pulls down: two equal buttons.
- ranks: "top players, I am not ranked yet". Screenshot: the podium. Pulls down: #1 looks drawn differently (J3), many words (J2).
- store: "buy stuff". Screenshot: the LANTERN banner. Pulls down: the lantern's big pixels (J3).
- armory: "my weapons, forge them". Screenshot: the grade letter beside the weapon. Pulls down: wall of silhouettes (J1), anchor over the hero (J3).
- fishing: "tap to fish". Screenshot: the sea. Pulls down: dimmed start sign hides the scene.
- fight: "auto battle to the boss". Screenshot: the deck fight. Pulls down: red edge (J1 "am I losing?"), crowded HUD (J2).
- crew: "my crew; who is in front". NEXT unclear (J1 would tap a ? ROLL tile). Pulls down: the floating star row.
- pass: "battle pass". NEXT: J1 taps PREMIUM 449 (green, biggest) - wrong. "She rises" means nothing to J1/J2.
- skills: J1 "a locked fruit, go to rolls?" (missed that it is the moves page); J2/J3 understood via YOUR LOADOUT. Pulls down: text panels, padlock as hero.
- guild NEW: "join a guild" (clear) but "a form" (J3: rejected look 58/70). RICH: J1 "who do I hit?".

## What was NOT checked
Motion (stills only; motionlint not run), taps and flows (no buttons were pressed), other tabs / popups / the MORE drawer and SETTINGS, sound, a cached second load, phone (banned).
The judges are this helper role-playing three strangers, not independent fresh helpers. Bitmap-font text on PASS is not measured. Colour-blindness is out of the gate (owner 168, 320).
Other helpers were editing the FIGHT and the chest files during the run: the fight stills are what was on disk at ~08:20 UTC.
