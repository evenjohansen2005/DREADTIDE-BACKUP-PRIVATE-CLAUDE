# THE SHELL: how a page lives in it (two minutes)

## 0. SHELL v2 (2026-12-17, brief 281 "ONE GAME"). Same API as v1; backups `shell.js.bak-281`, `state.js.bak-281`. Sections 1-9 are the v1 text.
What changed, and nothing else:
- **Dock**: FIGHT, ARMORY, SKILLS, ROLLS, FISHING, MORE (was HOME FIGHT JOBS REROLLS TRAIN MORE). Same plates, same 204 px tabs, same place.
- **MORE**: only the six real pages that are not in the dock, three by two: CREW, DAILY, BATTLE PASS, STORE, LEADERBOARDS, GUILD. SETTINGS is a small plate
  in the header row beside the X (it is a pop-up). No grey tiles. The LAB plate shows only with `?dev=1`.
- **Page ids are the v1 ids** (pages mount with them and daily looks tabs up by them): `rerolls` = ROLLS, `premium` = STORE, `battlepass`, `leaderboard`;
  new ids `armory`, `guild`. Other names work everywhere an id is taken (`go`, `badge`, `mount`, `setPage`, `url`, `next`): `rolls`, `store`, `treasury`,
  `shop`, `pass`, `ranks`, `leaderboards`, `gear` and `weapons` (-> armory), `jobs` (-> fishing), `home` (-> fight). `SHELL.alias` is the table.
  `train`, `upgrades`, `dungeon`, `rebirth`, `lab` are still known ids (lab pages mount them) but have no tab and no tile.
- **The address decides the page**: when the page's own address is in the route table, the shell uses THAT id, whatever was passed to `mount`
  (guild.js mounts as `crew`, armory.js as `gear`: both light the right thing without an edit).
- **Routes for every page** (`SHELL.routes`): fight -> `fight/lab/slice2/index.html?chest=2`, armory, skills, rerolls -> `rolls/`, fishing, crew, daily,
  battlepass -> `pass/`, premium -> `treasury/`, leaderboard -> `ranks/`, guild. `SHELL.soon = { id: 'SIGN TEXT' }` makes a tab answer with a sign instead
  of leaving (for a page whose index.html is not on disk yet; empty today).
- **The gem "+"**: a green plus on the gem counter; the whole gem plate goes to the STORE. Also on a `top:'clear'` page. Not on `top:'none'` (no strip).
- **`SHELL.dev`**: true with `?dev=1` (sticky for the tab; `?dev=0` clears it). Known as soon as shell.js has loaded, before `mount`. `<html>` gets the class
  `sh-dev`. A page shows a test button only `if (window.SHELL && SHELL.dev)`, or in CSS: `html:not(.sh-dev) .my-test { display: none }`.
- **`SHELL.game`**: true with `?game=1` (sticky for the tab; `?game=0` clears it) or `window.SHELL_GAME = true` before shell.js. In the game the save is
  ALWAYS on, whatever a page passed as `persist`. Both flags are added to every address the shell navigates to, so they survive without sessionStorage.
- **The save**: with `persist:true` or in the game, PLAYER is written to sessionStorage AND localStorage (key `shellPlayer`) on every `PLAYER.changed()`,
  on leaving through the shell, and on `pagehide`; `SHELL.save()` does it now. Where both stores are refused it rides in `window.name`. On load the newest
  wins; a save with another `PLAYER.saveVersion` (state.js) is dropped. Without persist and outside the game a page still gets the fresh demo player.
- **NEW GAME**: in Settings (the ASK BEFORE REBIRTH row is gone: no rebirth). Two taps within 3 s. `SHELL.newGame()` drops the save and reloads (in the
  game: goes to the fight). `SHELL.forget()` clears all three stores.
- `SHELL.version === 2`. `SHELL.test.state()` adds `version, dev, game, persist, loadedFrom, saves, more, dockTabs, plus`.
- state.js: `PLAYER.saveVersion = 1`; two daily tasks that named JOBS and DUNGEON now name fishing and the fight (placeholders).
- **Stale after v2**: `shell-demo/check.js` (128 checks written for the v1 tab set) and the pictures in `shell-lab/`. The v2 proof is
  `fxkit/game/p1-robot.js` -> `fxkit/game/p1-robot.json` and `fxkit/game/p1/contact.png`.
- **P2 additions (mount options):** `onCounter: function (kind) { return true if handled }` (a tap on a counter; gems default to the STORE), `onOverlay:
  function (open) {}` (the MORE map or Settings opened / closed), `who: false` (no name plate). Details: `fxkit/game/P2-NOTES.md`.
- Weak: the ARMORY icon (a blade over a shield) and the GUILD icon (a red flag) are new 16 x 16 drawings by the integrator, not judged by anyone;
  MORE is still a grid of plates; LEADERBOARDS is a size smaller than the other five names to fit its tile.

