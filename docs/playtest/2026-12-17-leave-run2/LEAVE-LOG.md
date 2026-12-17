# THE LEAVE LOG, run 2 (brief 320-L): the same 30-minute new-player test on HEAD 6e46eb7, compared with run 1
Commit played: **6e46eb7** (frozen copy, `git archive HEAD docs/redesign/v3`, served on 127.0.0.1:8783). Run 1 played **cb89250** (`docs/playtest/2026-12-17-leave/LEAVE-LOG.md`).
Run: 2026-12-17, started ~10:42 UTC, 30:00 real time, no speed-up, Playwright Chromium 1280x720, scale 1, fresh storage, sound muted, same entry as run 1 (`fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1`).
Robot: `tools/playtest/leave2.js` (run-2 rules in its header; `leave.js` untouched). Raw log, frames and video (not in the repo): `/tmp/claude-0/s/221222728680/scratchpad/leave2/run/` (`events.ndjson` 2,529 events, `run.json`, `video/*.webm`). 0 page errors.
Judged by: Opus 5.5 (helper), from **all 51 contact sheets** (609 frames: 1/s for the first 30 s, then every 5 s, plus every event) and the event frames. Everything under "Who/L/P" is MY judgement, labelled by persona.

## COMPARE: run 1 (cb89250) vs run 2 (6e46eb7)
| Measure | Run 1 | Run 2 | Read |
|---|---|---|---|
| First tap (from page load) | 7.8 s | **11.9 s** | worse by 4 s: the 3.3-s promise, then AUTO is locked and the first card charges until ~10 s. (From the fight drawing: run 1 1.3 s* / run 2 8.1 s; *run 1 measured from a later "ready" point) |
| Strict new things, per 5 min (0-5, 5-10, 10-15, 15-20, 20-25, 25-30) | 19, 3, 4, 0, 1, 0 (27) | **34, 14, 5, 5, 2, 2** (62) | better everywhere, mostly from new kinds (goal text, TRAIN buys, crate, iron, promise, AUTO) |
| ... the same, counting only the kinds run 1 could see | 19, 3, 4, 0, 1, 0 | 22, 8, 1, 2, 0, 0 (33) | first 10 min better (fruit card, pages, AUTO); **after minute 10 the same desert** |
| Longest stretch with nothing strictly new | **528 s** (12:53-21:41) | **179 s** (25:35-28:34, ended by a TRAIN buy) | better, but only because a +8% buy counts as new |
| ... without TRAIN/goal/crate kinds | 528 s | **608 s** (19:52-30:00, end of run) | **no better**: the last 10 minutes hold nothing new but buys |
| % time with a real choice (run 1 rule: end card + pages with 2+ actions) | 2.5% | **6.6%** | better (5 page visits) |
| + time with TRAIN lit | n/a | +0.4% (7.1%) | low because the robot buys within ~2 s of the light |
| Chests in 30 min / gap | 9 / 82-115 s, walls 417 and 289 s | **12 / 78-125 s, one 229 s** (the sea-11 boss loss) | better: no 5-7-minute chest droughts |
| Chest tiers | L, C, dup L, C, ... (2 of 9 rare+) | **L, C, U, C, R, U, U, E, R, U, dup L, E** (6 of 12 rare+, but 10 of 11 after the first are worse than it) | the end card is honest now (KEEP YOURS is the big button: 20 of 20 presses kept the Noonblade) |
| Small crates | none | **35** (every 2nd wave, 1.2 s, 16-50 doubloons) | barely visible in the frames; harmless |
| Walls / defeats | 7, all at the Warden (sea 8, sea 10); first at 12:53 | **8**: Warden sea 11 at 18:48 (won on the retry at 20:24), Warden sea 13 at 27:35, and **6 at normal waves 63-64 of sea 13** (23:38-29:18) | first wall 6 min later and the boss wall breaks; a **new wall in the filler waves** |
| Progress | LV 8, sea 10, best wave 50 | LV 8, **sea 13, best wave 65** | +3 seas |
| Doubloons earned / spent | 5,561 / **0** | ~8,800 / **8,335** (17 TRAIN buys: DMG 7, CREW 6, COINS 4) | the sink works; first buy at 1:19 |
| Page visits | **0** | **5** (ARMORY 3x, ROLLS, DAILY) | badges led him off the fight |
| Unused at the end | 5,561 doubloons, 50 gems, 2 free rolls | 463 doubloons, 50 gems, 19 iron, 26 scrap, DAILY gift unclaimed | new piles: iron and scrap have no door |
| Taps / min, rewards / min | 15.9 / 6.7 | 26.5 / 9.0 | more to press |
| **P1 quit minute** | ~06:00 | **~09:30** | +3.5 min |
| **P2 quit minute** | ~05:00 | **~18:00** | +13 min |
| **P3 quit minute** | ~00:20 | **~00:40** (those who reach 1:21 stay to ~02:00) | +20 s |

