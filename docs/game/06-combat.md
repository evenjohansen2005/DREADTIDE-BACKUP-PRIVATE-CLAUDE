# 6. Fights: starting one, taking turns, what a win pays, and the engine itself

Read in full (NOW): `Actions/ActionFight.lua` (453 lines). The engine `ServerStorage/CombatResolver.lua` (1,096 lines) is written up in part 6.4 onward as it is read. Older review of the same engine with every boss kit: `docs/game-bible/06-combat-review.md` (ORIG).

## 6.1 Starting a story fight (`InitFight {Arc, StageId}`)
Checks, in order: 1 s between fights ("Wait 1s between fights!"); not already fighting ("Already in combat!"); not inside a dungeon run ("Leave the dungeon first!"); the stage exists (falls back to East Blue Dawn stage 1; "Stage not found."); arcs after Great Prison / Navy HQ need the Paradise Rebirth ("Complete the Paradise Rebirth to enter the New World."); the previous stage of the arc is cleared ("Clear the previous stage first!"); at least one usable move is equipped ("Equip at least 1 skill first!").
- A boss stage marks `Flags.SeenBossIntros["<arc>_<stage>"]` (the intro card shows once; kept through rebirths).
- Stats are rebuilt, then the fight gets: the player's stats, the three Haki levels, the loss streak on this stage (`_ConsecutiveLosses`, for the mercy rule), live passives, rebirth count, skill damage multiplier, crit multiplier, Vitality Shield, Conqueror's Aura chance, fruit passive multiplier, the perk Veteran Instinct, and the equipped moves that the build may use.
- **Enemy numbers are exactly the ones in the stage table.** Comments: "ARC_SCALING and AWAKENING_TIERS REMOVED: enemy stats are set directly, no runtime scaling". (Dungeons still use an arc scaling table, see `09-gear-dungeons.md`.) The stage copy gets `_ArcIndex` "so CombatResolver can apply early-arc HP floors".
- `state.Combat = {Active, ArcName, StageId, IsRepeat, PaysFirst, GlobalIdx, Session, WinStreak}`. `IsRepeat` = the stage is already cleared this run. `PaysFirst` = not cleared this run AND above `Story.BestStageEver`: **first-clear rewards pay once per save, not once per rebirth** (NOW; in ORIG they paid again after each rebirth). Toast "Fight started! Choose your skill."
- `EnterFight` is a dead leftover.

## 6.2 A turn (`TakeTurn {SkillName}`)
The move must be in an unlocked slot; the text "__skip__" passes the turn. "No active combat." / "Combat already ended. Flee to exit." Then `CombatResolver.processTurn(session, chosenSkill, allSkills)` and the whole state goes back to the client. Analytics logs every win (`logStageClear` with the round count) and loss (`logStageFail` with both HP values).

## 6.3 How a fight ends
**Won**
- Sets `Flags.FirstFightWon` (tutorial step 1). Loss streak on the stage back to 0. `TotalWins +1`. Battle Pass XP 120. Daily challenge `StoryFights +1`.
- Reward text = `FirstClear` if `PaysFirst`, else `Repeat`. Beli = the number in the text, but **at least 10% of the best unlocked job's reward**, times (1 + min(win streak x 0.05, 0.50)), times `_BeliMult`. Bounty = the number in the text x `_BountyMult`. The win streak grows by 1 on each win and resets on a loss, a draw or fleeing a live fight.
- First clear only: rolls parsed from the text ("Style Reroll", "2x Bloodline Reroll", "Fruit Reroll x3"); **"Mythical Reroll" (the Magma Admiral) is paid as +1 roll of each of the four types**, nothing Mythical about it.
- First clear only: each `DropTable` entry is rolled; new gear goes to the inventory (toast "Drop! <names>").
- **Any boss kill, also repeats: each drop-table entry has a 2% chance to give its "Enchanted <name>" version** if such a piece exists (toast "ENCHANTED DROP! <name>").
- **A boss, first time this run**: `BossCleared = true`; the `ArcCleared` cinematic gets `{ArcName, BossName, NextArc}`; the next arc becomes the current arc at stage 1; **the crew member in the stage's `CrewUnlock` joins** (toast "<Name> joined the crew!"; so the stage data decides, and Knight of the Sea joins after The Steroid Shark); toast "Boss cleared! +N Beli: new area unlocked!"; leaderboard updated.
- **Milestone drop** on the first clear of four arcs (`MILESTONE_REWARDS`): an item is rolled (up to 50 tries) until its rarity reaches the minimum and **its name is added to the "owned" list only**: it is not equipped and not put in a stash, and nothing in the game can equip from the owned list, so the player gets a toast ("Rookie Seas Complete! Milestone drop: <Name> (<Rarity>)!") and nothing usable.
- A normal stage: `CurrentStage` moves on; toast "Victory! +N Beli".
**"CutsceneEnd"** (the fight that cannot be won, The Light Admiral, survived for its 10 rounds): the boss counts as cleared, the next arc opens, no Beli and no Bounty; toast "The Tyrant Warlord's power activates. The crew scatters across the world. Two years begin now."
**Lost**: win streak 0, the stage's loss streak +1, toast "Defeated. Train harder." Nothing is taken away.
**Draw** (round limit): toast "Time limit: draw."
`FleeCombat`: ends the fight; "Fled from combat." unless it was already won.

