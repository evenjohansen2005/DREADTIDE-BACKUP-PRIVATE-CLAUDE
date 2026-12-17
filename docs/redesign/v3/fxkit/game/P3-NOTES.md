# P3 NOTES (brief 281, the integrator's half; the page half is brief 289 and DATA-CONTRACT.md)

Written 2026-12-17 (machine date). Check: `node docs/redesign/v3/fxkit/game/p3-robot.js` (run from the project root; writes `game/p3/*.png`, `game/p3-robot.json`).
Backups: every file below that existed before has `<file>.bak-281` beside it.

## What changed, file by file
- `pages/shared/state.js`
  - `PLAYER.doubloons` is the coin. `PLAYER.beli` is an accessor on the same number (read, `+=`, `-=` all work), so no page had to change. It is not saved twice.
  - THE GAME or a lab page: with `?game=1` (sticky for the tab, `sessionStorage.shell_game`) or `window.SHELL_GAME`, a player with no save is a NEW GAME:
    0 doubloons, 50 gems, 0 pearls, level 1, `weapons` = the RUSTED CUTLASS (`rustcut`, grade F, power 48, from 'start'), `equipped.weapon = 'rustcut'`, `items = {}`,
    0 rolls, daily at nothing, upgrades at 0. Without the game flag every page and page robot still gets the old rich demo player (2.5M, 40 gems, 60 pearls, level 12).
  - `PLAYER.gemsBought = 0` (contract request 2) and a listener that keeps `gemsBought <= gems` after every change, so EARNED gems are spent first.
  - `PLAYER.isNewGame`, `window.PLAYER_GAME`; `saveVersion` 1 -> 2 (an older save is dropped).
- `pages/shared/shell.js`: the coin counter's title is DOUBLOONS (the kind stays `'beli'`, as the contract asks); the FISHING line of the map says doubloons.
- `pages/fight/lab/slice2/index.html`: in the shell, `PLAYER.equipped.weapon` (an m4 id) becomes `window.SHELL_WPN`, and the m4 files and `wpn.js` load as they do for `?wpn=`.
- `pages/fight/lab/slice2/wpn.js`: one line, `SHELL_WPN` is read like `?wpn=<id>`.
- `pages/fight/lab/slice2/slice.js`: three new public calls on `SLICE`: `setCard(i, key)`, `cardKeys()`, `hold(w)`. No rule changed.
- `pages/fight/lab/slice2/chest2/chest2.js`: (1) `roll()` reads `PLAYER.luckBoost {x, chests}` and counts one chest down; (2) `finish()` calls `SHELL_FIGHT.onWeapon(...)`;
  (3) `CHEST2.hold(w)`: the stored POWER of the equipped weapon is used again when the fight page opens.
- `pages/fight/lab/slice2/shellbridge.js` section 5: `onWeapon` (the chest weapon into `PLAYER.weapons`, +1 star on a repeat, `equipped.weapon` on EQUIP, saved at once),
  `holdOwned()` and `loadout()` on arrival. `SHELL_FIGHT.state()` now also says `weapon`, `power`, `cards`, `got`, `last`.

## Weak points (read these first)
1. THE WEAPON YOU PULL IS THE WEAPON YOU OWN (owner 294, decided after the first try). The first try paid an m4 weapon of the same rarity so the armory could show it; he
   saw "some sloppy low quality, different item" in the armory and then in the fight. Now `SHELL_FIGHT.chestIds = 'c2'`: the entry is `c2_<key>` with the reveal's own
   name (THE NOONBLADE ...), and the fight holds the reveal's own drawing after EQUIP and after coming back from any page (`holdOwned` -> `CHEST2.hold`).
   Check: `node docs/redesign/v3/fxkit/game/p3-weapon.js` (forced LEGENDARY, EQUIP, SKILLS and back, ARMORY and back; shots in `game/weapon/`).
   The fight's half passes (back from SKILLS: same name, same drawing, same power). THE ARMORY'S HALF IS NOT MINE: until the armory lists `c2_` ids it still drops them and
   sets `equipped` back to the cutlass, so after a visit to the armory the fight holds the cutlass again. The robot fails on exactly that until the armory is changed.
2. THE LOADOUT ONLY PARTLY REACHES THE FIGHT. The fight can play 8 skills (keel, snuff, smoke, moon, wire, beacon, forge, sky); the skills page has 41. A pick the fight
   has no clip for leaves that card as it was. The fight has WEAPON / STYLE / FRUIT / ULTIMATE cards, the skills page WEAPON / FRUIT / CREW / ULTIMATE: `loadout.crew`
   is not read, the STYLE card never changes. While an m4 weapon is in the hand the WEAPON card is the weapon's own card (as with `?wpn=`), so `loadout.weapon` shows only
   with no weapon held.
3. A new game's first screen now has the captain holding the RUSTED CUTLASS with its own WEAPON card (RUSTED CUTLASS, not KEEL BREAKER). It is the `?wpn=` path, which the
   owner has not judged as the default look.
4. `luckBoost` is put in as a higher stage, so the reveal's tag reads "STAGE n > LUCK x.." with a stage the player did not reach. Not tested with a real DAILY claim.
5. The fight still starts from wave 1 at every visit (level, XP and wave are not in the save).
6. Rolls do not yet spend `items.roll_fruit` / `roll_crew` (contract request 4): not done.
7. Fishing still says BELI in its own texts (frozen page; about 25 strings).

