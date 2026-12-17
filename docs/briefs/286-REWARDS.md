# 286-REWARDS: the exact rewards of the DAILY and the BATTLE PASS

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first: its hard rules bind you, NO WANTED POSTERS above all.

## His words (verbatim, OWNER-LOG)
- "Oh yeah also plan out the exact rewards for the daily and battlepass after you have done all the economy runs etc, it doesnt have to be perfect, but idk if WEAPONS are supposed to get from daily rewards like "legendary guaranteed"?" (286)
- "We have to monetize ALOT." (275)
- "Yes I want 1 in N, im sure players get addicted to feeling they got a rare item, like high numbers and stuff. They love HIGH numbers" (184)

## Decided already (do not reopen)
- The economy: `docs/DECISIONS.md`, newest section "THE ECONOMY CALLS" (12 calls: DOUBLOONS / PEARLS / GEMS, luck = finding, BLACK PEARL, families x depths + HEARTS, upgrades can fail from +6 with a SURE HAMMER, AFK 15% + MORNING HAUL, etc.).
- Weapons stay chest-only (DECISIONS "MONEY + CORE ANSWERS" Q2). So the daily and the pass give CHESTS (and keys), never a named weapon. The weapon comes out of the chest on the fight deck, with the full climb show. The planner's answer to his question is: no "LEGENDARY weapon" handed over; a chest whose climb STARTS at a rarity is fine ("LEGENDARY OR BETTER INSIDE" on a Kraken's chest is true by the model).
- Battle pass premium = 449 Robux (STORE-CATALOGUE); tier 30 premium = GHOST FLEET (mythical skill); free tier 20 = LIGHTHOUSE (rare skill); premium has power (DECISIONS Q3). 30 tiers.
- No DICE exist any more. No gem doubloon sack. Gems never buy black pearls, family material, hearts, a weapon, an enchant rank.

## The problem you must handle
R6's sim (`docs/atlas/economy/runs/R6-sim.md`, `sim.py`) found that a free player has a LEGENDARY in hour 1 and a MYTHICAL by day 2. If so, ANY rarity promise in the daily or the pass is worthless after day 2. So:
1. Propose ONE slower chest-climb setting (a knob in sim.py: fewer chests per hour, or lower step chances; say which and why) so that for FREE-NORMAL a LEGENDARY is a ~day 3-5 moment and a MYTHICAL a ~day 14-21 moment, and CALAMITY stays ~1 in thousands of chests. Re-run sim.py with it and report the new median days.
2. Then value every reward in "minutes of normal play" at that setting, so the daily and pass are worth opening.

## Write `docs/atlas/economy/REWARDS-286.md` (plain English, short) with
**A. THE ANSWER TO HIS QUESTION**: 5 lines max, with the sim numbers.
**B. DAILY**: the 7-day week (day 1..7, each exact: what, how many), what changes in weeks 2-4, the month rewards (day 15, day 30), the streak rule (what a missed day does; one free save a week?), the 50-free-gems-a-day share. The day-7 and day-30 rewards must be EVENTS (a chest type with a real climb, a key, a hatchling egg, a luck potion), not piles of coin. Value per day in minutes of play.
**C. BATTLE PASS**: a table of all 30 tiers, FREE and PREMIUM columns, each cell exact (item + amount); XP per tier; XP from daily and weekly quests (list the quests: 3 daily, 5 weekly, each with its XP); season length; how many days a normal free player needs to reach tier 30 (target: ~80% of the season). Premium value vs its 449 Robux in gem-equivalent (the catalogue's gem packs) and in minutes of play: aim for 3-5x the price, like the best Roblox passes (cite R3/R5 if they say so). Premium must contain power (DECISIONS Q3) but never a black pearl or a heart.
**D. WHAT EACH REWARD FEEDS**: one line per reward kind: where it is spent (forge, rolls, crew, fishing). Nothing dead.
**E. `docs/atlas/economy/rewards-286.json`**: the same daily + pass tables as JSON (keys: daily.week[1..7], daily.month{15,30}, daily.streak, pass.tiers[1..30]{free,premium,xp}, pass.quests{daily[],weekly[]}, pass.season_days), so the page builders paste it.
**F. WEAK POINTS**: what is guessed.

## Rules
- Work from the files: DECISIONS, STORE-CATALOGUE, MERGE-284, R5-money, R6-sim + sim.py, `docs/redesign/v3/fxkit/pages/daily/NOTES.md` and `docs/redesign/v3/fxkit/pages/pass/NOTES.md` (what the two pages show today; keep their chest names and their art where possible), `docs/redesign/v3/fxkit/pages/fight/lab/reveal4v2/model.js` (chest types and odds).
- You may add knobs to `docs/atlas/economy/runs/sim.py` (keep its v1 behaviour as the default) and re-run it. Report what you ran so it can be repeated.
- Label numbers [SIM], [CAT], [MODEL] or [GUESS]. Never write a LUCK number as odds.
- No web searches. Nothing published. Do not edit any page.
- Run `python3 tools/briefs/banned.py` on both files; it must pass.
- Final reply, 8 lines max: the answer to his question, the slower-climb knob and its new days, day 7 / day 30 / tier 30 in one line each, and the paths.
