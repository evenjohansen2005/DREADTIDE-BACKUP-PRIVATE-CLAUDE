# REWARDS-286: the exact rewards of the DAILY and the BATTLE PASS

Written 2026-12-17 by a helper (Opus 5.5) for brief 286. No page was edited, nothing was published, no web search.
His words: "plan out the exact rewards for the daily and battlepass ... idk if WEAPONS are supposed to get from daily rewards like "legendary guaranteed"?" (286); "the daily chests/rewards DONT GIVE U WEAPONS AT ALL. Why would they??" (287); "Pass gives no weapons, we can give out some certain skills etc right, and skins, effects possibly, luck potions, gems, coins x hourly gain and so on ... make it APPEALING for them to buy it" (288); "They love HIGH numbers" (184); "We have to monetize ALOT." (275).
Binding: DECISIONS "THE ECONOMY CALLS" (03:53) and "WEAPONS COME ONLY FROM FIGHTING" (04:04). Premium names and order: PASS-APPEAL-288.md section 3 (the planner's call); amounts here are mine.
Labels: [SIM] printed by `runs/sim.py` (section G). [CAT] STORE-CATALOGUE. [MODEL] model.js tables. [GUESS] mine. Every number is a knob; the tables live in `rewards-286.json`.

---

## A. THE ANSWER TO HIS QUESTION
No. The daily and the pass never give a weapon or a weapon chest: weapons drop only from boss chests in the fight (his 287).
The daily and the pass give what you carry INTO the fight: luck potions, rerolls, gems, hours of your gain, black pearls, skills and looks.
That only works if rarity is slow. In v1 a normal free player had a LEGENDARY on day 1 and a MYTHICAL on day 3 [SIM], so luck was worth nothing.
With the slow climb (section 0) his first LEGENDARY comes on day 4 and his first MYTHICAL on day 14-18 [SIM].
So the RUBY's LUCK x5 for 30 minutes (day 7) lifts his chance of a LEGENDARY in that half hour from 4% to 20% [SIM rates]. That makes it an event.

---

## 0. THE SLOW CLIMB (the one setting, `--knob CLIMB=slow`)
**Which knob:** lower step chances, not fewer chests. Fewer chests slows every rung the same way: CALAMITY would move to years, the chest every 100 s would go, and iron and material would be cut with it. The slow setting changes only how high a FIGHT chest climbs:
1. **The keyed chests drop less often in fights:** RUBY 1 in 1,000 chests (was 1 in 33), DEEP-SEA 1 in 4,000 (was 1 in 111), KRAKEN'S 1 in 20,000 (was 1 in 1,000). GOLD 1 in 10, DIAMOND 1 in 50. Their insides are unchanged, so the catalogue's key odds stay true [MODEL].
2. **The everyday chests (REGULAR, GOLD, DIAMOND) are harder to start:** their EPIC->LEGENDARY step is x0.32.
3. **Once past LEGENDARY they climb on more often:** LEGENDARY->MYTHICAL 20%, MYTHICAL->CALAMITY 30% (were 9.5-16% and 0.5-4.8%). That keeps CALAMITY as rare as DECISIONS 11 says.

| per fight chest | v1 [MODEL] | slow [GUESS, knob] |
|---|---|---|
| LEGENDARY or better | 1 in 29 | **1 in 396** |
| MYTHICAL or better | 1 in 164 | **1 in 1,902** |
| CALAMITY | 1 in 7,878 | **1 in 7,958** (unchanged) |

**Median first day [SIM]** (150 players, 150 days, two seeds; base = the decided AFK 15% and R6's tuned set; a normal free player opens about 82 chests a day):

| | casual | NORMAL | grinder | payer $30 | whale |
|---|---|---|---|---|---|
| v1, LEGENDARY / MYTHICAL / CALAMITY | 2 / 4 / 144 | **1 / 3 / 57-70** | 1 / 2 / 30 | 1 / 2 / 37 | 1 / 2 / 32 |
| slow, fights only | 10 / 46 / 151+ | **4 / 18 / 62-76** | 3 / 11 / 36 | 4 / 14 / 45 | 3 / 11 / 43 |
| slow + this daily and pass | 7-8 / 27-28 / 114-122 | **4 / 14-18 / 54-57** | 2-3 / 7-9 / 30 | 3-4 / 10-11 / 28-39 | 2-3 / 8-9 / 30-33 |

Read: LEGENDARY is a day-4 moment and MYTHICAL a two-week moment for the normal free player (target 3-5 and 14-21). CALAMITY stays about 1 in 8,000 chests. The daily and pass luck brings his first MYTHICAL a few days sooner and his first CALAMITY about two weeks sooner. For a casual player it saves about 18 days on the MYTHICAL, which is the retention the daily is for.

---

## B. THE DAILY

### The hoards (one line per chest; the chest names and haul art stay; it is treasure, never a weapon)
| Chest | Its hoard (fixed) | min |
|---|---|---|
| REGULAR | 2 HOURS OF YOUR GAIN | 18 |
| GOLD | 8 HOURS OF YOUR GAIN (a whole night in one chest) | 72 |
| DIAMOND | 1 GRADE REROLL + 1 LOCK | 85 |
| RUBY | LUCK x5 FOR 30 MIN + 1 CREW REROLL | 170 |
| DEEP-SEA | 1 BLACK PEARL + 2 FRUIT REROLLS + 4 HOURS OF YOUR GAIN | 171 |
| KRAKEN'S | THE KRAKEN'S HOUR: LUCK x10 FOR 60 MIN + 2 BLACK PEARLS + 3 CREW REROLLS + 1 SURE HAMMER + 12 HOURS OF YOUR GAIN | 998 |
The card's line says TREASURE and lists the hoard. No "OR BETTER INSIDE" and no "OPEN IT ON THE FIGHT PAGE" (DECISIONS 04:04).

### The week (each claim moves one day on)
| Day | Prize | Gems week 1 / 2 / 3+ | min week 1 / week 3+ |
|---|---|---|---|
| 1 | REGULAR CHEST | 5 / 10 / 15 | 20 / 26 |
| 2 | LUCK (the golden fish): LUCK x2 FOR 15 MIN | 5 / 10 / 15 | 18 / 22 |
| 3 | GOLD CHEST | 10 / 15 / 20 | 77 / 82 |
| 4 | LUCK x2 FOR 30 MIN | 10 / 15 / 20 | 35 / 40 |
| 5 | DIAMOND CHEST | 10 / 15 / 20 | 90 / 95 |
| 6 | LUCK x3 FOR 30 MIN | 10 / 15 / 20 | 65 / 70 |
| 7 | **RUBY CHEST** (week prize; from week 3 also 1 SURE HAMMER) | 30 / 40 / 50 | **185 / 275** |
| | week total | 80 / 110 / 140 gems | 490 min (8.2 h) / 610 min (10.2 h) |

**Weeks 2-4:** the same seven prizes. Only the gems grow (80, 110, 140 a week) and from week 3 the RUBY also holds a SURE HAMMER. "Week" means the ROAD week (claims 1-7, 8-14, 15 on), which never goes back. From the second month on, every week is the week-3 size.

### The month (the road: claims ever, never reset)
| Claim | Second haul after the day's own prize | min |
|---|---|---|
| 15 | **DEEP-SEA CHEST** + 50 GEMS | +196 |
| 30 | **KRAKEN'S CHEST** + 100 GEMS: THE KRAKEN'S HOUR | +1,048 |
After claim 30 the road starts again at 1.
THE KRAKEN'S HOUR in the fight [SIM rates]: about 36 chests at LUCK x10. The chance of at least one LEGENDARY goes from 9% to 60%, MYTHICAL from 2% to 17%, CALAMITY from 0.5% to 4.4%. It is the month's event.

### The streak rule (the page's rule, made exact)
- Each claim moves the week one day on. One SAVE a week (refilled Monday 00:00 UTC, never more than one held).
- Miss a day: the save is used and the week waits.
- Miss a day with no save left: the week goes back to DAY 1. The road (claims 15 and 30), the gem week and everything already claimed are kept.
- Saves are not sold (R5 8b: no offer at a low point). A normal free player hits a reset about 3-4 times in 150 days, a casual one about 19 [SIM].

### The 50 free gems a day
Daily hauls 20 a day from week 3 (11 in week 1, 16 in week 2) + 3 daily quests x 10 = **50** (DECISIONS 1). On top: the pass free track (200 a season) and the guild.
Over 150 days the normal free player gets 23 a day from the daily, 26.5 from quests and 7 from the pass [SIM].

---

## C. THE BATTLE PASS (season 1: THE GHOST FLEET)
- **Season: 28 days** (the page's "ENDS 14 JAN 2027"). **30 tiers, 1,000 XP each** (tier 1 is free at 0 XP; tier 30 needs 29,000). XP comes only from quests.
- **Days to tier 30 [SIM]:** a normal free player reaches it on **day 23 of 28 (82%)**, tier 20 on day 15 and tier 10 on day 8. A grinder gets there on day 22, because quests cap the XP. A casual player reaches tier 20 (LIGHTHOUSE) on day 27-28 and not tier 30.
- FREE cells are EARNED. PREMIUM cells are BOUGHT: bound, spent after earned gems, odds shown where they are used. Each premium luck or reroll cell has a fixed **region swap** of bought gems at its price, for regions where paid random items are restricted (the planner's call).
- No weapons, weapon chests, black pearls or hearts on premium. The free track's DEEP-SEA hoard holds a black pearl; that is earned.
- The premium names are placeholders from PASS-APPEAL-288; the planner merges the final names.

| Tier | XP to reach | FREE (earned) | min | PREMIUM (bought) | min / look | region swap |
|---|---|---|---|---|---|---|
| 1 | 0 | 2 HOURS OF YOUR GAIN | 18 | GHOSTLIGHT NAME + 300 GEMS | 150 + 49 R | |
| 2 | 1,000 | LUCK x2, 15 MIN | 15 | 2 HOURS OF YOUR GAIN | 18 | |
| 3 | 2,000 | REGULAR CHEST | 18 | LUCK x3, 15 MIN | 30 | 60 gems |
| 4 | 3,000 | 25 GEMS | 12 | EMOTE GHOST SALUTE | 49 R | |
| 5 | 4,000 | GOLD CHEST | 72 | GHOST LANTERNS (SET 1/7) | 149 R | |
| 6 | 5,000 | 4 HOURS OF YOUR GAIN | 36 | 8 HOURS OF YOUR GAIN | 72 | |
| 7 | 6,000 | EMOTE GRIN | - | 2 GRADE REROLLS | 50 | 100 gems |
| 8 | 7,000 | LUCK x2, 30 MIN | 30 | GHOSTFIRE HIT SPARKS | 249 R | |
| 9 | 8,000 | 25 GEMS | 12 | 100 GEMS | 50 | |
| 10 | 9,000 | DIAMOND CHEST | 85 | **DROWNED ADMIRAL outfit (SET 2/7)** | 149 R | |
| 11 | 10,000 | 4 HOURS OF YOUR GAIN | 36 | TITLE FOG WALKER | 49 R | |
| 12 | 11,000 | 1 FRUIT REROLL | 38 | GHOST CRAB pet | 299 R | |
| 13 | 12,000 | 30 GEMS | 15 | LUCK x5, 30 MIN | 120 | 240 gems |
| 14 | 13,000 | TITLE DECKHAND | - | LUCK x10, 30 MIN | 270 | 540 gems |
| 15 | 14,000 | **RUBY CHEST** | 170 | SPECTRAL TRAIL (SET 3/7) | 249 R | |
| 16 | 15,000 | 6 HOURS OF YOUR GAIN | 54 | DROWNED HULL (SET 4/7) | 299 R | |
| 17 | 16,000 | LUCK x3, 30 MIN | 60 | 12 HOURS OF YOUR GAIN | 108 | |
| 18 | 17,000 | 30 GEMS | 15 | THE FOG BELL (once a day the server gets 10 min of its own gain) | - | |
| 19 | 18,000 | EMOTE SHOCKED | - | GRAVE LIGHT CHEST AURA | 249 R | |
| 20 | 19,000 | **LIGHTHOUSE (RARE SKILL)** | - | **GHOSTLIGHT SAILS (SET 5/7)** | 299 R | |
| 21 | 20,000 | 6 HOURS OF YOUR GAIN | 54 | 3 GRADE REROLLS | 75 | 150 gems |
| 22 | 21,000 | 1 CREW REROLL | 50 | GHOST CREW look | 199 R | |
| 23 | 22,000 | 40 GEMS | 20 | 250 GEMS | 125 | |
| 24 | 23,000 | DECK CRAB pet | - | BONE ROD | 149 R | |
| 25 | 24,000 | DIAMOND CHEST | 85 | SOUL WISP KILL EFFECT (SET 6/7) | 249 R | |
| 26 | 25,000 | 8 HOURS OF YOUR GAIN | 72 | LUCK x25, 10 MIN | 240 | 480 gems |
| 27 | 26,000 | LUCK x5, 15 MIN | 60 | 24 HOURS OF YOUR GAIN | 216 | |
| 28 | 27,000 | 50 GEMS | 25 | TITLE GHOST ADMIRAL (animated) + CARD FRAME | 49 R | |
| 29 | 28,000 | TITLE TIDECALLER | - | SEASON FLAG 1 (SET 7/7; FOG WAKE turns on) | 49 R | |
| 30 | 29,000 | **DEEP-SEA CHEST** | 171 | **GHOST FLEET (MYTHICAL SKILL) + FLEET ROLL CALL** | - | |
Season totals: FREE 1,224 min (20 h): 200 gems, 44 hours of your gain (hoards included), 5 luck potions (285 extra luck-minutes), 2 grade rerolls, 2 LOCKS, 3 fruit and 2 crew rerolls, 1 black pearl, LIGHTHOUSE and 5 looks. PREMIUM 1,524 min (25 h): 650 gems, 46 hours of your gain, 4 luck potions (660 extra luck-minutes), 5 grade rerolls, 16 looks (the 7-piece set inside), THE FOG BELL and the GHOST FLEET.

### Quests (they pay pass XP; the daily ones also pay the 10 gems)
| Daily (new at 00:00 UTC) | XP | Gems | What it takes |
|---|---|---|---|
| HAUL TODAY'S CHEST | 200 | 10 | the daily claim |
| OPEN 18 BOSS CHESTS | 400 | 10 | about 30 min of fighting |
| ONE OF: FISH 15 TIMES / FIRE 20 SKILLS / BEAT A BOSS ON THE FIRST TRY | 300 | 10 | about 15 min of play |

| Weekly (new Monday 00:00 UTC) | XP | What it takes |
|---|---|---|
| HAUL THE DAILY 5 TIMES | 600 | 5 claims |
| OPEN 150 BOSS CHESTS | 1,000 | about 4 h 10 min of fighting |
| BEAT A BOSS IN A NEW SEA | 600 | one new sea |
| CATCH 50 FISH | 800 | about 1 h of fishing |
| USE 3 ROLLS OR REROLLS (free ones count) | 500 | 3 tries; free tickets and gems cover it |
Full days: 900 XP a day + 3,500 a week. The pass page shows 5 daily quests today; this plan uses 3.

### Premium value vs 449 Robux [`sim.py --values`]
- 449 Robux = **529 gems** at the SACK rate (399 Robux = 470 gems [CAT]) = 264 min.
- Premium power priced in gems (650 gems + 5 grade rerolls at 50 [CAT] + 660 extra luck-minutes at the catalogue's 2 gems each [CAT]) = **2,220 gems = 4.2x the price**. An extra luck-minute = (N-1) x the potion's minutes.
- In minutes (adding 46 hours of your gain = 414 min) = 1,524 min = **5.8x**.
- Looks at the catalogue's low prices = 2,784 Robux = **6.2x** on their own. Power and looks together = **10.4x**. The GHOST FLEET and the set are not priced.
- R3 and R5 give no "3-5x" figure for the best Roblox passes; the target is the brief's.

---

## D. WHAT EACH REWARD FEEDS (nothing dead)
- **LUCK potions:** the climb inside every boss chest in the fight (also fruit and crew rolls and fishing, DECISIONS 3). They run only while you fight and wait otherwise. The strongest runs first.
- **GEMS (earned / bought):** whetstone rerolls, fruit and crew rolls, keys, potions, LOCK, storage, SURE HAMMER.
- **HOURS OF YOUR GAIN (doubloons):** the forge (upgrade, enchant fee, awaken), crew levels, rods, the shipwright.
- **GRADE REROLL:** THE TIDE at the whetstone (armory). **LOCK:** keeps your grade when a reroll goes worse.
- **FRUIT REROLL:** the ROLLS page. **CREW REROLL:** a crew roll (10 tickets = a 10-pull).
- **SURE HAMMER:** one sure upgrade try from +6 (DECISIONS 2).
- **BLACK PEARL:** every enchant rank and AWAKEN (DECISIONS 4); later the barter price on the plank (DECISIONS 8).
- **LIGHTHOUSE, GHOST FLEET:** a card on the fight's skill bar. **Looks:** captain, ship, deck, ranks and Captain's Card. **FOG BELL:** the whole server.

## E. THE JSON
`docs/atlas/economy/rewards-286.json` has `daily.hoards`, `daily.week["1".."7"]` (prize, items, gems by road week, `extra_from_week3`), `daily.month["15","30"]`, `daily.streak`, `daily.free_gems`, `pass.season_days`, `pass.xp_per_tier`, `pass.tiers["1".."30"]{xp, xp_total, free{items, bought}, premium{items, bought, region_swap}}`, `pass.quests{daily[], weekly[]}` and `units`.
Item kinds: gems, gain_hours, luck {x, min}, grade_reroll, fruit_reroll, crew_reroll, lock, sure_hammer, black_pearl, hoard {chest}, skill, look {slot, name, set}, server. `sim.py` reads this file, so the sim and the pages use the same numbers.

## F. WEAK POINTS (weakest first)
1. **Minutes add up replacement times.** One minute of play pays coin, chests and material at once, so a total such as "8.2 h a week" overstates. 1 gem = 0.5 min rests on the catalogue's potion prices [CAT]. A black pearl = 60 min is a [GUESS] (its press count is not decided).
2. **"1 HOUR OF YOUR GAIN" is defined as one AFK hour** (15% of an hour of fighting, 9 min), to match PASS-APPEAL's "a night of AFK in one tap". If he means one hour of fighting, every coin cell is 6.7x bigger. Decide before a page prints the number.
3. **Coin piles faster.** Rewards are 16% of a normal free player's doubloons (casual 28%) [SIM]. With the slow climb his main stays LEGENDARY for two weeks, so upgrades cost less. Day-90 savings are 41 hours (fights only: 30; v1 tuned: 21; R6's alarm: 20) [SIM]. The hours-of-gain cells are the first knob to cut. The real fix is R6's month-2 sinks.
4. **DECISIONS 10 anchored forge costs on MYTHICAL** "because everyone has one by day 2". With the slow climb that is no longer true (MYTHICAL on day 14-18). The anchor needs a new look.
5. **Keys gain value.** The catalogue says a free KRAKEN'S chest drops "about once per 28 h of fighting". With the slow climb it is about once per 555 h. A 1,500-gem key is now a real shortcut, and its price may want a recheck.
6. **The slow climb's top steps** (20% and 30% in the everyday chests) are higher than the keyed chests' own (RUBY 0.9% from MYTHICAL to CALAMITY). Step odds are never on screen (DECISIONS 17:12), and every rung's final chance still rises with a better chest. But a reader of model.js will ask why.
7. **Premium luck and rerolls are paid random items** under the catalogue's sequence rule. DECISIONS 04:04 says "no odds table is needed for a bought pass"; that is not true for those six cells. The offer must show each potion's numbers and the reroll tables, and restricted regions get the region swap.
8. **The quest model is a rule of thumb.** Daily: 30 min of fighting and 15 min of play. Weekly: by chests, fish (50 an hour [GUESS]), seas and rolls. Real quest wording changes the tier-30 day. Casual players miss tier 30 on purpose; say if he wants them to reach it.
9. **The week reset after a second miss** is the daily's only "take" (COMMON 5). The softer option is that the week only pauses.
10. **RUBY CHEST means two things:** treasure on the daily, a weapon in the fight. The card's TREASURE line must make it plain.
11. **Not in the sim:** fruits, how black pearls are spent, looks, server luck, endless-stage luck (it raises luck later, so real rare days come a little sooner), trading. CALAMITY days move by about 8 days between seeds.
12. **Not used:** a HATCHLING EGG for day 30 (R7's idea, not decided), SECOND WIND (revives undecided), tier skips (the catalogue sells them, the page says none).

## G. HOW TO REPEAT (from `docs/atlas/economy/runs/`)
TUNED = `--knob AFK_RATE=0.15 --knob DOUBLE_ON_AFK=0 --knob RELIC_PER_KILL=0.01 --knob CORE_HUNTS_PER_DAY=1 --knob "SALV_SCRAP=[0,1,2,4,8,15,40]" --knob MAT_PER_KILL=0.5 --knob ENCHANT_FOLLOWS_TRANSFER=1 --knob "AWAKEN_RARITY_MULT={4:1,5:1.5,6:2}" --knob "AWAKEN_RARE_GOODS=[5,10,15,20,25]" --knob "ENCHANT=[(15,0,0,20000),(120,2,0,80000),(300,5,1,250000)]"`
- v1: `python3 sim.py --players 150 --days 150 TUNED`
- slow, fights only: `... TUNED --knob CLIMB=slow --knob DAY7_RUBY_KEY=0 --knob PASS_PREMIUM_RUBY_KEYS=0`
- slow + daily + pass: `... TUNED --knob CLIMB=slow --knob REWARDS=286` (and `--seed 7`)
- values: `python3 sim.py --values --knob CLIMB=slow`
- `python3 sim.py` with no knobs still prints v1 exactly as R6 did (checked by diff). The new lines are first-drop days, the climb rates and, with REWARDS=286, pass-tier days and reward flows.
