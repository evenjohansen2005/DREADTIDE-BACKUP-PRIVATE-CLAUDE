# How the real game fights (read from `src/`, 2026-12-14)

CR = `ServerStorage/CombatResolver.lua`, AF = `ServerScriptService/Server/Actions/ActionFight.lua`.

## 1. The fight
- **Always one player against one enemy** (CR:263-269).
- **Turn-based, and the server waits for you.** Each `TakeTurn` sends one skill and resolves one round (AF:166-194, CR:392-991).
- **Speed only picks who acts first, and that is fixed for the whole fight** (CR:260). A faster enemy also cuts your dodge by up to 15 points (CR:833).
- **Damage** = ATK × skill % × buffs × condition bonus, then enemy defense `def/(def+100)` (max 75%), then crit at ×1.75 (max 65% chance) (CR:636-760; `Shared/Economy.lua:58,155`).
- **Only the player dodges** (max 55%, enemy AntiDodge subtracts; CR:826-843). Enemies never dodge.
- **Enemy pattern:** a fixed move list in order, and the next move is shown (StoryArcs.lua:42-49; CR:1081). Below 30% of your HP it uses its hardest move. Below 50% of its own HP it heals if it can (CR:102-134).
- **Bosses:** without phases they enrage at 30% HP for +40%. With phases they change pattern and stats at HP thresholds (CR:775, 941-978). All bosses grow stronger with time: ×1.15 at round 15 up to ×3.5 at round 40, plus 5% per round after round 20 (CR:1052-1070).
- **What you do:** pick a skill, skip, or flee (`CombatView.lua:205, 626-648`). **Story fights have no AUTO; only dungeons do** (CombatView.lua:527).
- **Result:** Won at enemy HP 0, Lost at your HP 0. "Draw" is handled but never happens (AF:423; CR:1089).
- **Length (my estimate, not measured):** a normal stage takes about 4-8 rounds. A boss takes 15-25, and the code's round-15 boss scaling expects that.

## 2. Progress
- **18 arcs and 93 stages. The last stage of each arc is the boss** (StoryArcs.lua; Economy.lua:87).
- **You must clear the previous stage first** (AF:92). The first boss win opens the next arc and can add a crew mate (AF:309-342).
- **First-clear pay comes once per save** (`BestStageEver` survives rebirth). Every other win pays `Repeat` (AF:148-157, 232).
- **"Recommended" DMG/HP is a hint, not a gate.** It is one pair per arc copied to every stage, and only the UI reads it (SeaChart.lua:495).
- **No-win arc:** the Light Admiral has 999,999,999 HP and your hits do nothing for 10 rounds. If you survive, the fight ends as `CutsceneEnd`, which advances you with no reward (StoryArcs.lua:694-697; CR:529, 1084; AF:379-412).
- **The "gauntlet" arc (Great Prison, 10 stages) is flavor text only.** It is ten normal fights, each starting at full HP (StoryArcs.lua:718; CR:264).
- **New World** = arcs 14-18. They need the one-time Paradise Rebirth (Magma Admiral beaten, 12 arcs cleared, 50M Bounty), which gives +15% ATK/HP (Progression.lua:139-155; AF:72).

## 3. Build
- **Four rolled slots: Bloodline, Fruit, Style, Weapon.** Each gives stats and maybe a passive. Fruit, Style and Weapon also bring skills (DefaultState.lua:73; Pools.lua).
- **3 skill slots, up to 6** through upgrades and the Archaeologist (BuildCalculator.lua:332, 388). A skill works only while its item is active (BuildCalculator.lua:91).
- **308 skills**, each with `DamagePercent`, `Cooldown`, `Tag` (BASIC/PRESSURE/UTILITY/BURST/FINISHER), `Effects {Type,Target,Turns,Value}` and an optional `ConditionBonus` (Skills.lua:7-38).
- **Statuses:** Guarded, Focused, Tempo, Regen, Barrier, DodgeUp, Reflect and DebuffImmune on you. Stun, Slow, Weakened, Exposed, Break, Burn, Bleed and Poison on the enemy. Reapplying a status right after it expires halves it (CR:136-225).
- **Roll odds:** Common 53.9 / Uncommon 25 / Rare 14 / Epic 5 / Legendary 1.5 / Mythical 0.5 / Secret 0.1, with a luck meter at 40/80/130/200 rolls (Pools.lua:10-29). Hard pity is 50/200/500 (ActionReroll.lua:89).
- **A reroll overwrites the active item** unless you stashed it (ActionReroll.lua:133).

