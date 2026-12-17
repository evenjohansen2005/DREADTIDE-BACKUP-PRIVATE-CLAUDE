# GAME REFERENCE: what the game is NOW (authoritative). Written 2026-12-16 14:48 UTC by Opus 5.5 for owner entry 167. Update in place; date every change. Updated 2026-12-16 15:23 UTC (weaknesses 2-3 re-measured; entry 168: colour blindness discontinued).

Built from the four sweeps of 2026-12-16 (`docs/atlas/sweeps/implementation.md`, `history.md`, `knowledge.md`, `visuals.md`), each checked by me on two claims or more (openMul 1 at slice.js:33; 0 files in src/ newer than 2026-12-08; 259 quotes verbatim; hero.js:30 odds; brainstorm 39 #5), and on the fight screenshots I looked at myself.
Labels: **FACT** (code, measurement, file) · **HIS** (owner, verbatim, entry n) · **MINE** (my interpretation or decision, with a reason) · **OPEN** (not settled).
Authority (his 167): his latest words > the current project > the latest records > older material > memory.

---

## 1. The game in one paragraph
**FACT + HIS.** A 2D pixel-art pirate game for Roblox, being built first as a web prototype (HTML canvas, desk size 1280x720) and ported later (113). The heart of it is ONE FIGHT SCREEN on a ship's deck at dusk: the captain and two crew mates fight waves of boarders that arrive by rope, plank and jump; every fifth wave a boss (the Harbour Warden) fights in three stages; the fight plays itself (AUTO) while the player may fire four skill cards (WEAPON, STYLE, FRUIT, ULTIMATE) at the right moment (90). After the boss the ship sails to the next sea and it starts again, harder. Around this core, a REWARD CHAIN is being designed in a lab: the boss drops a chest whose TYPE (Regular, Gold, Diamond, Ruby, Deep-Sea, Kraken's), then RARITY (COMMON to CALAMITY), then GRADE (F to S) are revealed as one escalating show, ending in a weapon (153-157). A frozen, approved FISHING page sits beside the fight (70). Everything else (gear page, crew hiring, story mode, rolls, shop, home) is a locked sign or an idea.

## 2. The experience it intends (HIS)
- "Its a UI-only game, which is a bet against Roblox itself." (13) The bar: "EXTRAVAGANTLY, IMMERSIVE, SUPER TECHNICAL, FEEL LIKE AN MOVIE, SPECIAL EFFECTS TO THE 4TH DIMENSION" (13); "amaze them INSTANTLY" (13).
- The fight is the core: "I literally want you to work so hard on getting this fight page correctly, as its the core - loop." (91)
- Rewards must escalate: "It needs to get cooler and more cinematic the LONGER / RARER you get" (165).
- Tone: "people like COOL stuff, we dont want to be ALL bland for really good stuff." (69); "think regular, think somewhat cool, think somewhat really crazy and funny" (146).
- Money is part of the goal: "we WANT (NO WE NEED TO MAKE TONS OF ROBUX)" (136). MINE, binding: never by exploiting young players (167, and the rules in section 9).

## 3. Two implementations (do not mix them)
| | OLD GAME (`src/`, Roblox, Luau) | THE GAME NOW (web, `docs/redesign/v3/`) |
|---|---|---|
| Status | FACT: read-only; last change 2026-12-07; fully documented in `docs/game/` (12-08) | FACT: all current work; published on the FIGHT WORKBENCH artifact (18 tabs, live 1797377462-88db) |
| Fight | turn-based 1 v 1, 308 moves, 18 arcs / 93 stages | real-time auto-battle on one deck, waves + 3-stage boss, 4 skill cards |
| Role now | HIS: "Its not going to be the OLD OLD OLD OLD OLD pirate incremental game, this is something new entirely." (110). The old game is a quarry of ideas, not a spec (71). | the game |
**Consequence (MINE):** CLAUDE.md's opening line ("idle/incremental", "edit src/ via Rojo", the Blender swordsman as the bar) describes the old project; it is marked stale (section 12) and must not steer new work.

