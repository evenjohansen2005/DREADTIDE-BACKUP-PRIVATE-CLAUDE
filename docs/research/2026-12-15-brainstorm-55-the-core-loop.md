# Brainstorm 55: THE CORE LOOP, the whole game, loot, levels and crew (Opus 5.5, 2026-12-15, entries 146-150)
His words: "A GOOD CORE-LOOP, if a game doesnt have a good/great core-loop the game dies out" (146); "its just the most INSANELY important thing of a game ever, it must be liked" (147).
Inputs (all read before writing): 5 research notes + the report (docs/research_notes/Roblox loot leveling and crew loops/, docs/reports/Roblox loot leveling and crew loops.md), tools/loot-sim.js runs (below), DOPAMINE.md, HIS-TASTE.md, brainstorms 12, 42, 46, 48, 50, 54, DISLIKES. Facts from research carry the research file's tags; everything else is MINE.

## 0. The problem in one line
Today the game has a good 30-second layer (a fight worth watching) and NO 5-minute layer: nothing you earn changes anything. He said it on 14 Dec about the old fight page: "I don't know what kind of progress there is" (70). Still true tonight.

## 1. What makes a core loop LIKED (from the research, in our words)
1. Something you WANT next, visible before you have it (the index, the "1 in X", the item another player shows).
2. An honest UNCERTAIN moment on the way (the reveal: the cue carries the dopamine; Schultz, solid).
3. A CHOICE (equip, forge, swap crew, spend now or save).
4. A CHANGE you can SEE in the next minute (this is our edge: our weapons change the fight, the reference game's gear is a number).
5. A WALL that says what beats it (the defeat screen names the cheapest fix; research: leveling notes).
6. A reason to COME BACK that is not a chore (offline pay capped at ~12 h in the big idle games; a shared server moment).
7. SOMEONE TO SHOW (server announcements by rarity, Exists counts, serials; Sol's RNG and PS99 research).
Rule from the science: never pay the same way twice; moderate feedback beats none and beats extreme (Kao 2024, moderate).

## 2. Three complete loop variants (built far apart so they cannot be confused)
### VARIANT 1: THE PLUNDER LOOP (loot-led; my lean)
- 30 s: the fight; enemies sometimes drop what they hold (the gunner's pistol); a parrot snatches a glint, tap it.
- 5 min: the BOSS CHEST: an honest climbing reveal; the weapon goes into the captain's hand and the next wave looks different (new card move, new death).
- Session: equip, forge duplicates into the type you want, push the wave record; the ghost ship appears once in a while (FIGHT or SAIL ON).
- Day: offline pay from your best wave (capped 12 h); the forge; STORY seas give guaranteed first-clear chests and a new crew mate.
- Week: the Sea King raid (server-wide; loot rains from the burst monster); boss-rush sets.
- Season: new weapons whose serials start again at #1; a "New Voyage" rebirth for those who want a reset (optional).
- Fits his words: 136 (weapons tied to skills and deaths), 146 (chest + dopamine), 68 (serials). Risk: needs many weapons (we have 36 m4 + 14 maker weapons; enough for launch).

### VARIANT 2: THE CREW LOOP (people-led)
- 30 s: the fight; each crew mate's job is visible (the cook heals, the gunner shoots the rigging).
- 5 min: a boss can drop a CREW BOTTLE: a note from a sailor who wants to join; story seas recruit named mates.
- Session: assign mates to the ship's jobs (a benched mate still works: cook, shipwright, lookout = idle income and luck), level the SHIP (shared level set by the 5th-best mate, AFK Arena's Resonating Crystal idea: swapping never wastes levels).
- Day/week: bonds between mates who sail together unlock combined moves.
- Fits: answers "I don't really understand what the crew does or how I use them" (70). Risk: crew art is the hardest art we have (his rejection of the old crew models, DISLIKES 12-12), and a crew-collection game drifts toward gacha heroes (the reference game's main loop).

### VARIANT 3: THE VOYAGE LOOP (Roblox-simulator style, rebirth-led)
- 30 s: the fight; gold numbers climb fast.
- 5 min: upgrades bought with gold (cannon, sails, crew pay) with visible stages (wood, iron, gold).
- Session: sail as far as you can; when it slows, NEW VOYAGE (rebirth): everything resets except INFAMY (square-root payout, ~3-4x the gold to double it; research: leveling notes), crew, gear, collection; each voyage starts faster.
- Day: beat your record voyage; layered prestige after 3-5 voyages (LEGEND).
- Fits: Roblox players know rebirths; AFK-friendly. Risk: "number goes up" goes flat (DOPAMINE.md law 5), and it does little for his weapons and art.

### SCORECARD (1-5, MINE, judged against section 1)
| | want next | honest uncertainty | choice | visible change | wall says fix | come back | show off | uses what we have | total |
|---|---|---|---|---|---|---|---|---|---|
| 1 PLUNDER | 5 | 5 | 4 | 5 | 3 | 4 | 5 | 5 | 36 |
| 2 CREW | 4 | 3 | 5 | 4 | 3 | 4 | 3 | 2 | 28 |
| 3 VOYAGE | 3 | 2 | 3 | 2 | 4 | 5 | 2 | 3 | 24 |
MY PICK: PLUNDER as the spine, with the CREW loop's two best parts (ship jobs for benched mates; a shared ship level) and the VOYAGE loop's offline pay + optional rebirth later. One spine, two borrowed organs, not three loops at once.

## 3. LOOT ROLLING (proposal; numbers from tools/loot-sim.js variant D, placeholders)
- ONE LADDER: COMMON, UNCOMMON, RARE, EPIC, LEGENDARY, MYTHICAL, CALAMITY (research: 5 familiar names + 1-2 own tiers is the norm; CALAMITY is ours).
- PER COPY: a GRADE D, C, B, A, S (+ X for a perfect roll), a SERIAL from EPIC up (#3158), a FINISH (variant) with a fixed chance and a fixed, readable bonus (research: PS99 golden/rainbow, Grow a Garden mutations: fixed multipliers players can learn). Three finishes at launch, e.g. GILDED (1 in 50), STORM (1 in 500), ABYSS (1 in 5,000).
- SOURCES and PACE (simulated, 200 h careers, live fight pace ~9 kills/min, a boss every ~1.7 min): enemies drop what they hold (common/uncommon), elites (rare), the BOSS CHEST (rare to calamity, pity LEGENDARY within 60 chests), the GHOST SHIP (0.5% per wave; legendary+). Result: an EPIC+ moment every ~2.8 min (median), worst 10% dry spell ~9 min; first LEGENDARY ~23 min; first MYTHICAL ~2.8 h; first CALAMITY ~64 h median, 72% within 200 h.
- FINDING from the simulator (new tonight): at today's pace EVERY table floods (variant B gave a CALAMITY in ~5 h): the boss comes every 1.7 min, so the chest's top tiers must be steep, or bosses rarer, or chests not every boss. This is a decision with numbers behind it, not taste.
- HARDER CONTENT RAISES THE FLOOR, NOT THE JACKPOT (the reference game's raids: Legendary 24.9% -> 99.7%, Secret only 0.01% -> 0.03%).
- SHOW "1 in X" and a visible pity counter (~1.5x the expected tries, the research's industry norm); never a fake near miss.
- ANNOUNCE by rarity: MYTHICAL to the server; CALAMITY to every server (Sol's RNG announces beyond ~1 in 100M).
- MONEY: earned chests need no odds disclosure; anything random bought with Robux (incl. re-roll tokens) must show odds summing to 100%, no empty outcome, luck in numbers, and an alternative for restricted players (UK, Australia, Brazil; Roblox rules, tightened 26 May 2026). His line "We sell re-rolls, we sell everything basically" (13) is possible, but only with that checklist. Safest money: speed, slots, cosmetics, luck shown in numbers, known items.

## 4. LEVELING (proposal)
- CAPTAIN LEVEL = the account level: fast early, slower later (a polynomial curve; RuneScape-style exponentials make the last levels absurd). Each level unlocks or shows something (a slot, a mode, a crew job), never only "+2%".
- WEAPON MASTERY: a weapon levels by its own kills (brainstorm 42) and evolves its clip in 3 steps: the reward is earned by using it.
- SHIP LEVEL (shared, borrowed from the crew loop): set by the 5th-best crew mate, so new mates start useful.
- WALLS: the defeat screen names the cheapest way past (the reference game says "AWAKEN, SUMMON OR EQUIP GEAR TO GET STRONGER"; ours would point at the forge, a crew job, or the story sea that drops what you lack).
- REBIRTH (later, optional): NEW VOYAGE resets the endless sea run only; never crew, gear, collection or purchases; square-root payout shown ON the button before pressing.
- OFFLINE: pay from your best wave, capped at 12 h (the common idle cap).

## 5. THE CREW (proposal)
- Crew are NAMED PEOPLE of our own (no existing anime characters). They JOIN in story scenes (one mate per sea; brainstorm 46), not from a gacha.
- No duplicates of people: they grow by BONDS (sailing together) and by their SHIP JOB level.
- SHIP JOBS: every mate has a job that keeps working on the bench (cook = healing on deck and offline food buffs; lookout = ghost-ship chance; shipwright = forge discount; gunner = cannon in fights). Benched never means useless (research: Suikoden's recruits add castle functions; AFK Arena's crystal).
- REPLACING: new mates add roles sideways, never a stronger copy of an old one; no content needs the newest mate.

## 6. THE WHOLE GAME: every mode and what it PAYS (so each mode has its own reason)
| mode | what it pays (and NOT the others) | fit check: fits? looks good? makes sense? players like? |
|---|---|---|
| ENDLESS (today's fight) | the BOSS CHEST stream, the wave record, offline pay, the ghost ship | yes, it is the spine; the chest moment must be great or nothing is |
| STORY (first after endless) | GUARANTEED first-clear chests (a chosen type), a NEW CREW MATE per sea, the next place | yes: answers "I don't really understand what the crew does or how I use them" (70); looks good only if scenes are short and pictured, never text |
| HORDE ("TONS of tiny ones", 102) | SCRAP in bulk for the forge (the guaranteed path) | yes: a mode that pays the slow path keeps the forge alive; players like mass kills |
| BOSS RUSH | boss SETS (items that belong to one boss; a set bonus) | yes; cheap to build from bosses we already have |
| SEA KING RAID (server) | raid-only weapons and auras; loot rains from the burst monster (the Maw) | yes: his favourite art becomes the week's event; must not need the newest gear to enter |
| DUELS (last) | rank and cosmetics, never power | later, only after trading rules exist |
| FISHING (frozen, approved) | PEARLS for weapon inserts; rare crates; the raid summon | yes: ties his approved page into the fight without touching it |
| ROLL PAGE (its own page, 105) | STYLE, FRUIT and ULTIMATE skills (the weapon card comes from GEAR) | yes: two sources, two kinds of power: gear from play, skills from rolls |
| HALL | nothing: it is where you SHOW (serials, records, titles) | yes: the show-off needs a stage |

## 7. FIT CHECK on the main pieces (MINE)
- BOSS CHEST every boss: fits; looks good only if the reveal is the best moment of the hour (brief 089 builds 3 styles); makes sense at sea; players like it IF the top tiers stay rare (simulator). Risk: 36 chests an hour is a lot: the COMMON chest must be very short (0.8 s) or skipped into the bag.
- ENEMIES DROP WHAT THEY HOLD: fits (logic he asked for: "why from a stone?"); looks good if the dropped weapon is the one the enemy swung; risk: the m1 enemies' weapons must exist as items.
- GHOST SHIP: fits; looks great (a sail on the horizon, the screen darkens); players love a rare event they can choose; risk: none big.
- GRADES + SERIALS: fits his #3158 (136); players brag about the number itself (research); risk: serials need a global counter (Roblox DataStore), never reset.
- FINISHES: fits (cheap art: palettes on the same drawing); players chase them (PS99, Grow a Garden); risk: too many finishes dilute: three at launch.
- SHIP JOBS: fits pirates perfectly; looks good only if each job is SEEN (the cook's pot on deck); risk: crew art.
- NEW VOYAGE rebirth: fits Roblox; risk: a reset that feels like a loss; optional and later.

## 8. QUESTIONS HE HAS NOT ASKED (each needs his call or a test)
1. When you LOSE a run, do you keep what you found? (my lean: yes, always; he said the game must not punish AFK players)
2. Do weapons come ONLY from play, or also from the roll page? (my lean: weapons from play, skills from rolls)
3. Sell random things for Robux at all? ("We sell re-rolls, we sell everything basically", 13; the rules allow it with a checklist; restricted players need another way)
4. Is TRADING in at launch? (research: trading drives value AND scams; Grow a Garden switched gifting off)
5. What does AFK earn compared with playing actively? (his player: "like 17, very smart, and on PC going afk on it all day and night to be competetive and spends some robux", 13) My lean: AFK earns the steady stream; active play earns the moments (taps, the ghost ship choice, the open window).
6. How many weapons at launch, and how often new ones? (serials restart at #1 for each new weapon: the gift to new players)
7. What is the END of the game for a top player? (my lean: CALAMITY hunting, raid ranks, serial and grade ranks, the hall)
8. Is the captain one fixed hero or does the player change heroes? (today: one captain + crew; the reference game: 4 swappable heroes)
9. Can friends play on ONE ship (co-op), or only meet in the hall and the raid?
10. Does the boss chest come every boss, or only every sea's last boss (fewer, bigger moments)? The simulator says the pace decides the odds either way.

## 9. What I am unsure about (honest)
- Whether a chest every 1.7 minutes feels like a reward or like noise; only playing it tells.
- The simulator counts items, not feelings; the reveal's quality decides more than the odds.
- Crew art: the variant I like least on paper (crew) answers his oldest complaint best.

## 10. The next build (one, chosen)
THE PLUNDER SLICE: on the fight page behind a switch, the boss drops a chest -> the chosen reveal (from brief 089's three) -> the weapon goes into the captain's hand (086 already wears m4 weapons) -> the next wave looks different; enemies drop what they hold; a grade + serial stamp; a tiny bag. Then rate the loop by playing it, by the simulator, and by his play.
