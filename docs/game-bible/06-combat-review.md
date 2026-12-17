# Game bible 6: combat design review

Phase 1, step 0. **Part 1 (this file, done 2026-10-24):** how the engine works, every boss, the skill map, findings.
**Part 2 (done 2026-10-24):** regular enemies arc by arc, every kit, teaching ladder proposal (sections 5-6). Open: owner answers to section 8.

Values (HP, damage) are ignored here; they get regenerated in Phase 2. This review is about **what a fight asks the player to decide**.
Engine: `src/ServerStorage/CombatResolver.lua` (read in full). Data: `data/stages.csv`, `data/skills.csv`.
Re-run the analyses: `node tools/analysis/bosses.js`, `node tools/analysis/skills.js`. Simulate any fight: `tools/sim/combat.lua`.

---

## 1. How a turn works (from the code)

**Start of fight** (`initSession`)
- **Who acts first:** player Speed >= enemy Speed (Lightning Fruit Awakened always goes first). Speed does nothing else except lower your dodge when the enemy is faster.
- **Start-of-fight effects:**
  - **Barriers:** Ocean Shield passive (10% max HP), Vitality Shield upgrade.
  - **Focused:** Ancient Clarity passive (2 turns), Veteran Instinct perk (1 turn).
  - **Rocks Era Power:** +3% DMG/HP per rebirth.
- **Mercy rule:** after 5 losses in a row on the same stage, enemy HP and damage drop 5%, up to 15% after 15 losses.
- **Conqueror Haki:** enemy defense -5% to -30%, chance to stun on entry at level 10+.

**Each round**, in order:
1. Cooldowns tick. Passives fire: Sun God regen 3%, Phoenix 5%, Solar 2%; Celestial +5% DMG every 3 rounds; Conqueror Presence 15% enemy skip; Conqueror Aura upgrade; Survivor Instinct below 30% HP.
2. Doctor crew regen, your DoTs, Regeneration buff (7%), execution hazard damage, enemy regen, enemy DoTs.
3. **Player and enemy act** (order by opener). A skipped turn ("__skip__") lets only the enemy act.
4. Effects tick down. Arena effects: Gas Field (% max HP/round), Bird Cage (every N rounds), Energy Steroids (enemy DMG stack + self-recoil), Dying Blaze (enemy ATK ramps below 20% HP), Scaling Anti-Dodge.
5. **Boss timer** (every boss): damage x1.15 at round 15, x1.35 at 20, x1.65 at 25, x2 at 28, x2.5 at 35, x3.5 at 40, **plus +5% per round after 20**. Bosses without phases also **enrage at 30% HP** (x1.4).
6. **Win/lose:** enemy at 0 = win. Player at 0 = loss (Sun God survives once at 1 HP). A NoWin fight that you survive to its round count = "CutsceneEnd" (counts as cleared).

**Your attack** (`doPlayerTurn`)
- **Skill choice:** your chosen skill if it's off cooldown. Otherwise the engine picks **the highest damage% x condition bonus**. Utility skills (0 damage) are never auto-picked.
- **Damage:**
  - **Base:** `Damage x skill%`
  - **Multipliers in order:** Skill Amplifier, Tempo (x1.15), condition bonus, enemy Exposed (x1.2), passives, enemy defense (DR = def/(def+100), cap 75%; Break cuts def by 35%), crit (chance cap 65%, x1.75; Perfect Cut x2.25), Armament (+5% per 5 levels and pierce), Conqueror def-down and aura.
  - **Reductions after that:** your Weakened/Demoralized debuffs (cap -50%), Shadow Steal, Logia resistance (bypassed at Armament 15), enemy barrier (bypassed at Armament 15).
- **Multi-hit and scaling finishers** compute per hit. **Invisible enemies** make you miss outright (PlayerMissChance).

**Enemy attack** (`doEnemyTurn`)
- **Move choice:** the move pattern cycles in order. Special cases: if you're below 30% HP it uses its **strongest** move; if it's below 50% HP and has a heal or shield, it uses that.
- **Damage:** `enemy Damage x move mult`, then boss timer, phase and enrage boosts, your Weakened on it (x0.82), Unyielding passive (x0.95).
- **Your defense:** Defense% (cap 75%) +25 points while Guarded.
- **Your dodge:** `dodge - (enemy anti-dodge - your anti-dodge bonus)`, -0.5% per point of speed the enemy has over you (max -15%), **-15% per dodge after 3 dodges in a row**, plus Observation +2%/level (max +40%), cap 55%. NoDodge moves can't be dodged. Observation 15+ counter-attacks on dodge.
- **After the hit:** barrier absorbs, Reflect returns 30%, then the move's Effect: stun you, deny healing, slow you, poison/burn/bleed you, expose you, weaken you, demoralize you, or raise its own defense.

