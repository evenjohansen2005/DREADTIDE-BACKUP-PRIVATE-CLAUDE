# 5. Moves ("skills"): the 308 things you press in a fight

Source: `src/ReplicatedStorage/Data/Skills.lua` (119 written inline, 189 appended by loops), the generated list `catalogs/skills.md` (every move with its numbers and text), statistics computed from `docs/game-bible/data/skills.csv` on 2026-12-08, and the rules in `06-combat.md` (how the engine applies them) and `07-power-progression.md` (slots, which moves you may use). The game's word is "skill"; the owner and the redesign say "move" in places. Same thing.

## 5.1 What a move is
One table row: `Name`, `SourceType` (Basic, Style, Fruit, Weapon, Haki), `SourceName` (the item it belongs to), `Tag` (its role), `DamagePercent` (of your Damage stat), `Cooldown` (turns), `EffectText` (short), `Desc` (long), `Effects` (a list of {Type, Target = "self" or "enemy", Turns, Value}) and optionally `ConditionBonus` ({Any = {conditions}, BonusPct}).
- **You do not learn or level moves.** A move belongs to an item; while that item is your active Style, Fruit or Weapon you may equip its moves. Roll the item away and its moves stop working ("Not from your current build, so fights skip it.").
- **Bloodlines give no moves at all** (stats and, at the top rarities, a passive). So a build's moves come from three items: the fruit, the style and the weapon, plus Punch and the two Haki moves.
- **Slots**: 3 at the start; +1 each from Skill Scroll I (50,000 Beli), II (500,000), III (300,000,000); +1 from the crew member Archaeologist; never more than 6.
- **Synergy**: 3 equipped moves of the same source type (all Fruit, all Style or all Weapon) give +10% skill damage, 4 or more +20%. Only the best one counts.
- An Awakened fruit may also use its base fruit's moves.

## 5.2 The numbers
- **By source**: Fruit 129, Style 109, Weapon 67, Haki 2, Basic 1 (Punch). Per item: 3 moves is normal (49 items), 2 (27), 4 (21), 5 (4), 1 (3).
- **By role (`Tag`)**:
  | Role | Count | Damage % (min / middle / max) | Cooldown (min / middle / max) | What it is |
  |---|---|---|---|---|
  | BASIC | 38 | 100 / 125 / 155 | 0 / 0 / 2 | the filler you press when everything else is cooling down |
  | PRESSURE | 77 | 0 / 310 / 630 | 2 / 4 / 6 | a hit that puts a status on the enemy (the "setup") |
  | UTILITY | 82 | all 0 | 4 / 5 / 7 | no damage: a buff, a barrier, a heal, a cleanse (the "defense") |
  | BURST | 103 | 0 / 390 / 745 | 4 / 6 / 7 | the big hit, usually stronger against a status (the "payoff") |
  | FINISHER | 8 | 235 / 795 / 850 | 5 / 7 / 7 | the biggest hit of the top items |
  The fight screen draws these as four bands: BASIC / SETUP / PAYOFF / DEFENSE.
- **By the rarity of the item it comes from** (moves, items, highest damage %, middle damage of its big hits):
  | Rarity | Moves | Items | Highest | Middle big hit |
  |---|---|---|---|---|
  | Common | 48 | 18 | 235 | 205 |
  | Uncommon | 40 | 13 | 275 | 250 |
  | Rare | 40 | 13 | 320 | 250 |
  | Epic | 45 | 16 | 500 | 368 |
  | Legendary | 67 | 22 | 720 | 515 |
  | Mythical | 41 | 13 | 740 | 680 |
  | Secret | 24 | 6 | 850 | 695 |
  **A Secret's big hit is about 3.4 times a Common's, on top of the item's own stat bonus.** Rare adds almost nothing over Uncommon; the real jumps are Epic and Legendary.
