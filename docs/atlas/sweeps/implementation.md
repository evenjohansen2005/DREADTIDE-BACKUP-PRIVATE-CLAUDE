# IMPLEMENTATION SWEEP: what the game IS in code today (brief 106)
Written 2026-12-16 14:41-15:10 UTC (machine clock) by an Opus 5.5 helper. Read-only sweep: nothing was edited except this file and the 6 screenshots in `docs/atlas/sweeps/visuals/`.
Path shorthands: `V3 = docs/redesign/v3/fxkit/`, `S2 = V3/pages/fight/lab/slice2/`, `CH = V3/pages/fight/lab/chest/`. Facts carry `file:line` or a measured number. Anything else is labelled INTERPRETATION.

---

## 1. Two implementations

| | A. ROBLOX PLACE (`src/`) | B. WEB REDESIGN (`docs/redesign/v3/`) |
|---|---|---|
| Language / form | Luau, Rojo layout, 109 files (`find src -type f`), branch `p5-power`, HEAD commit `4838e12` 2026-12-06 | HTML canvas + DOM, ES5 IIFEs, served by `python3 -m http.server 8765` from `docs/redesign/v3` |
| Last change | newest file mtime **2026-12-07 07:41** (`GameConstants.lua`, `BuildCalculator.lua`, `CombatResolver.lua`). **0 files changed after 2026-12-08** (`find src -newermt 2026-12-08` = empty). So `docs/game/` (written 12-08, mtimes 12-09 06:11-06:26) still describes `src/` as it is | started 2026-12-13; still changing: newest files `CH/animatic.js` 2026-12-16 00:05, `CH/hero.js` 23:53, `S2/slice.js` 2026-12-15 21:10 |
| The fight | turn-based, 1 v 1, pick a move per turn; `ServerStorage/CombatResolver.lua` (1096 lines); statuses, passives, 12 boss mechanics (docs/game/06) | real-time auto-battler on one ship deck: captain + 2 crew vs waves of 3, a 3-stage boss every 5th wave, 4 skill cards (`S2/slice.js`, 1511 lines, 208,602 B) |
| Content scale | 18 arcs, 93 stages, 18 bosses (`StoryArcs.lua`, 1205 lines; docs/game/01); 130 rollables, 308 moves; 169 gear; 10 crew | 1 boss (THE HARBOUR WARDEN, `slice.js:52` `bossName`), ~10 regular enemy types used by the fight (m1 + cast2), 8 skill cards (`slice.js:54-62` `CARD`), 36 weapon drawings (m4, `swarm/m4-weapons/items_*.js`), endless seas |
| Server / save | yes: DataService, ActionRouter + 19 action modules, DefaultState (301 lines) | none. Demo player in `V3/pages/shared/state.js:6` (`name 'K0RSAIR', level 12, beli 2.5e6, gems 40, pearls 60, bossesBeaten 3`), kept in sessionStorage by shell.js. The fight page keeps its OWN `S.coins` (no `PLAYER.` read in slice.js, hud*.js or plunder.js: grep = 0) |
| Status | READ-ONLY (owner); docs/game says what players have live is ORIG unless he published | all current work; published on the claude.ai FIGHT WORKBENCH (18 tabs) and the older game artifact (bundle) |

INTERPRETATION: they are two different games sharing a theme and some vocabulary (rarity names up to MYTHICAL, Beli, rerolls, the MORE map tile list copied from `src` MoreDrawer). The web fight shares no rules or numbers with `CombatResolver.lua`.

---

## 2. Systems table

Legend: **(a)** in `src/` · **(b)** a player-facing web page (reachable from a dock/MORE, published) · **(c)** only a lab toy / workbench test tab / unpublished. "—" = absent.