## 6.4 The engine (`ServerStorage/CombatResolver.lua`, NOW; lines 1-880 written here, the end of the file in 6.9)
The engine holds one `session` table per fight; it is sent to the client inside `state.Combat.Session` every turn (so the client sees both HP values, buffs, the log and `NextEnemyMove`). One fighter against one enemy.

### Start of a fight (`initSession`)
- Player HP = MaxHP; enemy HP = the stage's HP. Cooldowns all 0. `Round = 0`. `PatternIndex = 1`.
- **Who "won the opener"**: `OpenerWon = player Speed >= enemy Speed` (or always, with the passive Lightning Speed). It decides who acts first every round (6.9) and the "openerWon" bonus of some moves.
- Start effects: passive **Ocean's Shield** = a barrier of 10% max HP (999 turns); upgrade **Vitality Shield** adds its % to that barrier or makes one; passive **Ancient Clarity** = Focused 2 turns; perk **Veteran Instinct** = +1 turn of Focused (or 1 turn); passive **Rocks Era Power** = +3% damage and +3% max HP per rebirth for this fight.
- **Mercy rule**: 5 or more losses in a row on this stage reduce enemy HP and damage by 5% per 5 losses, at most 15% (log "The enemy seems slightly weakened... (-N%)").
- **Conqueror's Haki** (any level above 0): enemy "defense down" = min(5% + 5% per 5 levels, 30%) (it is applied as bonus damage, see below); from level 10 a chance to stun the enemy for its first turn: min(5% + 5% x (floor(level/5) - 1), 20%). Log "Your Conqueror's Haki overwhelms the enemy: DEF reduced by N%!".
- `NextEnemyMove` = the name of the first move in the pattern (the client can show it).
- The Shadow Warlord's steal is announced: "SHADOW ASGARD PREPARATION! <name> steals your shadow: FinalDMG -15%! Deal 10000 ...".

### Start of every round (`processTurn`, before anyone acts)
1. `Round += 1`. Every cooldown drops by 1 (+1 more with the Shipwright).
2. Passives: **Freedom's Body** (Sun God) heals 3% max HP x fruit passive multiplier; **Blue Flame Regeneration** 5% x multiplier; **Solar Vitality** 2%; **Celestial Authority** +5% damage every 3rd round (stacking); **Overwhelming Presence** 15% chance the enemy skips this turn; upgrade **Conqueror's Aura** its chance to skip; **Survivor's Instinct** once below 30% HP: +20% damage and +15% dodge for the rest of the fight.
3. The Doctor heals 2% max HP ("Doctor's care").
4. Damage over time on the player (poison, burn, bleed from enemy moves: fixed numbers from the stage data).
5. The buff Regeneration heals 7% max HP.
6. `ExecutionTimer` (Iron Priest: 150): that much unavoidable damage every round ("Environmental hazard").
7. Enemy regeneration (`RegenPct` of its max HP); halved while it burns if the player has the passive Absolute Heat.
8. Damage over time on the enemy: Burn = 35% of the player's Damage per turn, Bleed = 30%, Poison = 8% (`DOT_RATE`, fixed when applied); Bleed x1.5 with Black Blade Resonance; each tick grows Shadow Growth by +2% damage.

