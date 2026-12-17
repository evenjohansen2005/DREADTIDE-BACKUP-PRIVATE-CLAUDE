# P2 (brief 281): the FIGHT and FISHING inside the shell, ONE wallet

Written 2026-12-17 (UTC) by the integrator. Proof: `node docs/redesign/v3/fxkit/game/p2-robot.js` (fight, chest, walk, sale, reload) and
`node docs/redesign/v3/fxkit/game/p1-robot.js` (every page). Pictures: `game/p2/contact.png`. Every edited file has a `.bak-281` beside it.

## What was changed, file by file
- `pages/shared/shell.js` (same API, three new mount options):
  - `onCounter: function (kind) { ...; return true; }`: a page takes a tap on a counter (fishing: the pearls open the pearl shop). Unhandled gems still go to the STORE.
  - `onOverlay: function (open) {}`: told when the MORE map or Settings opens or closes (the fight pauses and lifts the shell above its HUD).
  - `who: false`: no name plate (fishing: the angler sits exactly there).
  - Counters take taps on a `top:'clear'` page; typing in the Settings code box no longer reaches the page's own keys.
- `pages/fight/lab/slice2/` (the fight):
  - `index.html`: loads shell.js and mounts the shell right after state.js (`page:'fight', top:'none', persist:true`), BEFORE slice.js, so the save is loaded
    before the fight reads the wallet. `?noshell=1` = the page exactly as it was. Two new files are linked: `shellbridge.css`, `shellbridge.js`.
  - `slice.js`: 6 lines after the `S` object: with the shell, `S.coins` is an accessor on the shared wallet. Every `S.coins += n` in the fight now pays it.
  - `hud.js`: one line: the coin plate starts at the wallet instead of 0.
  - `shellbridge.css` (new): hides the fight's own dock, its own Settings box and the fishing layer; puts the shell UNDER the HUD (z 40) so CLAIM and the
    defeat screen (lane J, untouched) cover the dock as they covered the old one; moves CLAIM onto the first tab.
  - `shellbridge.js` (new): lifts the shell above the HUD only while MORE / Settings / the wipe shows; pauses the fight under MORE and Settings (never
    un-pauses a fight the player paused); the gear opens the shell's Settings; SOUND off mutes the fight; the dock leaves and returns with the HUD in the
    chest reveal; `HUD.openFishing` goes to the fishing page.
  - NOT touched: defeat.js, defeat.css, hud-extra.js, chest2/*, warden.js, every rule of the fight.
- `sea/out/` (fishing; `sea/` itself is untouched):
  - `index.html`: the Google font link is replaced by three local files in `sea/out/fonts/` (Luckiest Guy, Figtree, Jersey 25; OFL); the mount is now
    `top:'clear', who:false, persist:true, onCounter`; CSS hides `#who #title #beli #pearl` (they stay in the document), drops the streak chip 18 px,
    and hides the shell's strip AND dock while a panel is open (`body.pan`).
  - `sea.js`: 6 lines after the `S` object: with the shell, `S.wallet` and `S.pearls` are the shared player's; the coins of a catch fly to the
    shell's counter; EXIT FULLSCREEN is hidden in the game (`?game=1` without `?dev=1`); "SUMMONED BY" uses PLAYER.name.
- `pages/rolls/`: `index.html` no longer passes a 1200-gem purse (`?gems=N` still works); `check.js` brings its own `?gems=1200`.

## What is weak or decided by me (say the word to change)
1. **The fight has no shell top strip** (`top:'none'`): its own top row (level, PAUSE, AUTO, wave, speed, SETTINGS, coins) fills that band and the brief
   says nothing in the fight moves. So in the fight you see the coins (its own plate) but not gems or pearls, and there is no gem "+": the STORE is in MORE.
2. **The fight's own Settings box is gone** with its three volume sliders, SCREEN SHAKE and DAMAGE NUMBERS switches. The shell's Settings has MUSIC and SOUND
   on/off only. SOUND works (mutes the fight); the sliders and the two switches have no home now. The code is still in hud-extra.js, only hidden.
3. **The fight starts over on every visit**: wave, level and XP live in slice.js and are not saved.
4. **Fishing has no name plate** (`who:false`), and while a fishing panel is open the strip and the dock are hidden (close with the panel's X). Found by
   measuring: the bag's SELL ALL button sits at y 612-680, half under the dock, and its lower half pressed a tab (this was already so before P2).
5. **The MORE map over the fight** cuts the fight's top row at y 60 (its plates reach y 75).
6. CLAIM is 16 px lower and 8 px shorter than on the old dock, so it does not cover the captain's HP number.
7. Stale now: `slice2/run-fish.js` (it tests the fishing iframe layer, which is no longer reachable), `shared/shell-demo/check.js`.
8. Not checked: fishing's catch reveal texts against the new strip (only rest, a shop, the bag and a sale were looked at); the sale used fish put in the bag
   by the robot, sold by a real click; EQUIP NOW was chosen through `CHEST2.choose('equip')` (the button is drawn on the canvas), CLAIM by a real click.