| System | (a) Roblox `src/` | (b) web player-facing | (c) web lab only | Completeness (web) |
|---|---|---|---|---|
| Fight: waves | stages, not waves (93 story stages + dungeon floors) | FIGHT tab of the workbench = `S2/index.html`: waves 1-4 + boss wave 5, endless seas (`slice.js:273-285` spawnWave). Old game artifact's dock FIGHT = `pages/fight/` round 3 (REJECTED, entry 70 per OUR-PAGES) | — | runs end to end, measured section 3 |
| Fight: boss | 18 bosses, phases, mechanics | the Harbour Warden, 3 stages, moves SWING/THROW/REACH/SLAM (`warden.js`, 786 lines; `slice.js:35` wLists) | NEW BOSS tab (`boss1/`), SEA KING tab (`art/seaking/`, art only), m2 bosses in swarm | 1 boss only |
| Fight: crew | 10 crew, 4 slots, missions (`Crew.lua`) | WREN (GUNNER) + SORREL (heal) fight beside the captain, 220 HP each (`slice.js:33` crewHp), guard big blows, go DOWN; not chosen or hired | `cast3.js`, `crewlife.js` exist, NOT loaded by index.html | fixed pair |
| Fight: skills | 308 moves, 3-6 equipped, cooldowns, conditions | 4 cards WEAPON KEEL / STYLE SMOKE / FRUIT MOON / ULTIMATE SKYFIRE (`slice.js:54-58`); 8 defined incl. SNUFF, WIRE, BEACON, FORGE | DOJO, SKILL FEEL, SWARM BEST OF, PICK EFFECTS | fixed loadout; no equip page |
| Fight: ultimate | — (no separate ultimate) | SKYFIRE SALUTE, 26 s charge (`slice.js:58`); `?ult=tide` = TIDE ULT tab (`ultshow.js`) | yes | in fight |
| Fight: dodge | DodgeUp status | automatic only: 25% dodge (`slice.js:24` `dodge: 0.25`), SHADOW STEP counter 35% (`slice.js:44`). No dodge button | v4 (rejected) had DODGE/JUMP buttons | auto, not player input |
| Fight: AUTO | auto-fight toggle (biggest number) | AUTO on at start; fires a full card after 1.2 s (`slice.js:39` autoDelay), boss card wait 6 s (`wCardWait`); MANUAL = player taps cards (`slice.js:892` tap) | — | yes |
| Loot drops | first-clear rewards, drop tables | without `?loot=1` the boss pays coins only (`reward 150` in the run log). With `?loot=1` (PLUNDER tab): boss chest + 4% enemy drops + bag, weapon into hand if rarer (`S2/plunder.js:23-24`) | PLUNDER is a workbench tab, not the default FIGHT | placeholder odds (`plunder.js:9` "ALL ODDS ARE PLACEHOLDERS") |
| Chests / rarity / grade | 7 rarities Common..Secret (`Pools.lua:11-17`), no chests, no grades | — | CHEST (`CH/index.html`), CHEST SHOW (`CH/chain2.html`), HERO (`CH/hero.html`): 6 chest tiers, 7 rarities COMMON..CALAMITY, grade F..S; also thunder/kraken/calamity/finale2/animatic/evo labs (unpublished) | lab only; 3 different odds tables (section 5) |
| Gear / equipment | 4 slots, 169 pieces (docs/game/09) | — (MORE map tiles GEAR, GEAR SHOP = COMING, `shell.js:23,26`) | weapons in the fight via `?wpn=` (CUTLASS/STARGLASS/COMET/MAINMAST tabs, `S2/wpn.js`); avatar builder `pages/shared/builder/` (hat/coat/boots/trinket/weapon slots, unpublished); gear concepts PNGs | no gear page |
| Currencies | Beli, Bounty, gems, rerolls, rebirth credits | shell: beli/gems/pearls (`state.js:6`); fight: its own coins; fishing: its own Beli + pearls (OUR-PAGES §2: "Fishing coins do NOT reach the shell counters") | — | three separate wallets, not joined |
| Upgrades | 36 upgrades, 3 tiers (docs/game/07) | `pages/upgrades/` 33 ship parts (OUR-PAGES row 2), first page of the old game artifact | — | NOT APPROVED (entry 61); round 3 never judged |
| Daily | 7-day streak, 5 challenges, playtime | `pages/daily/` 30-day road, 5 tasks, playtime (OUR-PAGES row 3) | — | NOT APPROVED (61) |
| Fishing | cast every 5 s, x2 per boss (`ActionFishing.lua`, 37 lines) | `V3/sea/out/index.html?full=1`: in the old artifact's MORE map AND as the FISHING dock tab of the fight page (`hud.js:118-123`, `hud-extra.js:129` iframe) | — | APPROVED + frozen (DECISIONS.md:13); newest file 2026-12-14 14:27 |
| Rebirth / prestige | yes, + Paradise Rebirth, rebirth shop (`ActionRebirth.lua` 221 lines) | MORE tile REBIRTH locked "REACH LEVEL 30" (`shell.js:193`); no page | — | absent |
| Story / arcs | 18 arcs, 93 stages | MODES panel: STORY "OPENS AT WAVE 10" (locked), HORDE / BOSS RUSH "SOON" (`hud-extra.js:36-40`); only ENDLESS plays | — | placeholder |
| Rolls (bloodline/fruit/style/weapon) | full: 4 pools, pity, stash, multi-roll (`ActionReroll.lua` 328 lines) | REROLLS dock tab = locked "BEAT BOSS" on the fight page (`hud.js:119`), COMING in the old artifact | THE ROLL toy (`rerolls/lab/toy/`), weapon reveal in CHEST labs | no roll page (rule: ROLL not on the fight page, CLAUDE.md entry 105) |
| Crew hiring | yes (crew from bosses, missions) | — (CREW tile COMING, `shell.js:25`) | rejected FIGHT v4 (HIRE, BUNKS) | absent |
| Shop / monetisation | 8 game passes, products, gems, Battle Pass (`Monetization.lua`, `MarketplaceHandler.lua`) | TREASURY, BATTLE PASS, GEAR SHOP tiles = COMING (`shell.js:26,30,31`); settings popup with CODE/CLAIM (`data-k code/claim` in hud-extra) | BUY AUTO? toy (5 sales variants) | absent |
| Levels / XP | Physical training + Haki tracks | fight LV + XP bar: xpMax0 60, x1.6 per level (`slice.js:40`), +10% max HP per level (`slice.js:14` lvHp) | — | in fight only |
| Defeat | losing costs nothing | `defeat.js` (sequence), second wind at 15% once per sea (`slice.js:25`) | — | not triggered in my run |
| Home / Jobs / Train / Leaderboard / Dungeon / Skills page | all present (rebuilt `*View.lua`) | all COMING or locked | home hall concept stills, dungeon toy, skills toy (never shown) | absent |

