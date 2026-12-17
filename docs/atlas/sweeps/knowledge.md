# KNOWLEDGE SWEEP: what the project already knows, what it never asked, and how the helper rounds went (brief 109)
Written 2026-12-16 14:44 UTC (machine clock) by a sweep helper (Opus 5.5). Output of `docs/briefs/109-sweep-knowledge.md`. No other file was edited.
Every line names the file it comes from. "R/" = `docs/research/`, "RN/" = `docs/research_notes/`, "RV/" = `docs/reviews/`, "B/" = `docs/briefs/`.
Labels kept from the source files: OFFICIAL / SEVERAL / ONE / GUESS (or [S]/[1]/[G]). CONTRADICTED = a later file or owner entry overturned it.
Read in full: REVEAL-BIBLE, DOPAMINE, LEARNING-REPORT, CONTEXT-FOR-RESEARCH, BOARD, LESSONS, R/00-INDEX, R/2026-12-14-game-feel, fight-loop-research, retention,
roblox-ui-capabilities, roll-ceremonies, shop-staging, sound-hits-rolls-alerts, how-the-real-game-fights, the report, brainstorm 39. Read in part (summary sections,
headings, numbered lists): everything else listed below. Section 7 lists what was not read.

---

## 1. RESEARCH INVENTORY BY TOPIC

### 1.1 Roblox platform and discovery
Files: R/2026-12-13-roblox-discovery-analytics.md (13 Dec), R/2026-12-13-r2-players-phones-loading.md (13 Dec), R/2026-12-13-r2-roblox-ui-tech.md (13 Dec),
R/2026-12-14-roblox-ui-capabilities.md (14 Dec), R/2026-12-15-coreloop-6-roblox-numbers-and-horizons.md (14/15 Dec), R/2026-12-15-coreloop-5-presence-and-social.md §1a,
R/2026-12-14-retention.md (14 Dec), PARKED.md "future list".
Strongest findings:
- Recommended For You rebuilt 15 June 2026: tile play-through, bounce <60 s and 61-180 s, play days, playtime capped at 60 min/user/game/day; retention read on day 1, days 2-7, days 8-28 (00-INDEX digest 1; coreloop-6 §0 OFFICIAL).
- New games shown only to age-checked 16+ until 100 engaged plays in 60 days + 1,000 Robux refundable fee (00-INDEX digest 2, "high").
- Retention benchmarks: median D1 ~10-11%, D7 ~1.6%, D30 ~0.5%; top 10% ~16-19% / 4-6% / 1.4-2% (00-INDEX 3; coreloop-6 §0, "ANALYST, ONE SOURCE"); D1 doubles from 0-3 to 19-24 min sessions (retention.md).
- ~80% of play on mobile; example phone safe area 733 x 313; 1600x900 pages with 22 px text shrink to ~7-8 px (coreloop-6 §0, OFFICIAL + its own calculation).
- Creator Rewards pay nothing past 10 min/day; AFK does not raise the discovery signal past 60 min (coreloop-2 "Roblox docs" [DOCS]).
- UI tech: ParticleEmitter2D (additive light, flipbooks, TimeScale), UIShadow, radial/conic UIGradient, Path2D usable; NO UI shaders, blend modes, masks, blur, bloom; fonts cannot be imported (digit sprites) (r2-roblox-ui-tech; roblox-ui-capabilities).
- Sheets over 1024 px are silently downscaled; non-integer UIScale gives uneven pixels; white flash needs baked silhouettes; CanvasGroup can render blank on weak phones (roblox-ui-capabilities, "High").
Sourcing: GOOD for discovery (official docs, dated, several sources). UI capability claims dated (~100 sources in r2) but NOTHING tested in Studio (both files say so).
CONTRADICTED / CONFLICTS:
- 00-INDEX digest 7 "no UI-only game near the top": CONTRADICTED the same night by APL (00-INDEX "CORRECTION to round 1").
- ParticleEmitter2D: r2-roblox-ui-tech line 13/30 says "RELEASED, publishable since 2026-12-09"; roblox-ui-capabilities (one day later) says "Studio beta ... A secondary source says the emitter can't be published yet". UNRESOLVED.
- 20-minute idle kick: official Player API doc (coreloop-6 §1e) vs owner entry 74 "AFK for hours is real": WITHDRAWN as a design limit in retention.md and BOARD R3/R14; the doc line itself was never disproved.
- retention.md "first session should peak at ~20 min", "second-monitor screen wrong as stated": WITHDRAWN (entry 74).