## 4. Current gameplay, as it runs (FACT: 90 s measured run of the FIGHT tab, no input, 0 errors; `atlas/sweeps/implementation.md` §3)
- Waves 1-4 last 3.4 / 11.3 / 16.1 / 11.0 s; the boss 33.3 s; one sea about 78 s including a 3 s sail.
- 13 kills, 87 hits (11 to 974 damage), 12 cards fired by AUTO, 4 rare deaths, LV 1 -> 3.
- The boss is now dangerous: the captain fell to 15.9% HP, LAST STAND and SECOND WIND fired, both crew went DOWN.
- What a player can do: fire 4 cards, AUTO on/off, 1x/2x, pause, open MODES (only ENDLESS plays; STORY/HORDE/BOSS RUSH are signs), STATS, SETTINGS (volumes, CODE, look swatches), open FISHING from the dock. Nothing else changes the game. There is no decision outside card timing.
- Rewards: coins (a fight-only wallet), XP/LV inside the fight. No chest without `?loot=1` (the PLUNDER tab adds a boss chest, 4% enemy drops, a weapon in hand if rarer: placeholder odds).

## 5. Systems (FACT; full table in `atlas/sweeps/implementation.md` §2)
| System | State in the game now |
|---|---|
| Fight core (waves, boss, crew, cards, AUTO, auto-dodge, levels) | BUILT, playable, the most worked-on part |
| Chest chain (type, rarity, grade, weapon reveal) | LAB ONLY (CHEST, CHEST SHOW, HERO tabs + unpublished labs: animatic, evo generator, thunder, kraken). His last three verdicts: too fast (162), not cinematic, value unreadable, chest small (165) |
| Loot in the fight | WORKBENCH TAB (PLUNDER), placeholder odds |
| Equipment / gear | NONE as a page; avatar builder and gear check exist as tools; 36 weapon drawings with moves (m4) |
| Crew | a fixed pair (WREN gunner, SORREL healer); no hiring, no upgrades |
| Progression beyond one run | NONE (fight LV resets with the page; three separate wallets: shell, fight, fishing) |
| Story / modes | signs only |
| Fishing | APPROVED, frozen; its currency does not reach the fight |
| Upgrades, Daily | pages exist in the OLD web artifact; both NOT approved (61) |
| Rolls, shop, rebirth, home, crew page | locked signs ("COMING", or locks that never unlock) |

## 6. Characters and world
- FACT: the captain (copper hair, teal shirt; customisable look via swatches), crew WREN and SORREL, about ten enemy types (m1 crews + cast2: powder, flounder, puffer, swinger, gunner, keg, brawler, bomber, runner, chief), one boss (THE HARBOUR WARDEN), giant sea monsters as art only (THE LANTERN MAW: HIS favourite image, "its genuinely the most cool looking thing I've ever seen on this game so far" (139)).
- FACT: the world is a ship's deck at sea at dusk; seas advance (SEA 1, 2 ...) but look the same; three painted alternative places (storm strait, ember reef, wreck fog) wait unpicked.
- HIS: everything must belong at sea ("why is that on the sea?" (161)). OPEN: cast size, crew identities, enemy roster ("What is a drummer gonna to do damage?" (124)).