**Statuses, exact effects**

| On enemy | Effect | On you | Effect |
|---|---|---|---|
| Exposed | takes +20% damage | Guarded | +25 defense points |
| Weakened | deals -18% damage | Focused | +15% crit chance |
| Break | defense -35% (or +10% dmg if def 0) | Tempo | +15% damage |
| Slow | its anti-dodge -15 | Regeneration | heal 7% max HP/round |
| Burn / Bleed / Poison | 35% / 30% / 8% of your Damage per round | Barrier | absorbs X% max HP |
| Stun | skips its turn; then immune for stun length + 2 | DodgeUp | +X% dodge |
| | | DebuffImmune, Reflect | block debuffs; return 30% of hits |

Reapplying a status within 1 round of it expiring halves its duration (diminishing returns).

---

## 2. Engine findings

| # | Finding | Evidence | Effect on players |
|---|---|---|---|
| C1 | **Move types are never read.** "Evasion", "Buff" and "Poison" moves without an `Effect` do only their damage multiplier. | No code reads `move.Type`; `tools/analysis` lists 6 such moves | The Clown's Split Escape (1 damage), Black Cat's Butler's Calm, Hypnotist's Hypnosis, Armored Pirate's MH5 Poison Gas (x2, no poison), Shark Captain's Shark Dive are fake mechanics |
| C2 | **Arcs 1-5 bosses have no working mechanics** (only damage cycles, plus C1's fakes) | `bosses.js` | The first hours teach nothing about skills or statuses |
| C3 | **Auto-pick ignores 90 utility skills** (Guard, Barrier, Heal, DodgeUp, Cleanse...) | `doPlayerTurn` picks max damage% | Auto-fight and timed-out turns play badly; utility only matters if players click it |
| C4 | **Boss timer is hidden.** From round 15 bosses ramp to x3.5 damage and +5%/round. | `CombatResolver.lua:1049-1067` | Long fights end in sudden, unexplained deaths; earlier I wrongly said bosses can't threaten you (flaw 22, corrected) |
| C5 | **Dodge stops working late.** Bosses from arc 12 have anti-dodge 60-84 (dodge caps at 55) and NoDodge finishers. | `bosses.js` | Dodge builds and Observation Haki are dead investments in the late game |
| C6 | **"Armor Harden" (DefenseUp 999 turns) stacks every cycle** on arc 16-18 bosses. | patterns + `DefenseUp` handling | Boss defense silently climbs all fight long |
| C7 | **Brace text says "30% less damage"; code gives +25 defense points** (cap 75%). | `Skills.lua`, `CombatResolver.lua:817` | Tooltips lie |
| C8 | **The Light Admiral fight can be lost.** Your attacks do nothing for 10 rounds, but his 420-damage burn attacks still land. | `NoWinRounds` handling | A weak build dies in a fight it's not allowed to win, and must retry a cutscene |
| C9 | **Duplicate skill names** "Liberation" (Darkness / Sun God Fruit) and "Absolute Justice" (Iron Justice style / Magma Fist weapon). Skills are looked up by name, first match wins (`Utils.lua:52-59`). | `skills.js`, `Utils.deepFind` | *Confirmed:* Sun God's Liberation (debuff immunity) fires Darkness Fruit's 490% triple-DoT attack; Magma Fist's 830% Absolute Justice fires Iron Justice's 560% version |
| C10 | **`targetBarriered` can never be true**; nothing puts a barrier on an enemy. | `applyEffects`, enemy effects | 1 skill has a dead condition bonus |
| C11 | **First fight is won about 20% of the time** at the start, and ends at about 2% HP. | `tools/sim/combat.lua` | Tutorial step 1 locks new players (flaw 23) |
| C12 | **Speed only decides who acts first** (and lowers dodge if slower). | `initSession`, dodge code | Speed upgrades and items are near-useless once you're faster |

## 3. Every boss

| Arc | Boss | What the fight does | Choice it asks | Problem | Proposal (for review) |
|---|---|---|---|---|---|
| 1 | Captain Ironaxe | 6-move damage cycle, two heavy hits | None | No mechanic; first boss teaches nothing | Telegraph "Command Strike" a turn early; Brace before it = the lesson "guard the big hit" |
| 2 | The Clown | Cycle incl. "Split Escape" (fake, C1) | None | Lore says blades pass through him; nothing in code | Make him resist slash/blade skills, so a punch style matters; Split Escape = real dodge buff |
| 3 | The Black Cat | "Hundred Slash" can't be dodged | Small (dodge vs guard) | Butler's Calm fake | Real speed buff ("Butler's Calm" = acts twice next round); teaches Slow |
| 4 | The Armored Pirate | Poison Gas x2 (fake, no poison) | None | MH5 gas lore unused | Real poison; first boss where Cleanse/Regen matter |
| 5 | Shark Captain | Cycle incl. "Shark Dive" (fake) | None | | Shark Dive = untargetable 1 turn (wasted attack unless you guard/buff) |
| 6 | The Smoke Marine | Logia 20%, Smoke Net slows you | First real one: Armament vs logia | Logia bypass needs Armament 15, far away | Introduce Haki here as the answer (Armament unlock timed near arc 6) |
| 7 | The Tin King | Phase at 50%: new moves, +15% dmg | Little | | Fine base; make phase visible ("he eats his own cannon...") |
| 8 | The Sand Warlord | Weakens you, 2 phase shifts, Poison Hook at 30% | Cleanse, finish fast | | Good; keep and showcase |
| 9 | The Thunder God | Logia 50%, stun, burn, 3.5x "Raigo" | Brace before Raigo, haki | Stun can lock you | Good spectacle boss; telegraph Raigo |
| 10 | The Leopard Assassin | Def 40, heal 25% at 65%, 2 phases | Break vs defense | | Good; Break teaches itself here |
| 11 | The Shadow Warlord | Shadow Steal -15% dmg until reclaimed, 2 phases | Burst early to reclaim | Reclaim target invisible in UI | Show the reclaim bar |
| 12 | The Light Admiral | Survive 10 rounds, you can't hurt him | None (C8) | Waiting; can still lose | Survival puzzle: Guard/Barrier/Cleanse choices decide HP left = reward tier; can't fail the story |
| 13 | The Magma Admiral | Burns, Absolute Justice (NoDodge 3.5x), phase | Guard timing | | Good; telegraph Absolute Justice |
| 14 | The Steroid Shark | Energy Steroids: dmg stacks, recoil hurts him | Survive vs race | AD 60 kills dodge | Good idea; show stacks |
| 15 | The Gas Scientist | Gas field % max HP per round after 50%, poison | Race + regen | AD 65 | Good |
| 16 | The String Warlord | Bird Cage every N rounds, Armor Harden stacking | Burst before cage closes | C6 stacking hidden | Show cage timer; cap the defense stacking |
| 17 | The Soul Empress | Weakens, Armor Harden, 4x NoDodge | | C6 | Give her a counterplay (e.g., Cleanse removes Soul Steal) |
| 18 | The Dragon Emperor | Dying Blaze ramp, Thunder Club weakens, 4x NoDodge, AD 78-84 | Burst at the end | C5, C6 | Final boss deserves a multi-phase signature fight |

**Pattern:** the late game (arcs 8-18) has real mechanics but most are invisible to the player. The early game (arcs 1-5), the part new players see, has none.

## 4. Skill map (308 skills)

- **By source:** Fruit 129, Style 109, Weapon 67, Haki 2, Basic 1 (Punch). Every one of the 101 fruits, styles and weapons has its own skills: 49 have 3, 27 have 2, 21 have 4, 4 have 5.
- **By tag and damage%:**

| Tag | Count | Damage% (min / median / max) |
|---|---|---|
| BASIC | 38 | 100 / 125 / 155 |
| PRESSURE | 77 | 0 / 310 / 630 |
| BURST | 103 | 0 / 390 / 745 |
| FINISHER | 8 | 235 / 800 / 850 |
| UTILITY | 82 | all 0 |

- **Effects skills apply:** Exposed 59, Bleed 53, Weakened 45, Guarded 39, Barrier 32, DodgeUp 31, Burn 30, Break 27, Focused 25, Stun 19, Regeneration 17, Slow 16, Tempo 14, Cleanse 12, HealPercent 10, Poison 4, others rare.
- **Conditions skills reward:** targetExposed 34, targetBroken 20, targetWeakened 15, targetSlowed 6, targetBleeding 6, openerWon 4, others 1-3 each. So the main combo language is **Expose/Break, then burst**.
- **Holes:**
  - Poison is nearly unused (4 skills, 8% DoT rate).
  - Burned is rewarded by only 3 skills.
  - targetBarriered is impossible (C10).
  - 90 non-damage skills are invisible to auto-fight (C3).

## 5. Part 2: regular enemies, arc by arc (`node tools/analysis/enemies.js`)

| Arcs | What enemies do beyond plain hits |
|---|---|
| 1-5 (22 stages) | Nothing, except the Black Cat's NoDodge hit. 9 stages have no move pattern at all (random 80-120% hits). |
| 6 | First mechanics: slow, logia resistance, defense, all on the boss |
| 7-9 | Phases, exposed, weakened, slow; arc 9 adds a hazard timer, stun and burn |
| 10-11 | Regular enemies get mechanics: invisibility (miss chance), regen, bleed, demoralize, defense buffs |
| 12 | Light Admiral scripted fight only |
| 13 | 10-stage admiral gauntlet; **reuses the Light Admiral (stage 7) and the String Warlord (stage 8)**, whose own arc is 16 |
| 14-18 | High anti-dodge on almost every enemy, NoDodge on regulars, gas fields, energy steroids, stuns, poison |

**E1. No enemy has defense before arc 6,** so the 27 Break skills only add +10% damage for the first 5 arcs.
**E2.** Owner decision (`07-decisions.md`): arc 1 = pure fighting that still costs HP; ramp after; danger from arc 3. Today arcs 1-5 are all the same and there's no ramp.

**Proposed teaching ladder** (one new idea per arc; values set in Phase 2):

| Arc | New idea | How the arc teaches it |
|---|---|---|
| 1 | Just fight | Plain enemies that cost 30-50% HP; boss hits harder near the end. No mechanics. |
| 2 | Big hits can be guarded | Bosses show their next move; heavy hits are telegraphed; Brace before them pays off |
| 3 | Danger + statuses | First status on you (Black Cat bleed, NoDodge), first combo for you (Expose then burst) |
| 4 | Sustain | Real poison gas (Armored Pirate); Cleanse and Regen matter |
| 5 | Defense and Break | First enemies with defense; Break skills finally useful |
| 6 | Haki | Logia enemies; Armament Haki is the answer (unlock timed to match) |
| 7+ | Existing mechanics | Phases, hazards, invisibility... already in data; make each one visible in the UI |

## 6. Part 2: fruit, style and weapon kits (`node tools/analysis/kits.js`)

| Rarity | Kits | Best skill, average | Skills per kit | Combos with itself |
|---|---|---|---|---|
| Common | 18 | 175% | 2.7 | 7/18 |
| Uncommon | 13 | 225% | 3.1 | 8/13 |
| Rare | 13 | 263% | 3.1 | 6/13 |
| Epic | 16 | 368% | 2.8 | 9/16 |
| Legendary | 22 | 553% | 3.3 | 19/22 |
| Mythical | 13 | 637% | 4.6 | 10/13 |
| Secret | 6 | 803% | 4.0 | 3/6 |

**K1. Hidden structure:** free (zero-cooldown) attacks come from styles (13) and low-rarity weapons (10), plus 3 fruit skills. Rare fruits and weapons are all cooldown "big moves". So in practice: **style = your basic attack, fruit and weapon = your specials.** Good design; never explained to the player.
**K2. The synergy bonus works against K1.** 3 skills from the same source type give +10% skill damage, 4 give +20% (`BuildCalculator._applySkillSynergies`). That rewards stacking one source, not combining a style, a fruit and a weapon.
**K3. Rarity scales well overall** (175% to 803%), with one inversion: 5 Legendaries (Desert King, Heaven, Leopard, Shadow Fruit, Divine Staff) beat the Mythical average.
**K4. Low-rarity kits have no identity.** Cutlass, Katana and Pipe are each two plain basic hits; common fruits have 2 skills, often a basic plus one utility.
**K5. 39 of 101 kits don't combo with themselves,** mostly Common to Epic. 8 kits reward a status they can't apply (they need another kit), which is fine if the game shows it.
**K6. Poison is nearly unused** (4 skills, 8% damage rate).

## 7. Questions for the owner (part 1, answered: see `07-decisions.md`)
1. Should early bosses (arcs 1-5) get one simple real mechanic each, as proposed in the boss table?
2. Should the boss timer be visible (a "rage" meter), or replaced by clearer mechanics?
3. Light Admiral: keep a can't-win fight, but make it a survival challenge with reward tiers?
4. Dodge: fix it as a late-game stat (cap anti-dodge below the dodge cap) or make it an early-game style?
5. Auto-fight: should it learn to use utility skills (simple rules: guard before telegraphed big hits)?

## 7b. Cooldowns and real power (`node tools/analysis/rotation.js Fruit|Weapon|Style`)
Rotation sim: Jab (110%, no cooldown) + a kit's 2 strongest skills, best available skill each turn (the game's auto-pick rule), 30 turns.