---

## 3. The fight as it runs (measured)

**Setup.** Server 8765 was up (HTTP 200). Playwright Chromium (headless, global install `/opt/node-tools/node_modules/playwright`), viewport 1280x720, URL `http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html` (no query: the workbench's FIGHT tab), no input at all (AUTO on by default), 90 s wall clock from navigation, one `SLICE.state()` sample per second + `SLICE.log()` at the end (430 entries). Script: `/tmp/claude-0/s/856526756403/scratchpad/run/run.js` (volatile), raw output `.../run/out.json`.

**Health.** `SLICE.ready` after **2,602 ms** wall. pageerror = **0**, failed requests = **0**, console errors = **0**; console warnings = repeated Chrome "Canvas2D: Multiple readback operations using getImageData ... willReadFrequently" (INTERPRETATION: from a canvas other than slice.js's `cpc`, which sets `willReadFrequently` at `slice.js:71`). `SLICE.test.extErrors()` = []. Plug-ins live: `EXT.cast2, death, world, arrive`; `HUD` yes, `DEFEAT` yes, `PLUNDER` no (needs `?loot=1`).
**Clock.** Game time (`state().t`, the fight's own clock) ran slower than the wall: wall 90 s = game 79.8 s (start-up ~2.6 s, then ~0.9x in headless). Times below are GAME seconds from the log.

| game s | what happened (log events) |
|---|---|
| 0.00 | wave 1 (3 fodder: powder, flounder, puffer). Kills at 0.17 and 0.29 (first already dying on open), third at 2.50. `payoff cleared` 2.50 |
| 3.41 | wave 2 (swinger, gunner, hatch); arrivals `jump`, `rope`, `plank` (world.js). Heavy blow by m1_swinger 4.77, captain hurt 150 at 5.52. Card KEEL (hit form) 6.24. Kills 9.39, 11.71 (silent finishing cut `fincut`), 13.84 (rare death `last`). Cleared 13.84, lowest HP this wave 58.4% |
| 14.75 | wave 3 (keg, brawler, c2_bomber). Heavy by keg 16.22 (hurt 150). KEEL 17.69, SMOKE kill form 20.63. **LEVEL UP to LV 2 at 21.91** (HP 1000 -> 1100 full). Bomber hits 269 at 24.18. Wren guards a blow 29.31 and goes **DOWN**. Cleared 29.98, lowest 53.4% |
| 30.89 | wave 4 (m1_chief elite + c2_bomber + c2_runner). Sorrel guards 33.29. KEEL 34.01, SMOKE kill 37.36 kills bomber + chief (chief pays 40). Cleared 40.99, lowest 61.3% |
| 41.91 | **BOSS: THE HARBOUR WARDEN** lands 42.61 (5,200 HP). Stage 1: swing, throw; MOON 44.84, SKYFIRE (ultimate, hit form) 46.91; **BREAK** 49.11; KEEL kill form 49.28 -> segment payoff 50.71 |
| 50.86 | stage 2 (+rage 2). reach, swing (Sorrel DOWN 55.91), throw, reach; SMOKE 60.08; BREAK 61.57; KEEL kill -> payoff 63.17 |
| 63.32 | stage 3. **SLAM 65.04 -> hurt 524 at 66.02** (captain 754 -> 230 of 1100), Wren DOWN (both crew down), **LAST STAND** 66.07. Captain lowest **175/1100 = 15.9%** (70.45). **SECOND WIND** 72.15 (HP -> 550). MOON 72.54, BREAK 73.52, KEEL kill 73.67 |
| 75.20 | **boss dead** (`bosslen 33.3` s, boss min HP share 0.136), death `death_death`, LEVEL UP to **LV 3** (max 1210, full heal), `reward 150` coins. **No chest** (no `?loot=1`). Phase `reward` 75.8-77.8, then `fight` |
| 78.22 | **SAIL** (phase `sail`, `KN.sailMs` 3000, `slice.js:52`): sea 1 -> sea 2. Run ended at game 79.8 still sailing; wave 6 not reached |

**Totals at the end (wall 90 s):** 13 kills incl. boss; coins **419**; LV 3 (75/154 XP); 87 hits landed by us totalling 8,484 damage (min 11, max 974); damage taken by the captain 1,956 in 16 `hurt` events; crew guards 6; rare deaths 4 (`last` x3, `overkill` x1); cards fired 12 (KEEL 6 = 3 hit + 3 kill, SMOKE 3, MOON 2, SKYFIRE 1). The captain never died; both crew stayed DOWN through the reward and the sail.

**What the player can tap** (every element with `data-k`, visible = on screen without opening a panel): `card0..card3` (the four skills), `auto`, `speed` (1x/2x), `pause`, `modes` (opens ENDLESS PLAYING / STORY locked / HORDE SOON / BOSS RUSH SOON), `stats` (DMG/S panel), `settings` (mute, 3 volume sliders, shake + numbers switches, CODE + CLAIM, and look swatches hair/skin/shirt/scarf), `captain` chip, `crew-wren`, `crew-sorrel`, dock `nav-home`, `nav-fight`, `nav-fishing` (opens the approved fishing page in a layer), `nav-rerolls`, `nav-train`, `nav-more` (locked tabs answer by flipping their label to WAVE 10 / BEAT BOSS / WAVE 20, `hud.js:119-124`). Hidden test buttons `gap-near/mid/far` need `?test=1` (`index.html` line 8).

**Screenshots** (wall seconds after navigation; game time in brackets): `docs/atlas/sweeps/visuals/fight-run-2.png` (~0.3, wave 1), `-10.png` (7.1, wave 2, KEEL clip), `-25.png` (20.6, wave 3), `-45.png` (38.2, wave 4, SMOKE kill numbers 180 x2 / 129), `-70.png` (61.2, boss STAGE II, NEXT: SWING intent bar), `-90.png` (79.8, sailing; HUD reads SEA 2 / WAVE 5 / BOSS NEXT!).

**Faults seen in the run (measured, not judged):**
- During the sail the plate shows **"SEA 2 · WAVE 5 · BOSS NEXT!"** (screenshot 90): `state().wave` is still 5 and `bossIn = (5 - wave%5)%5 = 0` (`slice.js:1429`), although the next wave is a fodder wave of sea 2.
- The MODES card text read at the end: "ENDLESS ... BEST WAVE 0" while the top plate says BEST 5 (INTERPRETATION: the hidden card is not refreshed until opened; not verified by opening it).
- Crew stay DOWN after the boss (HANDOVER/SPEC say a knocked-down mate "gets up after the fight"); revived only at the next `spawnWave` (`reviveCrew()`, `slice.js:275`).

---

## 4. Page map

### 4.1 Where things are published (from `tools/wb/live-manifest.json` and the wrapper array `P`)
**FIGHT WORKBENCH** (slug `d62db656-...`, live version **1797377462-88db** per manifest, 365 served files, manifest mtime 2026-12-15 23:31). Wrapper `P` (scratchpad `wb/index.html`), 18 tabs in order:
START HERE (`whatsnew/`, 9 cards) · HERO (`chest/hero.html`) · CHEST SHOW (`chest/chain2.html`) · CHEST (`chest/index.html`) · PLUNDER (`slice2/?loot=1&boss=1`) · FIGHT (`slice2/index.html`) · TIDE ULT (`?ult=tide`) · NO DIM (`?nodim=1`) · DEPTH ROW (`?space=depth`) · BOSS (`?boss=1`) · CUTLASS / STARGLASS / COMET / MAINMAST (`?wpn=rustcut|starglass|comet|mainmast`) · NEW BOSS (`boss1/`) · SOUNDS (`slice2/snd-sheet.html`) · EFFECTS (`picks/`) · SEA KING (`art/seaking/?k=angler`).
Manifest folders: slice2 169 files, swarm 32, parts 27, chest 21, whatsnew 11, `V3/sea/out/*` (the fishing page, reached from the fight dock), shared/builder, people.js, shell.js, state.js.
**OLD GAME ARTIFACT** (slug `4da409b9-...`, "not updated now", HANDOVER §3): bundle built by `pages/bundle/build_bundle.sh` (mtime 12-15 08:42) from `host-index.html` (12-14 13:08), iframe opens `fxkit/pages/upgrades/index.html` first; pages upgrades, daily, fight (round 3), fishing, lab. **slice2 and the chest labs are NOT in it.**
**LIVE demo artifact**: never touched (HANDOVER §3); not inspected.

### 4.2 Navigation
- **Shell (old artifact pages, `shared/shell.js`)**: dock HOME, FIGHT, JOBS, REROLLS, TRAIN, MORE (`shell.js:15-19`). Routes exist only for fishing, upgrades, daily, fight, lab (`shell.js:188`). MORE map 18 tiles + LAB aside (`shell.js:14-34`): open = FIGHT, FISHING, UPGRADES, DAILY, SETTINGS (popup), LAB; locked = DUNGEON ("BEAT 6 BOSSES", `:192`), REBIRTH ("REACH LEVEL 30", `:193`); everything else COMING (`statusOf`, `:203`: no route => 'coming'). Demo player has `bossesBeaten 3`, `level 12` so both stay locked.
- **Fight page (`S2`, own HUD, not shell.js)**: dock HOME (lock, "WAVE 10"), FIGHT (here), **FISHING (open)**, REROLLS (lock, "BEAT BOSS"), TRAIN (lock, "WAVE 20"), MORE (lock, "WAVE 10") (`hud.js:119`). JOBS was replaced by FISHING (brief 076, `hud.js:118`). The locks never open: after beating the boss in my run REROLLS still shows the padlock (screenshot 90) (INTERPRETATION: the labels are signs, not wired unlocks; `hud.js:121` sets `lock` once at build). No link from the fight page to Upgrades, Daily or any chest page.
- **Chest labs**: standalone canvases, no dock.

### 4.3 Every web page and its state
| Page | Path | Published | Reachable from | Owner state (from OUR-PAGES / NOW) |
|---|---|---|---|---|
| FIGHT PAGE 2 (slice2) | `S2/index.html` | workbench tabs FIGHT + 9 variants | workbench only | current work; not approved or rejected as a whole |
| Fishing | `V3/sea/out/index.html?full=1` | both artifacts | fight dock FISHING; old MORE map | APPROVED, frozen |
| Upgrades | `pages/upgrades/` | old artifact (first page) | old MORE map | NOT APPROVED (61); r3 never judged |
| Daily | `pages/daily/` | old artifact | old MORE map | NOT APPROVED (61) |
| Fight round 3 | `pages/fight/` | old artifact | old dock FIGHT | REJECTED (70) |
| LAB hub + 8 toys | `pages/lab/` | old artifact | old MORE header | mixed (OUR-PAGES rows 5-13) |
| Chest: CHEST / CHEST SHOW / HERO | `CH/index.html`, `chain2.html`, `hero.html` | workbench | workbench | under judgement (entries 160-165: too fast, too small, not cinematic) |
| Chest labs not published | `CH/chests, thunder, kraken, calamity, finale, finale2, chain, boards, boards2, stage, animatic, evo/` | no | — | in progress |
| START HERE | `whatsnew/index.html` | workbench (opens on it) | — | changelog cards 1-9 |
| Avatar builder, shell demo, home hall, skills toy, dungeon toy, the line probes | `pages/shared/builder`, `shared/shell-demo`, `home/lab`, `skills/lab/toy`, `dungeon/lab/toy`, `line/lab/*` | no | — | OUR-PAGES rows 14-20 |
| COMING placeholders (no file) | HOME, JOBS, REROLLS, TRAIN, GEAR, SKILLS, CREW, GEAR SHOP, RANKINGS, BATTLE PASS, TREASURY | — | shell tiles | `gear/` has only concept PNGs |

---

## 5. Key numbers (from code)

### 5.1 Fight (`S2/slice.js` KN, lines 10-52; CARD 54-62)
| Knob | Value | Line |
|---|---|---|
| Captain HP / basic hit / crit | 1,000 HP; 66-86 dmg; crit 20% x2 | 14 |
| Level | +10% damage and +10% max HP per level; XP bar 60, x1.6 per level | 14, 40 |
| Last stand | x1.5 damage | 14 |
| Tiers (HP / dmg / coin / XP) | fodder 60/12/3/5 · regular 220/70/6/12 · elite 300/110/20/40 · boss 5,200/95/0/80 | 27-30 |
| Mob scaling | foeMul 1.4 on regular/elite blows; one HEAVY blow per wave from wave 2 = 15% of captain max HP, 500 ms tell; governor shrinks blows below 70% HP, grows them to x2.4 at full HP | 50 |
| Ranged | gun 55, lob 80 (+30 splash) | 22 |
| Wave / sea | +15% HP per wave (`waveHp`), x1.25 per sea; heal 10% on wave clear | 25, 32 |
| Dodge / counter / guard | dodge 25%; counter 35% x1.5; crew guard 50%, 6 s cooldown | 24, 44 |
| Crew | 220 HP each, shot every 1.5 s for 36-46 | 25, 33 |
| Boss | 3 segments, BREAK window 2,000 ms, damage x1 / x1.2 / x1.4 per stage (`wStage`), wDmg 0.75, SLAM = 34% of our max HP (x1.4 in stage 3 = 0.48), open-window bonus x1 (`openMul`, entry 145) | 33-38 |
| Safety | second wind at 15% -> 50%, once per sea | 25 |
| AUTO | card fires 1,200 ms after full; boss 6,000 ms; cards start at 40% | 23, 39 |
| Cards (charge s / power / spread) | KEEL 6 / 150 / splash · SMOKE 9 / 130 / chain · MOON 13 / 120 / all · SKYFIRE (ult) 26 / 600 / all · SNUFF, WIRE, BEACON, FORGE 10 s each | 55-62 |
| Rewards | clear 10 coins, segment 40, boss 150, chest 2,600 ms | 38, 40 |
| Sail | 3,000 ms | 52 |
| Figure sizes | ONE scale 2: captain 58 art px -> **116 px = 16% of 720** (feet at stage 400,500) | 12 + HANDOVER-TECH 2.2 |
| Boss size | 2.6 screen px per art px, "about 230 px" (32% of 720) | `warden.js:9,12` |
Measured pace (section 3): waves 1-4 = 3.4 / 11.3 / 16.1 / 11.0 s; boss 33.3 s; one full sea ≈ 78 game s including the 3 s sail.

### 5.2 Rarity, chests, grade, luck
| Source | Odds | Where |
|---|---|---|
| **Roblox rolls** | Common 53.9, Uncommon 25, Rare 14, Epic 5, Legendary 1.5, Mythical 0.5, Secret 0.1 (%) + luck pity | `src/ReplicatedStorage/Data/Pools.lua:10-24` |
| **chain-sim (proposal)** | chest tier REGULAR 62 / GOLD 25 / DIAMOND 9 / RUBY 3 / DEEP-SEA 0.9 / KRAKEN'S 0.1; rarity table per tier (e.g. REGULAR 55/30/13/1.9/0.1/0.01/0.0005); grade F15 E20 D22 C20 B13 A7.5 S2.5 independent | `tools/chain-sim.py:6-17` |
| chain-sim output (36 chests/h) | overall COMMON 39.10%, UNCOMMON 28.70, RARE 19.91, EPIC 8.86, LEGENDARY 2.82, MYTHICAL 0.593, CALAMITY 0.0127% = one every 9 days (6 days with storms); KRAKEN'S chest one every 27.8 h | run of `python3 tools/chain-sim.py` |
| Luck model | LUCK = CALAMITY chance / REGULAR's: x1, x4, x20, x100, x1,000, x10,000 per tier; between anchors a log-interpolated table; THUNDERSTRUCK on 1/15 chests, 2-7 strikes = luck x3..x30; CALAMITY capped at 50% | `chain-sim.py:44-73` |
| CHEST SHOW (`chain2.js`) | same tables as chain-sim (copied) | `CH/chain2.js:24-25,52` |
| HERO (`hero.js`) | **different**: rarity 50/25/15/7/2.5/0.45/0.05; same grade odds | `CH/hero.js:30` |
| PLUNDER (live fight `?loot=1`) | **different**: boss chest 0/25/45/27/2.6/0.22/0.0035, pity LEGENDARY on the 60th chest; enemy drop 4% per kill at 70/25/5 | `S2/plunder.js:23-24` |
| Rarity colours (web) | COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY **#19D3C5** (chest labs) vs **#FFFFFF on #140C1C** (live plunder.js) | `chain2.js:18-20`, `hero.js:14-15`, `plunder.js:30-32` |
| Grade colours | F #9A8C7A, E #C9BFA6, D #6FD27E, C #5CB0FF, B #C08AFF, A #FFD23C, S #FF4A6A | `hero.js:16` |

---

## 6. Discrepancies (doc vs code, with mtimes)

Doc mtimes: OUR-PAGES 2026-12-15 05:39 · HANDOVER-TECH 16:04 · HANDOVER 20:45 · NOW 2026-12-16 00:04 · DECISIONS 00:04 · docs/game 2026-12-09 06:11-06:26. Code mtimes in brackets.

1. **The local fight page is not what is live.** sha256 of every manifest path vs disk: 4 differ. `S2/defeat.js` + `defeat.css` on disk = lane J's unreviewed version (15:06:32); the live copy = `tools/wb/keep-defeat-v2/` (sha 0f4704eb.. / 50dd814d.., equal to the manifest), swapped in by `tools/wb/guard-laneJ.py`. `CH/hero.html` + `hero.js` changed after the last publish (23:52 / 23:53 vs manifest 23:31: the HERO round 2 is local only). Anyone running localhost sees a different defeat sequence and HERO than the owner.
2. **HANDOVER-TECH numbers are stale after briefs 087/088 and entry 145** (written 16:04; `slice.js` 21:10, `warden.js` 20:00): it says `openMul 1.5` (code 1, `slice.js:33`), `blowDmg 0.25` (code 0.34, `:38`), `wDmg 0.55` (code 0.75, `:23`), no `wStage` (code [1,1.2,1.4], `:34`); slice.js "1451 lines" (now 1511), warden.js "709 lines" (now 786), API at "1383-1423" (now `state()` 1427, `window.SLICE` 1438). Its §0 "CHECKED 16:04" no longer holds.
3. **slice2/SPEC.md (round-1 contract) disagrees with almost every number**: captain basic 40-60 every 0.6 s (code 66-86, 700), crit 15% (20%), regular hits 25 (70), elite 900 HP (300), boss 4,200 HP (5,200) and "The Hoard / Old Beacon / Baron Hourglass" (code: THE HARBOUR WARDEN only), cards 4/7/10/25 s (6/9/13/26), hero 27% of 720 at size 2 (code 16%), ROLL button + `SLICE.roll()` (not in the API at `slice.js:1438-1445`; ROLL banned from the fight page by entry 105), dock with JOBS (now FISHING). SPEC is history, not the current contract.
4. **HANDOVER §2/§3 are behind**: load list omits `ultshow.js`, `cast2.js`, `deaths.js`, `world.js`, and the conditional `wpn.js`/`plunder.js` (`S2/index.html`); "slice.js ~170 KB" (208,602 B); workbench version `1797346556-9d84` and 4 tabs (live: `1797377462-88db`, 18 tabs). `tools/wb/wrapper-index.html` (12-15 14:58) is still the old 4-tab wrapper (FIGHT PAGE 2, NEW BOSS SAMPLE, SOUND SHEET, PICK EFFECTS), not a copy of the live wrapper.
5. **OUR-PAGES (05:39) vs later code/decisions**: "Nothing is marked frozen anywhere" vs DECISIONS.md:13 "fishing is a page (approved, frozen)". It describes only the old artifact's navigation ("Only FIGHT goes anywhere"); the fight page's own dock (FISHING open, JOBS removed; `hud.js` 18:29) and the 18-tab workbench came after it. Its row 4 "FIGHT round 3 ... the only dock tab that opens" is still true for the old artifact only.
6. **NOW.md header** says "Last rewrite: 2026-12-15 21:36 UTC" but the file (mtime 2026-12-16 00:04) contains entries up to 166 (00:04). Its LIVE block lists tabs incl. "EVOLVE NOT published" (consistent with `P`: no EVOLVE tab). Its WORK QUEUE says "No helper running" while NOW DOING lists running helpers (internal contradiction; the processes were not checked).
7. **NOW's danger numbers are pre-088**: "captain lowest HP 55-71% vs bosses ... 0 defeats" (19:02). My run after 088: lowest **15.9%** vs the boss, second wind fired, both crew down. Matches 088's stated aim (boss now dangerous) but NOW was not updated.
8. **Three rarity odds tables and two CALAMITY colours** (section 5.2): chain-sim = chain2; hero.js has its own; plunder.js (the one in a live fight tab) has a third, and still white-on-black CALAMITY although ART-DIRECTION rule 3 (per NOW 22:30) says #FF7A1A + #19D3C5 and the chest labs use #19D3C5. NOW already notes the plunder colour ("FOUND 22:34").
9. **Roblox vs web rarity ladders**: `src` has Secret 0.1% at the top (`Pools.lua:17`); web has CALAMITY instead, adds chest tiers and grade F-S (no `src` equivalent). docs/game describes only the `src` ladder.
10. **Crew "gets up after the fight"** (SPEC; HANDOVER's slam description) vs measured: both crew stay DOWN through reward and sail, revived at the next wave start (`slice.js:275`).
11. **REROLLS lock "BEAT BOSS"** (`hud.js:119`): after the boss was beaten in my run the tab is still locked (screenshot 90). The sign promises an unlock the code does not perform.
12. **docs/game/ vs src**: no discrepancy found by mtime (src last 12-07, docs 12-08/09). Content not re-verified line by line.

---

## 7. Unknowns I could not settle

- Whether the claude.ai artifacts really serve what the manifest says (no artifact tools allowed; all from local files). The old game artifact's current version was not read.
- `?loot=1` PLUNDER, `?boss=1`, `?wpn=`, `?ult=tide`, `?space=depth`, CHEST / CHEST SHOW / HERO pages: not run (only the plain FIGHT URL was measured). The chest odds are from code and the sim, not from observed rolls.
- Defeat path, MANUAL play (no taps were made), 2x speed, PAUSE, MODES/SETTINGS panels, the FISHING layer: not exercised. The fight at sea 2+ and beyond 80 game s: not reached.
- Frame rate / GPU cost: not measured (headless; the game clock ran ~0.9x wall, cause not investigated).
- Whether the hidden MODES "BEST WAVE 0" refreshes when opened.
- Which defeat.js the owner should consider current (lane J vs v2): a decision, not a fact.
- What the owner's players actually have live in Roblox (docs/game says ORIG unless he published; not checkable here).
- `src/` feature completeness was taken from docs/game (written from the code on 12-08) plus spot checks (`Pools.lua`, file list, line counts); not re-read in full.
- Running helpers / processes named in NOW.md: not checked.