## 7. Artistic identity (FACT, measured; details and sheets in `atlas/sweeps/visuals.md`)
- 640x360 art canvas shown at 2x: 1 art px = 2x2 screen px. Figures 58 art px (116 screen px = 16% of the frame height); the boss about 230 px.
- Flat colour blocks, 2-3 tones per material + one highlight, a dark 1-art-px outline, warm saturated palette, side view. Grid score: captain 90%, live chest 91%, crates 100% (`tools/pixelgrid.py`); the rejected sculpted chests 37%.
- Rarity colours: COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY navy #0B1026 + teal #19D3C5 + foam #E8FFF9 (labs) BUT the live PLUNDER tab still shows CALAMITY as white on #140C1C (the rejected ink look).
- All art is drawn by CODE (canvas primitives, procedural generators, a sculpt kit for giants). No image-generation tools for bosses (113).
- What works (evidence: his verdicts): the Lantern Maw (scale + one story light + one focal glow), the swarm clip library and the skill effects ("the best you produced so far" (86); "The new effects look better" (118)), Tide Breaker's ultimate (74), the big skill cards (110), fishing (70).
- What fails (his verdicts): darkness and murk (old pages), small things in big empty frames, words instead of events (162), anything off the grid (160) or off the sea (161).
- MINE, from looking at four frames of the live fight: the HUD is clean and readable; the skill cards are the most colourful thing on screen; the fight itself lives in a thin band (y about 400-520 of 720) under a large static sky; the boss in stage II reads as a dark blob in dark smoke; during the sail both crew lie on the deck like bodies.

## 8. Strengths (evidence)
1. A fight that runs end to end with no errors, real danger at the boss, rare deaths, arrivals, a readable HUD (measured).
2. A large, owner-approved effects/clip library (swarm, picks, dojo) and big skill cards he likes (86, 110, 118).
3. One art style, measured and enforceable by a tool (pixelgrid.py), with art made by code, so variants are cheap (generators: chest evo).
4. A reveal design that is now grounded in research (REVEAL-BIBLE, the 2026-12-16 brain/cinema report) and a finished ANIMATIC of three reveals (chest/animatic-*.png).
5. An approved, immersive fishing page (70).
6. A disciplined process: verbatim log, quote checker, ship script, START HERE changelog.

## 9. Weaknesses (evidence; most important first)
1. **No loop around the fight.** FACT: nothing earned in a fight persists or changes the next fight (no equip, no progression beyond the page, three wallets, locks that never open). MINE: the player has almost nothing to decide; AUTO plays it. This is the biggest gap between "a good-looking fight" and "a game people return to".
2. **The reward reveal** was not good (his 162, 165). 2026-12-16: reveal v3 (Gold LEGENDARY A ~8 s, Regular COMMON ~1.4 s) shipped as workbench tabs, built from the research (E2); the Kraken CALAMITY film is being built; his verdict on v3 is pending. Not in the fight yet (his 159).
3. **The HUD out-pulls the fight** (MEASURED 2026-12-16 with tools/salience.py): the fight band holds 28-41% of visual salience on 55% of the screen; the skill cards, HUD top and the gold FIGHT tab pull the eye harder; the Warden in stage II is nearly invisible (atlas/EXPERIMENTS E9). Fighters are 16% of the height in a thin band under a large static sky.
4. **Inconsistencies**: three different rarity odds tables (chain2, hero.js, plunder.js), two CALAMITY colours, a wrong "BOSS NEXT!" during the sail, crew left lying down through the sail, locks that promise unlocks.
5. **Nothing tested with real players or in Roblox**: every "understood" number comes from model judges or model players (knowledge sweep gap 3); every Roblox capability claim is untested (gap 2).
6. **Stale guidance documents** (CLAUDE.md line 20/24, DECISIONS lines 7/10/71, NORTH-STAR line 6, HANDOVER-TECH numbers, SPEC.md): a new session can be misled.

## 10. Established decisions
BY HIM: pixel art (28, 32); pirates at sea, anime-style (20, 61, 161); the fight is the core loop (78, 79, 91); auto fight + manual skill timing (90); four big skill cards (110); captain + crew who fall first (97, 103); chest after the boss, style A slam (152); chest type -> rarity -> grade F-S (153, 155); weapons tied to some skills and rare deaths (136); serial-numbered items (68, 136); one SETTINGS button (114); desk only, no phone (105); no porting worries (113); no boss art by image tools (113); sound last, no new sounds (121); "you do the numbers" (156); I pick variants, strictly (164); quality over speed and cost (167).
BY ME (under his allowances 136, 145, 158, 166): the 2-px grid style rules (ART-DIRECTION), rarity hex codes, CALAMITY = the sea breaking (navy/teal/foam), manga cut-in panels from EPIC up, the luck model and chest odds (chain-sim), the reveal rules (REVEAL-BIBLE).