| Rarity | Fruit: avg damage% per turn | With 1 cooldown reduction | Weapon: per turn |
|---|---|---|---|
| Common | 127% | 135% | 122% |
| Uncommon | 144% | 161% | 129% |
| Rare | 150% | 169% | 147% |
| Epic | 194% | 234% | 174% |
| Legendary | 242% | 303% | 244% |
| Mythical | 240% | 304% | 255% |
| Secret | 278% | 350% | 281% |

- **R1.** On paper the best skill grows 4.6x from Common to Secret; in a real rotation damage per turn grows only **2.2x**, because big skills have 5-7 turn cooldowns.
- **R2.** **Mythical fruits equal Legendaries in damage** (240% vs 242%). Ice Fruit: Awakened (180%) and Lightning Fruit: Awakened (202%) are weaker than most Epics. Their value is passives and utility, which players can't see.
- **R3.** **One point of crew cooldown reduction = +20-35% damage** at high rarity, as much as a full rarity tier. The only source is crew (whole turns; 1 point halves every cooldown).
- **R4.** Common fruits Split and Slip barely beat Jab alone (118%, 115%).

## 7c. How skills connect to gear, upgrades and prestige
Damage per turn = **Damage stat x average skill% x skill multipliers x crit**, where Damage stat = flat x (1 + one additive pile). Ranked by how much each source can multiply late-game damage per turn (formulas from `BuildCalculator` and `CombatResolver`):

