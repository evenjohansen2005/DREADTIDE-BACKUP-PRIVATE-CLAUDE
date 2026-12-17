# 10. Crew: ten members, slots, missions

Read in full (NOW): `ReplicatedStorage/Data/Crew.lua` (146 lines; 4 lines differ from ORIG), `Actions/ActionCrew.lua` (182). Every mission row with every number is in `catalogs/crew.md`.

## 10.1 The members (each joins when a boss is beaten; `Source = "Story Unlock"`)
| Member (title) | Joins after | Passive while equipped | Who it is in the story |
|---|---|---|---|
| Swordsman | Captain Ironaxe | +10% combat damage | the wandering swordsman found in arc 1 |
| Navigator | The Clown | +8% Beli gain from jobs, fights, dungeons and crew missions (not fishing) | the cunning navigator of arc 2 |
| Sniper | The Black Cat | +6% Crit, +6 Anti-Dodge | the brave sniper of arc 3 |
| Cook | The Armored Pirate | +8% training XP speed | the best cook on the seas (arc 4) |
| Marine Captain | The Smoke Marine | +15% Haki XP gain (all three Haki) | the Smoke Marine himself (arc 6) |
| Doctor | The Tin King | recover 2% max HP at the start of each combat round | the reindeer doctor (arc 7) |
| Archaeologist | The Sand Warlord | unlocks a 6th combat skill slot | fought as an enemy in arc 8, then joins |
| Shipwright | The Leopard Assassin | all skill cooldowns tick 1 additional round per turn | arc 10 |
| Surgeon ("Surgeon of Death") | The Shadow Warlord | +12% Crit chance | arc 11 |
| Knight of the Sea | The Soul Empress in `Crew.lua` (`UnlockBoss`); the stage data gives him at The Steroid Shark (`CrewUnlock`) | +8% Defense, +6% HP | the fishman knight (arc 14) |
Comments in the data: the Doctor's regeneration "survives even Sand Warlord's Healing Denial (regen is passive, not skill-based: intentional design asymmetry)"; the Archaeologist's slot is "the most impactful crew passive"; the Shipwright makes "a 5-CD skill go from ready every 6 rounds to ready every 4 rounds (huge DPS gain)"; the Surgeon's "Room / HP-swap active ability is planned for Phase 3"; the Knight's "defense->damage conversion mechanic is planned for Phase 3". Code comments still call them Robin, Usopp, Nami, Sanji in places.
Which field actually hands out a member (`CrewUnlock` on the stage or `UnlockBoss` here) is settled when ActionFight is read (`06-combat.md`).

## 10.2 Slots (`EquipCrew {Slot, CrewName}`, `UnequipCrew {Slot}`)
- 4 slots exist. `Crew.UnlockedSlots` starts at 1; the tier-3 upgrade Crew Permit adds one per level (3 levels: 750,000,000 Beli, x2.2 each); slot 4 can also be opened by the gamepass "+1 Crew Slot" (`HasRobuxFourthSlot` / `Crew.MaxSlots`).
- Only owned members can be equipped. A member on a mission cannot be unequipped ("<Name> is on a mission!").
- Texts: "Slot not unlocked!", "Crew: <Name>" / "Slot cleared", "Slot N already empty.", "<Name> removed from crew.".
- **Passives stay active while the member is away on a mission** ("equipped = active").

## 10.3 Missions (`DeployCrewMission {CrewName, Tier}`, `CollectCrewMission {CrewName}`)
- Only an **equipped** member can be sent ("<Name> must be equipped to deploy!"). One mission per member. Sending costs Beli up front ("Need N Beli for this mission!"). Daily challenge counter `CrewMissionsSent +1`. Toast "<Name> deployed: back in Nm!".
- Three tiers for everyone: Short 3,600 s (1 h), Medium 10,800 s (3 h), Long 28,800 s (8 h). Real time: they finish while offline.
- Collecting after the end time ("<Name> not back yet: Nm Ns left."): Beli = a random whole number between `BeliMin` and `BeliMax`, times `_BeliMult`; then `EquipChance` to find a gear piece drawn from **every** piece whose source contains "Dungeon" or "Story" (not already owned); then the roll reward; then the Cook's boost. One toast joins the lines with bullets: "<Name> returned! +N Beli • Found: <item> • +1 <Type> Reroll • Training xN for Nm".
| Member | Cost S / M / L | Beli range S | M | L | Gear chance S / M / L | Extra |
|---|---|---|---|---|---|---|
| Navigator | 2,000 / 8,000 / 25,000 | 200K-400K | 900K-1.8M | 3.2M-6.4M | 15 / 40 / 70% | Long: +1 Style roll |
| Swordsman | 2,000 / 8,000 / 25,000 | 100K-220K | 500K-1M | 1.6M-3.2M | 20 / 45 / 85% | Long: +1 Style roll |
| Cook | 2,000 / 8,000 / 25,000 | 120K-260K | 600K-1.2M | 2M-4M | 15 / 35 / 70% | training x1.20 for 30 min / x1.35 for 90 min / x1.50 for 4 h; Long: +1 Style roll |
| Sniper | 2,000 / 8,000 / 25,000 | 150K-320K | 700K-1.4M | 2.4M-4.8M | 18 / 40 / 75% | `RerollChance` 15 / 35 / 60%, but only Long has a `RerollReward` (Fruit): the short and medium chances do nothing |
| Marine Captain | 10,000 / 40,000 / 120,000 | 1M-2M | 4.5M-9M | 16M-32M | 15 / 40 / 75% | Long: +1 Bloodline roll |
| Doctor | 30,000 / 100,000 / 350,000 | 3M-6M | 13M-26M | 48M-96M | 18 / 40 / 80% | Long: +1 Fruit roll |
| Archaeologist | 80,000 / 300,000 / 1,000,000 | 8M-16M | 33M-66M | 120M-240M | 18 / 42 / 80% | Long: +1 Bloodline roll |
| Shipwright | 200,000 / 800,000 / 2,500,000 | 10M-20M | 45M-90M | 160M-320M | 18 / 42 / 80% | Long: +1 Weapon roll |
| Surgeon | 500,000 / 2,000,000 / 6,000,000 | 20M-40M | 90M-180M | 320M-640M | 20 / 45 / 85% | Long: +1 Fruit roll |
| Knight of the Sea | 1,000,000 / 4,000,000 / 12,000,000 | 40M-80M | 165M-330M | 580M-1.16B | 20 / 45 / 85% | Long: +1 Bloodline roll |
- The Cook's boost multiplies Physical and Haki XP until `Training._MissionXPBoostUntil` (`BuildCalculator.getMissionXPBoost`).
- Mission Beli does not grow with the story (only with `_BeliMult`), so early members' missions become worthless late. The upgrade Crew Stamina ("Faster crew missions") and the perk Crew Master ("Crew missions 25% faster") are stored and never read by these actions.
- Rate limits: DeployCrewMission 2 s, CollectCrewMission 1 s.