## 11. Unfinished work (state at this writing)
- Reveal: animatic done (3 films; judged by me 2026-12-16, see EXPERIMENTS); the next step is to rebuild the reveal from the animatic + the research report.
- PLUNDER loop: placeholder odds, rejected CALAMITY colour, not in the default FIGHT.
- The open questions to him (HERO pace, post-boss heal, dusk rim, Maw colour, spacing A/B, the finish line, place A/B/C).

## 12. Identity questions still OPEN
- GENRE label: "This game doesn't HAVE TO BE AN INCREMENTAL." (119). In practice: a fight-centred auto-battler with loot. MINE: call it "a pirate auto-battler with loot reveals" until he names it.
- UI-ONLY: set by him (13), never withdrawn; his walkable HOME hall idea (59) would bend it.
- AUDIENCE: his guess "Im thinking like 17, very smart, and on PC" (13) vs research (about 80% of Roblox play on phones; many players under 13). The working assumption in helper briefs: 9-17.
- AFK/idle progress: wanted once (13, 74), not restated after 119.
- Progression structure (story, levels, crew upgrades, what gives skills): asked by him (70, 74, 147, 148), not decided.

## 13. Most important opportunities (MINE, ranked by value x evidence; each becomes a BACKLOG row)
1. **The reveal, done properly**: his current focus (153-166), and the research is fresh. Build it from the animatic with tier-scaled length, honest tells, the ladder on screen and one new cinematic layer per step.
2. **Close the loop in the smallest honest way**: the weapon from the chest appears in the captain's hand and its skill changes the next fight (PLUNDER already does part of this). It turns every reveal into a promise the fight keeps.
3. **Make the fight bigger in the frame and readable at the boss**: camera, light on the action, the boss lit (the Maw lesson: one story light, one focal glow).
4. **The Lantern Maw as a sea-monster event**: his favourite image, no fight design yet (139; history sweep lost idea 1).
5. **Small frustration fixes**: one odds table, one CALAMITY colour, the sail label, crew standing up after a boss, signs that never unlock.

## 14. Short development history (details: `atlas/sweeps/history.md` §1)
- Before Oct 2026: the old Roblox incremental ("Pirate Odyssey"), UI-only, turn-based, 18 arcs; ~4,000 visits.
- Oct 24-25: rebuild plan in Roblox Studio (Rojo), "a fighting game where idle makes you stronger".
- Dec 6-12: design moved to the web; painted pages; a one-page demo (dark pages, AI looks: rejected in parts).
- Dec 13 (entries 1-13): Blender 3D crew; THE BAR set (13). Entry 14: Anime Pixel Legends, a 2D game with 723,383 playing.
- Dec 13-14 (19-53): the fishing page, built and approved; "Pixel. Clear winner." (28): the whole game goes pixel (32).
- Dec 14 (54-77): other pages in pixel, not approved; the fight attempts rejected; an assistant plan made fishing the core.
- Dec 14-15 (78-107): "WHY WOULD FISHING BE THE CORE LOOP GAMEPLAY?" (78): the fight is the game; FIGHT v4 rejected (86); the reference game studied; auto + manual skills (90); THE SLICE; the workbench.
- Dec 15 (108-151): FIGHT PAGE 2 grows; "something new entirely" (110); the genre opens (119); sound last (121); the whole-game allowance (136); equipment, loot, levelling research.
- Dec 15-16 (152-166): the chest reveal chain; style match (160), theme law (161), too fast (162), not cinematic (165); research on the brain and cinema (166).
- Dec 16 (167): this mission.
