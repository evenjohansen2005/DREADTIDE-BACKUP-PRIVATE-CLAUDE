# OUR PAGES: every page we have, where it lives, what the owner said (brief 060, 2026-12-15)

Made because of owner entry 87: "No pages were made tonight, you just put EVERYTHING on the fight page, when we already have our own upgrade page etc, is this because you forgot about them overnight?"
**Read this before building anything that buys, rolls, hires or rewards.** Nothing in a page file was changed for this audit.

- Pictures: `docs/our-pages/<name>-desk.png` (1600 x 900) and `<name>-phone.png` (844 x 390), one pair per page below. Contact sheet: `docs/our-pages/ALL.png`. Published game with the MORE map open: `docs/our-pages/published-host-more-map-desk.png`.
- How it was made: Playwright + Chromium, each page opened fresh, 3.5 s wait, screenshot; page errors = `pageerror` + console errors + failed requests. Published pages were opened from the bundle copy (port 8766), unpublished ones from `docs/redesign/v3` (port 8765). Scripts: `shoot.js`, `host.js`, `sheet.js` in the session scratchpad (not kept). To repeat: open each URL below at both sizes.
- **Page errors on load: 0 on all 20 pages at both sizes.** (Untouched load only. No buttons were pressed.)

## 1. How the published game is wired (bundle `index.html` = `fxkit/pages/bundle/host-index.html`, identical)
- The host shows a 1280 x 720 iframe that opens **UPGRADES first**. It also has a music button and volume sliders.
- Dock (shell.js, on every page): **HOME, FIGHT, JOBS, REROLLS, TRAIN, MORE**. Only **FIGHT** goes anywhere (to the fight page that was rejected in entry 70). HOME, JOBS, REROLLS and TRAIN show the "COMING" sign.
- MORE opens a map of 18 tiles. **Open:** FIGHT, FISHING, UPGRADES, DAILY, SETTINGS (a pop-up) and LAB (in the header). **COMING:** HOME, JOBS, REROLLS, TRAIN, GEAR, SKILLS, CREW, GEAR SHOP, RANKINGS, BATTLE PASS, TREASURY. **Locked:** DUNGEON (3/6 bosses), REBIRTH (lv 12/30). Routes come from `SHELL.routes` in `pages/shared/shell.js` line 188.
- So a player can reach Fishing, Upgrades and Daily only through MORE, never from the dock.

## 2. Shared state (`pages/shared/state.js` -> `window.PLAYER`; shell.js saves it in sessionStorage `shellPlayer` between pages)
Fields: name, level, beli, gems, pearls, rebirths, bossesBeaten, gear{}, look{}, rolls{bloodline,fruit,style,weapon}, daily{streak,total,last,tasks[5],playMin...}, upgrades{<real upgrade name>: level}, shipFlag, flagChanges.
| page | reads | writes |
|---|---|---|
| Upgrades | beli, upgrades, bossesBeaten, shipFlag | beli, upgrades, shipFlag, flagChanges (localStorage `up_seen` only for its first-visit hint) |
| Daily | beli, gems, pearls, rolls, daily | beli, gems, pearls, rolls, daily |
| Fight r3 | beli, gear, look, name | beli |
| Fishing | look, gear (to draw the hero) | **nothing shared**: Beli, pearls, bait, bag and rods live in its own `S` state. Fishing coins do NOT reach the shell counters. |
| LAB toys | look/gear for the hero (people.js) | nothing shared (each toy has its own coins) |

## 3. Every page
Status means the owner's own words, with the OWNER-LOG entry number. "Never shown" = he never saw it. Nothing is marked "frozen" anywhere in the logs.