## 0. The verdict in five lines
1. **TRAIN fixed the idle fan's first five minutes.** 17 buys, 8,335 doubloons spent, a buy every ~60-150 s, and the defeat panel offers "DAMAGE +8% FOR 640" beside HOP BACK IN; the sea-11 wall broke on the next try. P2 now stays to ~18 min, not 5.
2. **The chest is honest and still a let-down machine.** 10 of the 11 chests after the first LEGENDARY are worse than it (KEEP YOURS, +2 scrap), the SEA-GLASS MACHETE comes 4 times, the second LEGENDARY is the same Noonblade. P1 leaves at ~9:30, after the fifth dud in a row.
3. **After minute 10 the game is the same desert as run 1**, counted fairly: 3 truly new things in 20 minutes (level 7, a defeat, level 8); only +8% buys and goal text change.
4. **The wall moved, it did not go away**: from 23:38 the captain dies in NORMAL waves 63-64 (SHIELD, BOMBER) and is thrown back to wave 61 six times; a 50-s loop for 6.5 minutes.
5. **The card tap matters only before the first boss** (TAP prompts, TAP NOW in the BREAK); from 1:50 AUTO fires everything and 673 taps say QUEUED.

## 1. Numbers (metrics.json has all of them)
| Measure | Value |
|---|---|
| First tap | 11.9 s from load (the promise 4.8-8 s, wave 1 at ~7 s, first card lit ~10.3 s) |
| Strict new things | 62 (33 of run-1 kinds); median gap of any new thing 12.1 s |
| Waves | 95 waves, 1.4-45.3 s, median 13.6 s |
| Boss fights | 14: 20.9-34.7 s; won 12, lost 2 |
| Chest reveal (drop -> end card / -> back in the fight) | COMMON 9.1-9.2 / 14.1-15.5 s; UNCOMMON 10.2-13.4 / 14.9-19.2 s; RARE 12.7-13.4 / 17.5-18.4 s; EPIC 18.8-18.9 / 23.5-23.7 s; LEGENDARY 21.3-22.8 / 26.5-27.6 s |
| Chest every | 92, 111, 78, 105, 86, 122, 93, 125, 105, 229, 104 s |
| TRAIN buys (min:s) | 1:19, 2:24, 3:43, 4:41, 5:52, 7:19, 8:26, 9:13, 11:15, 12:48, 14:47, 16:20, 18:42, 20:27, 22:48, 25:34, 28:33 |
| Wallet by minute (after buys) | 0:0, 1:213, 2:188, 3:308, 5:100, 10:102, 15:232, 20:322, 25:328, 29:90; spent 280, 580, 910, 1250, 2855, 4365, 5530, 6835, 8335 by min 2/3/4/5/10/15/20/23/29 |
| Page visits | 3:18 ARMORY (badge; FORGE: +1 costs 2,400 + 16 iron), 6:22 ROLLS (badge 2; FREE ROLL -> GULLS), 9:42 MORE -> DAILY (badge; robot pressed a gold label, not the green HAUL IT UP: gift unclaimed), 13:25 and 17:10 ARMORY (same FORGE, unaffordable). From 21:10 no badge anywhere |
| NO PROMPT | 1 x 20 s (24:20) |
| TAP NOW | 3 taps, all in the first boss (AUTO locked); after AUTO unlocks the robot's taps only queue |

