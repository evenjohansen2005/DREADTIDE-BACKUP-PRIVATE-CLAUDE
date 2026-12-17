# THE SHELF: everything already made that can be reused (Opus 5.5, learning loop round 56, 2026-12-15). READ BEFORE BRIEFING ANYTHING NEW.
Why: "check the shelf first" was learnt three times on 15 Dec (the Gale crew duplicated the m1 crews; crewlife's broadside rebuilt weaker what the swarm crew
lane already had; the seas sheet redrew the two LOSING deck looks and left out both winners). Paths are under docs/redesign/v3/fxkit/pages/. Verdicts: his
words with entry numbers; "judges" = fresh model judges (floor checks, not his taste).

| what | path | judged / his word |
|---|---|---|
| SKILL FEEL (Tide Breaker = clip 'ult/lab', short 'ultshort/lab'; light, sword, fruit, assist, farm) | fight/lab/animlab/ (+ dojo/labclips.js) | HE LOVED IT (74): "genuinely incredible ... Tidebreaker (nr 4) the most memorable" |
| SWARM: BEST OF (~145 playable items, 34 favourites) | lab/swarmbest/ ; poster docs/swarm-best-of-1.png, -2.png | HE: "the best you produced so far ... a better fighting screen" (86) |
| Skill lanes s1-s6 (blades, body/powder, element, strange, beast, ultimates) | fight/lab/swarm/s1-blades ... s6-ultimates | judges' tops: Keel Breaker, Lantern Snuff, Moonwell, Smoke Fan, Skyfire Salute (cards today use keel, smoke, moon, sky) |
| m1 enemies: 28 types in 4 crews (Tarback pirates, Brine drowned, Tick clockwork, Gill fishfolk) + elites | fight/lab/swarm/m1-enemies/ (m1_cast.js is LOADED by slice2) | judges: Powder Monkey, Boiler Golem, Lamp Angler; strongest silhouettes in the drowned/clockwork/fish crews |
| m2 bosses: 10 scenes (Old Beacon, Mother Nacre, Major Mortar, Lady Tattersail, Grandfather Atoll, Stewpot Granny, The Hoard, Mister Murk, Bowsprit Owl, Baron Hourglass) | fight/lab/swarm/m2-bosses/ | judges: Old Beacon, The Hoard, Baron Hourglass; HE named "the lighthouse one" (102) |
| m3 hero looks, m4 weapons, m5 crew, m6 rewards | fight/lab/swarm/m3 ... m6 | judges: Mirrorscale Mail, Sky Firework; Aurora Glaive, The Mainmast, Comet Flail; crew RAIL WAVE, POWDER BREAK, SINGING TEMPO; Sky Tear, The World Flips, Heartbeat |
| DOJO: 12 skills, 2 mythicals (ABYSS LEVIATHAN, ECLIPSE), master skill MAELSTROM BREAKER ('skill/master'), 9 base clips | fight/lab/dojo/ | never judged by him (131: "I cant remember the dojo") |
| SPLIT: plays ANY clip with real HP, hit or kill, crowd spread | fight/lab/parts/p6-splitter/kit.js | the engine of the cards |
| Combat parts p1-p12 (numbers, bars, enemy attacks, defence, finishers, splitter, enemy kinds, boss, losing, states, numbers model, crew) | fight/lab/parts/ | effects round built from p1/p3 picks: HE "more alive" (118). Unused so far: p10 STATES (burn, soak, freeze, bleed, weak, stun, mark), p4 armour / lifesteal / shield / thorns, p9 losing variants |
| Deck art: GOLDEN HOUR (burning raider), STORM NIGHT, TROPICAL NOON, GHOST FOG | fight/lab/art/deckart/ (strips/scenes.png) | judges 9/8/9, 6/6/6, 7/7/8, 5/5/5: "the two dark scenes bury the fight" |
| Sea kings: THE LANTERN MAW, Horned Deep, Drowned Fort; the camera pull-back | fight/lab/art/seaking/ (strips/m2.png, zoom.png) | HIS idea (81); judges 9/9/8 (Maw) |
| The Warden boss rig | fight/lab/slice2/warden.js (sample: fight/lab/boss1/) | HE: "fine for now as the first boss" (113) |
| 12 WAYS (gen 1): A lane ... E HORDE ... L CINEMA (L has a working CAMERA: zoom/pan/roll + a hero SAFE band, kill punch-ins, slow-mo last enemy, angles per card, OLD BEACON entrance; cinema.js) | fight/lab/core2/a ... l | HE: CINEMA = the future first fight; HORDE = a future mode (102) |
| THE ROLL (reroll ceremony toy) | rerolls/lab/toy/ | waits; ROLL is its own page later (105) |
| Avatar maker (recipes, poses, gear slots) + PEOPLE handles | shared/builder/ , shared/people.js | the base of every figure |
| Home hall concepts (ten stills) | home/lab/ | HIS idea (59), after avatar + equipment |
| Icons (chunky set, navy tile with a gold rim) | see docs/reviews/2026-12-14-icons-naming.md | judges 92% named |
| The approved FISHING page | fxkit/sea/ (out/index.html?full=1) | APPROVED, frozen |
| Built 15 Dec, unpublished: deaths.js (8 rare deaths), world.js (arrivals, sail), cast2.js, cast3.js, crewlife.js, seas/, lane J defeat art | fight/lab/slice2/ | not seen by him; looks in LESSONS rounds 15-16, 47 and BOARD |
| QUOTE CHECKS (tools, not game): check.py (quote + entry number must be verbatim in OWNER-LOG) and anyq.py (any quote vs all sources of his words) | /home/user/Ny mappe/tools/quotes/ (README inside) | run before anything is shown to him or given to a helper (15 Dec: 12 shortened quotes found) |