### The player's action (`doPlayerTurn`)
- Stunned: no action. In a fight that cannot be won, during its `NoWinRounds`: "<enemy> is beyond your power: attacks pass right through!".
- **Move choice**: the chosen move if it is off cooldown; otherwise (or with no choice: auto) the engine takes the ready move with the highest `DamagePercent x condition bonus`. **Utility moves (0%) are never picked automatically.** If nothing is ready: "Punch" 100%.
- The move goes on cooldown. `PlayerMissChance` (Door Agent, Invisible Hunter: 30%): "<enemy> is invisible! <move> misses!".
- The two Haki moves scale with the Haki level tier (1 at level 1, 2 at 5, 3 at 10, 4 at 15, 5 at 20): **Armament Guard** = Guarded + Tempo for 1-5 turns, plus a barrier of 10% (tier 4) or 15% (tier 5); **Observation Read** = dodge +8/12/16/20/24 for 1-5 turns, anti-dodge +6/10/14/18 from tier 2, Focused from tier 4. **Last Stand** below 30% HP gives Guarded, Tempo, Focused, Regeneration (3 turns each) and a 20% barrier.
- **Effects are applied before the damage**, so a move that exposes also profits from it. Effects on the player: Guarded, Focused, Tempo, Regeneration, Barrier (% of max HP), DodgeUp (points), DebuffImmune, Reflect (30% of damage taken goes back), self-damage (% of max HP, never below 1 HP), heal (% of max HP; blocked while healing is denied), Cleanse (removes N of the player's debuffs). Effects on the enemy: Exposed, Break, Weakened, Slow, Burn, Bleed, Poison (damage-over-time lasts the listed turns + 1), Stun.
  - **Diminishing**: re-applying Exposed, Break, Weakened, Slow, Burn, Bleed, Poison or Stun within 1 round of it running out halves the duration ("<X> diminished: half duration.").
  - **Stun immunity**: after a stun ends the enemy cannot be stunned for (stun length + 2) rounds ("Enemy resists stun!").
  - Undying Flame adds 1 turn (x fruit passive multiplier) to every Burn.
  - The same status can be on the enemy several times (each application is its own entry; damage-over-time entries add up).
- **Damage of a hit** = Damage x move % x (skill damage multiplier from upgrades and synergy) x 1.15 if Tempo x condition bonus (the move's own "+35% vs ..." rule) x 1.20 if the enemy is Exposed x passive bonuses (Celestial Authority, Survivor's Instinct, Predator's Strike +10% above 70% enemy HP, Shadow Growth, Rocks Era Power) x (1 - enemy damage reduction).
  - Enemy damage reduction = `def / (def + 100)`, at most 75% (NOW; `Economy.defenseReduction`). Break multiplies the enemy's defense by 0.65 (or +10% damage if it has none). Magma Superiority ignores 15% of it.
  - **Crit**: chance = (CritChance + CritBonus) / 100, at most 65%; +15 points while Focused; x1.75 (+ the Critical Mastery upgrade; +0.50 with Perfect Cut). Thunder Cycle: every 4th attack is a sure crit.
  - **Armament Haki**: +5% damage, +5% more per 5 levels; from level 5 a further x(1 + pierce x 0.5) with pierce = 10% per 5 levels, at most 25%.
  - Conqueror "defense down" multiplies the hit by (1 + its %). Conqueror level 15+: after round 5, +1% per round up to +10%.
  - The player's own Weakened / Demoralized (from enemy moves) cut the hit by their values, at most 50%.
  - **Stolen shadow** (Shadow Warlord): hits do 15% less until the player has dealt 10,000 damage in total; then "SHADOW RECLAIMED!" and +10% damage for the rest of the fight.
  - **Elemental body** (`LogiaResistance`): the hit loses that share (20-50%) unless Armament Haki is level 15 or more ("Elemental Body blocked N damage! (Armament Haki Lv15+ bypasses this)" / "Armament Haki penetrates <enemy>'s elemental defense!").
  - An enemy barrier absorbs damage unless Armament is 15+.
  - Multi-hit moves (Gatling 5 x 160%, Thousand Cuts 3 x 90%) roll crit per hit. A scaling finisher (Judgment) = base % + a step per different debuff on the enemy (up to 8 kinds).
  - On-hit passives: Tremor Aura 20% Break 2 turns; Frozen Touch 15% Slow 1 turn; Impact Echo 10% Exposed 1 turn; Desert Drain heals 10% of the damage.
- **Boss enrage**: a boss WITHOUT phases gets x1.40 damage once it is at or below 30% HP ("!!<name> is ENRAGED! Damage increased!").

### The enemy's action (`doEnemyTurn`)
- Skips if stunned (Conqueror entry stun, a Stun status, or a "falter").
- **Move choice**: normally the next move of its pattern, in order, looping. Two overrides: if the player is below 30% HP the enemy uses its hardest-hitting move; if the enemy is below 50% HP and its pattern has a healing or shield move, it picks one of those at random. An enemy without a pattern hits for 80-120% of its Damage.
- Damage = enemy Damage x the move's `DamageMult` x enrage x boss escalation x Energy Steroids x Dying Blaze x phase boost, x0.82 if the enemy is Weakened, x0.95 with the passive Unyielding.
- **The player's defense**: `Defense / (Defense + 100)` (at most 75%), minus the player's Exposed value; +25 points while Guarded (capped at 75%); a move's `DefensePenetration` removes that share of it (Shockwave Palm: half). Sand Armor adds 8 Defense.
- **Dodge**: the player's stored dodge % (at most 55) plus DodgeUp buffs, **minus the ENEMY's anti-dodge** (its `AntiDodge` + the scaling bonus; -15 points if the enemy is Slowed), -20 points while the player is slowed, minus up to 15 points if the enemy is faster (0.5 per point of speed difference), +15 with Survivor's Instinct, minus 15 points for every dodge in a row beyond three; then + Observation Haki 2 points per level (at most 40); the total is capped at 55%. A move with `NoDodge` always hits. (In ORIG the player's own anti-dodge was subtracted here by mistake: fixed in 5.2a.)
- A dodge: "<enemy> [<move>]: DODGE!"; with Observation 15+ a counter-attack for 130% of the player's Damage (150% at level 20).
- Otherwise the player's barrier absorbs first, then HP drops; Reflect sends 30% back.
- The move's effect then lands on the player unless DebuffImmune is up ("Debuff blocked: willpower holds!").

## 6.9 The end of the engine (lines 880-1096)
### What an enemy move can do to the player
- `PlayerStun`: the player skips the next turn ("STUNNED by <move>: skip your next turn!"); Observation Haki level 20 resists it half the time.
- `PlayerHealDenied`: heals from moves do nothing for N turns ("HEALING DENIED by <move>: N turns!"). The Doctor's regeneration, the buff Regeneration and the regenerating passives are not blocked: only direct heals are.
- `Slow`: the player's dodge is 20 points lower for N turns.
- `PlayerPoison` / `PlayerBurn` / `PlayerBleed`: a fixed number per round for N rounds (the numbers are in the stage data: 150 to 5,000).
- `PlayerExposed`: the player's damage reduction is lowered by the value. `PlayerWeakened` and `PlayerDemoralized`: the player's hits are lowered (together at most 50%).
- `DefenseUp`: the ENEMY gains defense for N turns ("<enemy> uses <move>! Defense +N for N turns.").
- `WeakenedChance` on a move (the Dragon Emperor's Thunder Club: 40%, 55% in dragon form) weakens the player by its value.
- `MultiHit` on an enemy move: the damage is split into that many hits, each further hit can be dodged separately.
- DebuffImmune on the player blocks all of these ("Debuff blocked: willpower holds!").

### Phases (`checkPhaseShift`, after the player's action)
When the enemy's HP share drops to a phase's `HPThreshold` (each phase once, in order): its `LogMessage` is shown; `HPRestore` heals that share of max HP ("<enemy> surges with power: +N HP restored!"); `StatsBoost.DMGMult` multiplies its Damage for good, `AntiDodge` and `Speed` are replaced; a new `Pattern` starts from its first move; `GasField`, `BirdCage`, `LogiaResistance`, `ExecutionTimerMult` can change ("Gas concentration intensifies: N% MaxHP/round!", "Wire Dome accelerates: strikes every N turns!", "Hazard intensifies").

### Order inside a round
Start-of-round effects (6.4), then: a skipped turn = only the enemy acts; **if the player won the opener: player, phase check, enemy; otherwise enemy, then player, phase check**. So Speed decides who goes first in every round, not only the first. Then all buff and debuff timers tick down by one.

### End of every round
- **Gas field**: the player loses `DmgPctPerRound` of max HP (0.3%, 0.6% in the Gas Scientist's second phase).
- **Bird cage / Wire Dome**: every N rounds the player loses 5% of max HP ("!!BIRDCAGE CONTRACTS! -N HP from the closing strings!").
- **Energy Steroids**: every 4 rounds the enemy's damage bonus grows by its step (+30% for the Steroid Shark) and the enemy loses a share of its own max HP (8%).
- **Dying Blaze** (the Dragon Emperor at or below 20% HP): his attack grows 10% a round, up to +100%.
- **Scaling anti-dodge**: +5 a round up to the cap (80 / 85 / 90).
- **Boss escalation** (every boss; the hidden timer the owner wants turned into a visible rage bar): enemy damage x1.15 from round 15, x1.35 from 20, x1.65 from 25, x2.00 from 28, x2.50 from 35, x3.50 from 40 ("<enemy> power surges! DMG +N%"), **and on top +5% per round after round 20**.
- **Freedom's Body** (Sun God): the first killing blow leaves the player at 1 HP ("Freedom's Body! Survived at 1 HP!").
- `NextEnemyMove` is set to the next pattern move's name.
- A fight that cannot be won ends as "CutsceneEnd" when its rounds are survived ("A Warlord appears. The crew is scattered across the world...").
- Player at 0 HP: "Lost" ("Defeated..."); enemy at 0: "Won" ("Victory!"). The log keeps its last 20 lines. `MAX_ROUNDS = 999`; `CombatResolver.resolve` (auto-resolve a whole fight) is a legacy helper.

## 6.10 What the texts promise and the engine does not do (checked against the code above)
- **Gear**: nothing in the engine or the power formula reads crit, anti-dodge, dodge, defense or "resist" from gear. Only gear's `DMGMult` / `HPMult` count. (`Stats.CritBonus` and `Stats.AntiDodgeBonus` exist and are passed in, but no script writes gear values into them.)
- **Haki texts vs engine**: Armament "+5% damage ... +25%" matches (5% + 5% per 5 levels); "pierce DEF" is a damage multiplier of half the pierce value, not real piercing; "bypass barriers" and the Elemental body bypass both need level 15. Observation: the text says "+4% dodge per level", the engine gives 2 points per level in the fight (max 40) on top of +1 point per level in the stats; "See boss next move" is not level-gated in the engine (`NextEnemyMove` is always sent); counter-attack at 15 and 20 matches; stun resist at 20 exists and is not in the text. Conqueror: entry "DEF down" and stun chance match; "growing aura each round" = +1% a round after round 5 (max 10%) from level 15; "KO chance vs weak enemies" does not exist.
- **Enemy move `Type`** (Normal, Physical, Heavy, Poison, Evasion, Buff) is never read: an "Evasion" move such as the Clown's Split Escape is simply a 0-damage turn; "blades pass through him" is not modelled.
- **Speed** is called "Opening Speed" on items; it decides turn order all fight and costs dodge when the enemy is faster.
- The player's **AntiDodge** stat (from Observation, items, upgrades) is no longer used in fights at all: enemies never dodge.
- The upgrade Devil Fruit Mastery ("Enhances fruit passive bonus") multiplies only some passives: Freedom's Body, Blue Flame Regeneration, Undying Flame, Black Blade Resonance, Magma Superiority, Frozen Touch, Desert Drain. It also boosts passives of weapons and styles in that list, despite the name.
- Dungeon enemies have no pattern and no mechanic fields: they hit for 80-120% of their Damage each round.
- 20 passives exist in data. Read by the engine: OceanShield, AncientClarity, RocksEraPower, SunGodPassive, PhoenixRegen, SolarVitality, CelestialAuthority, ConquerorPresence, SurvivorInstinct, LightningSpeed, UndyingFlame, AbsoluteHeat, BleedResonance, ShadowGrowth, PredatorStrike, MagmaSuperiority, PerfectCut, ThunderCycle, TremorAura, FrozenTouch, ImpactEcho, DesertDrain, Unyielding, SandArmor (24 names: all of them work).

## 6.11 What changed in the engine since ORIG (task 5.2a, branch p5-power)
ORIG: crit cap 65%, dodge cap 55%, defense cap 75% were literals in GameConstants and the player's defense was a flat percentage; enemy damage reduction was `def/(def+100)` already; dodge was lowered by the PLAYER's own anti-dodge; heals capped at the pre-fight max HP. NOW: one cap rule in `Economy.K.caps`, player defense `def/(def+100)`, dodge lowered by the enemy's anti-dodge, heals up to the fight's real max HP (Rocks Era Power). Exact diff: `git diff a089921 HEAD -- src/ServerStorage/CombatResolver.lua`.