Written 2026-12-14 (after owner entry 61: "the navigation thing at the bottom" was missing). Files: `pages/shared/shell.js` (all of it, no libraries),
`pages/shared/jersey25.woff2` (the pixel font as a local file: the shell makes no web request), demo `pages/shared/shell-demo/index.html`, pictures
`pages/shared/shell-lab/`. Open: http://127.0.0.1:8765/fxkit/pages/shared/shell-demo/index.html (`?page=upgrades`, `?shell=A|B|C`, `?keep`).

## 1. Use it
```html
<div id="stage"></div>                       <!-- 1280 x 720, position absolute/relative -->
<script src="../shared/state.js"></script>   <!-- window.PLAYER, before the shell -->
<script src="../shared/shell.js"></script>
<script src="mypage.js"></script>
<script>
  SHELL.mount({ page: 'upgrades', stage: document.getElementById('stage'), fit: true, body: true });
  PAGE_UPGRADES.open(SHELL.body, {});        // SHELL.body = your 1280 x 584 box (left 0, top 60), clipped
</script>
```
`mount` options: `page` (an id from the list below), `stage`, `fit:true` (the shell scales the stage to the window: whole numbers when it fits; drop your
own fit function), `body:true` (makes `SHELL.body`; without it you draw in the stage yourself and keep out of the two strips), `next: function(PLAYER){ return 'daily' }`
(the NEXT tile in the MORE map; default none), `title` (other words in the top strip), `top:'clear'` (no wooden beam behind the top plates, for a page whose sky
runs to the top edge), `persist:true` (the player is carried between pages in sessionStorage; off by default so every page's own robot still gets the fresh demo
player), `base`, `routes`, `look:'A'|'B'|'C'`, `onLeave(id)`, `onCode(code)`.

## 2. The safe area
`SHELL.safe = { top: 60, bottom: 76, left: 0, right: 0, width: 1280, height: 584 }`. The page owns stage y 60 to 644. Two things reach into it:
- the tabs' touch boxes and the lit tab stand 8 px above the dock (y 636 to 644), so a 844 x 390 phone gets tabs 45.5 css px tall (measured, `shell-lab/phone.txt`).
  Put nothing you can press in the lowest 8 px of your box;
- the shell's sign ("FIGHT IS COMING SOON") hangs for 1.7 s at y 572 to 616, centred. It is the shell's only pop-up besides the map and Settings.

## 3. What a page must NOT draw
No Beli / gem / pearl counter, no player name or level, no page title bar, no page strip or tabs, no exit or back button, no Settings button, no "coins fly to the
counter" of its own. To pay the player call `SHELL.coins`; to say "something waits here" call `SHELL.badge`. Do not write to `location` yourself: call `SHELL.go`.

## 4. The API (exact)
- `SHELL.mount(opts)` returns SHELL. Calling it again rebuilds the shell.
- `SHELL.safe`, `SHELL.body` (after `body:true`), `SHELL.scale`, `SHELL.fit()`.
- `SHELL.routes = { fishing: '../../sea/out/index.html?full=1', upgrades: '../upgrades/index.html', daily: '../daily/index.html' }`: ONE table. Each is read
  relative to `SHELL.base` (default: the folder shell.js was loaded from, so the same table works from any page). To bundle: change `SHELL.base` or the entries.
  A page with no entry is "coming". `SHELL.url(id)` gives the full address or null.
- `SHELL.go(id)` returns `'go'` (wipe, then the location changes), `'here'`, `'coming'` (sign, no move), `'locked'` (sign with the goal), `'popup'` (Settings).
- `SHELL.coins(fromX, fromY, amount, kind, opt)`: stage pixels; kind `'beli'` (default), `'gems'`, `'pearls'`. It ADDS the amount to `PLAYER[kind]` at once and
  calls `PLAYER.changed(kind)` (nothing is lost if the page closes mid-flight); the counter counts up as the coins land. `opt.add:false` = picture only,
  `opt.n` = how many coins, `opt.spread`. Returns a Promise for the last landing.
- `SHELL.badge(page, n)`: a red count on that tab; for a page inside MORE the count shows on MORE and on its tile. `n = 0` removes it. The current page shows none.
- `SHELL.next(fn)`: set or clear the NEXT rule later. `fn(PLAYER, SHELL)` returns a page id or null. Never more than one; a locked page or the current page is never NEXT.
- `SHELL.more(true|false|nothing)` opens, closes, toggles the map. `SHELL.settings(true|false)`. `SHELL.sign(text, ms)`. `SHELL.setPage(id, title)`. `SHELL.refresh()`. `SHELL.fmt(n)` (2.5M).
- `SHELL.locks = { dungeon: fn(PLAYER) -> null | {text, have, need}, rebirth: ... }`: why a page is not open yet. `SHELL.pages`: the 18 pages (id, name, line).
- `SHELL.sfx = { tap, coin }`: sound addresses (files in `docs/redesign/v3/sfx/final/`); repoint when bundling. Silent when `PLAYER.settings.sound` is false.
- `SHELL.test`: `state()` (page, lit tab, drawer, settings, shown counters and their text, flying coins, badges, next, sign, navs, tile states, tab boxes in css px,
  icon warnings), `noNav = true` (a navigation plays the wipe but stays; the address is pushed to `navs`), `fast = true` (no flights, no waits), `status(id)`,
  `tab(id)`, `tile(id)`, `icon(name, grey)`, `frame(o)`, `wood(h, o)`.