## 2. Timeline (mm:ss; every mark also in timeline.json with its frame)
| Time | Who | L/P | Category | On screen | Why | Bad/Good | Frame |
|---|---|---|---|---|---|---|---|
| 00:02 | P1,P3 | PEAK | HOOK | the promise: the Warden, a glowing chest, SINK HIM. HIS CHEST IS YOURS. BOSS IN 5 WAVES | a goal and a prize in 2 s; run 1 had nothing | 3 | peaks/P01 |
| 00:05-00:44 | P3 | LEAVE | HOOK | after the promise: 4 plain waves, tiny figures, TAP chip only at 0:10 | the promise sold the boss; 40 s of filler before him | **3** | leaves/L01 |
| 00:10 | P1 | LEAVE | CORE MECHANIC | the tapped card says QUEUED, fires a beat later | a queue, not a hit | 1 | sheet-002 |
| 01:07 | P1,P3 | PEAK | CORE MECHANIC | BREAK! + a big TAP NOW! on the CUTLASS | the one moment the tap is asked for and matters | 2 | peaks/P02 |
| 01:19 | P2 | PEAK | ECONOMY | boss falls, +1 IRON, TRAIN lit, DAMAGE +8% for 280 bought | first spend at 79 s (run 1: never) | 2 | peaks/P04 |
| 01:21-01:47 | P1,P3 | PEAK | HOOK | chest climbs to LEGENDARY, THE NOONBLADE 1,100, gold blade in hand | still the best 25 s of the game | 3 | peaks/P03 |
| 01:50 | P1 | LEAVE | CONFUSION | AUTO UNLOCKED is a small corner plate under the weapon banner | a reward nobody sees; TAP prompts vanish | 1 | leaves/L04 |
| 01:50-30:00 | P1 | LEAVE | CORE MECHANIC | AUTO on, every tapped card says QUEUED (673 taps) | the tap changes nothing visible again | 2 | sheet-020 |
| 02:57 | P1 | LEAVE | HOOK | chest 2: COMMON BILGE CUTLASS 54, KEEP YOURS | the chest after the legendary is the worst tier | 2 | sheet-007 |
| 03:23 | P2 | LEAVE | ECONOMY | ARMORY badge -> FORGE +1: 2,400 doubloons + 16 iron (have 323, 3) | the badge points at something 7x out of reach | 1 | sheet-008 |
| 03:37 | P1 | LEAVE | ART/MODEL | back from the armory: weapon card KEEL, captain holds a dark short blade, ~5 s | my legendary sword vanished (after every page visit) | 1 | leaves/L05 |
| 05:00 | P1 | LEAVE | HOOK | chest 3: UNCOMMON 126, -89% vs YOUR NOONBLADE, KEEP YOURS big gold, +2 SCRAP | honest (good), third dud in a row | 2 | leaves/L02 |
| 05:42 | P1,P2 | PEAK | ANIMATION | THE WARDEN: ANGRY / RAGE, SECOND WIND red screen | the boss fight has a shape now | 1 | sheet-012 |
| 06:09 | P1 | LEAVE | HOOK | chest 4: COMMON BILGE CUTLASS again, 54 | duds and a duplicate dud | **3** | leaves/L03 |
| 06:28-06:46 | P1,P2 | PEAK | HOOK | ROLLS badge -> FREE ROLL -> GULLS; the FRUIT card becomes GULLS | the only new card of the run | 2 | peaks/P05 |
| 06:30 | P3 | LEAVE | ANIMATION | the roll show: a fruit blob, LUCK x1, ~7 s, a 60% result | flat next to the chest show | 1 | sheet-014 |
| 07:00-09:10 | P2 | LEAVE | CORE LOOP | seas 5-6, same 10 enemies, same Warden, +8% every ~70 s | the lever is a number; nothing looks faster | 1 | sheet-017 |
| 09:14-09:28 | P1 | LEAVE | HOOK | chest 6: SEA-GLASS MACHETE for the 2nd time (again 11:16, 16:39); 5 of 5 since the legendary are KEEP YOURS | the chest is a scrap machine: **P1 quits** | **3** | sheet-019 |
| 09:46 | P2 | LEAVE | CONFUSION | DAILY: DAY 1 REGULAR CHEST +7,754 doubloons +5 gems, green HAUL IT UP! | the claim is green, not gold (the robot missed it); +7,754 on day 1 dwarfs the TRAIN economy (a whole run's buys = 8,335) | 1 | leaves/L07 |
| 13:28-17:31 | P2 | LEAVE | ECONOMY | 3 ARMORY visits, FORGE still 2,400; TRAIN takes every coin, the wallet never passes ~800 | two sinks fight; the big one is unreachable | 2 | leaves/L06 |
| 18:48-20:24 | P1,P2 | PEAK | CORE LOOP | DEFEATED at 11%: YOU LOST BY 11% / DAMAGE +8% FOR 640 / TRAIN; the retry wins | a wall with a lever and a near miss, broken next try | 2 | peaks/P06 |
| 20:28-20:54 | P1 | PEAK/LEAVE | HOOK | RUBY chest climbs to LEGENDARY ... the same Noonblade (1,100 -> 1,210) | the biggest show gives the sword I have | 1 / 2 | peaks/P07 |
| 21:10-30:00 | P2 | LEAVE | CONFUSION | no badge anywhere for 9 min; 19 iron, 26 scrap, 50 gems unused | nothing points anywhere | 2 | sheet-046 |
| 23:38-30:00 | all | LEAVE | CORE LOOP | sea 13: 6 defeats in NORMAL waves 63-64 (SHIELD, BOMBER) + 1 at the Warden, each back to wave 61; 7 x the same 3 waves | the wall moved into the filler; 50-s loop, nothing new: **P2 is certainly gone** | **3** | leaves/L08, L09, L10 |

## 3. Each persona: the quit minute (run 1 -> run 2) and the ONE change that would have kept them
- **P1, impatient 11-year-old: ~06:00 -> ~09:30.** Kept longer by the honest KEEP button (no forced downgrade), the free roll and a lit TRAIN button every minute; lost to the chest chain (C, U, C, R, U, U after the legendary, the machete twice). ONE CHANGE: **a chest floor that climbs in the first session**: after a LEGENDARY, the next chests pay something HE can use (a new card, a mate, a fruit, gems for a roll), never a weaker weapon to scrap.
- **P2, idle fan: ~05:00 -> ~18:00.** TRAIN is the spend loop run 1 lacked. Lost when the 3 rows are the only door (FORGE 2,400 never reachable while TRAIN eats the wallet, iron and scrap pile up, no badges after 21:10) and the wall moves to waves 63-64. ONE CHANGE: **a second tier the wallet can reach in the first 10 minutes** (FORGE +1 priced from the same income, or iron/scrap spent in TRAIN) **that changes the fight visibly** (a new card effect, not +8%).
- **P3, TikTok scroller: ~00:20 -> ~00:40.** The promise is the hook run 1 lacked, then 40 s of 4 plain waves separate it from the boss. ONE CHANGE: **open on the Warden**: the promise ends on wave 5 (or waves 1-4 last ~5 s each), so the BREAK / TAP NOW and the chest land inside the first 30 s.

## 4. His chest question (entry 309), run 2 data
- **Length** (drop -> back in the fight): COMMON 14-15.5 s, UNCOMMON 15-19 s, RARE 17.5-18.5 s, EPIC 23.5-24 s, LEGENDARY 26.5-27.5 s (end card at 9 / 10-13 / 13 / 19 / 21-23 s). About the same as run 1.
- **How often**: every 78-125 s (12 in 30 min); the one long gap is 229 s at the sea-11 boss loss. No more 5-7-minute droughts.
- **Small chests now exist** (the crates, every 2nd cleared wave, 1.2 s, 16-50 doubloons, 1 in 5 iron): 35 in the run. In the frames they are a speck on the deck; nobody would notice them, nobody would be annoyed. They feed TRAIN, which is the right job. They do not fix the stretch between big chests; what hurts there is the CONTENT of the big chest (10 of 11 duds after the first), not the wait.

## 5. Other things I saw
- The weapon card reads **KEEL** and the captain holds a dark blade for ~5 s after every return from another page (3:37, 6:42, 10:00, 13:46, 17:31): the legendary looks lost.
- The defeat panel's TRAIN box was never lit at a defeat in this run (the wallet was 6-700 vs 640-755), so the "buy, then retry" path was shown but not used; the robot never bought from it.
- The end card still counts LUCK up from "x1.00, 1 in 1 chests" on RARE+ (13:07, 8:00), the run-1 complaint, now only on rare+.
- The TRAIN panel opens over the fight and over the falling chest (1:19, 4:40): the buy and the chest compete for the same second.
- Captain HP hits 65/1948 going into sea 13 (22:09): the crew lie DOWN and LAST STAND shows in most frames from sea 11; CREW +15% x6 did not stop it.

## 6. What this run did NOT check (be honest)
- **The DAILY gift was not claimed**: its button is GREEN ("HAUL IT UP!") and my gold-button rule pressed a gold label instead. +7,754 doubloons at 9:46 would have paid ~12 TRAIN buys at once and changed everything after minute 10 (likely no sea-13 wall by 30:00). This is a robot miss, not a game finding; the numbers after 9:46 are a LOW estimate of power.
- **Gems were never spent** (ROLL 1 for 40 gems, green); the second free roll (CREW tab) was not taken; SKILLS, FISHING, the crew page, MODES, PAUSE, SETTINGS, speed 2x, CLICK TO SKIP were not used.
- The robot buys TRAIN within ~2 s of the light (cheapest row, then DAMAGE), so "% time TRAIN lit" (0.4%) measures the robot, not the game.
- The robot's card taps react after a 0.3-0.6 s delay on first sight (the headless page reads at ~1-2 s per loop); run 1 required 2 sightings. First-tap numbers are therefore not exactly like for like (see the COMPARE row).
- Two earlier starts of this run were aborted and thrown away (a robot bug: taps on cards sliding under the dock during the chest opened ARMORY; and canvas pages had no DOM button to find). This is the third start; the fixes are in `leave2.js` and `goldbtn.py`.
- Another helper's robot (`crew-robot.js`) ran on the same machine during the run; frame timing may be slightly slower than alone.
- No sound (muted); 1280x720 only; one run, one seed; personas are simulated by a model, not real players.

## 7. Re-run (the gate)
`tools/playtest/README.md` (run 2 lines). Compare the COMPARE table rows: first tap, strict new per 5 min (both counts), the longest stretch without TRAIN/goal kinds, % real choice, chest frequency and tiers, walls, doubloons spent, page visits, the quit minutes.