## ADDED 2026-12-17 (brief 299, handoff): everything made in owner entries 266-299
Paths: PAGES = docs/redesign/v3/fxkit/pages/ ; FIGHTLAB = PAGES/fight/lab/ ; ECON = docs/atlas/economy/. Status words: SHIPPED (in a published artifact), CHECKED (looked at by the planner at full size, not yet shown or not judged by him), REJECTED (his no), SUPERSEDED (replaced by a later piece). The entry number is the OWNER-LOG entry where it was made or judged.

### Pages of the game (all inside the ONE GAME build since 289-299)
| what | path | status | entry |
|---|---|---|---|
| LEADERBOARDS page (boards DEEPEST, RAREST DROP, BIGGEST HIT, BOUNTY, BOSS HUNTER, BIGGEST CATCH; SERVER/FRIENDS/GLOBAL, WEEK/ALL TIME; your row pinned, "#100+" outside top 100; podium of avatar-maker captains with rare weapons; tap a player = pop-up) | PAGES/ranks/ | SHIPPED; HE LOVED IT: "Leaderboards is basically perfect" (280) = THE BAR for every page | 271, 273, 280 |
| STORE page (was "Treasury"): 6 tabs FEATURED/GEMS/PASSES/FRUITS/BOOSTS/LOOKS, gem packs HANDFUL 80 .. KRAKEN'S HOARD 5,800 drawn as real chests, DETAILS odds on all 11 paid random items, ?region=1 non-random view | PAGES/treasury/ | SHIPPED; first version he called "not polished at all" (280); rebuilt from STORE-CATALOGUE 03:37, not re-judged by him | 271, 280, 283 |
| GUILD page (flag, chest, guild boss bar) | PAGES/guild/ | SHIPPED; first version "same issue with polishing" (280); polished 03:37 (flag native size, real CHEST4); guild-boss FIGHT on the roadmap only | 271, 280, 283 |
| ARMORY page (a sub-page: rack, big weapon, grade letter as big as the weapon, POWER + compare, grade odds, REROLL GRADE plays THE TIDE, LOCK charm, collection) + THE FORGE inside it (UPGRADE +0..+10 fails from +6 in the Tide grammar, HEAT, SURE HAMMER, HEART breakthroughs at +5/+10; ENCHANT I-III to THE HAUNT; GRADE) | PAGES/armory/ (forge.js, forge-data.js, forge-art.js, forge.css, reel.js) | SHIPPED (armory); FORGE built by a helper from 05:00, armory now draws the pulled c2 weapons (294); forge reel was still being polished at 05:20 | 275, 280, 283, 293, 294, 297 |
| CREW page (deck slots 2 + sea-5 slot + game-pass slot, roster, mate card + stats + CREW card + AVENGE) | PAGES/crew/ | SHIPPED; CHECKED main.png "good" | 280, 281 |
| CREW round: 8 original mates (KNOX RARE, VESPER / NETTLE / FATHOM EPIC, KUROSHIO / MARROW / BARNABY LEGENDARY, BISCUIT MYTHICAL baby kraken) as cards + deck sprites | PAGES/crew/lab/c276/ (sheet.png) | CHECKED: cards strong, deck sprites weaker, nothing animated; no anime look-alikes (my call, 276) | 276, 279 |
| ROLLS page (FRUITS tab: the dead tree, a fruit ripens through the colours, 5 fruits with odds + '1 in N', storage, free roll + ROLL 10, pity meter; CREW tab: fog pier arrival) | PAGES/rolls/ | SHIPPED; 20,000 test rolls match printed odds | 275, 283 |
| SKILLS page v2 (4 slots WEAPON FRUIT CREW ULTIMATE, 46 skills, 106 with ?many=1, filters, awakening stars, drawn icon set icons.js, preview drawn on a canvas at 3 px) | PAGES/skills/ | SHIPPED; v1 was CHOPPY (his 286; measured 42-67% on grid), fixed 04:14 to 89-94% | 266, 268, 269, 284, 286 |
| DAILY page = THE DEEP HAUL (winch the prize up from the deep under the ship; regular 2.4 s, ruby 4.1 s, kraken 8.3 s; tomorrow under a buoy; week plate) + reel daily-reel.mp4 | PAGES/daily/ (shots/daily-reel.mp4) | SHIPPED; CHECKED "the kraken grab is the best picture of the round"; NO weapons (287), reads rewards-286.js | 274, 278, 284, 286, 287 |
| DAILY concepts A DEEP HAUL / B VOYAGE CHART / C SHARE-OUT | PAGES/daily/lab/c274/ | A picked (my pick, polished); B, C SUPERSEDED | 274, 278 |
| BATTLE PASS page = RAISE THE FLEET (a sunk flagship rises tier by tier; candy cards free over premium; SEASON MAP tab; QUESTS tab; GHOST FLEET premium t30, LIGHTHOUSE free t20; all FIXED rewards, no weapons) + pass-reel.mp4 | PAGES/pass/ (old page in lab/round266/) | SHIPPED; v1 NOT ready (grid 63%), fixed 04:11 (86%) | 266, 274, 279, 284, 287, 288 |
| PASS concepts 1 RAISE THE FLEET / 2 THE CHASE / 3 LOOT WALL | PAGES/pass/lab/c274/ | 1 picked; 2 and 3 SUPERSEDED (parts merged in) | 274, 279 |
| SHELL v2 (one dock FIGHT ARMORY SKILLS ROLLS FISHING MORE on every page; MORE = CREW DAILY BATTLE PASS STORE LEADERBOARDS GUILD; gem + opens STORE; fractional window fit, pixelated) | PAGES/shared/shell.js | SHIPPED; whole-number fit made pages small (his 293), fixed to fill the window | 281, 286, 293 |
| state.js: ONE save (PLAYER: doubloons, gems EARNED/BOUGHT, weapons, equipped, loadout, items; sessionStorage + localStorage) + the DATA CONTRACT | PAGES/shared/state.js ; docs/redesign/v3/fxkit/game/DATA-CONTRACT.md | SHIPPED | 281, 286, 289 |
| shellbridge.js (the fight inside the shell, one wallet; saves c2 weapons, B.chestIds = 'c2') | FIGHTLAB/slice2/shellbridge.js (+ .css) | SHIPPED; was 'm4' = the weapon-swap bug (294) | 289, 294, 297 |