- **The strongest moves**: World's Strongest Slash 850% (Dragon Slayer Blade, Secret: Bleed 5T + Break 4T + Exposed 4T), Magma Judgment 830% (Magma Fist, Secret), Dimensional Rend 820% (Void Blade, Secret), World Shaker 800% (Tremor Fruit, Secret: +45% vs Exposed or Broken), Marineford Resolve 790% and Final Stand 745% (Great War Veteran, Secret), Great Eruption+ 740% (Magma Fruit: Awakened, Mythical), Inferno Storm 735% (Flame Fruit: Awakened, Mythical).
- **The 8 FINISHERs**: Demon Finish (Triple Blade Art, a Common style: 235%, +45% under 40% HP), Judgment (Conqueror's Will, Legendary: "300% + 80% per enemy debuff. Max 7 debuffs = 860%"), Berserk Slash (Black Blade, Legendary: 550%, costs 10% of your HP), and the five Secret ones above.

## 5.3 The statuses moves apply (how often, how long), and what each does in the engine
On the enemy:
- **Exposed** (59 moves, 3-4 turns): the enemy takes 20% more damage. The most common setup; 34 payoff moves ask for it.
- **Bleed** (53, 3-6 turns): 30% of your Damage per turn. **Burn** (30, 3-6): 35% per turn. **Poison** (4, 4-5): 8% per turn.
- **Weakened** (45, 2-4): the enemy hits for 18% less.
- **Break** (27, 3-4): the enemy's defense x 0.65 (or +10% damage if it has none). 20 payoff moves ask for it.
- **Stun** (19, 1-2): the enemy skips its turn; afterwards it is immune for (length + 2) rounds.
- **Slow** (16, 3-4): the enemy's anti-dodge is 15 points lower (you dodge more).
- Re-applying Exposed, Break, Weakened, Slow, Burn, Bleed, Poison or Stun within a round of it ending halves the new duration.
On yourself:
- **Guarded** (39, 3-5): +25 points of damage reduction. **Barrier** (32, 3-4; 10-25% of max HP): absorbs damage first. **DodgeUp** (31, 3-5; +10 to +25 points). **Focused** (25, 3-5): +15 points of crit chance. **Regeneration** (17, 2-4): 7% max HP a turn. **Tempo** (14, 2-5): +15% damage. **Cleanse** (12): removes your debuffs. **HealPercent** (10; 10-20% of max HP at once). **DebuffImmune** (2, 2-3 turns). **Reflect** (1: 30% of damage taken goes back for 2 turns).
- Special: `_SelfDamage` (3 moves: you pay 10-20% of your max HP), `_MultiHit` (2), `_ScalingFinisher` (1: Judgment).

## 5.4 Conditions ("+35% vs Slowed")
74 moves have one. The bonus is +25% to +45% (middle 35%). What they ask for, by count: target Exposed 34, target Broken 20, target Weakened 15, target Slowed 6, target Bleeding 6, you struck first (`openerWon`) 4, target Burning 3, target under 40% HP 2, target Stunned 2, and one each: you have Tempo, you are Focused, target has a barrier, you have a barrier, you have DodgeUp, you are above 70% HP, you are under 40% HP, you are Guarded, target Poisoned, target under half HP.
**So the whole move system is one loop: put Exposed or Break on the enemy, then press the big hit that asks for it.** Effects are applied before damage, so a move that exposes also profits from it.

## 5.5 The three moves everyone has
- **Punch** (Basic): 100%, no cooldown.
- **Armament Guard** (when Armament Haki is unlocked; cooldown 5): Guarded + Tempo for 1 to 5 turns by Haki level tier (1 at level 1, 2 at 5, 3 at 10, 4 at 15, 5 at 20), plus a barrier of 10% (tier 4) or 15% (tier 5).
- **Observation Read** (when Observation Haki is unlocked; cooldown 5): dodge +8/12/16/20/24 for 1 to 5 turns, anti-dodge +6/10/14/18 from tier 2, Focused from tier 4.
Conqueror's Haki has no move: it works by itself at the start of a fight (see `06-combat.md`).

## 5.6 How the moves are named (One Piece)
Moves carry the item's identity under the game's plain names: the Flame fruit's moves are fire moves, the three-sword style ("Triple Blade Art") has Twin Slash, Cross Cut, Lion Draw, Demon Finish; the fire kick style ("Firekick Art") kicks; the top items name the series outright in their texts ("The strongest swordsman's ultimate.", "Marineford Resolve", "World Shaker: The sea itself trembles."). The full per-item list is `catalogs/rollables.md`; the alias list is `17-glossary.md`.

## 5.7 What does not work or is thin (facts, for `19-what-to-change.md`)
- Auto-fight never picks a UTILITY move, so 82 of 308 moves are never used by an auto-fighting player.
- 38 BASIC moves differ only by their % (100 to 155).
- A move's element (fire, ice, lightning) exists only in its name: the engine has no elements, weaknesses or resistances. The hit effect on screen is chosen by words in the move's name.
- Almost every item of a rarity plays the same way (setup, then payoff); what differs is the number.
- Poison is nearly absent (4 moves) and weak (8% against Burn's 35%).
- The move list is built partly by loops in the data file (189 of 308), so a move cannot be found by searching for its definition line.
