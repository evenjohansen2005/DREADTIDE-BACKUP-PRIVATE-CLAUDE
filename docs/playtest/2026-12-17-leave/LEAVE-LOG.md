# THE LEAVE LOG, run 1 (brief 310-B): a new player's first 30 minutes of DREADTIDE
Commit played: **cb89250** (frozen copy, `git archive HEAD docs/redesign/v3`, served on 127.0.0.1:8781).
Run: 2026-12-17, 30:00 of real time, no speed-up, Playwright Chromium 1280x720, scale 1, fresh storage, sound muted, entry `fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1` (the page `tools/game/ship.py` opens first).
Robot: `tools/playtest/leave.js` (rules in its header). Video (not in the repo): `/tmp/claude-0/s/221222728680/scratchpad/leave/run/video/page@5a58ab4ecd8002b01812048a453cfaeb.webm` (scratch, thrown away with the container). Raw log: same folder, `events.ndjson` (1,895 events), `run.json`.
Judged by: Opus 5.5 (helper), from the contact sheets, the event frames and 1-2 fps strips of the video around the chests and defeats. Everything below the numbers is MY judgement, labelled by persona.

## 0. The verdict in five lines
1. **The first 2 minutes work; then the game stops giving new things.** Strictly new things (not "wave N"): 15 in the first 2 minutes, 6 in the next 28. Longest stretch with nothing new: **528 s** (12:53 -> 21:41); the run ENDS in a 325 s loop.
2. **The core loop is a treadmill with no handle**: same deck, same 10 enemies, the SAME boss (THE HARBOUR WARDEN) every 5 waves for 10 seas, nothing to buy, nothing to choose. 0% of the fight time holds a real choice.
3. **The core mechanic (the card tap) does not matter**: AUTO fires the cards anyway; 448 card taps changed nothing a player can see except a QUEUED label.
4. **The chest is the hook, and the chest chain sabotages itself**: a LEGENDARY at 1:40, then COMMON / duplicate / COMMON, and the end card offers each -96% downgrade as the big gold EQUIP NOW.
5. **Doubloons are a number without a sink**: 5,561 earned, 0 spent, nothing on the fight screen points at ARMORY, SKILLS or ROLLS (no badge, no arrow in 30 min).

## 1. Numbers (metrics.json has all of them)
| Measure | Value |
|---|---|
| Seconds to the first tap | **1.3 s** after the fight is ready (7.8 s after the page starts loading; ~6 s of load) |
| New things, any (incl. "wave N", "sea N") | 78 marks; median gap 13.3 s; longest 324.6 s (24:35 -> 30:00, end of run) |
| New things, STRICT (cards, weapons, levels, chest, defeat, currency) | 21; gaps: 0:00-2:00 every 2-33 s; then +44, +41, **+153**, **+212**, +87, +19, +85, **+528**, **+499 (to the end)** s |
| Rewards per minute | 6.7 coin drops/min; fight coins 124/min; wallet +185 doubloons/min |
| Taps per minute | 15.9 (448 card taps, 9 CLAIM, 17 EQUIP NOW incl. 8 ignored early taps, 3 HOP BACK IN, 1 locked card) |
| % time with a real choice | **2.5%** (only the chest end cards: EQUIP NOW vs KEEP); 0% in the fight |
| NO PROMPT stretches | none: a lit card is always on screen, so the robot never went to the dock. Also: **no page was ever pointed at** |
| Waves (normal) | 3.8 - 22.0 s, typically 8-18 s |
| Boss fights | 16 fights: 16.0 - 42.3 s, typically 28-38 s; won 9, lost 7 |
| Chest reveal (chest drops -> end card) | 8.6 / 9.0 / 10.3 s (COMMON), 12.1-16.3 s (UNCOMMON/RARE), **23.7 / 25.3 s (LEGENDARY)** |
| Chest reveal (chest drops -> back in the fight) | 13.5-15.4 s COMMON, 17.0-20.6 s UNCOMMON/RARE, **28.6 / 30.4 s LEGENDARY** |
| Chest frequency | 9 chests in 30 min: every 82-115 s while winning; **417 s and 289 s** at the walls |
| Page visits | none (no prompt ever led off the fight; the locked ROLL card does nothing when tapped) |
| Wallet by minute | 0:19, 1:195, 2:475, 3:837, 5:1251, 10:2508, 15:3367, 20:4106, 25:4896, 30:5561 doubloons; gems 50 throughout |
| Progress | LV 1 -> 8, sea 1 -> 10, best wave 50; 7 defeats (first at 12:53) |
| Errors | 0 page errors |

