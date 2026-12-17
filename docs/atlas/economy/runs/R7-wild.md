# R7 THE WILD RUN: an economy a 12-year-old remembers (brief 284, Fable, 2026-12-17)

Read before writing: the brief, ECONOMY-A and ECONOMY-B (v1), STORE-CATALOGUE sections 0-1, DECISIONS (luck 15:53 to 20:13, money 02:38 to 03:17), HIS-TASTE, GAME-REFERENCE, COMMON, and OWNER-LOG entries 68, 139, 190, 275, 282, 284. I did not read any other run's file.

Labels: HIS (his words, entry number), FACT (a project file), WILD (my idea), GROUND (how a Roblox UI game runs it), [GUESS] (every number here is mine and unmeasured), [RULE?] (a Roblox rule as our own files state it; to be re-read on Roblox's pages before the port; I did no web search).

His words I build on:
- "have tags on them like #312 sword in the world or something which gives people something to show off, perhaps trading in the game aswell with like limit to how strong weapons they can get based on how far they are in the game" (68)
- "if you go on fishing page you get tons and tons and TONS of pearls, whether its some kind of SPECIAL pearl that hasnt been made yet that you need, or if you need a bunch, and a bunch of pearls to craft or purchase a FIGHTING game pearl which ties the fishing into the rest of the game" (139)
- "possibly the F-S can be upgraded later on when we plan economy with either robux and regular stuff, like crafting, forging" (190)
- "Thats not luck anymore then, thats just grinding." (190)
- "Get creative, amaze me, dont bore me." (282)

---

## 0. The wild thesis: EVERY ITEM HAS A STORY YOU CAN READ ON IT

A 12-year-old does not remember "+6% damage". He remembers "mine is #14 in the world", "my name is on my friend's coat", "I own a baby Kraken", "the Moray bows when it sees my hat".

So the wild design is one rule: **nothing in this game is a plain number in a bag. Every rare thing carries who, where, when and which number.** Four stamps, all cheap text on a card:

| Stamp | What the card says | Why a kid cares |
|---|---|---|
| SERIAL | "#312 IN THE WORLD" (his 68) | low numbers are a race; a new boss restarts the race |
| PULLED BY / FORGED BY | a Roblox username, forever | your name travels around the game on other people's gear |
| BORN | "SEA 42 · THUNDERSTRUCK · HIGH TIDE" | the same sword is not the same sword; collectors hunt births |
| KILLS | a counter that only goes up | the item grows with you; an old blade looks old |

Everything below hangs on these stamps. They are also what makes trading worth it and honest (section 5).

Three sentences for the player:
- **LUCK finds it.** (what you get)
- **THE TIDE grades it.** (how good it is, F to S; decided, his 278)
- **THE FORGE makes it yours.** (upgrade, enchant, wear the boss)

---

## 1. ITEMS AT SCALE: the BOSS KIT (a new boss fits the economy by filling one form)

### 1a. The template: every boss ships with the same six things
A boss is not "a new material". A boss is a KIT. Fill the form and the economy has it.

| Slot | Name pattern | Drop [GUESS] | What it is |
|---|---|---|---|
| 1 PART | "MORAY GLASS", "LANCE TUSK" (boss word + body word) | every kill 1; replayed sea 2 | the common material. Never an empty kill |
| 2 HEART | "MORAY'S HEART" | 1 in 25, a filling bar makes kill 50 certain | the rare piece. Has a "1 in N" and a small show |
| 3 ECHO | "ECHO OF THE MORAY" | made, not dropped: 1 HEART + 30 PARTS + 1 BLACK PEARL | the boss's power in a bottle: the enchant |
| 4 SIGNATURE WEAPON | the weapon on the boss's own body (the narwhal's horn becomes a lance; his 268: "it seems like it can attack with its horn") | forged, never from a chest | the grind trophy. Its card shows KILLS where a chest weapon shows "1 in N" |
| 5 THE SET | HAT, COAT, CHARM in the boss's skin | forged | wear the boss (section 6) |
| 6 HATCHLING | "MORAY EGG" | 1 in 2,000, LUCK applies, a full show | a baby boss that swims beside your ship (section 6d) |