| Source | Kind | Max effect | Notes |
|---|---|---|---|
| Upgrades into the damage pile (Combat Manual, Battle Hardening, Open Waters Mastery, Haki Reinforcement) | Beli | about **x12** | 40-50 levels each, +4-8% per level, all additive |
| **Skill Amplifier** (upgrade) | Beli | **x3.0** | +5% skill damage per level, 40 levels; a separate multiplier, not diluted. The biggest single multiplier in the game |
| Crit chance (cap 65%) + Critical Mastery (crit x1.75 to x2.25) | upgrades, items, prestige | about **x1.8** expected | Crit chance comes from Precision Training, Critical Eye (prestige), items, Armament Haki |
| Fruit/weapon kit choice (rotation) | gacha | **x2.2** Common to Secret | Plus the item's own +% into the pile (diluted late, flaw 17) |
| Crew cooldown reduction | crew | x1.2-1.35 per point | Only source of cooldown changes |
| Same-source skill synergy | loadout | x1.1-1.2 | Rewards stacking one source (K2) |
| Prestige stackables (Eternal Strength, Critical Eye...) | rebirth credits | +1.0 into the pile, +20% crit | Diluted like everything else in the pile |
| Equipment (4 slots) | drops, shop, crew | +0.04 to about +0.58 each into the pile; crit, defense, anti-dodge, speed | **No gear affects skills** (no cooldowns, no skill damage, no set bonuses) |
| Rebirths | rebirth | +0.10 each into the pile | Halved after 10 |

