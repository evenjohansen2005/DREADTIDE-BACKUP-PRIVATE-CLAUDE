# DATA CONTRACT: what the pages write into PLAYER and the fight reads (brief 289, P3 page side)

Written 2026-12-17 by the P3-pages helper. Read with `pages/shared/state.js` (read-only for me) and `SHELL-NOTES.md` section 0.
Rule: a field that is missing means "use your own default". Nobody may crash on a missing field. Every page mounts with `persist:true` (robots pass `?fresh=1`).
**Update 04:5x:** the integrator's state.js now holds the defaults: a NEW GAME (`?game=1`, `PLAYER.isNewGame`) starts with `weapons: [rustcut F]`, `equipped: {weapon:'rustcut'}`, `items: {}`, `gemsBought: 0`, 0 doubloons, 50 gems. Pages never seed mock riches over a new game: the ARMORY seeds its 11 mock weapons only when `weapons` is missing (lab pages), SKILLS gives a new game only its four starting cards, the BATTLE PASS starts a new game at tier 1.

## 1. The fields

| field | shape | written by | read by |
|---|---|---|---|
| `PLAYER.weapons` | `[{ id, name, rarity, grade, plus, stars, power, from }]`, ONE entry per weapon id | ARMORY (first-run seed, grade rerolls); FIGHT (boss chest) | ARMORY rack; FIGHT |
| `PLAYER.equipped` | `{ weapon: id }` | ARMORY (EQUIP); FIGHT (chest EQUIP) | FIGHT weapon card + hand; every page (read only) |
| `PLAYER.loadout` | `{ weapon, fruit, crew, ultimate }`: skill ids. In the game (307-B) `fruit` = `PLAYER.fruit.id` or `null`, `crew` = `'c-' + PLAYER.crew.deck[0]`: SKILLS rewrites both from PLAYER.fruit / PLAYER.crew on every open, so the STORE's `fruit` is overruled there (see 307-B below) | SKILLS (every equip, and once on open); STORE (`fruit`, when a shop fruit is bought: it REPLACES yours) | FIGHT's four cards |
| `PLAYER.crew` | `{ owned: { <mateId>: { stars 0-5, copies >= 1 } }, deck: [frontId or null, behindId or null] }`. NEW GAME: `owned` wren + sorrel `{stars:0, copies:1}`, `deck ['wren','sorrel']`. The first copy is the mate at 0 stars; every repeat = +1 copy, stars = min(5, copies - 1). Optional later: `owned[id].bond` (CREW shows 0 until it exists) | ROLLS (a crew roll adds or +1 copy, AT ONCE when the roll starts); CREW (IN FRONT / BEHIND / REST / PUT ON DECK write `deck`, `PLAYER.changed('crew')`) | CREW (roster, stars, deck); ROLLS (pier = the deck, stars); SKILLS (CREW tab = `c-<id>` of every owned mate; loadout CREW = `c-<deck[0]>`, else deck[1]); FIGHT (307-A) |
| `PLAYER.fruit` | `{ id, stars 1-5 } \| null` (ids gulls, salt, undertow, lantern, moonfall = the FRUIT skill ids). NEW GAME: `null` | ROLLS (EAT IT; with no fruit the best of the roll is yours when the roll starts; the same fruit again = +1 star; the storage swap) | ROLLS (YOUR FRUIT); SKILLS (FRUIT tab = this fruit only, none = one locked ROLL A FRUIT tile; loadout FRUIT); FIGHT (307-A) |
| `PLAYER.fruitStore` | `[ {id, stars} \| null ]`: the one free storage slot (DECISIONS Q5; more slots later) | ROLLS (EAT IT AND STORE, tap to swap) | ROLLS |
| `PLAYER.rollsFree` / `PLAYER.rollsPity` | `{ fruit, crew }`: free rolls left (NEW GAME 1 each, as the page had) / rolls left until the "for sure" top item (300 / 200) | ROLLS | ROLLS |
| `PLAYER.items.roll_fruit` / `roll_crew` | counts (section 2). ROLLS spends them FIRST: ROLL 1 = 1 item, ROLL 10 = 10 items if you have 10; then the free roll, then gems. `itemsBought` is clamped so the bought ones go last | STORE, DAILY, PASS | ROLLS |
| `PLAYER.skills.own` | `{ skillId: stars 0-5 }` (missing = not owned) | SKILLS; PASS (LIGHTHOUSE, GHOST FLEET); STORE (shop fruits) | SKILLS shelf |
| `PLAYER.items` | `{ itemId: count }` (ids in section 2) | STORE (everything bought), DAILY, PASS, ARMORY (`lock`) | ARMORY (`lock`); later FIGHT, ROLLS, forge |
| `PLAYER.doubloons` (alias `beli`) / `gems` / `pearls` | numbers; paid through `SHELL.coins(x, y, n, kind)` (kind `'beli'` = doubloons) | DAILY, PASS, STORE, ARMORY, GUILD, fight, fishing | the shell's top strip |
| `PLAYER.gemsBought` | number, the BOUGHT part of `gems` (state.js clamps it, so EARNED is spent first) | STORE (gem packs, bundles), PASS (premium gem cells) | random-item spenders |
| `PLAYER.itemsBought` | `{ itemId: count }`, the BOUGHT part of `items` | PASS (premium cells) | spenders of luck potions and rerolls (spend EARNED first) |
| `PLAYER.afkPerHour` | doubloons one AFK hour pays at the player's sea (DECISIONS 'ECONOMY CALLS' 10) | **nobody yet** (the fight should) | DAILY and PASS 'N HOURS OF AFK GAIN' cells; until it exists they pay the placeholder `REWARDS286.AFK_PER_HOUR = 50,000` (pages/daily and pages/pass `rewards-286.js`) |

