# Game bible 9: combat rules 2.0 (proposal)

Status: **approved by the owner 2026-10-24** (explained in chat 2026-10-24). Numbers here are placeholders for the shape; real values come from the Phase 2 simulator.
Built on: the engine review (`06-combat-review.md`), owner decisions (`07-decisions.md`), change plan step A (`08-change-plan.md`).

## Goals
1. **Every turn is a real choice** (not "press the biggest number").
2. **Fights are short and readable:** normal enemy 3-6 turns, boss 10-16 (arc 1 shorter).
3. **Danger you can see coming:** telegraphed big moves, a visible rage bar, no hidden timers.
4. **Nothing infinite:** no endless dodging, healing stalls or stun locks.
5. **One rule set for both sides,** so enemies, bosses and later PvP opponents all play by the same rules.
6. **Built for the art:** every skill says which animation, effect and size it uses.

## 1. Turn flow
1. **Start of round:** statuses tick (DoT damage, regen, durations count down).
2. **Turn order:** whoever has more **Speed acts first, every round** (today only round 1). Haste and Slow change it, so they matter.
3. **Both sides act:** you pick a skill; the enemy uses the move it announced last round.
4. **End of round:** rage rises (if active), the enemy **announces its next move** (intent), phase checks happen.
- Win when the enemy reaches 0 HP. Lose at 0 HP. **Losing costs nothing but time** (retry anytime).
- **Mercy:** after 3 losses in a row on a stage, a visible "The enemy looks worn out" (-10% HP/damage, up to -20%). Today this is hidden and starts after 5.

## 2. Skill slots and roles
Every loadout has the same shape, so every build reads the same way:

| Slot | Comes from | Rules |
|---|---|---|
| **Basic** (1) | Your style | No cooldown. Always available. Builds Ultimate meter. |
| **Specials** (2, up to 3) | Fruit, weapon, style | Cooldowns of 2-4 turns. Setup, payoff, defense or utility. |
| **Ultimate** (1) | Fruit (or weapon) | Charged by a meter (hits, taking damage, statuses applied), not a cooldown. The big signature moment of each fight. |

- **Unlock ladder** (matches the arc teaching ladder): arc 1 = Basic + 1 Special; arc 2 = 2nd Special; arc 3 = Ultimate (when danger starts); 3rd Special from an upgrade later.
- **Roles are shown on the card** (icon + color): Basic, Setup, Payoff, Defense, Utility, Ultimate.
- **Combos are the core skill:** Setup skills apply a status; Payoff skills hit harder against it (today's Expose then Burst, but visible: the payoff card glows when its condition is met).
- **Synergy rewards mixing:** a style + fruit + weapon loadout gets the bonus, not three skills from one source (replaces today's same-source bonus).

## 3. Statuses: one rule set, both sides
**One copy per status per target.** Reapplying **refreshes the duration to the longer one** (Burn 2 then Burn 5 = Burn 5, not 7 and not two burns).
**Damage-over-time effects stack strength up to x3** (each reapply +1 stack, duration refreshed). Shown as one icon with "x2 / 3 turns".

| Status | Effect (placeholder values) | Stacks |
|---|---|---|
| Burn | damage each turn; burning targets heal 50% less | x3 |
| Bleed | damage each turn; extra damage when the bleeding target attacks | x3 |
| Poison | % of max HP each turn (the boss-killer DoT) | x3 |
| Exposed | takes +20% damage | no |
| Weaken | deals -20% damage | no |
| Break | -35% defense | no |
| Slow | acts last; -dodge | no |
| Stun | skips 1 turn, then immune to stun for 2 turns | no |
| Guard | takes -25% damage | no |
| Barrier | absorbs damage (shield HP) | no (refresh to the bigger shield) |
| Regen | heals % max HP each turn | no |
| Empower | deals +20% damage | no |
| Haste | acts first | no |
| Focus | +crit chance | no |
| Immune | blocks new debuffs; applying it cleanses yours | no |

- **Cleanse** removes your debuffs (fixed in code already).
- Enemies use the same statuses (no separate "PlayerPoison" types), which keeps PvP possible.

## 4. Defense, crit, dodge (structure; values in Phase 2)
- **Defense:** % damage reduction, capped (about 60%).
- **Crit:** chance capped (about 50%), crit damage multiplier from build.
- **Dodge stays low** (owner): cap about 20%. **After a dodge, your next dodge chance is halved**, so chains are rare. Observation Haki raises dodge *within* the cap (today it bypasses the chain penalty).
- **Some moves can't be dodged** (marked on the intent).

## 5. Enemies and bosses
- **Every enemy announces its next move** (icon + "heavy" / "status" / "buff"). Big moves charge for 1 turn first ("charging Raigo...") so players learn to Guard.
- **Enemy kits use the same skill system** as players (moves are skills with roles and effects), so mechanics like poison gas or dodge turns finally work (today's fake moves, flaw C1).
- **Phases** are marked on the boss HP bar (you can see the 50% line).
- **Rage bar (owner decision):** visible on bosses; after the target fight length it starts rising and damage grows **a little every turn** (smooth, e.g. +4% per turn), no jumps. Good builds rarely see it; slow builds feel pressure.
- **Light rage on all enemies after a long fight** (e.g., turn 20+), which removes endless healing stalls (finding S9).
- **Arc ladder:** arc 1 = plain enemies that still cost HP; arc 2 = telegraphed heavy hits; arc 3 = first statuses and real danger; arc 4 = poison/cleanse; arc 5 = defense/Break; arc 6 = logia/Haki; then existing mechanics, made visible.

## 6. Passives
- Rare+ bloodlines, fruits, styles and weapons can have one passive.
- **A passive is on while its item is active.** No hidden "equip one of its skills" requirement (today's rule; bloodline passives were dead because of it).
- Passive text appears on the item and in the fight's status bar.

## 7. Auto-fight (repeat clears only)
First clears are played by hand; auto unlocks for cleared stages, with x2 speed. Auto follows simple priorities, top first:
1. Enemy is charging a big move and Guard/Barrier is ready: defend.
2. HP below 35% and a heal is ready: heal.
3. Two or more debuffs on you (or a stun incoming) and Cleanse/Immune is ready: cleanse.
4. Ultimate meter full: Ultimate.
5. A payoff skill's condition is met: payoff.
6. A setup skill can enable a payoff next turn: setup.
7. Otherwise the strongest available attack.

## 8. Art hooks (for step G)
Every skill gets: **role**, **element** (fire, ice, lightning, magma, darkness, sand, smoke, light, gravity, string, poison, water, slash, impact, holy), **animation family** (from the style: fist, kick, blade, staff, gun, martial art), and **size** (Basic small, Special medium, Ultimate full-screen). Effects and animations are then made once per family/element/size and combined.

## 9. What changes in code (when approved)
- `CombatResolver` rebuilt around one status table and one combatant model (player and enemy alike).
- Skill data gains: role, element, animation family; enemy patterns become enemy skill lists.
- Fight UI shows intents, rage, phases, status stacks, roles (Phase 3).
- The simulator gets the new rules and the auto-fight priorities, and Phase 2 tunes all values against the pacing targets.
