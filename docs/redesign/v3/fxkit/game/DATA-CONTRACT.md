# DATA CONTRACT: what the pages write into PLAYER and the fight reads (brief 289, P3 page side)

Written 2026-12-17 by the P3-pages helper. Read with `pages/shared/state.js` (read-only for me) and `SHELL-NOTES.md` section 0.
Rule: a field that is missing means "use your own default". Nobody may crash on a missing field. Every page mounts with `persist:true` (robots pass `?fresh=1`).
**Update 04:5x:** the integrator's state.js now holds the defaults: a NEW GAME (`?game=1`, `PLAYER.isNewGame`) starts with `weapons: [rustcut F]`, `equipped: {weapon:'rustcut'}`, `items: {}`, `gemsBought: 0`, 0 doubloons, 50 gems. Pages never seed mock riches over a new game: the ARMORY seeds its 11 mock weapons only when `weapons` is missing (lab pages), SKILLS gives a new game only its four starting cards, the BATTLE PASS starts a new game at tier 1.

## 1. The fields

| field | shape | written by | read by |
|---|---|---|---|
| `PLAYER.weapons` | `[{ id, name, rarity, grade, plus, stars, power, from }]`, ONE entry per weapon id | ARMORY (first-run seed, grade rerolls); FIGHT (boss chest) | ARMORY rack; FIGHT |
| `PLAYER.equipped` | `{ weapon: id }` | ARMORY (EQUIP); FIGHT (chest EQUIP) | FIGHT weapon card + hand; every page (read only) |
| `PLAYER.loadout` | `{ weapon, fruit, crew, ultimate }`: skill ids | SKILLS (every equip, and once on open); STORE (`fruit`, when a shop fruit is bought: it REPLACES yours) | FIGHT's four cards |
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