Weapon entry, exact:
- `id`: the m4 weapon id (`MODEL4.POOL`, the same id as slice2's `?wpn=`).
- `name`: `MODEL4.NAMES[id]`.
- `rarity`: 0-6 (COMMON .. CALAMITY, `MODEL4.RAR`).
- `grade`: the letter `'F'..'S'` (`MODEL4.GRADES[i]`; chest2 plans carry the index).
- `plus`: 0-10 (forge; 0 today).
- `stars`: 0-5 (a duplicate of the same id = +1 star, DECISIONS 'ECONOMY CALLS' 7; it never adds a second entry).
- `power`: `round(MODEL4.DMG[rarity] x MODEL4.GMUL[gradeIndex])` today. The fight uses the stored number.
- `from`: `'start'` (the first-run seed) | `'boss'` (a fight chest) | `'key'` (a store key).
The ARMORY seeds 11 mock weapons only when `PLAYER.weapons` is missing (first run). The page's old `PLAYER.armory` now holds only `{ claimed }` (collection chests).

## 2. Item ids (`PLAYER.items`)
- Spent somewhere today: `lock` (LOCK CHARM, the armory spends one when a reroll is worse).
- Waiting for a page that spends them:
  - grades and rolls: `reroll` (GRADE REROLL), `roll_fruit`, `roll_crew`;
  - keys: `key_ruby`, `key_deepsea`, `key_kraken`;
  - luck potions: `luck_x<X>_<M>m` (e.g. `luck_x2_15m`, `luck_x10_30m`);
  - fight and forge: `wind` (SECOND WIND charges), `hammer` (SURE HAMMER), `black_pearl`, `iron`, `fruit_slot`.
- Records of what is owned, count 1 (passes and looks have no effect yet):
  - store: `pass:<storeId>`, `once:<storeId>`, `look:<shelf>:<n>`, `boost:<storeId>:<option>`;
  - pass: `look:<kind>:<name>`;
  - packs: `pack:<id>` counts the times a gem pack was bought (the first time is doubled).
- DAILY and PASS give NO weapons and no weapon chests (DECISIONS 287/288). A chest in either is a HOARD (`REWARDS286.daily.hoards`): its items are added at the claim, nothing waits in the fight.
- LUCK from the daily and the pass is a potion item `luck_x<X>_<M>m` (REWARDS286 units: it runs only while you fight, the strongest first). The old `PLAYER.luckBoost {x, chests}` is no longer written.
- The amounts of the DAILY (week, day 15, day 30, gems by road week, the streak's one save a week) and of the PASS (30 tiers, quests and their XP) are read from `rewards-286.js`, a copy of `docs/atlas/economy/rewards-286.json` (remake command in its header).
- DOUBLOONS: the field is `PLAYER.doubloons` (state.js; `PLAYER.beli` is its alias, the shell kind stays `'beli'`). Every page WORD says DOUBLOONS.

## 3. Requests to the integrator (I may not edit shell.js, state.js, the fight, fishing or rolls)
1. DONE by the integrator (04:4x): the field is `PLAYER.doubloons` with `beli` as an alias; the shell's FISHING line and the coin's tooltip say doubloons.
2. DONE by the integrator: `PLAYER.gemsBought` (state.js clamps it after every change). The STORE and the PASS now add to it.
3. **AFK rate**: write `PLAYER.afkPerHour` from the fight (doubloons per AFK hour at the player's sea); the daily and the pass use it at once.
4. **FIGHT reads**:
   - `equipped.weapon` (as `?wpn` does today), with its `power` and `grade` from `weapons`;
   - `loadout` for the four cards (`hud-card-<id>.png` ids are the skills ids);
   - the luck potions `items.luck_x<X>_<M>m` (a way to start one, or start the strongest by itself while fighting; REWARDS286 units.luck).
   **FIGHT writes**: a boss-chest weapon into `weapons` (a new entry, or +1 star on the same id); `equipped.weapon` on EQUIP.
5. **ROLLS** (yours): spend `items.roll_fruit` / `roll_crew` before gems. A rolled fruit is a FRUIT skill id (gulls, salt, undertow, lantern, moonfall): write `skills.own` + `loadout.fruit` like the store does.
6. **state.js defaults**: DONE for weapons / equipped / items / gemsBought. `loadout` is written by SKILLS on its first open; until then the fight uses its own default (keel, gulls, c-wren, sky).

## 4. ONE CREW, ONE FRUIT (brief 307-B, 2026-12-17)
Rows `PLAYER.crew`, `fruit`, `fruitStore`, `rollsFree`, `rollsPity` above; defaults in `pages/shared/state.js` (new fields only, saveVersion stays 2: an older save simply lacks them and gets the new-game defaults). Outside the game they are undefined and CREW, ROLLS and SKILLS keep their demo players exactly as before.
- Request 5 (ROLLS spend roll items) is DONE. Request 5's "write skills.own + loadout.fruit" is replaced: ROLLS writes `PLAYER.fruit`; SKILLS reads it.
- ROLLS now loads the crew page's own art (`pages/crew/art/*`, not `crew/lab/c276/*`), so a mate is the same drawing and the same numbers on CREW and ROLLS; WREN and SORREL are not in the roll pool.
- Open: the STORE still writes `skills.own` + `loadout.fruit` for a shop fruit and does not touch `PLAYER.fruit`, so in the game a shop fruit does not show on SKILLS (STORE owner). The PASS's LIGHTHOUSE (a FRUIT-slot skill) is likewise hidden in the game's FRUIT tab.
- Check: `node docs/redesign/v3/fxkit/pages/crew/onecrew-robot.js` -> `pages/crew/onecrew-robot.json`, `pages/crew/shots/onecrew-*.png`.

## 5. TRAINING (brief 317-F2, 2026-12-17): the lever in the fight
| field | shape | written by | read by |
|---|---|---|---|
| `PLAYER.training` | `{ dmg, crew, coins }`: whole levels 0-99, missing = 0 (an older save or a NEW GAME simply lacks it; lever.js fills it with zeros). Saved by the shell like every field (`PLAYER.changed('training')` + `SHELL.save()` at every buy) | FIGHT: the TRAIN panel (`pages/fight/lab/slice2/lever.js`), doubloons only | FIGHT through `window.TRAIN.mul(kind)` |
| `PLAYER.items.iron` | count (section 2's `iron`) | FIGHT now pays it: 1 per boss kill (`slice2/shellbridge.js`, ECONOMY-B 2), 1 in 5 small crates (`slice2/pops.js`) | ARMORY forge (forge-data.js UP / ENCHANT) |
- `window.TRAIN.mul(kind)`, kind `'dmg'` (the captain's damage), `'crew'` (the crew's max HP), `'coins'` (every doubloon the fight pays) = `1 + per x level` (1 at level 0). slice.js reads it at the moment of use (brief 317-F1). Until lever.js has loaded, shellbridge.js puts up a stub that returns 1.
- The knobs (base cost, growth per level, `per`) are the table at the top of lever.js; the numbers are MINE, not decided by the owner (slice2/NOTES-lever.md says how they were chosen). Cost of level L+1 = round(base x grow^L / 5) x 5, paid from `PLAYER.doubloons`.
- No other page writes `training` yet. A page that shows it (UPGRADES?) reads the same three levels and `TRAIN.knobs` if it is loaded, never a copy of the numbers.