### The ONE GAME build and its artifact
| what | path | status | entry |
|---|---|---|---|
| ONE GAME plan + phases P0 audit / P1 shell v2 / P2 fight+fishing / P3 data links / P4 bundle / P5 robot | docs/briefs/281-ONE-GAME.md ; docs/redesign/v3/fxkit/game/ (AUDIT.md, P2-NOTES.md, P3-NOTES.md, p1/p2/p3 robots, p3-size.json, p3-weapon.json, weapon/sheet.png) | SHIPPED through P3; P5 final robot ran with the 299 update | 281, 286, 289, 295, 297, 299 |
| P3 pages split (8 pages write the contract, DOUBLOONS in text, LOCK 40, test buttons only ?dev=1) | docs/briefs/289-P3-PAGES.md | DONE 04:51 | 289, 293 |
| The bundler: ship.py (prepare / record), crawl.js, robot.js, live-manifest.json | tools/game/ | in use; 340 files at v 1797485131-8b3e | 288, 292, 299 |
| DREADTIDE artifact = THE GAME as one page (lands on the FIGHT; only the game's own navigation) | slug dbf89204-fbdc-4f3f-8f15-7d526467663b, https://claude.ai/artifact/UATBK6mdtksyFzWMV1nAXc ; v 1797482288-94f0 (04:38 preview), v 1797485131-8b3e (05:25) | SHIPPED | 281, 292, 299 |
| NEW GAME start (0 doubloons, 50 gems, level 1, the rusted cutlass) | in state.js / integrator P3 | SHIPPED (my call, 289) | 289, 297 |

### Economy, rewards, pace
| what | path | status | entry |
|---|---|---|---|
| MONETIZATION PLAN | docs/atlas/MONETIZATION-PLAN.md | written 266 (before the economy runs; read with DECISIONS) | 266 |
| STORE deep dive (gem packs 79-3,999 R$, reroll 50 gems, lock 120 later 40, fruit roll 75, keys 150/450/1,500, 50 free gems/day) | docs/atlas/STORE-CATALOGUE.md | CHECKED; LOCK price superseded by 40 (economy) | 280, 281 |
| BUY-BUTTONS lessons from his TikTok (candy cards, hero item breaking the frame, shine sweep, lime gloss pill, ONE concrete line) | docs/briefs/BUY-BUTTONS.md | rule file for every buy/claim button | 274 |
| ECONOMY-A (Fable, creative: DOUBLOONS / PEARLS / GEMS, 16 materials, enchant looks) + icon sheet | docs/atlas/ECONOMY-A.md ; ECON/sheet.png | CHECKED "strong" | 282, 283 |
| ECONOMY-B (Opus, math: sources/sinks, prices, forge numbers) | docs/atlas/ECONOMY-B.md | merged | 282, 283 |
| Runs R1 items+forge, R2 luck (found the luck bug), R3 research of top Roblox economies (A0 = APL), R4 trading, R5 money, R6 player story + sim, R7 wild | ECON/runs/R1-items-forge.md .. R7-wild.md | merged into MERGE-284 | 284 |
| sim.py (60-80 players x 60-90 days; knobs CLIMB=slow/hook, REWARDS=286, --profiles roblox, --values) | ECON/runs/sim.py | in use; its old 'normal player' 1.5 h/day was 5x the real median (292) | 284, 291, 292 |
| MERGE-284 conflict map (15 agreed, 14 conflicts, 10 sim breaks, 10 bold ideas, one items scheme, one luck formula) | ECON/MERGE-284.md | basis of DECISIONS 'THE ECONOMY CALLS' (12 lines) | 284 |
| ECONOMY artifact (v1 03:26; v2 picture-first page 04:10: coin cards, 8x3 material grid with boss slider, 3 forge loops, luck ladder, 4 trading harbours, 10 idea cards, 4 sim charts, veto list) | slug 22dde20b-dbcb-481c-9c4d-b28439ac08b7, https://claude.ai/artifact/5JigFt4Hm1xuYp7h6sYEHk ; v 1797477955-23e1 then 1797480651-e5e9 | SHIPPED; not yet judged by him | 282, 288 |
| REWARDS-286 (exact daily week/month + 30-tier pass, quests, XP) + rewards-286.json | ECON/REWARDS-286.md, ECON/rewards-286.json | items + amounts IN USE (wired into daily + pass); its SLOW CLIMB SUPERSEDED (his 292) | 286, 291, 292 |
| PASS-APPEAL-288 (40 premium ideas, 10 hooks vs Roblox rules, 30-tier premium ladder; 12 drawn premium rewards) + pass-appeal-sheet.png | ECON/PASS-APPEAL-288.md, ECON/pass-appeal-sheet.png | CHECKED "strong"; merged into rewards | 288 |
| PACE-292 (the hook pace: each better chest guarantees one more rung; first chest DIAMOND, first boss DEEP-SEA by minute 6; CALAMITY 1 in 960 fight chests) | ECON/PACE-292.md ; sim.py CLIMB=hook | SHIPPED in both model.js (P3) | 292, 297 |
| LUCK FIX: lucky(h0, L) in reveal4v2/model.js and chest2/model.js (x2 = exactly x2; cap x25; top rung at most a coin flip) | FIGHTLAB/reveal4v2/model.js, FIGHTLAB/slice2/chest2/model.js | SHIPPED; tested (was x64 CALAMITY at x2) | 284, 287 |
| APL research: items/crafting and trading/economy | docs/research/2026-12-17-apl-items-crafting.md ; docs/research/2026-12-17-apl-trading-economy.md (+ older docs/research/2026-12-13-anime-pixel-legends.md) | done; used in 284 calls and 296 answer | 285, 296 |

### Brainstorms and artifacts
| what | path | status | entry |
|---|---|---|---|
| WHY THE INVENTED CONTENT WORKED (8 reasons) | docs/army/WHY-IT-WORKED.md ; docs/briefs/266-ROUND.md | done | 266 |
| Whole-game runs 0-4 (mine, journey, Roblox teardown, identity, people-bosses) | docs/atlas/brainstorms/BS-267-0-mine.md .. BS-267-4-human-bosses.md | done; fed the master brainstorm | 267, 269 |
| MASTER BRAINSTORM artifact (map of pages/modes, decisions, money-first questions Q1-Q8 + 11 more) | slug e7d9b871-dfa1-477d-9a87-bf9c94862f98, https://claude.ai/artifact/VdXw2yAc5teqjrUxuNcoew ; v1 1797474705-1d42, v2 1797475202-b381, v3 1797475611-4918 | SHIPPED; v1 decision list judged bad (275) | 274, 275, 276 |
| FIGHT WORKBENCH updates (tabs LEADERBOARDS, STORE, GUILD, SKILLS, BATTLE PASS, DAILY; then chest landing omen + DAILY A/B/C, PASS A/B/C) | workbench slug d62db656-ca52-4db9-9ff3-d0ab51e52745 ; v 1797476309-f5ed, 1797477072-c56a | SHIPPED (the old lab artifact; the game itself now lives in DREADTIDE) | 279, 281 |

### Bosses, skills, chest, grade
| what | path | status | entry |
|---|---|---|---|
| BOSS LAB round 266: GRANDMOTHER MORAY animated (+ LANTERN BURN green ghost-fire), stills OLD SNAPJAW, THE RED REGENT, OLD LANCE, THE TRENCH KNIGHT; WIRING.md (boss table + Bishop as sea-2 boss) | PAGES/trailer/bossdesign/ (ROUND266.md, WIRING.md, new4-on-deck.png, board-*.png) | CHECKED; Red Regent REJECTED (268) | 266, 268, 271 |
| OLD LANCE (narwhal) animated: thrust, charge, HORN BEAM (his idea), beam broken by a card, the tusk snaps | PAGES/trailer/bossdesign/ (LANCE.md, anim_lance.py, films) | CHECKED; his favourite of the four (268) | 268, 273 |
| BISHOP atlas + spriteboss.js + test page (WIRING steps 2-3) | PAGES/trailer/bossdesign/ (BISHOP-V2.md) | built, not wired into the game | 273 |
| PEOPLE-BOSSES: BALLAST, MOTHER GAFF, CAPTAIN MADREPORE, LADY MAN-O'-WAR | PAGES/trailer/bossdesign/humans/ (people4-on-deck.png) | CHECKED; sent to him, no verdict | 267, 272 |
| SKILLS2 lab: 12 skills (TRIPLE THRUST, GROG BOTTLE, CHAIN SHOT, TIDE SLAP, HAUL IN, POWDER TRAIL, CANNONBALL CAPTAIN, GONE FISHING, THIRD BELL, NARWHAL LANCE, MUTINY, KING'S RANSOM) + sheet + skills2-reel.mp4 | FIGHTLAB/skills2/ | CHECKED; in the skills page; not wired into the fight | 271, 276 |
| CHEST2 LANDING: BEATS.md audit, landing moments EPIC/LEGENDARY/MYTHICAL, the omen (teal flood for MYTHICAL, red omen + black sun for LEGENDARY), bigger old-weapon toss, equip payoff | FIGHTLAB/slice2/chest2/ (BEATS.md, chest2-omen-strip-mythical.png); docs/reviews/2026-12-17-chest2-baseline.md | SHIPPED (workbench 1797477072-c56a, then DREADTIDE); first omen was invisible (sent back 273) | 266, 273, 279, 281 |
| F-S TEMPER variants: Opus set (RARITY TIDE, COLOUR LADDER, THE FORGE, THE GAUGE, THE SALUTE) + Fable set (THE TIDE, TEST CUTS, ...) + the reel of all 9 moving | FIGHTLAB/temper-opus/, FIGHTLAB/temper-fable/, FIGHTLAB/temper-compare/fs-reel-9.mp4 | THE TIDE picked by him (278); the rest SUPERSEDED | 266, 276, 277, 278 |
| THE TIDE v3 (failed step climbs 33% of the BLADE, 'NOT THIS TIME', drains with a fizzle; D 5.7 s, S 15.6 s) + TIDE.play() module | FIGHTLAB/temper-fable/tide.js | SHIPPED into the armory reroll; to wire into chest2 | 278, 279 |

### Other
| what | path | status | entry |
|---|---|---|---|
| YouTube channel art: pfp 800x800 (Kraken icon L2) + banner 2560x1440 (L2 logo in the safe area) | docs/videos/youtube/youtube-pfp-800.png, youtube-banner-2560x1440.png | delivered in his private post-pack channel | 283 |
| Skills choppy proof (zoom picture with grid numbers) | docs/reviews/2026-12-17-skills-choppy.png | evidence for 286 | 286 |
| banned.py + banned.json (gate: fails any file naming a rejected idea without a 'rejected' marker) | tools/briefs/banned.py, banned.json | in use before every brief (his 272) | 272 |