Plus two words and one colour per boss for the naming machine (section 6c). That is the whole form: 2 drop items, 1 crafted bottle, 5 crafted pieces, 1 egg, 2 words, 1 colour.

Build cost, honest: slots 1-3 need three icons. Slot 4 is one weapon drawing. Slot 5 is three gear overlays on the existing figure. Slot 6 is one small sprite with a 2-frame swim. A boss can ship with slots 1-3 only and get 4-6 later; the form shows the empty slots as silhouettes, which is its own tease.

### 1b. Families: six CURRENTS, so old bosses never die
Every boss belongs to one CURRENT (WILD names, original): IRON, GLOW, SHELL, FROST, VENOM, STORM. Giants and the Dread Tide are ABYSS.
- A recipe asks for one of two things only: "this boss's PART" or "any PART of this CURRENT".
- 10 PARTS of any boss MELT into 1 INGOT of its current (GLOW INGOT). Upgrades above +5 eat ingots. So sea 3's leftovers still feed sea 60's hammer.
- Ordinary enemies never drop named items. They drop SCRAP only. Bosses, giants, fishing and events are the only item sources. With 40 enemy types this is what stops the flood.

### 1c. Tiers come from WATERS, not from a new rarity word
Ten seas = one WATER (SHALLOWS, REEF, OPEN SEA, STORM BELT, THE DEEP, THE ABYSS ...). A boss's kit rarity follows its water: SHALLOWS parts are COMMON, THE DEEP's are EPIC. One rule sets the rim colour of every new item.

### 1d. Never drowning in 400 kinds: you read RECIPES, never the bag
- **The hold is sorted by FACE.** One tile per boss you have met (its head), with three small counts under it: PARTS, HEARTS, ECHOES. 100 bosses = 100 faces in six current rows, not 400 loose icons. Ingots, scrap, pearls and fish goods sit in one top row.
- **The recipe tells you where to go.** Every recipe shows HAVE / NEED with the boss's face, and one gold button: SAIL THERE. A player never hunts through a bag asking "what is this for". The thing he wants names the fight.
- **Tap a face = what that boss can make for you.** The kit form itself, with owned pieces lit. Each page shows its own collection (his 275); this is the ARMORY's.
- **MELT ALL** turns every part of bosses you have finished into ingots with one press.

GROUND: materials are counts in a table keyed by boss id (a few bytes each); 200 bosses is still tiny next to the 4 MB save limit [RULE?]. Only instanced things (weapons, gear, eggs) carry stamps: about 120 bytes each, so a 150-slot hold is about 18 KB [GUESS].

### 1e. The drop table every boss copies
| Roll | Odds [GUESS] | LUCK applies | Show |
|---|---|---|---|
| chest (weapon) | the chain as decided | yes | the reveal |
| PART | 100% | no (certain) | flies from the boss to the hold |
| HEART | 1 in 25, certain at 50 | yes | the boss's chest cracks open, 2 s, "1 in N" |
| EGG | 1 in 2,000 | yes | the full film; the server hears about it |
| VARIANT on any of the above | as DECISIONS 20:13 proposes | yes | only when it hits |

---

## 2. WHAT GETS USED WHERE (the map)

| Thing | Upgrade | Enchant | Forge new gear | Tide (grade) | Awaken | Crew | Fishing | Orders / guild | Trade |
|---|---|---|---|---|---|---|---|---|---|
| DOUBLOONS | fee | fee | fee | - | fee | levels | rods, bait | - | the bottle fee |
| SCRAP (any enemy, salvage) | +1 to +5 | - | - | - | - | - | - | - | no |
| INGOT (per current) | +6 to +10 | - | the generic half of every recipe | - | - | crew gear | reel parts | guild figurehead | yes |
| PART (per boss) | - | ECHO recipe | signature weapon, set pieces | - | - | - | - | harbour ORDERS | yes |
| HEART (per boss) | the +10 step | ECHO recipe; ECHO rank III | set CHARM; signature weapon | - | yes | a crew mate's bond gift | - | guild boss key | yes (stamped) |
| PEARLS (fishing, tons) | - | - | - | - | - | - | bubble upgrades (as now) | - | no |
| BLACK PEARL (pressed from pearls, his 139) | - | every ECHO | - | - | yes | - | - | - | yes |
| SEA GOODS (moon scale, abyss ink, coral) | - | - | the HAT and COAT linings | - | the title ink | - | bait | ORDERS | yes |
| TIDE SHARD (1 per grade reroll) | - | - | - | 10 = a LOCK charm; 50 = a sure +1 grade step | - | - | - | - | no |
| DUPLICATE WEAPON | - | - | - | - | a STAR (fuse) | - | - | - | - |
| EGG / HATCHLING | - | - | - | - | - | - | - | - | eggs yes, hatched no |
| GEMS | - | flame colour | - | reroll, LOCK | - | rolls | - | - | never |

