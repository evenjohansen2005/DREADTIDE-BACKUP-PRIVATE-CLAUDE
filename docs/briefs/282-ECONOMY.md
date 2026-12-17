# Brief 282: THE ECONOMY: currencies, ITEMS (materials), the FORGE (upgrade, enchant, forge), and trading later. Creative, then solid.
Written 2026-12-17 03:18 UTC by Opus 5.5 (main session). Two runs: RUN A (Fable) invents and draws; RUN B (Opus) does the math and the rules. Then I merge them into one visual page for him.

## His words (verbatim, OWNER-LOG)
- "Gems, what are gems for? What is even the currency for the game? Have you brainstormed alot on this? Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too? Get creative, amaze me, dont bore me." (282)
- "You should be able to buy fruit rerolls, and crew rerolls, and gems." (282)
- "We have to monetize ALOT." (275)
- "MONETIZATION IS INCREDIBLY IMPORTANT." (266)

## The honest state (FACT)
Too many currencies exist side by side, never designed together:
- Beli, gems and pearls in the shell's top strip;
- fight coins that are separate from Beli;
- fishing coins;
- dice (daily rerolls);
- reroll stones, the LOCK charm and chest keys (store catalogue).

Nobody can say in one sentence what gems are FOR. "Beli" is another show's money word and needs our own name (OPEN). Read: docs/atlas/STORE-CATALOGUE.md (gem prices), docs/DECISIONS.md (the last five sections: his money answers), docs/atlas/MONETIZATION-PLAN.md section 1 (the Roblox rules), docs/research/2026-12-15-item-uniqueness-and-equipment-money.md (upgrades, serials, the trading risks), docs/GAME-REFERENCE.md, docs/briefs/HIS-TASTE.md, docs/DISLIKES.md, docs/briefs/COMMON.md.

## What both runs must answer
1. THE CURRENCIES, as few as possible (aim for 3), each with:
   - a NAME of our own (pirate, at sea; not Beli);
   - a LOOK;
   - what it's FOR in one sentence a 10-year-old understands;
   - where it COMES FROM;
   - where it GOES (its sinks).
   Which one Robux buys (gems), and which ones are earned only.
2. ITEMS / MATERIALS: the things you collect to make weapons better. Where each comes from:
   - each BOSS drops ITS OWN material (the Moray's lantern glass, Old Lance's tusk shards, the Bishop's censer ash);
   - fishing gives sea materials;
   - the giants give rare cores;
   - the Dread Tide gives event materials.
   Each needs a reason to farm that boss again.
3. THE FORGE (inside the ARMORY):
   - UPGRADE (+1..+10, coins + materials);
   - ENCHANT (put a boss's power INTO your weapon: lantern glass gives green ghost-fire on hit). An enchant must be SEEN on the weapon: a glow, a trail, a death effect.
   - REROLL GRADE (THE TIDE, can go worse; LOCK);
   - maybe FUSE (two weapons into one) or AWAKEN.
   What is free, and what gems speed up or reroll.
4. TRADING, LATER: what may be traded and what never (weapons and fruits stay yours so the chest moment stays honest? or tradeable with serials?), how dupes and scams are prevented, and when it opens. Materials and cosmetics are a natural trade layer.
5. GEMS: exactly what gems buy (rolls, rerolls, keys, LOCK, speed-ups?), how many are free per day, and how a free player feels.
6. THE FLOW: one picture or table of every source and every sink per hour for a normal player. No currency may pile up with nothing to buy, and none may be so rare it feels like a wall.

## RUN A (Fable): make it AMAZING
Invent boldly, then ground it. Draw a pixel ICON SHEET in our style (2-px grid, rarity colours, outline): the 3 currencies and 12-16 materials, each named, plus 2-3 enchant LOOKS shown on one weapon (the same weapon with each enchant's glow/trail). Write docs/atlas/ECONOMY-A.md and the sheet docs/atlas/economy/sheet.png (folder docs/atlas/economy/). Look at the sheet at full size.

## RUN B (Opus): make it SOLID
Do the numbers and the rules:
- per-hour sources and sinks;
- prices in coins and gems;
- gem packs against what gems buy (from STORE-CATALOGUE);
- the free path;
- inflation;
- Roblox rules for paid random items and for trading.
Web search is allowed for how top Roblox games run their currencies, materials, forging and trading (generic terms only). Write docs/atlas/ECONOMY-B.md.

## Rules
Original names. Every number labelled as a guess unless measured. Text + the sheet only, nothing published. Edit only your own files. Run `python3 tools/briefs/banned.py` on your .md before reporting. Report in under 200 words: the 3 currencies in one line each, the materials list, the forge steps, the trading rule, the gem list, weak points.