| # | page (picture name) | file | what it is for | what a player can press | in the published game? | owner status |
|---|---|---|---|---|---|---|
| 1 | FISHING (`fishing`) | `fxkit/sea/out/index.html?full=1` | the pier, cast into the deep, catch fish for Beli and pearls | CAST, AUTO (try free), BAG (keep/sell, the cat eats), LOG (49 fish), QUESTS board, BAIT store, ROD rack (upgrades pop-up), pearl and sky shops, chests, dock | yes, MORE map | **APPROVED**, entry 58: "otherwise I think fishing is pretty good, and we go all in on the other pages"; entry 61: "Fishing ive already seen" |
| 2 | UPGRADES (`upgrades`) | `pages/upgrades/index.html` | the dry dock: 33 ship parts, each a real upgrade (FIGHT / MONEY / SKILL tabs). Includes GUN DECK, DECK GUNS, CREW BUNKS (crew slots), CARGO HOLD, FIGUREHEAD (bounty), signal flags (extra move slots) | tap a part on the ship, tabs, UPGRADE, BUY n LEVELS, NEXT hint, flag choice, dock | yes, **first page shown**; MORE map | **NOT APPROVED**, entry 61: "it can be improved and polished alot ... its really confusing". Round 3 published after that (v 1797268313-450f) and **never judged** by him |
| 3 | DAILY (`daily`) | `pages/daily/index.html` | 30-day gift road: streak, Beli and rerolls per day, week chest, 30-day chest, five daily tasks, playtime gifts | TAP TO OPEN today's gift, tasks (GO to a page), playtime tiers, dock | yes, MORE map | **NOT APPROVED**, entry 61: "its also REALLY hard to understand whats happening". Round 3 never judged |
| 4 | FIGHT round 3 "Wanted Deck" (`fight`) | `pages/fight/index.html` | dock fight: hero + crew QUILL / ORO / HALE vs waves, STYLE/STYLE/FRUIT/WEAPON skills, CAPTAIN'S CALL, hold/port/bounty, weapon serial #312 | skill buttons, crew cards, CAPTAIN'S CALL, dock | yes, **the only dock tab that opens** | **REJECTED**, entry 70: too much text, crew unclear, skills odd, slow, punishing |
| 5 | LAB hub (`lab`) | `pages/lab/index.html` | eight toy tiles, "not the game yet" | TRY on each tile, dock | yes, MORE map header | no verdict on the hub |
| 6 | FIGHT v4 (`lab-fight-v4`) | `lab/stagings/v4/` -> `fight/lab/v4/` | cut-open ship: rooms BUNKS, GALLEY, BRIG, GUNS, HOLD; HIRE/UPGRADE; skills; Sea King; chest roll -> skill swap; seas 1-3 | barrel, HIRE, rooms, PUNCH/SLASH/FRUIT/ULT, DODGE/JUMP, chest, KEEP MINE, SAIL ON, VIEW, goal chart, LAB, RESTART | yes, LAB tile 1 | **REJECTED**, entry 86: "Dude fight V4 is horrible, why is there so much on screen like bunks, galley, brig, guns" |
| 7 | SWARM: BEST OF (`lab-swarm-best-of`) | `lab/swarmbest/` | the judged best swarm skills, played live | BACK, ~60 skill buttons in rows BLADES / BODY / ELEMENT / STRANGE / BEAST | yes, LAB tile 2 | **"the best you produced so far ... a better fighting screen"** (entry 86). Also: "needs a revamp in the way it fights" |
| 8 | FIGHT: DECK (`lab-fight-deck`) | `lab/stagings/deck/` | deck fight with a loot fountain | skill icons, LAB, RESTART | yes, LAB tile 3 | never judged (entry 81 was about SAIL, and the deck was his own idea there) |
| 9 | DOJO (`lab-dojo`) | `fight/lab/dojo/` | 12 skills, 2 mythicals and a master skill on loop | skill list, speed, ALL, FIRST LAB, OLD WAY, category filters | yes, LAB tile 4 | never judged by him |
| 10 | BUY AUTO? (`lab-buy-auto`) | `lab/buttons3/final/` | five ways to sell AUTO FISH | 1-5 variants, S/M/L, RESTART | yes, LAB tile 5 | never judged. The round before it (the button lab) was **REJECTED** in entry 75: "THE BUTTON LAB IS SO BAD, I WOULD NEVER CLICK THOSE" |
| 11 | SEA 1 (`lab-sea1`) | `fight/lab/seatoy/` | a minute of fighting at sea | A / B / C variants, skills | yes, LAB tile 6 | never judged; later superseded (entry 81 rejects SAIL-type sea fights for regular fights) |
| 12 | THE ROLL (`lab-the-roll`) | `rerolls/lab/toy/` | how a reroll should feel (ceremony, serial #) | ROLL | yes, LAB tile 7 | waits for his verdict (BOARD A3) |
| 13 | SKILL FEEL (`lab-skill-feel`) | `fight/lab/animlab/` | how a hit should feel (Tide Breaker) | 1-6, 4s, old way | yes, LAB tile 8 | **LOVED**, entry 74: "I love the LAB toys animatons, they are genuinely incredible ... the Tidebreaker (nr 4) was the most memorable one" |
| 14 | HOME hall concepts (`home-hall-concepts`) | `pages/home/lab/index.html` | ten concept stills for the walkable hall he proposed (entry 59) | none (a sheet) | no | his idea (entry 59: "can only be made AFTER equipment, and like avatar is made"). Concepts sent in chat; no verdict |
| 15 | SKILLS toy (`skills-toy`) | `pages/skills/lab/toy/` | skill slots, mastery levels, locked master slot | skill slots, dock | no | **never shown** (failed my own gate: levels look alike, BOARD K2) |
| 16 | DUNGEON toy (`dungeon-toy`) | `pages/dungeon/lab/toy/` | three concepts: stair brawl, whirlpool, falling shaft; gold-window taps | 1/2/3, A/B/C, P1/P2 | no | **never shown** ("kept for later") |
| 17 | THE LINE deep proto (`line-deep-proto`) | `pages/line/lab/deep/_proto.html` | brainstorm 20: monsters come up the fishing line | none | no | **idea REJECTED**, entry 78 (fishing is not the core loop) |
| 18 | THE LINE ship probe (`line-ship-probe`) | `pages/line/lab/ship/probe.html` | test harness only: a blank canvas until a script drives it (the screenshot is black) | none | no | as 17 |
| 19 | SHELL demo (`shell-demo`) | `pages/shared/shell-demo/` | the top strip and dock every page lives in | +BELI, +GEMS, +PEARLS, SPEND, LEVEL UP, BEAT A BOSS, badges, CLAIM DAILY, dock | its shell.js runs on every live page | he asked for it (entry 61: "you also dont have the navigation thing at the bottom"); no verdict on the demo |
| 20 | AVATAR BUILDER (`avatar-builder`) | `pages/shared/builder/` | the dressing room: one hero, look options, gear slots, poses, bosses | RACE, STYLE, RANDOM GEAR, FINISH, poses, HAT/COAT/BOOTS/TRINKET/WEAPON/FRUIT AURA, hair/skin/face/colours, PREV/NEXT FOE, PHASE 2 | no (people.js from it draws the hero on the live pages) | entry 61: "find one basic one that you use, and we add some sort of customization"; no verdict on the page itself |

**Folders without a page:** `gear/` has only concept stills (`gear/lab/concepts/`, eight PNGs). There is no new-style Gear page. The old painted Gear v3 board (Dec 10, `NOTES.md` "READ THIS FIRST") was never judged, and entry 53 says the old-style "never rebuild" rules no longer hold. `rerolls/`, `skills/`, `dungeon/`, `home/` and `line/` have toys only. `bundle/` is the build script. Not screenshotted, since they are experiments rather than pages: 54 HTML files under `fight/lab/` (stagings, swarm lanes, art, core toys), 13 under `lab/` (buttons, icons) and 8 under `shared/lab/` (four avatar-builder designs).

## 4. Where does each thing live today, and what FIGHT v4 copied onto the fight screen
| thing | page that owns it today | what rejected FIGHT v4 put on the fight screen instead |
|---|---|---|
| coins (Beli) and what they buy | Upgrades (33 ship parts). Daily pays Beli. Fishing has its **own** Beli (not shared). Shell shows beli/gems/pearls | its own coin counter; coins buy room jobs during the fight (GUNS 20, GALLEY 60, BUNKS 140 and levels II/III) |
| upgrades | **Upgrades**: GUN DECK (+damage), DECK GUNS, GREAT CANNON, CREW BUNKS (crew slots), CARGO HOLD (job Beli), FIGUREHEAD/DRAGON TAIL (bounty), SIGNAL FLAGS (move slots); Fishing rod rack | **GUNS** room (cannon fires) = Upgrades' GUN DECK / DECK GUNS; **HOLD** gold pile = CARGO HOLD; **BUNKS** = CREW BUNKS; **GALLEY** heals (no Upgrades part, close to HULL/health); the **UPGRADE** button and room levels II/III = the Upgrades page's job |
| skills / fruits and rerolls | Rerolls page = "COMING" (toy THE ROLL in the LAB); Skills page = "COMING" (skills toy never shown); Daily hands out rerolls; Fight r3 shows STYLE/FRUIT/WEAPON slots; DOJO, SKILL FEEL, SWARM: BEST OF hold the skill clips | **chest roll -> new skill** (Sky Tear reveal) = the Rerolls job; **skill swap / KEEP MINE** = the Skills page's job (choosing which moves you take) |
| weapons / gear | **no page**: Gear and Gear Shop are "COMING". Avatar builder (unpublished) has the gear slots. Fight r3 shows "GILDED CUTLASS #312" | none (v4 has no gear) |
| crew | Crew page = "COMING"; Fight r3 has QUILL / ORO / HALE; Upgrades' CREW BUNKS gives crew slots | **HIRE** button + BUNKS crewmates (gunner, cook, swordsman) = the Crew page's job |
| bosses | Fight (r3 had a boss at the next port); Dungeon toy (never shown); Upgrades shows "BEAT n" locks | **BRIG**: beaten captains sit in the brig and pay bounty each voyage (bounty income belongs to Upgrades' FIGUREHEAD/bounty parts and to Jobs); the Sea Kings (Lantern Maw, Horned Deep) |
| daily rewards | **Daily** (day 1-30 road, week chest, five tasks, playtime) | the post-voyage chest and the "YOU ARE STRONGER" summary (a reward screen on the fight) |
| fishing | **Fishing** (approved) | none |

**The three biggest duplications:**
1. The **GUNS / HOLD / BUNKS rooms with HIRE / UPGRADE** rebuilt the Upgrades page, which already has GUN DECK, DECK GUNS, CARGO HOLD and CREW BUNKS as ship parts on a ship you tap.
2. The **chest roll -> new skill** rebuilt the Rerolls page (its THE ROLL toy already sits in the LAB).
3. The **skill swap (KEEP MINE / tap a button to replace)** is the Skills page's choice. BUNKS/HIRE crewmates are the Crew page's job too.

## 5. Gaps: swarm material with no page to live on (`docs/reviews/2026-12-14-swarm-judges.md`)
| swarm lane (judged TOP) | page it needs | state of that page |
|---|---|---|
| s1-s6 skills (Lantern Snuff, Keel Breaker, Moonwell, Smoke Fan, Skyfire Salute, ...) | Skills (equip) + Rerolls (get) | both "COMING"; skills only live in LAB toys and on rejected v4 |
| m4 weapons (Aurora Glaive, The Mainmast, Comet Flail) | Gear / Gear Shop / Rerolls (weapon roll) | **no page at all** |
| m3 hero looks (Mirrorscale Mail, Sky Firework; Robux looks) | Gear / Treasury / Home hall | no Gear page; avatar builder not published; Treasury "COMING" |
| m5 crew | Crew | "COMING", no file |
| m2 bosses (Old Beacon, The Hoard, Baron Hourglass) | Fight + Dungeon | fight rejected twice; dungeon toy never shown |
| m1 enemies | Fight / Dungeon | as above (only Powder Monkey and Boiler Golem were used, in rejected v4) |
| m6 rewards (Sky Tear, The World Flips, Heartbeat) | Daily chests, Rerolls reveal, fight drops | Daily exists but uses none of them; Sky Tear only on rejected v4 |