## 2. Timeline (mm:ss; every mark has a frame in `leaves/`, `peaks/` or `sheets/`; full list in timeline.json)
| Time | Who | L/P | Category | On screen | Why | Bad/Good | Frame |
|---|---|---|---|---|---|---|---|
| 00:06 | P3 | LEAVE | HOOK | opens mid-fight on WAVE 2, AUTO on, tiny figures in a thin band, 19 boxes of HUD | nothing I did caused anything; no question, no promise; the chest I came for is 74 s away | 3 | leaves/L01 |
| 00:06 | P1 | LEAVE | CORE MECHANIC | cards fire by themselves; my tap shows QUEUED | my tap does not change the fight | 2 | sheet-001 |
| 00:06 | P2 | LEAVE | ECONOMY | coins climb, nothing to spend them on | a number with no sink reads as fake | 2 | sheet-001 |
| 01:03 | P1,P3 | PEAK | ANIMATION | SKYFIRE SALUTE cut-in over the Warden | big, readable, powerful | 2 | peaks/P05 |
| 01:12 | P1,P2 | PEAK | HOOK | BOSS DEFEATED, coin fountain, LEVEL 3!, SEA 1 CLEARED | the first clear lands | 2 | peaks/P04 |
| 01:22 | P1,P3 | PEAK | HOOK | DEEP-SEA chest climbs COMMON -> LEGENDARY, the world recolours per tier | the best minute of the run | 3 | peaks/P01 |
| 01:28 | P1 | PEAK | HOOK | manga faces (!!!, !?) at LEGENDARY | the crew sells it | 2 | peaks/P02 |
| 01:30 | P3 | LEAVE | WAITING | the same reveal, 23.7 s to the end card | long for a scroller (if still here) | 1 | peaks/P01 |
| 01:39 | P1,P2 | PEAK | ECONOMY | THE NOONBLADE, A, POWER 1,540, +3,108%; gold blade in the captain's hand, NEW card | a reward that visibly changes the fight | 3 | peaks/P03 |
| 01:45 | P1 | LEAVE | CONFUSION | tapped the locked FRUIT card "ROLL": nothing happens | the only card that asks me something does nothing | 1 | leaves/L04 |
| 02:00 | P1 | LEAVE | CONFUSION | goal chip NEXT: REACH WAVE 10 stays until 30:00 (wave 50) | the only goal on screen is stale for 28 min | 2 | leaves/L07 |
| 02:45 | P1 | LEAVE | CONFUSION | COMMON end card: LUCK x1.00 "1 in 1 chests", then x98.3 "1 in 20" | huge luck + rarity badge on the worst tier: good or bad? | 2 | leaves/L03 |
| 02:49 | P1 | LEAVE | ECONOMY | COMMON Bilge Cutlass 54, red -96%; EQUIP NOW big gold, KEEP small grey | the screen pushes a 96% downgrade; the kid loses the legendary he just won | **3** | leaves/L02 |
| 02:49 | P2 | LEAVE | ECONOMY | same | after LEGENDARY the curve goes DOWN | 2 | leaves/L02 |
| 04:30 | P1 | PEAK | HOOK | GOLD chest climbs to LEGENDARY, LUCK x5,864 | second climb | 1 | peaks/P06 |
| 04:43 | P1 | LEAVE | HOOK | ... and it is THE NOONBLADE again (duplicate, +1 star) | the biggest show gives the sword I have | 2 | leaves/L05 |
| 05:40 | P2 | LEAVE | CORE LOOP | 1,600 doubloons, LV 6, 5th identical sea; nothing to buy or choose | no build to make; the run plays itself | **3** | sheet-010 |
| 05:51 | P1 | LEAVE | ECONOMY | COMMON F, 48, -97%, EQUIP NOW gold again | 2nd downgrade as the main button; 3 of 5 chests are COMMON-ish | 2 | leaves/L06 |
| 08:20 | P1 | LEAVE | ANIMATION | WREN and SORREL lie flat on the deck most of each wave from sea 5 | the crew looks dead | 1 | leaves/L12 |
| 08:40 | P1 | LEAVE | CORE LOOP | the Warden for the 6th time, same deck in another tint | every sea is the same fight; nothing new 06:05 -> 09:37 | 2 | leaves/L07 |
| 12:53 | P1 | LEAVE | CORE LOOP | first DEFEATED (Warden, 29% left); HOP BACK IN -> wave 36 | 90 s of replay, nothing to change before retrying | 2 | leaves/L08 |
| 14:30-18:05 | P1 | LEAVE | CORE LOOP | 2nd and 3rd defeat at the same Warden; waves 36-40 x4 | 312 s with nothing new, no hint what to do | **3** | leaves/L09 |
| 14:30 | P2 | LEAVE | ECONOMY | 3,300 doubloons during the wall, no prompt to spend | the idle answer to a wall (buy an upgrade) does not exist | **3** | leaves/L09 |
| 25:08-30:00 | P1 | LEAVE | CORE LOOP | sea 10 wall: Warden wins 3x, waves 46-50 looped to the end | 325 s nothing new; strict gap 12:53 -> 21:41 = 528 s | **3** | leaves/L10 |
| 28:20 | P2 | LEAVE | ECONOMY | 5,561 doubloons, 50 gems, 2 free rolls unused; no badge or arrow to any page | rewards pile up as meaningless numbers | **3** | leaves/L11 |

