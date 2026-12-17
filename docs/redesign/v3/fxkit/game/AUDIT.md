# DREADTIDE AS ONE GAME: THE AUDIT (brief 281, phase P0)

Written 2026-12-17 (UTC) by the integrator. Every line below was read in the file or measured in a real browser at 1280x720.
How to repeat: `node docs/redesign/v3/fxkit/game/p1-robot.js` (pages, shell, errors, requests) from inside `/home/user/Ny mappe`, server on 8765.
Paths are under `docs/redesign/v3/fxkit/`. "Later files" = requested by the page but not named in its html (measured by opening the page and waiting
4 s with no taps; files that only load after a tap are listed from the source and marked "on tap").

**AFTER P2 (same day):** points 1, 2 and 3 of section 0 are fixed, and the FIGHT and FISHING sections below describe the pages BEFORE P2. What changed: `game/P2-NOTES.md`.

**MOVING GROUND.** Four pages were replaced by other helpers while this was written: armory landed about 03:15, rolls about 03:35, DAILY was
replaced at 03:51 (re-audited below), and BATTLE PASS (pass.js 03:58) and SKILLS (skills.js 03:56) were replaced after their sections were written.
For those two only the lines marked "re-read 03:59" are current; the rest of their sections describes the page of 02:1x and must be re-read before P3.
The robot numbers at the end are from the run of 03:58-04:02 on whatever was on disk then.

## 0. The ten things that matter (weakest first)

1. **The FIGHT is outside the game.** `pages/fight/lab/slice2/index.html?chest=2` does not mount the shell. It has its own dock
   (HOME, FIGHT, FISHING, REROLLS lock, TRAIN lock, MORE: only FISHING does anything), its own coin plate, and opens fishing in an iframe layer
   with a BACK TO FIGHT button. Arriving from any other page you are stranded: no way back but the browser. This is P2.
2. **ROLLS overwrites the wallet.** `pages/rolls/index.html` passes `gems: 1200` (a mock purse) on every open, and rolls.js writes it to
   `PLAYER.gems`. Measured in the game: gems 40 -> 1200 after one visit, and it stays. The page owner must drop the default (keep `?gems=N` for robots).
3. **Three wallets.** The fight counts its own `coins` (slice.js, starts at 0); fishing counts its own `S.wallet` and pearls (sea.js, starts at 0, its own
   top plates, player name "ApplePicker"); everything else reads PLAYER (2.5M Beli, 40 gems, 60 pearls). None of the first two touch PLAYER.
4. **Four pages do not ask for the save**: store, guild, crew pass no `persist`, ranks passes `persist:false`. Shell v2's game flag (`?game=1`) forces it
   on, so in the game they carry the wallet (measured); opened alone they show the fresh demo player. The store also keeps what was "bought" only in
   `PLAYER.treasury` and nothing reads it.
5. **Test buttons on game pages**: guild "HIT HIM (TEST)", pass "EARN PASS XP (TEST):" row of five + "+1 TIER TEST", store banner "DEMO: NOTHING HERE IS
   BOUGHT", fishing "EXIT FULLSCREEN", crew "MOCK" tag. None of them reads `SHELL.dev` yet (it did not exist before P1).
6. **Names disagree with the plan**: the pass page titles itself "TIDE PASS" (the owner asked "do you mean battle pass?"), ranks titles itself "RANKS"
   (the MORE tile says LEADERBOARDS). Page titles come from the pages; the shell does not override them.
7. **Web fonts from Google** on fishing (and old upgrades): `fonts.googleapis.com` / `fonts.gstatic.com`. An artifact cannot fetch them.
   Fishing uses Luckiest Guy and Figtree, which have no local copy. (The daily page had the link until it was replaced at 03:51.)
8. **Nothing links the pages' data yet** (P3): the armory invents `PLAYER.armory` from mock tables, skills invents `PLAYER.skills`, the fight reads neither;
   the daily writes `PLAYER.chests`, nobody opens them; the boss chest weapon goes nowhere.