## PACE-292 (added the same day, the planner's addition; source: docs/atlas/economy/PACE-292.md sections B and C)
- `pages/fight/lab/reveal4v2/model.js` and `pages/fight/lab/slice2/chest2/model.js` (still byte-identical; backups `model.js.bak-292`): the CLIMB=hook table (type shares and
  step chances). `lucky()` and `VARS` untouched. New: `plan({ scripted: true })` starts the "1 in N" at 1 (and the type-luck steps at 1), because the type was not rolled.
  Check by 400,000 plans at stage 0: 29.9 / 28.8 / 20.6 / 11.4 / 7.2 / 1.95 % and CALAMITY 1 in 943 (the doc: 30 / 29 / 21 / 11.4 / 7.1 / 1.95, 1 in 960).
- `pages/shared/state.js`: `PLAYER.hook = { chest: 0, boss: 0 }` in a NEW GAME only (saved; NEW GAME resets it).
- `chest2/chest2.js roll(kind)`: from a new game the first BOSS chest is a DEEP-SEA (scripted), counted in `PLAYER.hook.boss`, with `hook.bossMs` = the fight clock at the kill.
- Measured (`node docs/redesign/v3/fxkit/game/p3-pace.js`, a fresh save, nobody touching the page, the fight's own clock, run at speed x6): the first boss chest at 1.21 minutes
  (DEEP-SEA, LEGENDARY, "1 in 8"). So HOOK_BOSS_MIN=6 holds with a wide margin; nothing had to be made faster.
- NOT DONE, and it cannot be done by a table: **the DIAMOND "first chest".** The fight page has no chest that is not a boss's. Every chest there is a boss chest (one per
  5 waves, about one every 1.2 minutes unattended), so the first chest a new player sees IS the first boss chest, the DEEP-SEA. The DIAMOND branch is written in `roll()`
  (kind 'kill') but nothing calls it. The sim's "0.6 fight chests a minute from kills" does not exist on the page either: the page's rate and the sim's are two things.

## BIG SIZE (owner 293, added the same day)
- `pages/shared/shell.js fit()`: the scale is `min(window width / 1280, window height / 720)`, a fraction when it has to be. It used to snap DOWN to a whole number, so a
  1920x1080 window showed armory, skills, rolls, daily, store and ranks at 1x with wide empty borders while the fight and fishing (their own fit) filled it.
  A fitted stage gets the class `sh-fit`: canvases and pictures inside it are scaled with `image-rendering: pixelated`.
- The fight and fishing do their own fit and were not touched; the size robot measures them the same before and after (1920x1080, 1351x760, 1280x720).
- Check: `node docs/redesign/v3/fxkit/game/p3-size.js` : 11 pages x 3 windows (1920x1080, 1500x760, 1280x720), every stage fills and is centred, the dock is as wide as the
  stage. Sheet: `game/size/contact-1920.png`.
- Weak: at a scale that is not a whole number (1.5 at 1920x1080, 1.06 at 1500x760) pixel art cannot be even: some art pixels are 1 screen pixel wider than their
  neighbours, and text set in px is scaled by the browser. This is what the fight and fishing already did; now every page does it. At 2560x1440 (x2) it is exact.

## State at the hand-back (2026-12-17 05:18 UTC)
- p1-robot (15 pages, source): 0 errors, fails []. p2-robot (source and build): fails []. p3-robot (source and build): fails []. p3-size (source and build): fails [].
- p3-weapon (source, after the armory began to list `c2_` ids at 05:11): rack shows THE NOONBLADE "IN HAND", `equipped` kept, the fight holds it again. One failure left:
  the armory's BIG panel opens on the RUSTED CUTLASS, not on the weapon in the hand. Not my page.
- SEEN IN THAT RUN, NOT MINE: the armory's forge gives a "293 test seed" once (`forge-data.js SEED`: 2,000,000 doubloons, 2,000 iron, 3 hammers ...). A NEW GAME that
  opens the armory therefore has 2M doubloons. That breaks "NEW GAME = 0 doubloons" until the seed is behind a test switch.
- Bundle: `python3 tools/game/ship.py prepare --no-crawl` at 05:10: READY, 336 files, 33.4 MiB, its robot 34 steps, 0 failed requests, 0 page errors. The armory changed
  after that (05:11-05:16), so prepare has to be run once more before anything ships.

## 2026-12-17 06:23 UTC: weak point 5 FIXED (new orchestrator, owner 307)
- slice.js (block PROG before `var cards`, and 2 lines in start()): PLAYER.fight = { lv, xp, xpMax, wave, best } + PLAYER.level, kept fresh on every kill and saved (deferred one tick) on wave, levelup, cleared, boss_dead, reward, sail, hopback. On start the fight resumes on the saved wave (that wave starts fresh; a cleared wave or a dead boss saves the NEXT wave, so a boss is never replayed), with the saved level, XP, best and the captain's max HP for that level. Not with ?boss=1 or without the shell.
- Checked (scratchpad play/save.js): fight at FAST x6 -> ARMORY (strip shows the same LV) -> fight: LV, XP, wave, best and max HP the same at 3 points (mid sea 1, after the boss = wave 6 of sea 2); 0 page errors. p3-robot.js and p3-weapon.js: 0 fails, 0 errors.