## 3. Each persona: the quit minute and the ONE change that would have kept them
- **P1, impatient 11-year-old: quits at ~06:00** (the second COMMON downgrade, after the duplicate Noonblade; the first chest bought him until then). If he survives that, he is certainly gone at 14:30-16:00 (third loss to the same Warden with nothing to do about it). ONE CHANGE: **after a boss loss or a worse chest, give him a lever on THIS screen**: a lit UPGRADE button (doubloons -> power) with a red dot, so a wall becomes "spend, then beat it" instead of "watch it again". (Close second: never offer a downgrade as the gold EQUIP NOW; show KEEP as the main button when the arrow is red.)
- **P2, idle/incremental fan: quits at ~05:00** (1,250 doubloons, 5 seas, zero sinks, zero decisions). ONE CHANGE: **a spend loop visible from the fight within the first 2 minutes**: one upgrade row (damage / crew HP / coin gain) whose cost the first boss reward just covers, and that the next wave visibly feels.
- **P3, TikTok scroller: quits at ~00:20** (opens in an AUTO fight already running, small figures, no promise; the chest he saw in the video is 74 s away). ONE CHANGE: **a cold open on the hook**: the first 10 seconds put the chest/boss moment on screen (e.g. the game opens on the Warden's last stage with SKYFIRE ready and a tap prompt, then the chest climb), and the regular waves come after.

## 4. His chest question (entry 309), from the data
- **How long is the boss chest reveal?** From the chest dropping on the deck to back in the fight: **13.5-15.4 s for a COMMON, 17-21 s for UNCOMMON/RARE, 28.6-30.4 s for a LEGENDARY.** From the drop to the end card: 8.6-10.3 / 12.1-16.3 / 23.7-25.3 s. The player taps CLAIM (~1.5 s after the drop) and EQUIP NOW / KEEP (clickable ~2-4.5 s after the end card shows; earlier taps are ignored, 8 of 17 taps were wasted on that). "CLICK TO SKIP" sits in the corner; the robot did not use it.
- **How often?** One per sea = one per 5 waves: **every 82-115 s** while winning; **417 s and 289 s** when the walls hit (sea 8, sea 10). 9 chests in 30 min. So a reveal fills ~10-17% of the time while winning.
- **The stretch between two chests, minute by minute** (chest 2 -> chest 3, 02:51 -> 04:15, a typical one): 02:51 sail 3 s, "NEW" CUTLASS card (my downgrade) -> 02:53-03:37 waves 11-14 (7, 15, 11, 8 s): same enemies, damage numbers, coins tick up, one LEVEL 5 flash at 03:32 -> 03:38-04:12 the Warden, BREAK bars, crew go DOWN, LAST STAND -> 04:14 BOSS DEFEATED, coin fountain -> 04:15 chest. It reads as **a 60-90 s wait for the next chest**; the only anticipation device is the "BOSS IN n" pips. At the walls the wait is 5-7 minutes of the same waves and the chest stops coming at all (the walls are where it is needed most).
- **Would small chests help or hurt? MINE: they help, but only in one form.** HELP if: short (~1-2 s, a lid pop inside the fight, no full-screen takeover, no end card), every ~30 s (e.g. on the 2nd and 4th wave clear, and on every wall retry), and their contents feed something the player can USE right away (doubloons toward an upgrade, a shard, a potion) so they also fix the "number with no sink" problem. HURT if: they reuse the 13-15 s cinematic (5 more of those per sea is ~1 min of reveals per 2 min of play, and the COMMON reveal is already the weakest part), or if they drop more weapons offered as EQUIP NOW (more downgrades). The boss chest should stay the big moment, and it needs a FLOOR that only goes up in the first session (no COMMON after a LEGENDARY, no duplicate as the second big win).

## 5. Other things I saw (smaller)
- LUCK display: the end card first counts from x1.00 "1 in 1 chests" and climbs to x98-x5,864; a COMMON with "LUCK x98.3, 1 in 20 chests" says nothing a kid understands.
- The plate "DEEP-SEA CHEST, CHEST 5 OF SIX" on the first chest reads like "you got chest 5 of 6" (a count), not a tier.
- Every sea's boss is the Warden; the seas change only the sky tint (purple, green-grey, red); "SEA 6" means nothing new.
- From sea 5 the crew is DOWN most of the time; the captain fights alone with LAST STAND on screen for long stretches (danger without agency).
- The CLAIM button appears bottom-left over the FIGHT tab (x110, y677), far from the chest in the middle.
- The defeat panel is good (who downed you, 29% left, near-miss bar), but HOP BACK IN auto-starts after 5 s into the same 5 waves.

## 6. What this run did NOT check (be honest)
- **The robot always pressed EQUIP NOW**, so it equipped the -96% / -97% downgrades (power 1,540 -> 54 at 02:49 and 05:51). That is what the screen pushes, but a careful player who reads the red arrow would KEEP, stay stronger and probably reach the walls later. The wall minutes (12:53, 25:08) are therefore an EARLY estimate.
- **No other page was played** (ARMORY, SKILLS, ROLLS, FISHING, MORE, the free fruit and crew rolls, the DAILY/PASS/STORE): nothing on screen ever pointed there, which is itself the finding, but whether those pages would have kept P2 is untested. A second run with a "curious player" rule (try the dock every 3 minutes) is the next gate.
- No sound (muted by the brief); sound may change P1's and P3's minutes.
- AUTO was left on, 1x speed; MODES, PAUSE, SETTINGS and the CLICK TO SKIP were not used.
- I looked at 18 of the 45 contact sheets in full (001-010, 012, 014, 017, 020-022, 028, 044) plus 4 video strips (both first chests, the first defeat, the sea-10 wall); the other sheets were checked through the event log and the wallet/wave tables (same loop, same frames).
- Personas are simulated by a model, not real players.

## 7. Re-run (the gate)
See `tools/playtest/README.md`. Compare: first tap, STRICT longest nothing-new, chest frequency, % real choice, the persona quit minutes.