9. **Page ids are the v1 ids**: armory mounts as `gear`, rolls as `rerolls`, guild as `crew`, store as `premium`, ranks as `leaderboard`, pass as
   `battlepass`. Shell v2 handles all of them (aliases + "which page is this address"), so no page needs an edit for the dock to be right.
10. **Pages reach into the fight lab for art** (armory -> temper-fable, reveal4v2, m4-weapons; rolls -> crew/lab/c276; skills -> slice2/hud-card-*.png;
    pass, daily, store -> chest.js). The P4 bundler must crawl these, including what loads only after a tap.

## 1. Page by page

Shell columns: id = what the page passes to `SHELL.mount`; "v2 says" = what shell v2 resolves it to; lit = the dock tab that lights.

| page | entry html | mounts the shell | options | v2 says / lit |
|---|---|---|---|---|
| FIGHT | `pages/fight/lab/slice2/index.html?chest=2` | **NO** | - | - |
| FISHING | `sea/out/index.html?full=1` | yes (index.html, last script) | `page:'fishing', top:'none', base: SHELL_BASE` (no fit, no body, no persist) | fishing / FISHING |
| ARMORY | `pages/armory/index.html` | yes (armory.js:187) | `page:'gear', fit, body, persist: !!opts.persist` (= false), `title:'ARMORY'` | armory / ARMORY |
| SKILLS | `pages/skills/index.html` | yes (index.html) | `page:'skills', fit, persist: true` unless `?fresh` | skills / SKILLS |
| ROLLS | `pages/rolls/index.html` | yes (rolls.js:394) | `page:'rerolls', fit, body, persist: !!opts.persist` (= false), `title:'ROLLS'` | rerolls / ROLLS |
| CREW | `pages/crew/index.html` | yes (crew.js:111) | `page:'crew', title:'CREW', fit, body` (no persist) | crew / MORE |
| DAILY | `pages/daily/index.html` | yes (daily.js:153, the new page of 03:51) | `page:'daily', fit, body, title:'DAILY', persist: !!o.persist` | daily / MORE |
| BATTLE PASS | `pages/pass/index.html` | yes (pass.js:519) | `page:'battlepass', fit, body, persist: true` unless `?fresh=1`, `title:'TIDE PASS'` | battlepass / MORE |
| STORE | `pages/treasury/index.html` | yes (treasury.js:253) | `page:'premium', fit, body, title:'STORE'` (no persist) | premium / MORE |
| LEADERBOARDS | `pages/ranks/index.html` | yes (ranks.js:303) | `page:'leaderboard', fit, body, persist:false, title:'RANKS'` | leaderboard / MORE |
| GUILD | `pages/guild/index.html` | yes (guild.js:200) | `page:'crew'` (!), `fit, body, title:'GUILD'` (no persist) | guild / MORE |

Robot result on shell v2 (2026-12-17, `game/p1-robot.json`): all eleven load with **0 page errors, 0 console errors, 0 failed requests**.