Two things the map does that v1 does not:
- **BLACK PEARL (his 139, built).** The fishing page showers pearls; that stays. The PEARL PRESS in the forge takes 500 pearls [GUESS] and shuts a giant clam on them. It opens on a BLACK PEARL. A free, earned roll sometimes opens on a MOON PEARL (1 in 50 [GUESS], counts as 5). Every enchant needs one, so every fighter needs a fisher or needs to fish. This also answers his push that a plain pearl cannot be the rare insert.
- **The grade can be worked up without gems (his 190).** 50 TIDE SHARDS = one sure step up, F to B only [GUESS]. A and S stay with the Tide. A bad reroll run always ends in something certain.

---

## 3. REROLLS AND GEMS

One feeling per reroll, so they do not blur:

| What | How it rerolls | Can it go worse | Cost [GUESS] | Free supply |
|---|---|---|---|---|
| GRADE (the Tide) | replaces (decided, his 275/278) | yes; LOCK charm keeps the old | 50 gems | daily, pass, guild; shards for a sure step |
| FRUIT, CREW | a new roll (his 282) | a new fruit replaces unless stored (his 276) | catalogue prices | "FREE x3" daily on the button |
| FLAME colour of an enchant (v1, kept) | cosmetic roll | no power in it | 30 gems | 1 per HEART found |
| QUIRK (WILD, below) | **PICK 1 OF 3**, or keep what you have | no | 40 gems a draw | 1 free draw per new weapon |
| BORN stamp, SERIAL, PULLED BY | **never, at any price** | - | - | - |
| ECHO, upgrade level, set bonus | never random at all | - | - | - |

**QUIRKS (WILD).** Every weapon EPIC and above is born with one QUIRK from a pool of about 30 [GUESS]: a small, funny, visible habit. Examples: BARNACLED (grows a barnacle every 100 kills, +1% each, up to 10), HUNGRY (the first kill of a wave heals the captain a little), LOUD (enemies it kills fly twice as far), LUCKY COIN (a doubloon flips on every hit; heads pays double). A quirk reroll shows THREE face-down shells; you turn them and pick one, or keep yours. It is the opposite feeling to the Tide: the Tide is the gamble, the shells are the choice. It is a paid random item when bought with gems, so its odds list sits behind a Details button [RULE?].

**What stays sacred.** No reroll, no Robux and no gem ever changes a stamp. That is the one promise that keeps a low serial worth chasing.

