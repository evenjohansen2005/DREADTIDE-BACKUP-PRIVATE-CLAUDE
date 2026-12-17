# 7. Power and progression: how strong you are, and everything that raises it

Read in full (NOW): `ServerScriptService/Server/BuildCalculator.lua` (840 lines), `ReplicatedStorage/Data/Progression.lua` lines 1-160 (upgrades, jobs, rebirth rules; the rest is in sections added below as it is read). ORIG `BuildCalculator` was 705 lines; what differs is listed at the end.

## 7.1 The power formula (`BuildCalculator.applyBuildBonuses`), run after almost every action
Start from the template: Damage 50, MaxHP 500, crit 0, dodge 0, anti-dodge 0, Speed 100, Defense 0; move slots reset to 3.
Two running sums, `dmgBonus` and `hpBonus`, collect every percentage; at the very end `Damage = floor(Damage x (1 + dmgBonus))` and `MaxHP = floor(MaxHP x (1 + hpBonus))`. **Everything is additive inside one sum** (this is the "one pile" problem the overhaul is fixing).
In order:
1. **Physical training**: +2 Damage and +15 MaxHP per Physical level above 1 (flat).
2. **Haki**: Armament +3 Damage and +0.5 crit per level; Observation +1 dodge and +1 anti-dodge per level; Conqueror +5 Damage and +25 MaxHP per level (flat).
3. **The four active build items**: `DMGMult` and `HPMult` into the sums; `CritBonus`, `DodgeBonus`, `AntiDodgeBonus`, `SpeedBonus`, `DefenseBonus`, `HPFlat` straight onto the stat.
4. **Upgrades**: level x `EffectPerLevel.Value` (and `Stat2`/`Value2`). Stats an upgrade can change: DMGMult, HPMult, CritChance, DodgeChance, AntiDodge, Speed, Defense, XPMult, HakiXPMult, BeliMult, FishBeli, BountyMult, FishLuck, FishCooldown, SkillDMG, FruitPassive, EquipLuck, CrewStamina, RebirthBoost, ConquerorAura, CritDamageMult, VitalityShield, RebirthCreditBoost, SkillSlot (move slots = min(6, slots + level)), CrewSlot (crew slots = min(4, 1 + level)).
5. **Crew** (each equipped member's `Bonuses`): CritBonus, AntiDodgeBonus, DefenseBonus, HPMult, DMGMult, BeliMult, FishBeli, XPMult, CombatHPRegenPct (to `Stats.CombatRegenPct`), ExtraSkillSlot (to move slots, cap 6), HakiArmamentXPMult (added to the Haki XP multiplier for all Haki), CooldownReduction (to `Stats.CooldownReduction`).
6. **Gear** (4 slots): `DMGMult`, `HPMult` into the sums; legacy `DMGFlat`, `HPFlat` flat.
7. **Rebirths**: effective rebirths = min(r, 10) + 0.5 x max(0, r - 10). Each adds, times (1 + the Rebirth Boost upgrade): +25% XP, +20% Beli, +15% Bounty, +10% Damage, +10% HP.
8. **Rebirth shop**: Eternal Strength +5% Damage each (max 20), Eternal Vitality +5% HP, Beli Mastery +5% Beli, XP Mastery +5% XP, Critical Eye +1 crit, Dodge Mastery +1 dodge, Anti-Dodge Mastery +2, Speed Demon +3 Speed, Defense Wall +2 Defense. One-time perks: Bounty Hunter +15% Bounty, Lucky Fisher +3 fishing luck, Haki Prodigy +25% Haki XP, Fish Auto Cast -1 s fishing cooldown, Job Efficiency I/II set `_JobSpeedMult` 0.90 / 0.75 and Crew Master sets `_CrewSpeedMult` 0.75 (**both are stored and never read: dead perks**).
9. **Paradise Rebirth**: +15% Damage and +15% HP (`ParadiseRebirthRules.ATKBonus/HPBonus`).
10. **Caps on the stored values** (NOW only, task 5.2a): crit at most 65, dodge at most 55, Defense rating at most 300 (the rating where `def/(def+100)` reaches 75%). In ORIG the stored numbers were uncapped (the owner's save shows Dodge 110%, Defense 80%, Crit 70.5%) and only the fight capped them.
11. **Move synergy**: 3 or more equipped moves from the same source type (Fruit, Style or Weapon) gives +10% skill damage, 4 or more +20% (`Skills._DMGMult`).
Stored side results (all rebuilt each time, stripped before saving): `Training._XPMult`, `Training.XPPerSecond`, `Training._HakiXPMult`, `Economy._BeliMult` (x2 with the gamepass "2x Beli"), `Economy._FishMult`, `Economy._BountyMult`, `Economy._EquipLuck` (never read), `Fishing.LuckBonus`, `Fishing._Cooldown = max(3, 5 - reduction)`, `Skills._DMGMult`, `Build._FruitPassiveMult`, `Crew._StaminaMult = max(0.1, 1 - upgrade)` (never read), `Stats._RebirthBoost`, `Stats._ConquerorAura`, `Stats._CritDamageMult = 1.75 + upgrade`, `Stats._VitalityShield`, `Stats._RebirthCreditBoost`, and `Crew.MaxSlots = 4` with the gamepass "+1 Crew Slot".

Other rules in the same file:
- **Which moves you may use** (`canUseSkillDef`): Basic always; a Style / Weapon / Fruit move when that item is active; **an Awakened fruit also uses its base fruit's moves** (the name with ": Awakened" removed); a Haki move when that Haki is unlocked.
- **Which passives are live** (`getActivePassives`): the active Bloodline's always; a Fruit / Style / Weapon passive only while at least one of that item's moves is equipped.
- **Physical XP per second** = 1000 x `_XPMult` x the Cook's mission boost; 0 while a Haki is being trained.
- **Page unlock tier** (`Flags.UnlockTier`, recomputed every time): 0 at the start; 1 first roll done; 2 first fight won; 3 automatically after that; 4 a job is active; 5 tutorial complete or intro seen; 6 one boss cleared; 7 three bosses; 8 six bosses; any rebirth forces 8. The comment table names the pages: tier 0 Home and Rerolls, 1 + Fight, 2 + Train, 3 + Jobs, 4 + More (Fishing, Daily, Settings), 5 + Equipment, Story, Achievements, 6 + Upgrades, Skills, Shop, 7 + Crew, Dungeon, Leaderboard, 8 + Rebirth, Events, Battle Pass. (How the client uses it: `13-client-core.md`. Note the tutorial module orders the first steps Fight, Upgrades, Jobs, Rerolls instead.)
- **Milestone drops** (`MILESTONE_REWARDS`, paid from ActionFight): clearing Sea Restaurant gives a Fruit of at least Rare ("Rookie Seas Complete! Milestone drop:"); Frozen Kingdom a Bloodline of at least Epic ("The Great Sea Milestone! Drop:"); Shipwright City a Bloodline of at least Legendary; Great Prison / Navy HQ a Fruit of at least Mythical ("The Great Sea Arc Complete! Milestone drop:").
- **Gear shop**: 6 different items from gear with `Source = "Store"`, at most the rarity the current arc allows (East Blue Dawn Uncommon; Clown Harbor Rare; Quiet Shore and Sea Restaurant Epic; Fishman Fortress to Frozen Kingdom Legendary; Desert Kingdom onward Mythical). Prices by rarity: Common 5,000, Uncommon 15,000, Rare 40,000, Epic 120,000, Legendary 400,000, Mythical 1,200,000, Secret 5,000,000.

## 7.2 Upgrades (36; `Progression.Upgrades`)
Cost of the next level = `floor(BaseCost x GrowthRate ^ currentLevel)`. Tier 1 from the start, tier 2 after 6 bosses, tier 3 after 15 (that is how auto-upgrade checks it).
| Tier | Name | Text shown | Base cost | Growth | Max | Per level |
|---|---|---|---|---|---|---|
| 1 | Combat Manual | Raise base damage. | 5,000 | 1.45 | 40 | +4% damage |
| 1 | Iron Will | Increase base HP. | 4,000 | 1.43 | 40 | +4% HP |
| 1 | Evasion Steps | Increase dodge chance. | 9,000 | 1.48 | 40 | +2 dodge |
| 1 | Precision Training | Improve critical hit chance. | 10,000 | 1.48 | 40 | +1 crit |
| 1 | Sprint Practice | Gain Opening Speed. | 12,000 | 1.48 | 40 | +3 Speed |
| 1 | Defense Training | Reduce incoming damage. | 8,000 | 1.46 | 40 | +2 Defense |
| 1 | Pushup Routine | Faster Physical XP. | 6,000 | 1.45 | 40 | +12% XP |
| 1 | Training Manual | Bigger training returns. | 9,000 | 1.48 | 40 | +10% XP |
| 1 | Haki Focus | Faster Haki XP. | 15,000 | 1.48 | 40 | +10% Haki XP |
| 1 | Dock Ledger | More Beli from jobs. | 5,500 | 1.45 | 40 | +10% Beli |
| 1 | Lucky Hook | Better fishing Beli. | 7,000 | 1.45 | 15 | +10% fish Beli |
| 1 | Fisherman's Eye | +1 fishing luck per level. | 8,000 | 1.48 | 10 | +1 fishing luck |
| 1 | Quick Reel | -1s fishing cooldown. | 12,000 | 1.80 | 2 | -1 s |
| 1 | Bounty Poster Printer | More bounty per fight. | 20,000 | 1.48 | 40 | +12% Bounty |
| 1 | Skill Scroll I | Unlock 4th skill slot. | 50,000 | 1.00 | 1 | +1 move slot |
| 2 | Battle Hardening | Raise combat damage (Tier 2). | 150,000 | 1.42 | 40 | +6% damage |
| 2 | Endurance Training | Raise max HP (Tier 2). | 120,000 | 1.40 | 40 | +6% HP |
| 2 | Skill Amplifier | +5% skill damage per level. | 180,000 | 1.44 | 40 | +5% skill damage |
| 2 | Devil Fruit Mastery | Enhances fruit passive bonus. | 240,000 | 1.46 | 40 | +3% fruit passive |
| 2 | Equipment Luck | Better equipment drops. | 210,000 | 1.48 | 10 | +0.02 (never read) |
| 2 | Crew Stamina | Faster crew missions. | 105,000 | 1.40 | 10 | -8% (never read) |
| 2 | Storage Notes | Faster XP gain (Tier 2). | 135,000 | 1.42 | 12 | +8% XP |
| 2 | Beli Boost | Boost all Beli income. | 100,000 | 1.42 | 40 | +8% Beli |
| 2 | Rebirth Credit Boost | +5 credits per rebirth. | 500,000 | 1.00 | 1 | +5 credits |
| 2 | Skill Scroll II | Unlock 5th skill slot. | 500,000 | 1.00 | 1 | +1 move slot |
| 3 | Open Waters Mastery | Raise combat damage (Tier 3). | 150,000,000 | 1.52 | 50 | +8% damage |
| 3 | Haki Reinforcement | +6% DMG and HP per level. | 180,000,000 | 1.54 | 50 | +6% damage, +6% HP |
| 3 | Rebirth Boost | Improves all rebirth multipliers. | 240,000,000 | 1.56 | 10 | +2% of every rebirth bonus |
| 3 | Open Waters Atlas | +6% all Beli income per level. | 150,000,000 | 1.52 | 40 | +6% Beli |
| 3 | Conqueror's Aura | Chance to stun enemy. | 200,000,000 | 1.60 | 10 | +0.5% |
| 3 | Critical Mastery | Increase crit damage multiplier. | 250,000,000 | 1.58 | 10 | +0.05 crit multiplier |
| 3 | Bounty Hunter | Massive bounty gain boost. | 180,000,000 | 1.52 | 40 | +10% Bounty |
| 3 | Vitality Shield | Start combat with HP barrier. | 220,000,000 | 1.55 | 15 | +1% max HP barrier |
| 3 | Skill Scroll III | Unlock 6th skill slot. | 300,000,000 | 1.00 | 1 | +1 move slot |
| 3 | Crew Permit | Unlock another crew slot. | 750,000,000 | 2.20 | 3 | +1 crew slot |
`UpgradeCategories = {"Combat", "Training", "Economy", "Tier2", "Tier3"}` is "kept for legacy UI compat". Levels are stored under `state.Upgrades.T1/T2/T3`; older saves may hold the same upgrade under category keys, so reads add them all up (`getUpgradeLevel`) and writes merge them (`setUpgradeLevel`).

## 7.3 Jobs (17; `Progression.Jobs`), all 10 seconds long
Odd Jobs 1,000 (from the start); Dock Work 2,750 (Beat Captain Ironaxe); Delivery Routes 7,500 (The Clown); Village Guard 20,000 (The Black Cat); Bounty Hunting 55,000 (The Armored Pirate); Escort Mission 150,000 (Shark Captain); Pirate Raid 400,000 (The Smoke Marine); Navy Evasion 1,100,000 (The Sand Warlord); Open Sea Scout 3,000,000 (The Thunder God); Warlord Contact 8,000,000 (The Leopard Assassin); Revolutionary Work 22,000,000 (The Shadow Warlord); then the "New World jobs": Navy HQ Defector 60,000,000 (The Magma Admiral); Seafist Training 165,000,000 (The Steroid Shark); Chemical Smuggling 450,000,000 (The Gas Scientist); Colosseum Champion 1,200,000,000 (The String Warlord); Sweet Domain 3,300,000,000 (The Soul Empress); Demon Island Raider 9,000,000,000 (The Dragon Emperor). About x2.75 per step. No job for The Tin King or The Light Admiral. Payout rules: `08-income.md`.

## 7.4 Rebirth rules (`Progression.RebirthRules`)
- Needs Beli 200,000,000 x 2^rebirths and Bounty 1,000,000 x 2^rebirths (comments in the data), no Physical level gate.
- **Arc gate grows with each rebirth**: rebirth 1 needs Fishman Fortress cleared, 2 Execution Port, 3 Frozen Kingdom, 4 Desert Kingdom, 5 Sky Island, 6 Shipwright City, 7 Ghost Ship, 8 Grove Archipelago, 9 and later Great Prison / Navy HQ.
- Per rebirth: +25% XP, +20% Beli, +15% Bounty, +10% damage, +10% HP (half after the tenth).
- UI helper texts: current "1.00x" for Physical Training, Haki Training, Beli Gain, Bounty Gain; next "1.25x", "1.25x", "1.20x", "1.15x", and "Reward: +1 Reroll (each type)" (the code gives +5).
- **Paradise Rebirth** (one time): needs the boss of Great Prison / Navy HQ, the bosses of 12 named arcs (the list leaves out Grove Archipelago, whose fight cannot be won normally) and 50,000,000 Bounty. Gives +15% ATK and +15% HP for good and opens the last five arcs. Texts: label "Paradise Rebirth"; "Transcend Paradise and cross into the New World. Grants +15% ATK, +15% HP, and unlocks Arcs 13-17."; "Clear all 12 Great Sea arcs, defeat The Magma Admiral, and reach 50M Bounty."
- What a rebirth keeps and resets, credits, the rebirth shop prices: added below when `ActionRebirth` and `ActionRebirthShop` are read.

## 7.5 Training and Haki (from `ActionTrain.TrainingSync`, `Progression.HakiTracks`)
- One track trains at a time (`Haki.TrainingType`); switching is free and instant.
- **Physical**: 1000 XP per second x `_XPMult` x the Cook's mission boost. Next level needs `floor(20000 x level^1.75)` XP. Each level: +2 Damage, +15 MaxHP.
- **Armament / Observation / Conqueror**: 1000 XP per second x `_HakiXPMult` x the event "haki_boost" x the Cook's boost. Level L needs `20000 x L x (L+1)`. While a Haki trains, Physical gets nothing (`getXPPerSecond` returns 0). Armament also sets `Haki.ArmamentTier` 2 at level 5, 3 at 10, 4 at 15, 5 at 20.
- Unlocks at Physical 10 (Armament), 20 (Observation), 25 (Conqueror).
- What a Haki level really gives (the power formula): Armament +3 Damage and +0.5 crit; Observation +1 dodge and +1 anti-dodge; Conqueror +5 Damage and +25 MaxHP. Fight effects of Haki (Elemental bodies, entry stun, defense down): `06-combat.md`.
- What the data file SAYS they give (`HakiTracks`, shown on the Train page):
  - Armament Haki: "Coat your body in Haki. Increases damage and pierces enemy defense." Unlock "Physical level 10". Level 1 "+5% damage"; 5 "+10% damage, pierce 10% enemy DEF"; 10 "+15% damage, pierce 15% enemy DEF"; 15 "+20% damage, pierce 20% DEF, bypass barriers"; 20 "+25% damage, pierce 25% DEF, bypass barriers".
  - Observation Haki: "See the future. Each level increases dodge chance and combat awareness." Unlock "Physical level 20". Level 1 "+4% dodge per level"; 10 "See boss next move in combat"; 15 "Dodge counter-attack: +30% damage on dodge"; 20 "40% dodge, see boss full pattern, counter deals 50% bonus".
  - Conqueror's Haki: "Rare innate power. Dominate enemies before the fight begins." Unlock "Physical level 25". Level 1 "5% enemy DEF down on entry"; 5 "10% DEF down on entry"; 10 "15% DEF down + 5% stun chance on entry"; 15 "20% DEF down + 10% stun + Domination aura"; 20 "25% DEF down + 15% stun + growing aura each round"; 25 "30% DEF down + 20% stun + KO chance vs weak enemies".
  - `XPPerAction` 12 / 12 / 8 are in the data and unused by `TrainingSync`. Which of these texts the fight really honours is checked in `06-combat.md`.
- The save holds a training `Title` ("Rookie I") and `NextUnlockText` ("Reach Physical Lv.3 to unlock stronger training options."); who sets them is noted when the Train page is read.

## 7.6 Buying an upgrade (`ActionUpgrades.BuyUpgrade {UpgradeName, Count}`, 72 lines, read in full)
- `Count` is a number 1-999 or the text "max". Levels are bought one by one while Beli lasts, each costing `floor(BaseCost x GrowthRate^level)`.
- Tier 2 needs 6 bosses cleared ("<Name> requires 6 arcs cleared (Tier 2)!"), tier 3 needs 15 ("... 15 arcs cleared (Tier 3)!"). Maxed: "<Name> is maxed!". Cannot afford one level: "Need N Beli!".
- Sets the tutorial flag `FirstUpgradeDone`. Toast "<Name> → Lv.N" plus " (+k)" when several were bought.
- The category the client sends is ignored: the level is stored under the tier key (fixes an old exploit).

## 7.7 What a rebirth does (`ActionRebirth.Rebirth`, 221 lines, read in full)
Requirements: the gate arc's boss cleared (section 7.4), Beli >= 200,000,000 x 2^rebirths and Bounty >= 1,000,000 x 2^rebirths. Otherwise "Requirements not met!". **Beli and Bounty are not "paid": the whole save is wiped to the template**, then these are put back:
- **Kept**: the rebirth count +1; the four active build items, both stashes, the four "owned" lists; all gear owned and the four equipped pieces; equipped moves and the number of move slots; crew owned, equipped, crew slots, the Robux fourth slot; dungeon deepest floors; gamepasses; settings; achievements; lifetime counters (Beli earned, wins, rolls, jobs, fish); luck counters (`Pity`) and hard pity; flags (tutorial, unlock tier); gems and rebirth credits; Paradise Rebirth; `Story.BestStageEver`; first-purchase bonus and processed receipts; the whole Battle Pass; the daily block (streak, playtime, challenges); claimed events; the gear shop; the rebirth shop.
- **Unspent rolls are kept and +5 of every type is added** (+1 more with the perk Reroll Fortune). The comment says "+1".
- **Tier 1 upgrades keep 25% of their levels** (rounded down), or 100% with the perk Keep T1 Upgrades. Tier 2 and 3 upgrades are lost.
- **Lost**: Beli (back to 5,000), Bounty (0), story progress (back to East Blue Dawn stage 1), Physical level and all Haki levels and unlocks, the active job, tier 2 and 3 upgrades, fishing streak, the free-roll timer (back to 1,800 s).
- **Credits earned**: rebirth number x 10, plus 5 with the upgrade Rebirth Credit Boost.
- Toast "Rebirth N! +X credits. Progress reset. Multipliers increased." The first rebirth is told to the whole server: "<DisplayName> completed their first Rebirth!". Leaderboard updated. Analytics `logRebirth`.
- Setting `Settings.ConfirmRebirth` (default true) asks before (client side; see the Rebirth page).
**Paradise Rebirth** (`ParadiseRebirth`): checks in order "Already ascended to the New World!", "Defeat The Magma Admiral (Arc 12 boss) first!", "Clear all 12 arcs first! Missing: <arc>", "Need 50M Bounty to ascend!". It resets nothing: it sets `ParadiseRebirth = true` (+15% damage and HP for good). Toast "PARADISE REBIRTH! The New World unlocks. +15% ATK, +15% HP forever."

## 7.8 The rebirth shop (`ActionRebirthShop.BuyRebirthShopItem {Item}`, 97 lines, read in full), paid in rebirth credits
One-time perks (cost; toast): Job Efficiency I (50; "Jobs 10% faster!"; dead, the multiplier is never read), Gem Pack (50; "+150 gems!"), Veteran Instinct (75; "Start combat Focused 1T!"), Lucky Fisher (75; "+3 fish luck!"), Bounty Hunter (100; "+15% Bounty gain!"), Fish Auto Cast (100; "-1s auto-fish cooldown!"), Job Efficiency II (150; needs I; "Jobs 25% faster!"; dead), Crew Master (200; "Crew missions 25% faster!"; dead), Keep T1 Upgrades (250; "T1 upgrades survive rebirth!"), Reroll Fortune (250; "+1 each reroll type per rebirth!"), Haki Prodigy (300; "+25% Haki XP permanently!"), Auto Upgrade (400; "Auto-upgrade unlocked!"). Total 2,000 credits.
Stackable boosts, 20 each; cost of the next = base + bought x step: Eternal Strength (10 + 15n; "+5% DMG"), Eternal Vitality (15 + 15n; "+5% HP"), Beli Mastery (15 + 10n; "+5% Beli"), XP Mastery (15 + 10n; "+5% XP"), Critical Eye (20 + 15n; "+1% Crit"), Dodge Mastery (20 + 15n; "+1% Dodge"), Anti-Dodge Mastery (20 + 15n; "+2 Anti-Dodge"), Speed Demon (15 + 10n; "+3 Speed"), Defense Wall (20 + 15n; "+2% Defense").
Messages: "Already purchased!", "Requires <key> first!", "Need N credits! You have M.", "Already maxed!", "Unknown item!". Toast on a stackable: "<text> (k/20)".
Credits come only from rebirths (10 per rebirth number): rebirth 1 gives 10, rebirth 2 gives 20, ten rebirths give 550 in total.