### FIGHT: `pages/fight/lab/slice2/index.html?chest=2`
- Shell: not mounted. Loads `shared/state.js` and `shared/people.js` only (for the captain's face and body).
- Own dock: hud.js:117-124, class `h-dock`, six `h-tab` at left 8 + i x 212: HOME ("WAVE 10" on tap), FIGHT (lit, "HERE!"), FISHING (opens the layer),
  REROLLS (padlock, "BEAT BOSS"), TRAIN (padlock, "WAVE 20"), MORE ("WAVE 10"). The five that are not FISHING only flip their label for 1.2 s.
- Own counters: coin plate `h-coins` at left 1068, top 8, 204 x 60 (hud.js:101); level chip + XP bar + face (`h-chip`), HP bar, SEA/WAVE plate, AUTO,
  speed, PAUSE, SETTINGS (its own, in hud-extra.js), MODES, STATS.
- Fishing layer: hud-extra.js section 7 puts `sea/out/index.html?full=1` in an iframe over the stage with a BACK TO FIGHT button; the fight pauses.
- Test buttons: GAP NEAR/MID/FAR and the "L = TEST DEFEAT" hint, already hidden unless `?test=1` (index.html adds `body.test`; hud.css:155).
  Other address switches: `?loot=1`, `?wpn=<id>`, `?ult=sky|tide`, `?crew=a|b`, `?boss=1`.
- PLAYER: reads `PLAYER.look` and `PLAYER.gear` through `PEOPLE.avatar()`. **Writes nothing.** Coins live in `S.coins` (slice.js:91, 255, 264, 1460),
  never saved; a reload starts at 0. The chest2 weapon (chest2.js) is not written anywhere outside the page.
- Storage: none.
- Later files (96 at rest): `chest2/chest2.css`, `chest2/{chest,fx,model,stage,ui,reveal,chest2}.js` and `../swarm/m4-weapons/{base,weapons,arts,items_a..d}.js`
  (document.write, only with `?chest=2`); `hud-card-<skill>.png` x 11; `snd/*.mp3` (47 files on disk, fetched by sound.js); `shared/builder/{maker,stamps,art,...}.js`
  (people.js); `shared/jersey25.woff2`. **On tap / on boss kill (not seen at rest, from the source):** `chest2/<k>.png` and `chest2/deck-<k>.png` (stage.js:18-19),
  `chest2/weapons/<rarity>.png` and `-fill.png` (14 files, stage.js:130-131), `chest2/busts_captain.png`, the weapon picture `WP.pic` (chest2.js:77),
  faces in the defeat screen (defeat.js:71, 85), the whole fishing page in the iframe. `chest2/films/*.mp4` are proof films, not loaded by the page.

### FISHING: `sea/out/index.html?full=1`
- Shell: mounted with `top:'none'` (no top strip) and `base: '../../pages/shared/../fishing/'` (a folder that does not exist; it is only a base for the
  route table and resolves correctly). `html.has-shell` hides its own `#nav` (HOME FIGHT JOBS REROLLS TRAIN MORE, index.html) and moves its deck up.
  It loads state.js, people.js and shell.js by `document.write` (index.html:186).
- Own counters (index.html:153-169, `#hud`): `#who` name plate ("ApplePicker"), `#beli`, `#pearl` (a button: opens the pearl shop), depth gauge, STREAK,
  and the row BAG / LOG / QUESTS / CAST / BAIT / ROD / AUTO. A big FISHING title on the sky.
- Test buttons: "EXIT FULLSCREEN" (sea.js:1005, top left, shown with `?full=1`); a whole dev strip `#dev` (force a tier, weather, variants) that
  `?full=1` hides.
- PLAYER: reads `PLAYER.look` and `PLAYER.gear` for the angler (sea.js:244, rodrack.js:238). **Writes nothing.** Its money is `S.wallet` and its own pearl
  count (sea.js:874 `onSell`: `S.wallet += tot`), never saved.
- Storage: none found.
- Later files (40 at rest): the three shared scripts, `shared/builder/*.js` (8), `shared/jersey25.woff2`, `art/sky.jpg`, `art/dice.png`,
  `sprites/{glow,spark,rays,ring,puff,shard,streak}.png`, `coin/spin_00..15.png`, and **three Google font files** (Figtree, Luckiest Guy, Jersey 25).
  On tap: everything under `sea/out/art/`, `sfx/` and `sprites/` that a shop, the log or a catch asks for (the old list is `slice2/fishing-files.txt`).

### ARMORY: `pages/armory/index.html` (landed 03:1x UTC, built on shell v1)
- Own docks/counters: none (uses `SHELL.body`). Tabs MY WEAPONS / COLLECTION are the page's own.
- Test buttons: none on screen. Address: `?tab`, `?sel`, `?fast=1`, `?gems=N`, `?locks=N`, `?noshell=1`.
- PLAYER reads: `gems`, `gear`, `look`, `armory`. Writes: `PLAYER.armory = { own, eq, locks, claimed }` **from MOCK tables** when it is missing
  (armory.js:190); `PLAYER.gems -= COST` on a grade reroll (:166) and `+= n` on a collection reward (:153, with `SHELL.coins`); `?gems=N` overwrites gems.
  Sends a player without gems to `SHELL.go('shop')` (:165): v2 maps `shop` to the STORE.
- Later files (37): `shared/builder/*`, `fight/lab/temper-fable/{core,v1}.js`, `temper-fable/art/*` (22 png + a font copy), `reveal4v2/deck-{sky,deck,us}.png`.

### SKILLS: `pages/skills/index.html`
- **re-read 03:59 (new skills.js, 48 KB):** mount unchanged (`page:'skills', fit, persist` unless `?fresh`). The loadout slots are now WEAPON, FRUIT,
  **CREW**, ULTIMATE (default keel, gulls, c-wren, sky); `PLAYER.skills` now has `loadout`, `own[id]` (a count, was `owned`), `fav[id]`. A
  "DEV: OWN ALL" button exists and is already behind `SHELL.dev` (skills.js:196). The lines below are the OLD page.
- Own docks/counters: none. It draws in the stage itself (no `body`) and keeps out of the two strips.
- Test buttons: none. Address: `?fresh`, `?sel=<id>`, `?mute=1`.
- PLAYER reads: `skills.loadout`, `skills.owned`, `bossesBeaten`, `skills.fleetBossWins`, `settings.sound`. Writes: `PLAYER.skills = { loadout: { WEAPON, STYLE,
  FRUIT, ULTIMATE }, owned }` when missing (:220), `skills.loadout[slot] = id` + `PLAYER.changed('skills')` on equip (:205).
- Later files: `pics/<skill>.png`, `films/<skill>.webm|mp4` (42 files = 21 skills x 2; one film at a time, on selection), 12 files in `pics/`, `fight/lab/slice2/hud-card-<skill>.png`.

### ROLLS: `pages/rolls/index.html` (landed about 03:35 UTC, built on shell v1)
- Own docks/counters: none. Tabs FRUITS / CREW are the page's own.
- Test buttons: none on screen. Address: `?tab`, `?fast=1`, `?noshell=1`, `?gems=N`.
- PLAYER reads `gems`; writes `gems -= cost` on a roll (:169) and **`PLAYER.gems = 1200` on every open** (index.html passes the default; rolls.js:398).
  What was rolled stays in the page (`M`), not in PLAYER.
- Later files: `shared/builder/*`. It loads its crew art from `crew/lab/c276/{pix,rigs,busts,crew}.js` (script tags).

### CREW: `pages/crew/index.html` (being built)
- Own docks/counters: none. A small "MOCK" tag top right of the deck.
- PLAYER: reads nothing itself (people.js reads look/gear), writes nothing. All crew data is in crew.js / `art/mates.js`.
- Later files: `art/deck-plate.png` (index.html loads it before opening), `shared/builder/*`. Script tags: `art/{pix,rigs,busts,mates}.js`.
- Exists today: `index.html`, `crew.js`, `check.js`, `NOTES.md`, `art/`, `lab/`, `shots/`.

### DAILY: `pages/daily/index.html` (REPLACED at 03:51 UTC while this audit was written: "THE DEEP HAUL", brief 284; the old page is in `daily/lab/round4/`)
- Shell: `SHELL.mount({ page:'daily', stage, fit:true, body:true, title:'DAILY', persist: !!o.persist })` (daily.js:153). Uses `SHELL.body`.
- Own docks/counters: none.
- Test buttons: DAY -, DAY +, KRAKEN, DEEP, UNCLAIM, **already behind `if (SHELL.dev)`** (daily.js:284): the first page to use the P1 flag.
- PLAYER reads `daily`, `beli`, `chests`, `luckBoost`. Writes at the tap: `chests[type] += 1` (two types on a big day), `luckBoost = { x, chests }`,
  `dice += n` (a NEW field), `daily.streak / total / last` (not with `?fresh`), `PLAYER.changed('daily')`; coins through `SHELL.coins(..., 'beli')`.
  After a claim with a chest it calls `SHELL.badge('fight', 1 or 2)`: a red count on the FIGHT tab ("your chest waits in the fight").
  `PLAYER.rolls` and the five `daily.tasks` of the old page are no longer used by it (state.js still carries them).
- The Google font link is gone from this page. Script tags: `shared/people.js`, `fight/lab/reveal4v2/chest.js`. Later files: `shared/builder/*`, the font.
- The old page's own robot (`check.js`, about 6 minutes) was replaced with the page; it could not be used as a before/after proof.

### BATTLE PASS: `pages/pass/index.html`
- **re-read 03:59 (new pass.js, 32 KB, the page now titles itself BATTLE PASS):** it still mounts as `battlepass` and loads with 0 errors (18 requests).
  It reads `PLAYER.daily.tasks` for its QUESTS tab and calls `SHELL.go(<task.go>)`. Three "(TEST)" labels are still in the source (pass.js:105, 115, 178)
  and nothing in pass.js reads `SHELL.dev`. The lines below are the OLD page.
- Own docks/counters: none.
- Test buttons: **"EARN PASS XP (TEST):"** with five source buttons and **"+1 TIER / TEST"** (pass.js:341-345), always shown.
- PLAYER reads `pass`; writes `PLAYER.pass` (the whole state) + `changed('pass')` (:515), `PLAYER[kind] += n` through `SHELL.coins` (:401),
  `PLAYER.passItems.push(name)` (:402).
- Later files: `shared/jersey25.woff2`. Script tag: `fight/lab/chest/chests.js`.

### STORE: `pages/treasury/index.html` (being polished)
- Own docks/counters: none. Its category tabs are its own. Banner "DEMO: NOTHING HERE IS BOUGHT" top right.
- PLAYER reads `gear`; writes `PLAYER.treasury = { owned, count }` + `changed('treasury')` (:247). **It gives no gems and takes no money**: BUY is a toggle.
- Later files: `shared/builder/*`. Script tag: `fight/lab/reveal4v2/chest.js`.

### LEADERBOARDS: `pages/ranks/index.html`
- Own docks/counters: none. Test buttons: none. All rows are mock.
- PLAYER reads `name`, `gear`; writes nothing.
- Later files: `shared/builder/*`.

### GUILD: `pages/guild/index.html` (being polished)
- Own docks/counters: none.
- Test buttons: **"HIT HIM (TEST)"** (guild.js:179), always shown. INVITE and LEAVE answer with "DEMO: ..." signs.
- PLAYER reads `name`, `gear`, `beli`; writes `beli -= CREATE_COST` when a guild is made (:194) and gems through `SHELL.coins(..., 'gems')` for a guild
  chest (:170). GUILD RANKS sets `SHELL.routes.leaderboard = '../ranks/index.html?board=crew'` and calls `SHELL.go('leaderboard')`.
- Later files: `shared/builder/*`.

## 2. What PLAYER holds today (after every page has been visited once)

`name, level, beli, gems, pearls, rebirths, bossesBeaten, gear, look, rolls, daily, upgrades, shipFlag, flagChanges` (state.js) + `saveVersion` (new, P1)
+ `settings` (shell) + `skills` (skills) + `armory` (armory) + `pass`, `passItems` (pass) + `treasury` (store) + `chests`, `luckBoost`, `dice` (daily).
Not in PLAYER: the fight's coins, level and XP; fishing's wallet, pearls, bag, rod, log; rolled fruits; the crew.

## 3. For P2 (what this audit says to do, in order)

1. slice2: mount the shell (`page:'fight', top:'clear', persist:true`), remove `h-dock`, the `h-coins` plate and the fishing iframe layer (the shell's
   FISHING tab replaces it); pay coins with `PLAYER.beli` / `SHELL.coins`. Its SETTINGS button and the shell's Settings pop-up are then two: pick one.
2. sea/out: `top:'none'` -> the shell's strip; remove `#who`, `#beli`, `#pearl` plates (the pearl plate is also the door to the pearl shop: it needs another
   door), hide EXIT FULLSCREEN, `S.wallet` -> `PLAYER.beli`, its pearls -> `PLAYER.pearls`. Replace the Google fonts with local files.
3. Ask the page owners (not edited by the integrator): rolls drops the 1200-gem default; guild mounts as `page:'guild'`; pass and guild wrap their
   test buttons in `if (SHELL.dev)`; store, guild, crew, armory, rolls and ranks pass `persist:true` (the game flag covers it until then).
