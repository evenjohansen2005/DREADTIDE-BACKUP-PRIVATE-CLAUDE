# UPGRADES: entry brief (2026-12-14 08:39 UTC)

## What the real page does today
`PageUpgrades.lua` only checks a signature (Beli / 10,000, sum of levels, bosses, tier, buy switch) and hands drawing to `UpgradesView`. The data is
`Progression.Upgrades`: 35 rows in the file (the docs say 36), three unlock tiers (tier 2 after 6 bosses, tier 3 after 15), cost of the next level =
floor(BaseCost x GrowthRate ^ level), `BuyUpgrade {UpgradeName, Count}` with Count 1 to 999 or "max". Two rows do nothing on the server (Equipment Luck,
Crew Stamina) and are left out here, so 33 parts.

## What is weak
- It is a list of rows with a button. The old demo (the star chart) was called "an instrument, not a place"; the fishing page's upgrade panels were failed
  as "a price list" and "a navy box of list rows".
- A level changes a number and nothing else. Nothing on the page is a picture of how far you are.
- THE REAL DATA HAS NO TRADE-OFF. Every upgrade is independent, nothing excludes or boosts anything, all effects are added into one sum. The only decision
  is where a limited pile of Beli goes first.

## The player's one decision
Which part of the ship to feed. Made real by one INVENTED rule: the ship flies ONE flag (war / trade / lore); that branch's parts cost 20% less; changing
the flag costs a fee that doubles. So you commit to a kind of ship.

## What similar hit games do (from what is known of the genre, no new web search was needed)
- Idle games that last put the upgrade INTO the world: the building you bought stands there and grows (Cookie Clicker's rows of grandmas, Adventure
  Capitalist's businesses, Egg Inc's farm, Idle Miner's shafts). The list is the weak version of the same thing.
- Milestone levels (25, 50, 100) with a bigger bonus and a new look are the standard reason to keep buying one line instead of spreading.
- "Buy max" is always there; the good ones still play the animation, only faster.

## Five concepts (rough stills: concepts.png)
A. DRY DOCK: the ship cut open in a drained stone basin; every upgrade is a part of it; shipwright crabs hammer; the crane drops the grander part.
B. STAR CHART over the deck (the old idea): every upgrade a constellation you fill in.
C. THE FORGE: an anvil, the upgrades hang as tools on the wall, each buy is a blow.
D. SHIP IN A BOTTLE on the captain's desk: parts are placed with tweezers.
E. ISLAND SHIPYARD MAP: a top-down harbour, each upgrade a building that grows.

## Judged (a hostile art director, and an 11-year-old)
- A wins. Art director: the whole screen is one object with a silhouette that changes; 33 things become one picture instead of 33 rows. The child: "that
  is MY ship and it is not finished", which is a goal without a word of text.
- B lost: a level lights a dot; the picture of a rich player and a poor player differ by brightness only. Pretty, still an instrument.
- C lost: tools on hooks are list rows hung on a wall. The anvil show is good and was kept (the hammer blows).
- D lost: the bottle makes the ship a quarter of the screen and puts glass over it. The idea "a part is put in while you watch" was kept (the crane).
- E lost: it repeats the Jobs page's harbour and the buildings are not the player's own thing.
- The movie moment, named before building: "the old part bursts, the bars close, the crane drops the grander part, it slams in, time stops for a beat".