## 4. Crew
- **10 mates, each unlocked by a story boss.** Slots start at 1 and go up to 4 (Crew.lua; AF:333).
- **They never act in a fight; they are stat passives.** Only Doctor (2% heal per round) and Shipwright (faster cooldowns) touch the round loop (CR:408, 459).
- **Missions** cost Beli and run 1, 3 or 8 real hours. They pay Beli, maybe gear or a reroll (ActionCrew.lua:56-177).

## 5. Rewards and losses
- **Beli:** never less than 10% of your best job's pay, and +5% per win in a row up to +50% (AF:233-246).
- **Bounty is never spent.** It is a threshold for rebirth (1M×2^n) and Paradise (50M), plus the leaderboard. You also earn 2/s passively, capped at 50k a day (ActionTrain.lua:128).
- **Gear drops roll only on a stage's first clear ever.** Boss kills add a 2% Enchanted roll on every win (AF:272-308). Reroll tokens come only from first clears (AF:253).
- **Losing costs only your win streak.** Every 5 losses on a stage weaken that enemy by 5%, up to 15% (AF:413; CR:357).
- **What you actually lose:** an item a reroll overwrote. On rebirth: Beli, Bounty, story progress, training and Haki levels, and upgrades (25% of tier-1 kept) (ActionRebirth.lua:36-160).

## 6. Idle
- **There is no auto-farm and no offline fighting.**
- **Offline pay:** 25% of your best job's Beli and 25% of training XP, capped at 4 hours (8 or 12 with VIP) (ServerTick.lua:86-151).
- **While online:** training XP, passive Bounty, a free Bloodline reroll every 30 minutes, jobs that restart themselves, and paid auto-fish and auto-upgrade (ActionTrain.lua:120-140; ServerTick.lua:298-351).

## 7. What feeds fight power
- **Training:** DMG and HP per level. Haki adds DMG, crit, dodge and HP, plus in-fight effects: barrier pierce, counters, stuns (BuildCalculator.lua:222-244; CR:368, 667-711).
- **Upgrades:** about 35 Beli sinks for DMG%, HP%, crit, dodge, speed, defense, skill slots and a starting barrier (Progression.lua:21-63).
- **Gear:** 4 slots of stats, from the shop, drops, dungeon, fishing and missions (Pools.lua:286).
- **Rebirth:** +10% DMG/HP per rebirth, plus multipliers, shop credits and +5 rerolls of each type (Progression.lua:110; ActionRebirth.lua:131).
- **Dungeon:** endless floors on the same engine. Full heal each floor, you keep your loot when you die, and it has auto (ActionDungeon.lua:270-645).

## 8. Eight facts a designer would likely get wrong
1. Several enemies. There is always exactly one.
2. Real time or extra turns from speed. Rounds strictly alternate.
3. AUTO in story fights. It exists only in dungeons.
4. Enemies dodge, or your anti-dodge matters. Your anti-dodge is unused by the resolver.
5. Losing has a cost. It costs only the streak.
6. Repeat wins drop gear. Gear rolls once per save.
7. Crew fight alongside you. They don't.
8. Gauntlet and no-win fights carry HP over, or the no-win boss can be beaten. Neither is true.

## Five weak or unfinished things
1. In an idle game, story fights need a click every round.
2. The auto-pickers never choose 0% skills (CR:542-554; CombatView.lua:731), so buffs matter only when clicked by hand. "Recommended" ignores crit, defense and speed.
3. Dead code: "Draw" can't happen, `MAX_ROUNDS=999` is used only by a legacy path, `Combat.IsBoss` is never set (AF:201), and the `Economy.lua` knobs (pity, maxRounds 40, offline 50%) are not wired.
4. A missed first-clear drop is gone for good.
5. Text promises things the code doesn't do: "Horde", "you cannot rest", "+1 Reroll" when the code gives +5. Comments number the New World as arcs "13-17".
