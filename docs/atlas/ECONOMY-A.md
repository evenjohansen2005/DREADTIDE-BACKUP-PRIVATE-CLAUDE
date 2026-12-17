# ECONOMY-A: the currencies, the materials, the forge, trading later (brief 282, RUN A, Fable, 2026-12-17)

His words: "Gems, what are gems for? What is even the currency for the game? ... Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too? Get creative, amaze me, dont bore me." (282); "We have to monetize ALOT." (275)

The picture: `docs/atlas/economy/sheet.png` (code-drawn by `economy/make_sheet.py`, one pixel size, 4 screen px per art px; the two icons measured with `tools/pixelgrid.py` score 100%). Every icon is also a single file in `economy/icons/`. The enchanted cutlasses are a MOCKUP: no enchant exists in the game yet.

Labels: FACT (in the files), HIS (his words), PROPOSAL (mine), [GUESS] (every number here: mine, unmeasured; RUN B does the math).

---

## 0. The whole economy in three sentences (PROPOSAL)
- **DOUBLOONS make things STRONGER.** You get them by playing.
- **PEARLS make things MAGIC.** You get them by beating and catching things. They are never sold.
- **GEMS buy more TRIES.** You get some free every day, and Robux buys more.

And one rule that holds it together: **money buys time and tries, never the boss's own material.** A glowing green cutlass always means "this player beat Grandmother Moray many times". That is what makes an enchant worth showing off, and it is what keeps trading legal later (section 4).

## 1. THE THREE CURRENCIES