### 1.2 Competitor games (incl. Anime Pixel Legends)
Files: R/2026-12-13-anime-pixel-legends.md (13 Dec), R/2026-12-14-anime-pixel-legends-art.md (14 Dec, 325 pictures in R/apl-art/), R/2026-12-14-fight-loop-research.md (14 Dec),
R/2026-12-15-coreloop-1-reference-game.md, coreloop-2 (nine long-session games), coreloop-7 (pirate/fruit fantasy), coreloop-8 (UI-only games), coreloop-11 (fishing rivals),
R/apl/fight-anatomy.md, said.md, systems.md, videos.md (15 Dec; 71 videos, 1,202 frames), RN/Roblox loot.../reference_game_systems.md + roblox_rng_games.md (15 Dec),
RN/Chest reveal.../egg_games.md (15 Dec), docs/reports/Roblox loot leveling and crew loops.md (15 Dec).
Strongest findings:
- APL loop = AFK farm gems -> pulls + auction bids -> stronger team farms faster; fight fully auto, hands only for ultimates in hard content (coreloop-1 §1 #1-2, SEVERAL).
- APL odds: Mythic 0.02%, Secret 0.002%, Divine 0.0001%, pity 5,000 pulls; odds never officially published (report §2; fight-loop-research [A1]).
- APL screen: HUD top 22% + bottom 16% + left 7%; fighters 15-20% of screen height in a band at y 48-80%; middle 20% of width empty (fight-anatomy, MEASURED; LESSONS "reference game in ten lines").
- APL art: one still pose per fighter, motion = effects over stills; weak: no staging, small damage numbers, walls of tiny text (apl-art §0).
- Players' top complaints: paid "skip summon" pass, luck, "is this guy even doing damage?"; nobody describes a decision inside a fight (said.md; coreloop-1 #10; LESSONS ten lines).
- Patterns in 9 long-session Roblox games: one cheap act with a random result on an endless ladder; a modifier layer (mutations, shiny); server-wide state on a clock; sanctioned AFK (8 of 9) (coreloop-2, [S]).
- What killed games: luck with nothing to build dies in weeks; exploits/bots kill trading economies; selling the core outcome sends players to a rival (coreloop-2 table).
- UI-only: opening-only games stay small (<=6K), roll -> fight -> currency reaches hundreds of thousands; winners open already moving (coreloop-8 §1, GUESS from two data points).
- Snipe For Animals (Nov 2026): geometric "Luck x1" counter that multiplies per die, named luck tags, "1 in N" (egg_games.md §1, [1 src] for counts).
Sourcing: MEDIUM-WEAK. Fan guides that copy each other (reference_game_systems.md: four sites "count as ONE source"); trackers disagree; Roblox API is the only primary source (prices, passes). Nobody on the team played APL; the owner's own play and screenshots outrank all of it (LESSONS round 4).
CONTRADICTED / OPEN: APL's player count publicly accused of botting (open, anime-pixel-legends.md); 2x speed paid vs free conflict (fight-loop-research); fight-loop-research's "kill every 2-3 s" proposal DROPPED (brainstorm 33, entry 97).

### 1.3 Monetisation and policy
Files: R/2026-12-13-roblox-monetization.md (13 Dec), R/2026-12-14-shop-staging.md (14 Dec), R/2026-12-14-roll-ceremonies-and-first-minute.md §6 (14 Dec),
coreloop-9 half B, R/2026-12-15-item-uniqueness-and-equipment-money.md Q3-Q4, RN/.../reward_science_and_rules.md, the report §7, apl/systems.md §6.
Strongest findings:
- Paid random items (incl. re-roll tokens, Robux-bought currency): full outcome list with numeric odds summing to 100% before purchase; "(i)" alone not enough; live odds under luck/pity (roll-ceremonies §6 [Roblox], page fetched 2026-12-14).
- Since 26 May 2026: every outcome must benefit the user; a bundle containing a random item counts as random; PolicyService check; restricted UK under 18, AU, BR, BE, NL; penalty = removal (report §7, DevForum 26 May 2026).
- Free earned random rewards need no odds shown; rewarded-ad rewards must not be random (roll-ceremonies §6).
- 20 top earners: gift versions (18/20), cheap starter pack 29-99 in first session (15/20), prices ending in 9 (00-INDEX digest 17).
- Fake urgency banned (restarting timers, "LAST CHANCE") (00-INDEX 19; shop-staging "backfire" 2).
- Roblox "Try" button (2 Dec 2026): one free full-session trial per pass (shop-staging, secondary report).
- A product needs a LOOP MOMENT that creates the want (near miss -> luck, full bag -> storage, wall -> speed) (coreloop-9 B2; LESSONS round 86).
Sourcing: STRONG on rules (official Roblox pages, dated); prices from the Roblox API (good) or guides (mixed dates).
CONTRADICTED: shop-staging found that "every outcome gives some benefit" was not in the two Roblox pages it read (kept as our rule); the report (DevForum 26 May 2026) later shows it IS a Roblox rule. Psychology report's advice "do not sell rerolls" stays a judgment, not a rule (00-INDEX 16).

### 1.4 Reward / dopamine science
Files: R/2026-12-13-psychology-play-and-spending.md (13 Dec), docs/DOPAMINE.md (13 Dec), RN/Roblox loot.../reward_science_and_rules.md (15 Dec), the report §5,
R/2026-12-15-brainstorm-64-cinema-and-the-brain.md, docs/REVEAL-BIBLE.md §1 (15 Dec).
Strongest findings:
- Dopamine signals prediction error; the burst moves to the earliest reliable cue; an expected reward gives nothing (Schultz 1997; DOPAMINE.md 1-2 "solid"; reward_science SOLID).
- Wanting is not liking (Berridge; DOPAMINE 4; reward_science SOLID).
- Uncertain success was the only predictor of playtime; louder feedback made motivation worse; none and extreme juice both lost (DOPAMINE 6, 1,699 players; game-feel: Kao 2020 N=3,018, Kao CHI 2024).
- Near misses raise the urge to go again, more with felt control (Clark 2009; REVEAL-BIBLE §1; report §5).
- Players pause longer after rarer items (Larche et al., report §5).
- Punishing streaks reduce engagement; dailies that bank are felt as fair (00-INDEX 14; retention.md).
Sourcing: GOOD (named papers, dates); some "Background" items not re-fetched (reward_science header).
CONTESTED: REVEAL-BIBLE §1 states "anticipation ... peaks when the outcome is most uncertain (p = 0.5)" as sourced; reward_science_and_rules calls that reading "debated" (Fiorillo vs Niv 2005) and DOPAMINE.md 3 calls it "one small animal study, debated". Treat as a design bet.

### 1.5 Perception and timing
Files: R/2026-12-15-brainstorm-62-move-fast-land-slow.md, REVEAL-BIBLE §2, R/2026-12-14-game-feel.md timings table, R/2026-12-14-roll-ceremonies-and-first-minute.md §3.
Strongest findings:
- Gist of a picture in ~13 ms (Potter, MIT 2014), but reading a new thing in a new place ~0.5 s (fixations ~220-275 ms + eye movement) (REVEAL-BIBLE §1, citing brainstorm 62).
- Hitstop 33-67 / 100-167 / 200-300 ms by weight; white flash 1-2 frames; shake 1 / 2-3 / 4-8 px (game-feel table: gamineai, KOF XIII, SF seminar).
- At 1-3 kills/s a normal kill gets 330-1000 ms; global hitstop must stay <=50 ms or it stutters; freeze only attacker + target (game-feel, Sakurai; "practice").
- Measured on our chest show: grade letters 16 ms, rarity rungs 100-350 ms = below reading time (LESSONS round 173).
- "No source gives millisecond timings" for roll ceremonies; every ms in the beat table is the author's (roll-ceremonies header; climbs_and_grades "exact timings NOT found").
Sourcing: THIN. One brainstorm's own searches plus practitioner blogs; the deep research on perception launched 16 Dec 00:04 left NO notes (RN/Brain science and cinema for reveals/ is EMPTY).

### 1.6 Cinema and animation
Files: R/2026-12-14-game-feel.md (14 Dec), docs/ANIMATION-BIBLE.md (14-15 Dec, dojo tournament), R/2026-12-15-brainstorm-64 (shot grammar), REVEAL-BIBLE §4-6, RV/2026-12-15-fightcore-gen1-LEARNINGS.md, LESSONS rounds 38, 83.
Strongest findings:
- Juice checklist of 20 (sync contact/flash/sound <=17 ms, trauma-squared shake, crits look different not just bigger) (game-feel; Nijman, Eiserloh, Sakurai).
- Dojo rules: zoom must frame contact + both figures, number after the zoom; big foes flash with an OUTLINE; one total for damage-over-time; improve the loved clip, do not replace it; the frozen paper-and-ink frame is the strongest single image (ANIMATION-BIBLE dojo 7-14).
- Tide Breaker (his favourite, entry 74) = face band + camera zoom + ink frame + 5+1 rhythm + absurd number; the fight page strips all but the rhythm (LESSONS rounds 38-39, slice.js line 879).
- Shot grammar for reveals: establishing -> medium -> close-up (subject 40-60% of frame) -> reaction shot -> money shot; a new shot every 1-3 s in a climax (REVEAL-BIBLE §4, from brainstorm 64).
- FIFA walkout model: clues before the item (rarity light, class silhouette, element, grade, item) (REVEAL-BIBLE §6).
- Camera on the shelf: gen-1 L CINEMA (20% punch-in on kills, 0.25x slow motion on last enemy, safe band); his 102: "CINEMA ... for the FIRST FIGHT" (LESSONS round 83).
Sourcing: game-feel MEDIUM (talk summaries, not the videos); cinema/film-craft THIN (no primary film-theory sources; brainstorm 64 is the main file; the neurocinematics deep research left nothing).

### 1.7 Pixel art and art direction
Files: R/2026-12-14-anime-pixel-legends-art.md, ANIMATION-BIBLE mistakes, RV/2026-12-14-deckart-judges.md, seakings-judges, swarm-judges, RV/2026-12-13-page-review.md, LESSONS rounds 19, 54, 139-140, 172, tools/pixelgrid.py.
Strongest findings:
- The game's sprites sit on a 2-screen-px grid; captain 90% on grid / 57 colours, chests rendered at native res 37-61% = rejected look (LESSONS 172, entry 160).
- Why the Maw works: SCALE (fills the frame), ONE STORY LIGHT (its lure), ONE FOCAL GLOW (the eye) (LESSONS round 139).
- Deck art: golden hour 9/8/9, tropical noon 7/7/8, storm 6/6/6, ghost fog 5/5/5: "The two dark scenes bury the fight" (deckart judges; LESSONS 54).
- 11 of 15 screens dark at the 13 Dec review; fishing the only bright page and the only approved one (LESSONS round 19, page-review).
- Dithered after-images blob; a dark foe shatters into invisible dust; white silhouettes read cheap (ANIMATION-BIBLE mistakes; COMMON 23 via LESSONS round 46).
Sourcing: IN-HOUSE ONLY (judges, measurements, his verdicts). No external pixel-art craft research exists (palettes, readability at scale, sub-pixel motion).

### 1.8 UI and typography
Files: R/2026-12-13-r2-players-phones-loading.md, coreloop-6 §5, R/2026-12-14-roblox-ui-capabilities.md, R/apl/fight-anatomy.md §a, RV/2026-12-14-icons-naming.md, R/2026-12-14-brainstorm-8, brainstorm 32, RV/2026-12-14-goal-judges.md.
Strongest findings:
- Phone: tap targets 80-96 px and text >=20 px in the 720-high design (Apple/Google rules; r2 digest, "the agent's arithmetic").
- Fonts cannot be imported in Roblox: numbers as a glyph sprite sheet (roblox-ui-capabilities, High).
- Icon naming test: CHUNKY style 92%; AUTO, NEW, ROLL fail as pictures and need a WORD; frame navy + gold rim (BOARD ICj, ICj2).
- A NUMBER goal ("SHIP 6/10, BOSS IN 4") reads; goals drawn only into the scene fail (goal judges; RV retro-2 point 4).
- Children skip text (<= 8 words) (coreloop-8 summary in BOARD R16).
Sourcing: THIN. No research on pixel fonts, HUD hierarchy for children, or readability at the 1280x720 desk size the owner now uses (phone is paused, entry 105).

### 1.9 Game design: loot, levelling, crew, idle
Files: R/2026-12-13-idle-game-craft.md (13 Dec), R/2026-12-14-character-and-equipment.md (14 Dec), R/2026-12-14-how-the-real-game-fights.md (14 Dec, from src/), coreloop-3 theory, coreloop-4 audit, coreloop-9,
R/2026-12-15-item-uniqueness-and-equipment-money.md, R/2026-12-15-catalogue-equipment-skills-deaths.md, RN/.../crew_progression.md, leveling_and_rebirth.md, RN/Chest.../climbs_and_grades.md, the report, tools/loot-sim.js + chain-sim.py results (LESSONS 162, 169).
Strongest findings:
- Ten loop tests (one sentence each; output feeds the next loop; randomness every few minutes on a certain base; real choice; visible wall with two ways past; stay-now vs come-back separate...) (coreloop-3 Part B).
- Rarity ladder 5-8 names + one branded "beyond" tier; grade D-S (APL: S >= 90% of stat range); pity ~1.5x expected tries (report §1, §3, §4).
- Harder content should raise the drop FLOOR, not the jackpot (APL raid table, report §2).
- The odds ladder, not the item count, sets the pace after hour 10; run 3-4 streams; ~300 models x ~5 variants = ~1,500 book entries (coreloop-9 A3, GUESS from a model).
- One simple comparable number per copy (CS2 float, StatTrak) creates a culture; no game shows an official live global rank of a copy (item-uniqueness Q1-Q2).
- Equipment principles: WORN, NOT LISTED; rarity adds a thing, not a shade; compare without reading; upgrades never go backwards (character-and-equipment 2.3).
- loot-sim: at a boss every ~1.7 min careless tables flood the player (CALAMITY in 3-5 h); chain-sim: at 36 chests/h Kraken's ~28 h, CALAMITY ~9 days (LESSONS 162, 169).
- Clash Royale Lucky Drops: tap-upgrade 20/25/30% per tap (climbs_and_grades, [official] 18 Mar 2024).
Sourcing: MEDIUM. Craft essays and fan wikis; official only for Clash Royale; the old game read from code with line numbers (strong).
CONTRADICTED: coreloop-4's cut table assumes the OLD game's pages (superseded by entries 110, 119: "the genre is open"); "36 chests an hour is too many" (mine) overturned by egg-game rates 240-3,600/h (LESSONS 169); "the game never takes anything back" was OUR rule, he asked for losing (94) (LESSONS round 87).

### 1.10 Onboarding / first minute
Files: R/2026-12-13-idle-game-craft.md, R/2026-12-14-roll-ceremonies-and-first-minute.md §7, coreloop-8 §3 and §5, DOPAMINE "first minute", R/fightcore/10-first-minute-and-phone.md, RV/2026-12-14-openings-judges.md, brainstorms 45, 57.
Strongest findings:
- First fight unlosable; first purchase 10-30 s; first automation 1-2 min; one page first, unlock the rest (00-INDEX 9, "high on direction").
- Tutorials helped only complex games (45,000-player experiment) (00-INDEX 11).
- Winners open already moving; first-minute failures are tiny UI things (hidden second click, a tutorial where you cannot act) (coreloop-8 §1).
- Openings test: roll-first (named LEGENDARY fruit, then used) KEEP 3/3; 99,999 reads FAKE 3/3; silence quit fastest 3/3 (BOARD T35j).
- Pure luck gives a new player's first LEGENDARY at ~23 min median: mix guaranteed and luck beats in hour one (brainstorm 57, from loot-sim).
Sourcing: MEDIUM (Roblox onboarding docs official; second-by-second records of real games "not found", roll-ceremonies §7).

### 1.11 Other (social/presence, sound, the old game)
- Social: join loop (boost when a friend is in server, invite paid on arrival) is the only lever that feeds the co-play signal; co-play counts only deliberate joins (r2-social-layer, 00-INDEX digest). Timed server-wide events are the biggest concurrency lever (coreloop-5 #2). Strangers of similar activity beat friend leaderboards (Duolingo, r2 digest).
- Home hall: ten principles; "Send intentions, not positions"; ship in steps (crew rail first) (R/2026-12-14-home-hall.md 2.3).
- Sound: measured 220 files; fight hit rings 1.15 s and piles into a drone; reveals not a loudness ladder (R/2026-12-14-sound-hits-rolls-alerts.md). SOUND STOPPED by entry 121.
- Old game: always 1 v 1, turn-based, crew never act, losing costs only the streak (how-the-real-game-fights §8). Input only, never the plan (entry 110).

---

## 2. GAPS (never covered, or covered thinly)
1. THE MISSING DEEP RESEARCH: six researchers on reward neuroscience, motivation/ethics for minors, perception/time, neurocinematics/film craft, game feel + anime craft, reveal case studies were launched 2026-12-16 00:04 (NOW.md entry 166); `research_notes/Brain science and cinema for reveals/` is EMPTY and no report exists. The REVEAL-BIBLE rests on one brainstorm's searches.
2. NOTHING TESTED IN ROBLOX: the 13-item test list (r2-roblox-ui-tech), the 4-item port test (roblox-ui-capabilities) and the ParticleEmitter2D release conflict are all open. Parked by the owner (113), but every "Roblox can" claim is unverified.
3. NO REAL PLAYERS: every "understood / keep playing" number is from model judges or model blind players (BOARD BP1-BP2 limits: "players not independent ... no motion, sound, time pressure"). No child or teen has played anything.
4. STORY MODE: brainstorm 46/56 put STORY first for new players, yet no research on story structure, dialogue, crew introductions or how Roblox games tell stories in a UI.
5. ACCESSIBILITY of the colour language: rarity is carried by colour everywhere (DOPAMINE law 3, REVEAL-BIBLE §3); colour-blind readability was never researched.
6. PIXEL-ART CRAFT from outside: palettes, sub-pixel animation, readability at scale, how pixel games stage big monsters. Only in-house judging exists (1.7).
7. UI/TYPOGRAPHY for the desk layout: pixel fonts, HUD hierarchy, how much text children read in a fight HUD (1.8); phone research exists but is paused (105).
8. ENDLESS-MODE BALANCE and economy timing: first-prestige timing "still not found" (00-INDEX "Not found"; fight-loop-research §2e); offline caps of APL not verified; the three simulators are on paper only (brainstorm 50).
9. BOSS AND ENEMY DESIGN in auto-battlers (telegraphs, threat at rest, pattern design): only APL's bosses and the swarm; his ask for "wild enemies with cool weapons" (124) has no research behind it.
10. The PIXEL WAVE after APL (Anime Pixel Defense, Pixel Z etc., coreloop-8): never studied beyond a tracker list; nor Snipe For Animals beyond guides.
11. ROUND-1 GAPS never closed (00-INDEX "Not found"): payer conversion by genre, when first purchases happen, server-wide vs personal purchases, content rating for gacha (Kids and Select), relaunch vs update.
12. CREW IN THE FIGHT: one note (crew_progression.md); what makes a crew mate read and matter in an auto-battle is untested beyond the failed CREW staging (BOARD F29j) and lane G (BOARD 080-G).

---

## 3. IDEA BANK (strongest unbuilt ideas from brainstorms 1-64; "reaction" = owner entry found in BOARD/LESSONS/NOW/the brainstorm itself, else "none found")
Note: there is no file named brainstorm 1 (the 13 Dec "brainstorm-and-questions" plays that role) and no brainstorm 6 file.
| idea | file + section | reaction |
|---|---|---|
| THREAT AT REST: elites/bosses carry an aura of what they will do; fodder plain | brainstorm 39 #5 (+ LESSONS round 10, his shot 16) | none found (his shot 16 inspired it, 104) |
| BRIGHT HARBOUR THAT DIMS while enemies are on deck (golden-hour art already exists, 9/8/9) | brainstorm 39 #9; LESSONS 53-54 | none found |
| FLASH AS OUTLINE + KILL WEIGHT (150-200 ms on the killing blow) | brainstorm 39 #16-17 | none found |
| LAST MAN STANDING: the last enemy backs to the rail, a short duel beat | brainstorm 39 #8 | none found |
| THE SINKING: the far ship burns and sinks in the 7 s after the boss | brainstorm 39 #12 | none found |
| CREW SIGNATURES from the swarm crew clips (RAIL WAVE, POWDER BREAK, SINGING TEMPO) instead of tracers | brainstorm 39 #15; LESSONS round 16 | none found |
| A RARE MASTER: ~1 in 20 ultimates plays MAELSTROM BREAKER unannounced | brainstorm 39 #4 | none found |
| SEA KING RAID: shared bar, summoner named for everyone, others' ults as a strip, 45-60 min clock | brainstorm 47 | his own idea (79); the brainstorm itself unanswered |
| THE TREASURE MAP: a piece can drop in any mode, 4 pieces = a dig | brainstorm 56 §4.5 | none found |
| THE GHOST SHIP: rare sail at wave start, FIGHT or SAIL ON, its own set up to CALAMITY | brainstorm 54 #8; 56 §4.2 | none found |
| THE WEAPON REMEMBERS: levels by its kills, reveals its hidden skill/death at milestones | brainstorm 54 #9 | none found (136 asked weapons tied to skills and deaths) |
| THE MIMIC chest / POCKETS / PARROT THIEF (funny loot beats) | brainstorm 54 #10-12 | none found |
| STORM EVENTS that mutate chests server-wide (THUNDERSTRUCK is built; the other storms are not) | brainstorm 59 §4; 56 §4.3 | THUNDERSTRUCK was his (157); the rest none found |
| THE WEAPON DEMOS ITSELF on reveal + VS YOUR CURRENT +% | brainstorm 59 §6 #1-2 | none found (+% partly in finale2, NOW.md) |
| THE CLIMBING LUCK NUMBER with an "IT KEEPS GOING" pause | brainstorm 61 §3-4 | his 161 asked for a climbing number; storyboard N1 won (NOW.md); not in the game |
| ROLL PAGE: chest hauled on a rope, the reveal IS the skill clip, duplicates evolve the clip, pity rope | brainstorm 48 | roll page "for the future" (105); its three questions unanswered |
| STORY MODE where each sea's mate JOINS in a short scene | brainstorm 46 (answers his 70 "I don't really understand what the crew does") | none found |
| FIRST TEN MINUTES: a skill that HITS THE LIGHTHOUSE, the ult cuts it in two, then auto | brainstorm 45 | built on his 102 ("CINEMA ... for the FIRST FIGHT"); not built |
| FIRST HOUR of guaranteed + luck beats (scripted first ghost ship, honest guarantees) | brainstorm 57 | none found |
| BOSS KIT of three body plans (humanoid / giant at the rail / the place is the boss) | brainstorm 38 | none found (his 113: "tons of bosses ... its okay") |
| BREAK / SAVE THE MATE: a card in the boss's held tell staggers him | brainstorm 41 #5-6 | "still unanswered" (brainstorm 41); his 145 removed the x1.5 open bonus |
| SECOND-MONITOR LIVING SCREEN + "while you were away" recap film + "nearly done" clock audit | brainstorm 17 §3 #1, #3, #4 | queued as S1/S3/S4, never briefed (BOARD); AFK for hours is real (74) |
| HALL: C01 THE BIG SHIP + C10 THE CREW RAIL on every page | brainstorm 49 | his idea (59), built after equipment and avatar by his rule |
| THE FEED AS A LADDER: Secret darkens every screen in the server for 2 s | brainstorm 2 §D4 | picks "PENDING" (brainstorm 2 title) |
| CURSED VOYAGE (heat system) and MUTINY NIGHT (crew turned ghost) | brainstorm 56 §4.4, §4.6 | none found |
| Three whole-game sketches BUILD / BOOK / SERVER (lean A + C's raid + B's variants) | brainstorm 40 | private homework, not shown (110 "plan it later") |

---

## 4. METHOD LESSONS FROM THE HELPER ROUNDS (synthesis; 25 lines max)
1. Accepted work came from WIDE variation + his pick + short rounds he saw: pixel style from 8 looks, SWARM BEST OF (BOARD S-gal2, his 86), SKILL FEEL (BOARD A1, his 74), fishing in ~10 quick rounds (LESSONS round 14).
2. Rejected work came from private polish of a direction he never saw: FIGHT v4 had 8 blind-play rounds and died in one look (BOARD V4h-V4-END, his 86); THE SLICE r3 (LESSONS "what he rejected").
3. Briefs that worked had: one file owner, a SPEC contract, numbers instead of adjectives, his words verbatim, a named picture to judge, "report under N words", stop after one round (LESSONS "Briefing helpers"; brief 081 practice, round 13).
4. Briefs that failed asked for feelings ("make it dangerous"), let the builder pick the deciding picture, or bundled many asks; the boss came out thin (LESSONS same section; BOARD 067 r1 seven-point fix list).
5. Fix rounds over three points regress: CLASH 7/7/6 -> 6/6/5, v4 7/8/7/8 -> 7/7/6/7 (BOARD C-fix2, V4d; RV retro-2 point 1).
6. Judges' overall verdicts pointed the opposite way to his in 4 of 4 cases (fishing, SAIL, v4, swarm); their specific fault lists matched his eye (LESSONS round 70). Use them as a floor, never a decider.
7. Model blind players measured agency judges cannot: dead taps 33/74 -> 0 and wrong predictions 65% -> 8% (BOARD BP1, V4l, V4q) yet the page was rejected: clarity is necessary, not sufficient.
8. A builder's own check is not a gate: BRIG/HOLD and BUNKS III crashes shipped because lab/check.js never listened for page errors (BOARD BP2, V4g, V4p).
9. The SHELF was ignored three times: lane F re-invented the m1 crews, lane G drew weaker crew moves than the judged swarm ones, the seas sheet redrew the two LOSING deck looks (LESSONS FULL READ, rounds 15c, 16, 54).
10. Corner-fillers die: ROLL, LOOT, a SOUND button, rooms, "the ship is the menu" were all ours and all rejected; feel/content ideas (deaths, arrivals, effects) were accepted (LESSONS rounds 72, 114, entry 110).
11. Research without a question map wasted a wave: coreloop 1-5 sent in minutes, brainstorm 20a written after (entry 77); a red-team GUESS then outranked a measurement and "fishing is the core" died at 78 (LESSONS second pass 1-2).
12. Research briefs without his rejections re-proposed the WANTED poster (32) repeatedly; HIS-TASTE pasted into every prompt fixed it; a ban list without reasons over-steered (LESSONS 160-161).
13. Style was not a file, so helpers drew chests off the 2-px grid (37% vs 90%); a measurable rule (pixelgrid.py, ART-DIRECTION rule 0) fixed the cause, not the helper (LESSONS 172).
14. Cost: full animated variants cost 199k-340k tokens per helper run and most lost; storyboards first, then generators, then breeding cut cost per variant to near zero (LESSONS 171, 174-175).
15. Dependencies first: the skills page started before the dojo clips existed and failed its gate (BOARD K2; LESSONS second pass 10).
16. Lanes in parallel worked when each owned separate files under a plug-in contract (round 080 lanes A-K; LESSONS 137); one slice.js edited by two helpers forced queues (BOARD SLICE2 11:20-12:23).
17. Parallel width has a ceiling: the workflow ran 8 at a time; 24 at once loaded the machine to 44 and skewed fps checks (LESSONS technical truths; BOARD gen-1 "machine load ~40").
18. Reveal rounds failed on time, not ideas: beats measured below reading time (16 ms grades) and "words carried the show" (his 162, LESSONS 173); the fix was a beat sheet, a 30 fps dump and an animatic before animation (LESSONS 176).
19. Helpers at Opus medium took 13-38 min per task with almost no rework; failures were brief-level, not build-level (LESSONS round 71).
20. Publishing traps were structural (crawl copies every loaded file; manifest diff vs last crawl); fixed by ship.py + live-manifest + guard (LESSONS 125, 133).
21. Claims to him need a run, not a code read: "no card can land in the open window" was wrong (1 of 9) (LESSONS 111); a metric must be checked against the picture (LESSONS 140).

---

## 5. TOOLS THAT EXIST
Roblox / src (need Roblox Studio with MCP on; not usable in the cloud):
- `tools/run.sh <tool> <file.lua|args.json> [Edit|Server|Client]`: calls one Studio MCP tool; .lua runs as execute_luau (inlines requires via `tools/bundle-lua.js`).
- `tools/rbx.mjs list | call <tool> '<json>'`: minimal stdio MCP client for Studio.
- `tools/export.sh [outdir] [name-glob]`: re-exports scripts from Studio, Rojo names, size-checked.
- `tools/apply-edits.js <spec.js>`: string edits to src/ (each must match once) + tools/edits/*.json for `run.sh multi_edit`.
- `tools/verify-sync.lua` + `node tools/verify-sync.js sizes.txt`: Studio vs src/ size check.
- `tools/sim/combat.lua`: runs the real CombatResolver N times, one build vs one stage (`bash tools/run.sh execute_luau sim/combat.lua Server`); also sim/fight.lua, fightmodel.lua, itempower.lua (item power by bisection), progression.lua + ledger.lua + metrics.lua (simulated players on the real server code), model.lua (paper economy model of the old Oct spec); `tools/sim-first-fight.lua`.
- `tools/tests/*.lua|.luau`: self-checks for the old game's fixes; `tools/analysis/*.js` summarise data CSVs; `tools/extract/extract.js` regenerates the CSVs from src/.
Web prototype (fight workbench; Playwright headless, servers on 8765 source / 8767 build):
- `tools/wb/ship.py` (prepare: crawl3.js -> lane-J guard -> diff vs live-manifest.json -> gpucost 30 s; record after publish); skill `.claude/skills/ship-fight-workbench`.
- `tools/wb/gpucost.js`: counts GPU-expensive work per second (read-backs, ctx.filter, new canvases) with PASS/WARN.
- `tools/wb/crawl3.js`, `guard-laneJ.py`, `chk.js`, `chkfish.js`, `wrapper-index.html`, `live-manifest.json` (322 sha256 of the live workbench).
- `tools/danger-probe.js`: AUTO x3, 100 s runs: lowest captain HP in fights/boss, crew downs, defeats.
- `tools/finish-land.js`, `finish-open.js`, `finish-openhits.js`, `finish-strip.js`, `finish-strip3.js`: boss landing exactness, open-window lengths, what lands in the window, frame-by-frame strips of any boss move (then `sea/qa/mont.py` makes the strip).
- `tools/loot-sim.js [hours] [players]`: seeded loot-loop simulator, 4 variants, exciting-drop rates; `python3 tools/chain-sim.py [chests_per_hour]`: chest tier -> rarity -> grade times to each top result.
- `python3 tools/pixelgrid.py`: 2-px grid + colour-count check for any sprite (style match, entry 160).
- `tools/quotes/check.py` / `anyq.py`: every quoted owner phrase must appear verbatim in OWNER-LOG; exits 1 on a miss.
- `fxkit/tools/blindplay/` (docs/redesign/v3/fxkit): `play.js open|shot|tap`, `one-tap.js` (hook: one tap per command), `cover.js` (exhaustive coverage), `summarize.js` (predictions vs what each tap hit). Model players, not real ones.
- `fxkit/sea/qa/mont.py out.png cols scale imgs...` (contact sheets); `sea/qa/sheet.js` (review sheets).
- `fxkit/pages/fight/lab/art/seaking/sculpt.js` (SCULPT kit: 3D-ish primitives baked once to pixel art; giants only at art resolution) + `sheet.js`.
- `fxkit/pages/fight/lab/parts/p6-splitter/kit.js` (SPLIT: plays any swarm clip on live enemies with real HP; `SPLIT.analyze`); `parts/p11-numbers-model/` (seeded fight stepper, 100 runs in ~0.2 s).
- `fxkit/pages/fight/lab/chest/evo/` (genome.js 21 genes, chestgen.js, evolve.html `?sheet=N`, sheet.js): chest generator and breeding; `chest/juice.js`, `chest/stage.js` (real HUD size check), `chest/animatic.*`.
- `fxkit/pages/shared/builder/` (avatar maker: maker.js, data.js gear, check.js) and `builder/gearcheck/` (gear readability: face, contrast against the sky).
- Art pipeline (owner's PC): `tools/art/key-magenta.py`, `sea-chart.py`, `gen-queue.sh`, Blender spikes (`blender-boss-spike.py`, `blender-anime-boss.py`); skill `.claude/skills/pirate-art-toolchain`.
- Fresh model JUDGES and the blind-player harness are methods (briefs 033, 040-053, 064), not standing tools.

---

## 6. NOTES FOR WHOEVER PLANS THE NEXT RESEARCH WAVE
- Before any new research: check this file's sections 1 and 2, then R/00-INDEX (it stops at round 2 + one coreloop line; later files are not indexed there).
- Do not redo: Roblox paid-random rules, discovery signals, APL odds/systems, game-feel timings, long-session Roblox loop patterns, rarity ladders/pity/grades: all well covered.

## 7. WHAT THIS SWEEP DID NOT READ
- `research/fightcore/` (132,315 words): only `00-REPORTS-IN.md` (one paragraph per seat).
- Round-1 and round-2 reports (monetization, psychology, idle-game-craft, discovery, r2 x3): only via the 00-INDEX digests and their headers.
- character-and-equipment, home-hall, item-uniqueness, catalogue, apl/*.md, coreloop 1-11, research_notes (5 + 2 files): summary sections and headings only.
- Brainstorms 2-64: headings, numbered lists and key sections; 39 in full. Briefs 001-108: titles only. Reviews: retro-1, retro-2, gen1-LEARNINGS heads; the rest via BOARD.
- PLAYBOOK and ANIMATION-BIBLE: headings + rule lists. OWNER-LOG: entry headers and a few greps only (reactions marked "none found" may exist there).
- No pictures (.png) were opened.