- The counters listen to `PLAYER.on`: change `PLAYER.beli` and call `PLAYER.changed()`, the number counts to it.

Page ids: home fight jobs rerolls train (tabs) and fishing upgrades daily gear skills crew shop dungeon rebirth leaderboard battlepass premium settings (in MORE).

## 5. The pick: look B (`shell-lab/variants.png`, judged at x2)
- A (icon over a 22 px label on bare light wood): LOST. The labels are the smallest text on the screen, unlit tabs do not look pressable, and the light wood fights
  the page above it.
- C (carved into dark wood under a brass rail, lit = lighter wooden sign): LOST. The nicest "place", but the lit tab is brown on brown: at a glance you cannot say
  where you are, which is the one job of the bar. The brass rail also reads as a second gold thing beside every gold-trimmed plate.
- B (navy plates with the gold line like the fishing buttons, icon beside a 30 px label, dark wood with rope, lit = a gold plate standing 8 px up): PICKED. The only
  one where the current page is found in under a second, every tab is plainly a button, labels are 30 px, and it is the fishing page's own vocabulary
  (navy plate = press, gold plate = the main thing).

## 6. What is weak (blunt)
- Six navy plates in a row are heavy and use the same plate as a page's own buttons; a page with a row of plates just above the dock will blur into it.
  A hybrid (C's bare wood for unlit, B's gold for lit) is worth one more sheet.
- The MORE map is a tidy grid of plates, not a place: with 13 of 18 pages unbuilt it is mostly grey. It answers "what is there and what for"; it does not amaze.
- Icons: CREW is muddy at x3, REBIRTH is the generic refresh arrows, TRAIN's dumbbell is small beside the others, JOBS (a pickaxe) is a guess at what a job looks like.
- The top strip costs 60 px of wood for three numbers and a title; `top:'clear'` exists but no page has tried it.
- The wipe is one flag with a skull; no sound of its own. The arriving half only plays if the next page also mounts the shell.
- Upgrades and Daily do not mount the shell yet (their owners' folders): going there from the demo today leaves you with no bar. That is the next job, not done here.
- The fishing bundle (`sea/out`) still has its own dock, strip and pills; it must drop them and mount the shell.
- Not tested on a real phone, only at 844 x 390 in the robot. At that size the counters are 24 css px tall: readable, not comfortable.

## 7. Invented (the real game has none of this)
Page locks (DUNGEON at 6 bosses beaten, REBIRTH at level 30: placeholders in `SHELL.locks`), the name TREASURY for the Robux shop page (real: "Shop"), the one-line
purposes (rewritten from MoreDrawer.lua's subtitles), the NEXT mark, the pirate wipe, pearls and gems in the top strip (the real header has Beli, Bounty, gems).
`PLAYER.settings` is created by the shell (music, sound, askRebirth, rollAway); state.js was not edited.

## 8. Repeat the checks (from inside `/home/user/Ny mappe`, server on 8765)
`node docs/redesign/v3/fxkit/pages/shared/shell-demo/check.js` : 128 checks, 3 fresh loads, real clicks, one real navigation, the phone, a 220-click fuzz; ends `errors []`.
`node docs/redesign/v3/fxkit/pages/shared/shell-demo/shot.js` : rewrites `shell-lab/` (variants.png, icons.png x8, rest, drawer, settings, coins_sign, wipe, on_upgrades, phone, phone_drawer, phone.txt).

## 9. Roblox
Everything is a flat picture or a nine-slice: dock and strip = tiled ImageLabels (320 px wide wood, Pixelated), plates = 16 x 16 slices (SliceCenter 6,6,10,10, scale 3),
icons = 18 x 18 sprites at x3 (x4 in the map), grey icons = a second sprite (or ImageColor3), coins = 16-frame sprite on a quadratic path, the wipe = one ImageLabel
with a stepped position tween, the NEXT pulse = a two-step frame swap. Nothing here lacks a Roblox answer.

P3 additions (2026-12-17, brief 281): the coin is `PLAYER.doubloons` (`PLAYER.beli` = the same number, old name; kind `'beli'` kept); `?game=1` with no save = a real NEW GAME
(state.js); `PLAYER.gemsBought`; `saveVersion` 2. Details: `fxkit/game/P3-NOTES.md`, the fields: `fxkit/game/DATA-CONTRACT.md`.