**What gems are for, one sentence (v1's, kept):** gems buy more TRIES and more TIME, never the boss's own things.

Free a day: about 50 gems [GUESS, the catalogue's figure] = one Tide reroll or one quirk draw. Every paid button gets pressed free at least once a day.

---

## 4. LUCK: one number, on every roll, built from tags you can count

### 4a. What luck is
His definition stands (190, 191, 193): LUCK is how lucky you are; it is the big climbing LUCK xN counter of the egg games (171); it never comes from playing well ("thats just grinding", 190).

WILD part: **luck is ONE stat for the whole game, and you wear it.** The same LUCK xN counter sits on every screen where something is found. Tap it and it unfolds into its TAGS, stacked like flags on a mast line, each with its own number. Tags multiply [GUESS; the cap is a knob].

### 4b. What it touches
Rule a child can say: **LUCK changes WHAT you find. It never changes HOW GOOD it is.**

| Roll | LUCK applies | Why |
|---|---|---|
| chest climb (type and rarity) | yes | decided |
| which weapon and which VARIANT | yes | decided as proposal, 20:13 |
| fruit roll, crew roll | yes | the same counter on the ROLLS page |
| fishing rarity | yes | the fishing page reads the same number; nothing on it is redrawn |
| HEART and EGG drops | yes | the reason to stack luck before a boss |
| pearl press, flame colour, quirk shells | yes | all are "what" |
| THE TIDE (grade F to S) | **no** | his 190: the grade is separate. It has its own helpers: LOCK, shards, HIGH TIDE |
| upgrade, enchant, forging | no | never random |

So his question "is luck only for chest, or is luck also for rerolling?" gets a clean answer: luck is for every FIND, including rolls; it is never for the grade reroll.

### 4c. Where it comes from
| Tag | Number [GUESS] | Source | Paid |
|---|---|---|---|
| STAGE | x1.15 at stage 15 (his 191) | endless progress | no |
| FIRST LIGHT | x3 on the first chest of the day | real clock | no |
| MASCOT | x1.05 to x1.25 by hatchling rarity | section 6d | no |
| CREW ABOARD | +x0.1 per friend in the server, up to x1.5 | playing together | no |
| **LUCKY WAKE** | x2 for 5 min, whole server | another player in your server pulled MYTHICAL or better | no |
| **GREEN FLASH** | x10 for 60 s, whole server | a random sky event, about once in 3 h per server | no |
| GUILD FIGUREHEAD | x1.1 to x1.3 | guild building | no |
| FLAG, POTION, SERVER LUCK | catalogue | Robux, gems | **yes** |

- **LUCKY WAKE (WILD)** turns envy into cheering. When someone pulls big, the whole server gets lucky in his wake, with his name on the tag: "MARA'S WAKE x2". Lucky players become people you want to sail with. It is the free cousin of paid SERVER LUCK and it advertises it.
- **GREEN FLASH (WILD)** is the sailor's real sunset flash: the horizon blinks green and every LUCK counter in the server jumps x10 for one minute. Nobody can buy it, call it or predict it. It is the reason to stay in the server. It follows the THUNDERSTRUCK precedent (his 190), so it is an event, not a metaphor for the meter.
- **DRY SPELL (WILD, near a rejection: say so).** A tag that grows a little after each chest that ends below RARE and empties at EPIC or better [GUESS: up to x2]. It is near his 190 rejection of luck from crits and combos. It is different because it rewards no skill and no grind choice: it is the visible "pity is a filling bar" of COMMON rule 13. If he reads it as grinding, drop it; nothing else depends on it.

### 4d. How it shows and stays honest
- The counter is the Snipe style he kept (182). Each tag pops onto it with a shake when it arrives.
- The trophy "1 in N" stays the BASE rarity, the same for every player (DECISIONS 19:44). Bought luck never fakes a trophy.
- Paid tags are a paid probability modifier [RULE?]: the number is shown before buying, and while one is active every Details table shows live odds. Free tags change the same tables, so the tables are always live anyway: one code path.
- **HIGH TIDE (WILD, the grade's own event).** Twice a day on a real clock the tide is high for 20 minutes for everyone: the Tide's odds of A and S are better [GUESS: x1.5], shown in Details while it lasts. The time is printed; it never restarts and is never sold [RULE?: real clock only]. It gives the whole game a meeting time, and it puts "HIGH TIDE" in the BORN stamp of anything graded then.

---

## 5. WHY PEOPLE TRADE (and how nobody gets hurt)

### 5a. What creates value
1. **You cannot be everywhere.** A boss's PARTS and HEARTS only come from that boss; black pearls only from fishing; gems buy none of them. The fighter and the fisher need each other.
2. **Stamps.** Two copies of one sword differ by serial, by birth and by who pulled them. Collections form by themselves: low serials, "all six currents born in a GREEN FLASH", a streamer's pulls.
3. **Maker's marks.** A forged set piece says FORGED BY its maker. Good forgers become known names. World-first forgers stay on the recipe forever (section 7).
4. **Timing.** A new boss's serials start at #1. The Dread Tide's parts exist one week. HIGH TIDE and GREEN FLASH births are rare by nature.
5. **Orders.** The harbour posts three ORDERS a day on a real clock (the same for everyone): "30 SHELL INGOTS pays triple doubloons." The guild figurehead eats thousands of ingots. Demand moves every day without us touching a price.
6. **Eggs.** A baby boss is the pet trade this audience already knows.

### 5b. WEAPONS TRADE TOO (a change from v1), because of the PULLED BY stamp
v1 locked weapons so the "1 in N" stays a true trophy. His first trading idea was about weapons (68). The stamp solves both: the card always says who pulled it. Owning #14 is a flex; having PULLED #14 is a different, permanent flex that no trade moves. The leaderboard of luckiest pulls counts the puller, never the owner.

His cap (68: "limit to how strong weapons they can get based on how far they are in the game") becomes **THE SEA LIMIT**: you can only receive an item from a WATER you have reached. A sea-4 player cannot be handed an ABYSS blade. One rule, shown as a lock with the sea number on it. It stops pay-to-skip by trade and it stops strangers "gifting" beginners into a scam.

### 5c. The market is BOTTLE POST (WILD): trading that fits an AFK game and needs no chat
- You write an offer by tapping tiles: "I GIVE 3 MORAY GLASS, I ASK 1 BLACK PEARL." You cork it and throw it over the rail. Your goods are held in the bottle from that second.
- Bottles wash up everywhere: on the ARMORY's market shelf (searchable by face), and **on fishing lines**. A fisher sometimes reels in a stranger's bottle, reads the offer and either TAKES it or THROWS IT BACK. Fishing becomes the front door of the economy.
- A taken bottle pays the sender the next time he opens the game, with the taker's name. Waking up to three sold bottles is the AFK game's morning present.
- No typing anywhere. Offers are tiles and numbers, so there is nothing to filter and nothing to say to a child.

Why this is safer than a live trade window: the offer is fixed before anyone sees it; there is no last-second swap, no countdown trick, no "trust me". It is one server-side step: the taker pays, the bottle opens.

A live trade stays for friends only (v1's two ships and one plank), same rules.

### 5d. Safety rules
| Rule | Stops |
|---|---|
| FAIR BAND: the game values both sides (by rarity, water and stamps); an offer outside x3 either way cannot be corked [GUESS] | scams on young players; selling items for real money by lopsided "gifts" |
| BOUND: anything from Robux or bought gems (key chests, paid rolls) is marked BOUND and never trades | the paid-random trading rule [RULE?] never applies |
| SEA LIMIT (5b) | carrying beginners; alt accounts feeding a main |
| 5 bottles out at once; 20 takes a day; sea 10 and 7 days old to trade [GUESS] | bots and alt farms |
| gifts: one-way gifts only of COMMON and UNCOMMON things, 3 a day | free value moving out of the band |
| doubloon fee 5% on the sender [GUESS] | the sink |
| **no bets, no coin flips, no "winner takes both"** between players, ever | gambling with items; not allowed for this audience [RULE?] |
| no prices in Robux, no links, no outside sites named | real-money trading |

**THE WELCOME BOTTLE (WILD).** A new player's first cast always reels in a bottle with a small gift and a real veteran's name on it ("FROM CAPTAIN MARA"). Veterans fill welcome bottles from their spare commons and collect a THANKS count on their captain card. The first social moment of the game is a gift from a real person, with no chat and no risk.

GROUND: bottles live in a cross-server store (a shared sorted list per boss face; a few thousand live offers) [GUESS on limits]; goods are removed from the sender's save when corked and written to the taker in one server step; proceeds wait in the sender's mailbox key. Every instanced item has a unique id, logged on each move, so a copy can be found and removed.

---

## 6. THE FORGE

Kept from v1 because they are right: UPGRADE with the hammer, ENCHANT as "a boss in the blade" with glow, trail and the HAUNT at rank III, FUSE stars, AWAKEN. Below is what the wild run adds.

### 6a. Two kinds of weapon, two kinds of pride
| | CHEST weapon | SIGNATURE weapon |
|---|---|---|
| From | the chest climb | forged: 60 PARTS + 2 HEARTS + ingots [GUESS] |
| Card shows | "1 in N", PULLED BY, SERIAL | KILLS of that boss, FORGED BY, SERIAL |
| Grade | the Tide | one free Tide roll at the quench, then normal rerolls |
| Says | "I was lucky" | "I beat him 200 times" |

The forge ends with **THE QUENCH**: the hot piece is dunked over the rail into whatever sea you are in. The steam takes that water's colour and the BORN stamp is written. It costs nothing to run and it makes "where did you forge yours?" a real question.

### 6b. WEAR THE BOSS: the three-piece set
Each boss gives a HAT, a COAT and a CHARM. They are the fight's missing stat slots (GAME-REFERENCE: no gear page yet) and they are drawn on the captain, so other players see them.

| Pieces of one boss | Effect |
|---|---|
| 1 | its stat (HAT: card cooldown; COAT: health; CHARM: luck or loot) |
| 2 | THE HABIT: one small rule from that boss (Moray: the lantern lights every 20 s and burns the nearest boarder) |
| 3 | **THE HEIR.** The captain gets the boss's signature move as a fifth, automatic strike [GUESS: every 30 s]. And when you meet THAT boss wearing his whole skin, his entrance changes: the Warden salutes, the Moray flinches, Old Lance lowers his horn before charging |

THE HEIR's second half is pure theatre with no stats, and it is the part a child tells a friend about. Cost: one extra 1-second entrance pose per boss.

### 6c. THE NAMING MACHINE (how 100 bosses make 10,000 builds without 10,000 items)
Each boss gives two words: a FRONT word and a BACK word. Wear two pieces of one boss and one of another and the mix names itself: Moray (LANTERN / GLOW) with Old Lance (FROST / TUSK) is the **FROSTGLOW** build; the other way round is **LANTERNTUSK**. The name shows on the captain card, and the mix gets a two-colour aura from the two bosses' colours.
- The mix effect is rule-made: HABIT of the pair + the stat of the third. No hand-written content per pair.
- A new boss adds two words and a colour, and every older boss gains two new mixes that day.
- The first player in the world to wear a mix is written on it: "FIRST WORN BY".

### 6d. HATCHLINGS: a baby boss beside your ship
- An EGG (1 in 2,000 [GUESS] from its boss, LUCK applies) sits in a net on the deck and hatches after 300 kills [GUESS]. It hatches by playing, never by a timer, so there is no speed-up to sell and no waiting trick.
- The hatchling swims beside the hull or rides the rail: a tiny Lantern Maw with one lamp, a tiny Warden dragging a tiny chain. One on show at a time; it gives the MASCOT luck tag and noses stray drops toward the hold.
- It grows two sizes with kills (KILLS stamp). Eggs trade; a hatched one is yours for good.
- Sold, fixed and not random: a second egg net, mascot hats. An egg itself is never sold.

GROUND: one sprite, 2 frames, one extra figure on screen. It stays far under the "about 10 animated figures" limit in COMMON rule 12.

### 6e. KEEPSAKES OF USE: items that age
The KILLS stamp unlocks looks at 1,000, 10,000 and 100,000 kills [GUESS]: notches on the grip, a worn wrap, then a faint glow in the boss colour of whatever it killed most. An AFK game counts kills all night; the blade should show it in the morning. No power, only proof.

### 6f. CURSED and REDEEMED (WILD; the funniest one)
1 in 200 [GUESS] EPIC+ weapons is born CURSED: +15% damage and a harmless, visible nuisance. A storm cloud rains on your captain only. A crab follows you and pinches the crew. The blade mutters in pixel glyphs. The game takes nothing (COMMON rule 5): the curse is a joke you wear.
- Keep it for the power and the laugh, or go on its REDEMPTION: a task written on the card ("SINK 500 BOARDERS IN THE STORM BELT"). Done, it becomes REDEEMED: a white-gold version of the same weapon, the nuisance turned into a helper (the crab now pinches enemies).
- CURSED and REDEEMED are stamps, so both are collectable and each needs a different owner story.

---

## 7. WHAT I WOULD CHANGE IN v1, and the three boldest ideas

### Changes
1. **Pearls.** v1-A made pearls a scarce earned currency; v1-B made them a sea good. His 139 says fishing gives "tons and tons and TONS". Keep pearls plentiful and add the pressed BLACK PEARL as the fight-side piece.
2. **Weapons can trade**, with PULLED BY, BOUND and the SEA LIMIT (his 68). v1 banned it to protect the trophy; the stamp protects it better.
3. **The market is asynchronous (BOTTLE POST)**, not only a live window. This is an AFK game; most players are not at the keyboard.
4. **The inventory is faces and recipes**, not a row of material tiles. v1's 16 tiles work for 7 bosses and break at 50.
5. **Upgrades never fail.** v1-B fails from +6. A failed hammer is a dull loss; the game already has its gamble in the Tide. Keep v1-A's MASTER STRIKE (a free double step) as the only randomness, and make the wall a HEART.
6. **Luck is one number everywhere except the grade**, with free social sources (LUCKY WAKE, GREEN FLASH, CREW ABOARD) beside the paid ones.
7. **A boss is a kit of six slots**, not one material and one enchant. Hat, coat, charm, signature weapon and hatchling give the gear page its content from the boss list.
8. **A sure path for the grade** from TIDE SHARDS up to B (his 190 asked whether F-S could be worked up by crafting).

### The three boldest
1. **STAMPS + WORLD FIRSTS.** Every rare thing carries SERIAL, PULLED BY / FORGED BY, BORN and KILLS, and the first player in the world to pull, forge or wear each thing is written on it forever. Each new boss opens about ten world-first races (its heart, its weapon, three pieces, its egg, its mixes). This is his "#312" idea (68) made the spine of the economy.
2. **BOTTLE POST.** Trading by corked offers that wash up on fishing lines and pay you while you sleep, with a FAIR BAND and no chat. Plus the WELCOME BOTTLE from a real veteran on a new player's first cast.
3. **WEAR THE BOSS.** Three pieces make you THE HEIR: you strike with his move and he reacts when he sees you in his skin. With the naming machine, and a HATCHLING of him swimming beside your ship.

---

## 8. Grounding: what this costs to run, and the rules it must stay inside

| Idea | How Roblox runs it [all to be tested] | Risk |
|---|---|---|
| SERIAL | one shared counter per item id, bumped by the server at the pull. Only for EPIC and above and for forged pieces, so writes stay rare | shared counters have request budgets; commons must never have serials |
| WORLD FIRST | the same counter reaching 1; a cross-server message for the banner | messages can drop: the stamp is the truth, the banner is a bonus |
| PULLED BY / FORGED BY | a user id saved on the item; the name is looked up when shown | usernames are not free text, so no filter is needed; a renamed player shows his new name |
| BORN | three short codes saved at creation | none |
| KILLS | a number on the equipped item, saved with the profile | none |
| LUCK tags | one server function returns the multiplier and the tag list; every roll calls it | every odds table must read it live when a paid tag is on [RULE?] |
| LUCKY WAKE, GREEN FLASH | server-side timers in one server | restricted-region players and paid random items: free events are not purchases, but check [RULE?] |
| BOTTLE POST | a cross-server shared list for live offers, a mailbox key per player for proceeds | the swap must be one server step with item ids logged; this is the part to build last and test longest |
| Naming machine, mixes | a lookup of two words and two colours | none |
| Hatchling | one more sprite on screen | art per boss |
| Quirks | a pool table; shells are a 3-draw | paid random: odds in Details, every outcome has value [RULE?] |

Rules I designed inside (as our files state them; re-read Roblox's pages before the port):
- Paid random items show every outcome in percent adding to exactly 100, before buying; luck boosts show numbers and live odds; every outcome gives something.
- Anything bought (or bought-gem made) and random does not trade: BOUND.
- No pressure: clocks are real and never restart; nothing is sold after a loss or on a reveal.
- No betting between players, no real-money or off-platform trade, no free text.
- The game never takes anything: curses are jokes, hammers never fail, eggs hatch by play.

What I did NOT check: Roblox's current policy pages (no web search this run), any data-store limit by measurement, any number by simulation, whether the fishing page can show a bottle without touching its frozen look (the bottle may have to appear only in the reel-in result card). Every number in this file is a knob.
