# 9. Gear, the gear shop and dungeons

Read in full (NOW): `Actions/ActionEquip.lua` (43), `Actions/ActionShop.lua` (56), `Actions/ActionDungeon.lua` (645), the gear section of `Pools.lua` (through `catalogs/gear.md`, every piece), `Progression.lua` (dungeons, milestones, rarity weights), `BuildCalculator.generateShopSlots`.

## 9.1 Gear: 169 pieces, four slots
- Slots: Hat (30 pieces), Armor (50), Boots (27), Accessory (62). One piece per slot (`Equipment.Equipped`). Everything ever obtained stays in `Inventory.EquipmentOwned` (a list of names; no duplicates, no selling, no levels).
- Rarity spread: 19 Common, 25 Uncommon, 29 Rare, 39 Epic, 35 Legendary, 22 Mythical. No Secret gear.
- Sources (`Source`): **Dungeon 97**, **Boss drop 34**, **Dungeon drop 17**, **Store 14**, **Fishing 7**.
- What gear gives: `DMGMult` and `HPMult` into the two power sums (section 7.1), shown as text such as "+4% DMG", "+16% HP", "+48% DMG, +35% HP, +12% Crit". Many texts also promise Crit, Anti-Dodge, Dodge, Defense, "Dodge Resist" or "stun resist"; **the power formula only reads DMGMult, HPMult (and legacy flat DMG/HP) from gear**, so those extra words are text only unless another script reads them (checked in `06-combat.md`).
- **Store gear** (14): three each of Common, Uncommon, Rare, Epic, one Legendary, one Mythical. First ones: Battered Cap (+4% DMG), Old Boots (+4% HP), Worn Vest (+8% HP), Marine Cap (+8% DMG), Marine Boots (+8% HP), Marine Coat (+16% HP).
- **Boss drops**: each boss stage has a `DropTable` (for example Commander's Coat 12% and Ironaxe Edge 8% from Captain Ironaxe; see `03-story-bosses.md`). **"Enchanted" versions** exist for boss pieces (Enchanted Ironaxe Edge Epic +18% DMG ... Enchanted Desert Syndicate Cloak Mythical +48% DMG, +35% HP, +12% Crit; Enchanted Cipher Agent Badge; Enchanted Ghost Ship Sickle ...). How they drop: ActionFight (`06-combat.md`).
- Fishing gear: Deep Sea Rod, Captain's Compass, Sea King Scale Armor, Angler's Trophy (5% from a Treasure Chest), and three more with source Fishing.
- `EquipItem {ItemName}`: must be owned; goes into its slot; toast "Equipped: <name>". `UnequipItem {Slot}`: "Nothing equipped in <slot>" / "<name> unequipped."

## 9.2 The gear shop (`ActionShop`)
- Six slots, each a different Store piece no rarer than the current arc allows (East Blue Dawn: Uncommon; Clown Harbor: Rare; Quiet Shore, Sea Restaurant: Epic; Fishman Fortress to Frozen Kingdom: Legendary; Desert Kingdom on: Mythical). With only 14 Store pieces the shop soon repeats.
- Price by rarity: Common 5,000; Uncommon 15,000; Rare 40,000; Epic 120,000; Legendary 400,000; Mythical 1,200,000 (Secret 5,000,000 is in the table but no Secret gear exists).
- `BuyShopItem {SlotIndex}`: "Invalid slot.", "Already sold!", "Not enough Beli! Need N", "Purchased: <name>". A bought slot stays marked Sold until the next refresh.
- Free refresh every 300 s for everyone online; `RefreshShop` (paid): costs `floor(50,000 x 1.42^B)` Beli, 30 s cooldown ("Shop refresh on cooldown! Wait Ns", "Need N Beli to refresh!", "Shop refreshed!").

## 9.3 Dungeons (`ActionDungeon`): endless floors, one fight per floor
Seven are defined; each opens when its arc's boss is cleared ("Clear <arc> boss first."):
| # | Name | Arc | Base HP | Base damage | Base speed | Base Beli | Base Bounty | Enemy names |
|---|---|---|---|---|---|---|---|---|
| 1 | Fishman Fortress Depths | Fishman Fortress | 2,100 | 55 | 136 | 125,000 | 4,000 | Fishman Grunts, Fishman Sniper, Six-Arm Swordsman, Fishman Martial Artist, Shark Captain |
| 2 | Desert Kingdom Ruins | Desert Kingdom | 12,000 | 75 | 165 | 900,000 | 28,000 | Desert Syndicate Agent, The Blade Man, Shadow Operative, The Sand Warlord |
| 3 | Ghost Ship Graveyard | Ghost Ship | 57,000 | 150 | 186 | 2,500,000 | 80,000 | Zombie Soldier, Invisible Hunter, The Shadow Warlord |
| 4 | Great Prison Level 6 | Great Prison / Navy HQ | 98,000 | 205 | 200 | 7,000,000 | 220,000 | Great Prison Guard, Poison Warden, The Magma Admiral |
| 5 | String Kingdom Colosseum | String Kingdom | 290,000 | 550 | 221 | 50,000,000 | 1,600,000 | String Tyrant Soldier, Stone Colossus, The String Warlord |
| 6 | Samurai Country Raid | Samurai Country | 700,000 | 1,200 | 242 | 140,000,000 | 4,400,000 | Beasts Pirate, The Wildfire General, The Dragon Emperor |
| 7 | Giant Kingdom | "Elbaf" (no such arc exists: unreachable) | 950,000 | 1,575 | 263 | 450,000,000 | 14,000,000 | Giant Warrior, Giant Chiefs, The Red Emperor |
Each has its own pool of 16-17 gear pieces (listed in `Progression.lua` and, with stats, in `catalogs/gear.md`), for example dungeon 1: Barnacle Shield, Coral Fragment, Seaweed Wraps, Fishman Wraps, Reef Blade, Tide Helm, Fishman Scale, Depth Treaders, Abyssal Shell Armor, Shark Saw Blade, Tidal Plate, Deep Current Hat, Shark Captain's Fin, Abyssal Trident, Drowned King's Plate, Leviathan Heart.

### A run
1. `InitDungeon {DungeonId}`: no fight in progress ("Finish your fight first!"), no run already ("You already have an active dungeon run!"); creates `Dungeon.ActiveRun {DungeonId, Floor = 0, AccumulatedBeli, AccumulatedBounty, AccumulatedDrops, AccumulatedRerolls, AutoFight = false}`; toast "Entering <name>...".
2. `InitDungeonFight`: floor +1. The enemy:
   - HP = `floor(BaseHP x 0.75 x (1 + 0.12 x floor))`, damage = `floor(BaseDMG x 1.8 x (1 + 0.18 x floor))`, speed = `floor(BaseSpeed x (1 + 0.02 x floor))`, defense = `min(floor(floor x 0.4), 55)`.
   - times the dungeon's **arc scaling** (`ARC_SCALING`, "shared with ActionFight: reduces enemy HP/DMG per arc"): arc 1 HP x0.20 damage x0.40; arc 2 0.22 / 0.30; 3 0.30 / 0.30; 4 0.35 / 0.30; 5 and 6 0.40 / 0.30; 7 and 8 0.45 / 0.35; 9 0.50 / 0.40; 10 and 11 0.55 / 0.45; 13 and 14 0.60 / 0.50; 15 and 16 0.65 / 0.55; 17 and 18 0.70 / 0.60 (arc 12 has no entry).
   - **Milestone floors** (`DungeonMilestones`): floor 10 and 25 "Mini-Boss" (HP x2.0, damage x1.5, Beli x3); 50 and 75 "Elite Boss" (x2.5 / x1.8 and x3.0 / x2.0, Beli x5); 100 "Dungeon Boss" (x4.0 / x2.5, Beli x10, drop at least Rare); after 100 every 25th floor is a Mini-Boss (x3.0 / x2.0, Beli x3). A milestone enemy is named "Elite <name>" and counts as a boss. Toast "Floor N" or "Floor N -- <label>!".
   - The enemy name is random from the dungeon's list. The fight uses the same engine as the story (`CombatResolver.initSession`), with the player's stats, Haki levels, live passives and equipped moves; **the player starts every floor at full health** (comment: "full heal each floor now").
3. `DungeonTakeTurn {SkillName}`: one turn; "__skip__" passes.
4. **A floor won**: Beli = `floor(BaseBeli x (1 + 0.15 x floor) x milestone Beli x _BeliMult)` and Bounty = `floor(BaseBounty x (1 + 0.20 x floor) x milestone)` are **paid at once**; gear: a milestone always drops, a normal floor drops with chance `min(0.03 + 0.0005 x floor, 0.10)`; a milestone also gives +1 roll of a random type (toast "Milestone reward: +1 <Type> Reroll!"); deepest floor recorded; daily challenge `DungeonFloors +1`; Battle Pass XP 150; toast "Floor N cleared!  +X Beli  +Y Bounty". Gear and rolls are **held in the run** until it ends.
   - Drop rarity weights by dungeon (Common / Uncommon / Rare / Epic / Legendary / Mythical): D1 40/30/18/8/3/1; D2 35/28/20/10/5/2; D3 30/26/22/13/6/3; D4 25/24/24/15/8/4; D5 20/22/24/18/10/6; D6 15/20/24/20/13/8; D7 10/18/24/22/16/10. Every 10 floors (up to floor 100): Common -2, Uncommon -2, Epic +2, Legendary +1, Mythical +1. If the pool has nothing of the rolled rarity, the next lower one is used. A piece already owned or already held in this run is skipped; a rarity switched on in **Auto-Salvage** is skipped (it is simply not kept: nothing is paid for it). Toast "Drop: <item> (<rarity>)!".
5. **A floor lost**: the run ends; held gear and rolls are still given ("Defeated on Floor N!  Floor N  |  +X Beli  |  +Y Bounty  |  k item(s)"). Losing costs nothing.
6. `RetreatDungeon` at any time: same payout; "Retreated at Floor N. Loot collected!  ..." or "Left the dungeon.".
7. `ToggleAutoFight` ("Auto-Fight ON/OFF") and `UpdateAutoSalvage {Rarity, Enabled}` ("Auto-Salvage <rarity>: ON/OFF"). Dead leftovers kept for old clients: `FleeDungeon` (= retreat), `PickDungeonBuff`, `DungeonRest` (do nothing).
Dungeon income does not multiply with the story (only `_BeliMult`), but floors are endless, so depth is the lever. The owner's save shows a record of floor 59 in Fishman Fortress Depths and milestone rows "Mini-Boss / Elite Boss / Dungeon Boss" on the page.