**P1. Beli upgrades decide power, not the build.** Upgrades multiply damage about x36 (pile x12 times Skill Amplifier x3); the gacha build about x2.2. For a fighting game built around "the best skills", that's the wrong way round. Phase 2 should shift weight to the build.
**P2. Gear has no link to skills.** No set bonuses, no cooldown or skill-damage gear: gear is pure stat padding.
**P3. Fruit passives are scaled by Devil Fruit Mastery** (+3% passive strength per level, 40 levels), and those passives are what Mythical/Secret fruits really offer (R2). That's invisible to players.

## 7d. Statuses, stacking, infinite loops, equipping (tested 2026-10-24)
Probe: `tools/tests/status-stacking.lua` feeds made-up skills into the real engine. Equip checks: `tools/tests/skill-ownership.lua`.

| # | Finding | Evidence |
|---|---|---|
| S1 | **Statuses never merge or refresh; each use adds a separate copy with its own timer.** DoTs add up with no cap: 3 burns = 3x burn damage per round. | Probe: Burn5 used 3 rounds in a row, enemy loses 105/round (35 each) |
| S2 | Timers tick 1 per round from the round after use: Burn 5t = 5 rounds of damage; Burn 2t then 5t = two burns (2 and 5 rounds). Only brake: reapplying within 1 round of the same status expiring halves its duration. | Probe; `CombatResolver.lua:179-206` |
| S3 | DodgeUp copies add together (still capped at 55% total dodge). | Probe |
| S4 | Regeneration, Guarded, Tempo, Focused, Exposed, Weakened, Break, Slow don't stack in strength (the engine only checks "has it"). Reusing them only extends coverage. | Probe: Regen x3 heals the same as x1 |
| S5 | **Cleanse is backwards.** It removes your own Exposed/Break/Weakened/Slow from the enemy, and never removes your poison/burn/bleed/weaken. 12 skills are affected: Desert Mirage, Heaven's Gate, Shadow Swap, Magma Baptism, Oasis Guard, Mantra Shield, Marine Fortress, Shadow Armor, Veteran's Resolve, Impact Absorb, Magma Shell, Thunder Guard. | Probe: your poison kept ticking; your Exposed on the enemy vanished. `CombatResolver.lua:150` |
| S6 | **All 5 Mythical/Secret bloodline passives never activate** (Rocks Era Power, Ancient Clarity, Solar Vitality, Celestial Authority, Overwhelming Presence). Passives only switch on through equipped skills, and bloodlines have none. | `ActionFight.lua` passive loop |
| S7 | Fruit/style/weapon passives only work while one of that item's skills is equipped; never explained to players. | Same loop |
| S8 | **Exploit (fixed):** `EquipSkill` accepted any skill name, so a client could equip any skill and its item's passive. Now one ownership rule (`BuildCalculator.canUseSkill`) is used by equip, auto-equip and fight start. | `tests/skill-ownership.lua` 6/6 |
| S9 | **Infinite HP: no**, but bosses are the only enemies with a rage timer, so a heavy sustain build (Regeneration 7% + Phoenix 5% x up to 2.2 with Devil Fruit Mastery + Doctor 2% + Desert Drain 10% lifesteal) can outlast regular enemies indefinitely. **Infinite dodge: no** (cap 55%, -15% per dodge after 3 in a row), **but** Observation Haki's +2%/level (max +40%) is added *after* that penalty, so a high-Observation player keeps about 40-55% dodge on every hit with no chain limit, plus counter-attacks at Observation 15+. **Stun lock: no** (enemy immune for stun length + 2 after a stun). | `CombatResolver.lua:822-851`, `:29-45` |
| S10 | **Skill slots:** 3 base; Skill Scroll I/II/III upgrades (50K, 500K, 300M Beli) +1 each; Archaeologist crew +1; max 6. Auto-equip (after a roll or stash swap) fills empty slots by damage, never with utility skills. | `BuildCalculator`, `ActionReroll.autoEquipBestSkills` |
| S11 | Every crew and gear bonus key has working code. Text mismatches: Navigator says "+8% Beli from jobs and fishing" but fishing ignores Beli multipliers; Marine Captain says "Armament" XP but boosts all Haki XP. | `_applyCrewBonuses` |

## 8. Questions for the owner (part 2)
1. Approve the teaching ladder (one new idea per arc, section 5)?
2. Make kit roles explicit: style = basic attacks, fruit and weapon = specials (K1)?
3. Replace the same-source synergy bonus with one that rewards combining style + fruit + weapon (K2)?
4. Arc 13 reuses the Light Admiral and the String Warlord (whose arc is 16): keep, or replace with other admirals/warlords?
5. Give low-rarity weapons and fruits a small identity each (K4)?
6. Late game, should the build (skills, fruit, weapon, gear) decide power more than Beli upgrades (P1)? Today upgrades are worth about x36, the build about x2.2.
7. Should gear connect to skills (cooldown reduction, skill damage, set bonuses tied to a fruit or style) (P2)?