| | DOUBLOONS | PEARLS | GEMS |
|---|---|---|---|
| Look | a fat gold coin stamped with one curling wave (our tide mark), a second coin behind it | a white pearl in an open violet oyster | a cut sky-blue gem with two sparkles |
| For (a 10-year-old's sentence) | "Coins make my weapon and crew stronger." | "Pearls put a boss's power into my weapon." | "Gems give me another roll, another reroll, another chest." |
| Comes from | every kill, wave, boss, sold fish, sold weapons, AFK sailing, daily | fishing (oysters on the line), the FIRST kill of each boss on each sea, giants, the Dread Tide, the guild boss, weekly leaderboard prizes, the pass | daily claim, daily quests, guild chests, the pass, codes; and Robux packs |
| Goes to | UPGRADE +1..+10, crew levels, skill levels, the forge fee on every enchant and fuse, later the trade fee | ENCHANT, AWAKEN, the second enchant slot, the PEARL SHELF (earned-only looks) | grade rerolls, fruit rolls, crew rolls, keys, LOCK charms, luck potions, storage, FLAME rerolls, FORGE FIRE, doubloon sacks, looks |
| Robux? | no (the DOUBLE pass doubles them; gems buy fixed sacks) | **never, in any form** | yes: this is the one Robux buys |
| Tradeable later? | no | no | no |

**What disappears (FACT: these exist side by side today).**
- "Beli" -> DOUBLOONS. The plain word every child knows from every pirate story, and nobody else's money word. If he wants a word that is only ours: TIDEMARKS (the coin already carries the wave stamp) or GILT.
- The fight's coin wallet and the fishing coin wallet -> both ARE doubloons, one number on every page. Fishing keeps its own reason to exist because it is the best source of PEARLS and the only source of four sea materials. The fishing page is approved and frozen: only its counter's name and wallet change.
- Dice -> not a currency. A free daily roll shows as "FREE x3" on the ROLL button.
- Reroll stones -> gone. A grade reroll costs gems; free ones show as "FREE x1" on the reroll button.
- Keys and LOCK charms -> items in the hold with a count, never in the top strip.
- The top strip shows exactly three numbers, the same on every page: doubloons, pearls, gems.

**Why three and not two.** With only coins and gems, everything that matters ends up buyable. PEARLS are the proof currency: a full pearl counter says "I fished and I killed", and the things pearls pay for (enchants, awakenings, the pearl shelf) are the things other players SEE.

## 2. THE MATERIALS (16; the sheet shows each)
The rim colour is the rarity. Each one answers "why would I fight that again?".

| Material | Rarity | Drops from | What it is for (the reason to farm) |
|---|---|---|---|
| IRON SCRAP | COMMON | every wave; salvaging any weapon | upgrade steps +1 to +4 |
| BRINE SALT | COMMON | fishing, any water | upgrade steps (the temper bath), with scrap |
| CORAL BRANCH | UNCOMMON | fishing, reef fish | upgrade steps +5 to +7 |
| WARDEN'S LINK | UNCOMMON | the Harbour Warden | enchant SHACKLE; the +5 breakthrough |
| MOON SCALE | RARE | fishing at night | upgrade steps +8 to +10; the second enchant slot |
| LANTERN GLASS | RARE | Grandmother Moray | enchant GHOST-FIRE |
| SHELL PLATE | RARE | Old Snapjaw | enchant SHELLBREAK |
| TIDE SHARD | RARE | 1 from EVERY grade reroll, good or bad (STORE-CATALOGUE's proposal, kept) | 10 = one LOCK charm: a bad reroll still leaves something |
| TUSK SHARD | EPIC | Old Lance | enchant FROST LANCE |
| CENSER ASH | EPIC | the Bishop | enchant DROWNING SMOKE |
| REGENT SPINE | EPIC | the Red Regent | enchant VENOM CROWN |
| TRENCH PLATE | EPIC | the Trench Knight | enchant ROLLING GUARD; the +10 breakthrough |
| ABYSS INK | EPIC | deep fishing | AWAKEN; writes the weapon's TITLE on its card |
| LURE CORE | LEGENDARY | the Lantern Maw (giant) | AWAKEN a weapon; the enchant III step of any enchant |
| KRAKEN BEAK | LEGENDARY | the Kraken (giant / Kraken's chest guest) | FUSE two enchants into one weapon (the second slot) |
| DREADWATER | MYTHICAL | the Dread Tide event only | the DREAD finish: any enchant turns navy and teal, the CALAMITY colours. Cannot be earned any other week |

Rules (PROPOSAL):
- A boss ALWAYS drops 1 of its material; a no-card-wasted "clean kill" [GUESS: beaten in stage 3 without a crew mate down] drops 2. No empty kill, ever (COMMON rule 5).
- **THE HUNT.** One boss a day is "ANGRY" on a real clock: its material drops x2 and its ghost shows on the MODES sign. Never refreshed for gems or Robux (a paid refresh is a paid random item, STORE-CATALOGUE rule 2).
- Materials live in the ARMORY's hold as one row of tiles with counts. No new page.
- A drop is an OBJECT: the glass shard pops out of the dying boss and flies to the hold icon (COMMON rule 23).

## 3. THE FORGE (a room inside the ARMORY: an anvil on deck, your weapon lying on it)
Four hammers. Each is one button with one plain word.

### 3a. UPGRADE (+1 to +10): doubloons + common materials. Never fails.
- Three hammer blows, the number flips +3 -> +4, before > after damage on a plate.
- A MASTER STRIKE (free, random, 1 in 10 [GUESS]) lands two steps at once: a free surprise, not a paid roll.
- +5 and +10 are BREAKTHROUGHS that also need a boss material, so the wall is "go beat him", never "pay".
- It is SEEN: +5 gives the edge a bright line, +10 a slow pulse along the blade. The "+7" sits on the weapon card and under the weapon on the captain's card.
- The upgrade belongs to the SLOT of that weapon name, so a better-grade copy from a chest keeps your +7. A chest never makes your upgrade feel wasted.

### 3b. ENCHANT: put a boss INTO the weapon. Pearls + that boss's material. Never random.
One enchant slot per weapon (a second opens with a KRAKEN BEAK). Three levels; each level adds something you can SEE.

| Level | Cost [GUESS] | What you see | What it does |
|---|---|---|---|
| I | 5 material + 20 pearls | the GLOW: the blade takes the boss's colour, small flames or frost on the edge | a small bonus in that boss's theme |
| II | 15 + 60 | the TRAIL on every swing and on the WEAPON card's clip | the bonus grows |
| III | 40 + 150 + 1 LURE CORE | **THE HAUNT: when the WEAPON card fires, the boss's ghost comes out of the blade for one blow** (the Moray's second jaw snaps from the steel; Old Lance's tusk runs the whole deck). Enemies killed by it die that boss's way | the full bonus |

The seven boss enchants (PROPOSAL; each rule uses something the fight already has: damage, slow, the OPEN window, crew HP, card cooldowns):

| Enchant | From | Glow / trail | Death effect | Rule |
|---|---|---|---|---|
| SHACKLE | Warden's Link | iron-grey, a chain link swinging from the guard | the enemy drops in irons | hits slow boarders |
| GHOST-FIRE | Lantern Glass | green flames, a green arc | burns away to a green wisp that floats to the lantern | a burn that ticks after the hit |
| SHELLBREAK | Shell Plate | olive-gold plates on the back of the blade | cracks like pottery | more damage to a boss while he is OPEN |
| FROST LANCE | Tusk Shard | white-blue edge, a straight lance of light | freezes, then shatters | every 5th hit pierces the whole line |
| DROWNING SMOKE | Censer Ash | lilac smoke, a tiny censer on the guard | sinks into a puddle of tide on the planks | kills heal the crew a little |
| VENOM CROWN | Regent Spine | red and white bands, purple drops | swells and pops | hits stack poison |
| ROLLING GUARD | Trench Plate | pale armour segments along the back | curls up and rolls off the deck | the captain takes less damage after a card |

- Changing an enchant returns half the materials [GUESS]. The game never just eats them.
- **RARE FLAME (the gem hook; cosmetic only).** Every enchant has a FLAME colour. The first is the boss's own. A FLAME REROLL (gems) rolls the colour: boss colour 80%, BLUE 15%, WHITE 4%, BLACK 0.9%, RAINBOW TIDE 0.1% [GUESS; shown in Details, sums to 100]. No power in it at all, so it adds a chase and a gem sink without adding a paid random layer on strength (the research file's "never stack random layers on power you can buy"). A black-flame Moray cutlass is the flex.

### 3c. REROLL GRADE: THE TIDE (decided, his 275/278)
- Replaces the grade, can go worse; a failed step rises about 33% into the next grade and falls back; LOCK keeps the old grade if the new one is worse.
- Costs gems (50 in the catalogue) or a free reroll. Every reroll gives 1 TIDE SHARD.
- Upgrade level and enchant are NEVER touched by a reroll. Only the letter moves.

### 3d. FUSE and AWAKEN (duplicates are never worth nothing)
- **SALVAGE**: any weapon -> scrap + doubloons. One button, "SALVAGE ALL COMMON" for the grinder.
- **FUSE**: a duplicate of a weapon you own becomes a STAR on it (up to 5 stars, drawn as rivets on the card). If the copy had the better grade, the kept weapon takes it. So a second Gale Cutlass is always good news.
- **AWAKEN** (5 stars + 1 LURE CORE + ABYSS INK + pearls): the weapon gets a TITLE written on its card, a new silhouette detail, and its WEAPON card plays a bigger clip. The top of the mountain, weeks away for a free player [GUESS].

### 3e. What is free, what gems do
| | Free | Gems |
|---|---|---|
| UPGRADE | everything | a doubloon sack (fixed amount) |
| ENCHANT | everything (pearls and boss materials are earned only) | FORGE FIRE: boss materials x2 for 30 min (fixed, numbers shown, not random); FLAME REROLL (cosmetic) |
| REROLL GRADE | free rerolls from daily, pass, guild | 50 gems each; LOCK charm |
| FUSE / AWAKEN | everything | keys bring more chests, so more copies |

## 4. TRADING, LATER
**The rule: THINGS YOU FOUND can be traded. THINGS YOU ARE cannot.**
- TRADEABLE: materials, looks (sails, coats, trails), and RARE FLAME colours bottled as a FLAME JAR (earned-gem ones only).
- NEVER: weapons, fruits, crew, upgrades, enchants on a weapon, doubloons, pearls, gems, keys, LOCK charms. The chest's "1 in N" stays a true trophy: if you hold it, you pulled it.
- BOUND: anything that came out of Robux or bought gems is marked BOUND and cannot be traded (the research file's simplest legal route; Roblox's paid-item trading flag then never applies to a random outcome).
- Because the boss material cannot be bought from us, trading is the ONLY way to get it without the fight. That is the market: the Moray farmer sells glass to the fisher, the fisher sells moon scales back.

**How it looks (UI-only, a place): TWO SHIPS, ONE PLANK.** Their ship pulls up beside yours. Each side lays goods on its end of the plank; both captains must hold READY for 5 s, any change restarts it, then the crates slide across. A doubloon fee [GUESS 5%] is the sink.

**Safety before it opens.** Server-side swap in one step; every stack has an id; no client trust. Opens only to captains past sea 10 with 7 days on the account [GUESS]; a daily trade limit; both sides see the full tiles; no outside price lists ever named.

**The step before trading: THE GUILD HOLD.** Members drop materials into the guild's forge to build guild-wide things (a guild sail, the guild boss's weak point). One-way gifts, so no scam is possible. It teaches "materials are worth something to other people" months before the plank exists.

**When.** Not at launch. After dupes are proven impossible and the materials have had a few weeks to gain value.

## 5. GEMS: exactly what they buy
| Buys | Random? |
|---|---|
| GRADE REROLL (50; x10 450, catalogue) | yes: odds in Details |
| FRUIT ROLL and CREW ROLL (his 282) | yes |
| KEYS: Ruby, Deep-Sea, Kraken's | yes |
| FLAME REROLL (cosmetic, new here; 30 [GUESS]) | yes, cosmetic only |
| LUCK POTIONS | a modifier: numbers shown, live odds |
| LOCK charm | no |
| FORGE FIRE (x2 boss materials, 30 min; 60 [GUESS]) | no |
| DOUBLOON SACK (fixed; sized to about 2 h of play for 80 [GUESS]) | no |
| STORAGE, fruit-shop fruits, looks | no |

Gems NEVER buy: pearls, boss materials, a weapon, an enchant level, a grade directly, a trade.

**Free per day: about 50 gems [GUESS, the catalogue's figure] = one reroll or half a fruit roll.** How a free player feels: every day he presses each paid button at least once, and every enchant in the game is open to him at the same price as to a payer. The payer has more tries at the letter, more chests and rarer flame colours; he does not have a boss the free player cannot own.

## 6. THE FLOW (one normal hour of fighting; every number a [GUESS] for RUN B to replace)
Known (FACT, DECISIONS and GAME-REFERENCE): a sea takes about 78 s, so about 46 boss kills an hour; about 36 chests an hour.

| | In, per hour | Out: what it buys | Piles up? |
|---|---|---|---|
| DOUBLOONS | 6,000 | one main-weapon step every 10-40 min early, hours late; crew and skill levels | no: +10 on each of the 4 card slots and 3 crew is bottomless for weeks |
| PEARLS | 12 (fight) or 30 (fishing) | enchant I in about 2 h, II in a day, III in about a week | no: the pearl shelf and second slots catch the rest |
| GEMS | about 50 a day, not per hour | one reroll a day | no |
| IRON SCRAP / SALT | 200 / 60 | upgrade steps | late, yes: so 100 scrap -> 1 coral at the anvil (a one-way trade-up) |
| Each boss material | 6-7 (46 kills over 7 bosses), about 13 on its ANGRY day | 5 / 15 / 40 per enchant level, per weapon | no: 4 card slots x 7 enchants |
| LURE CORE | 1 per giant, a few a week | enchant III, awaken | the planned wall; shown as a goal with the giant's face, "CORE 0/1" |
| DREADWATER | only in the event | the DREAD finish | the event's reason |

No wall without a face: every missing thing on the anvil shows WHO drops it, and tapping it starts that fight.

## 7. What already exists that this uses (the shelf)
- THE TIDE reroll (`fight/lab/temper-fable/`), the LOCK charm, keys, gem prices, TIDE SHARDS: all from DECISIONS and STORE-CATALOGUE, unchanged.
- The boss roster and their gimmicks (`trailer/bossdesign/WIRING.md`); the 36 weapon clips (m4) for trails; the swarm effects for death effects.
- New art needed: 16 icons (drawn here), one glow + one trail + one ghost frame per boss enchant.

## 8. Weak points (weakest first)
1. Nothing here is built or played. The enchant bonuses are words, and the HAUNT needs one ghost frame per boss that does not exist.
2. The name DOUBLOONS is plain, not invented. It is his call.
3. Seven enchants x three levels x four slots is a lot of art, and every weapon is "the same white streak" mid-swing (the gear check's finding), so the trail must carry it.
4. FLAME REROLL is a new paid random item he has not seen; restricted regions need it hidden.
5. On the sheet: the IRON SCRAP and KRAKEN BEAK icons read weakest; the frost lance trail is half hidden behind the blade; icons were judged at 4x, not at the top strip's real size or beside the captain.
6. Selling doubloon sacks makes +10 faster for payers. The boss-material breakthroughs are the only brake.
7. NOT checked: every number, the Roblox reading of BOUND items, how the frozen fishing page takes a shared wallet.
