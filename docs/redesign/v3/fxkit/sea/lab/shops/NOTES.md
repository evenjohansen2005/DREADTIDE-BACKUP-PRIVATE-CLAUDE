# THE TWO SHOPS AS PLACES: the tackle box (bait) and the bubble works (pearl upgrades). Helper work, 2026-12-14

Owner: "upgrade the bait store so its not just a bunch of text, its kinda hard to know what to pick, im unsure its like a lot to process, not as
immersive like the rest of the game. Same with pearl upgrades."

Files: `../../tackle.js` (window.TACKLE), `../../pearlshop.js` (window.PEARLSHOP). Nothing else was edited. Here: `tackle.html`, `pearl.html` (harnesses
with a fake api of the same shape as sea.js; `?s=new|mid|poor|rich|deep|found` and `?s=new|mid|poor|rich|almost|max`; `tackle.html?old=1` opens the
old BAIT box with the same api), `baits.html` (the objects enlarged), `concepts.html?k=bait|pearl`, `check.js` (the robot), `shots.js` (every picture).
Repeat: `node check.js` (54 checks, must end `errors []`) and `node shots.js`. Server on 8765, root = docs/redesign/v3.

## 1. WIRING (what to write in sea.js and index.html)
index.html, after `<script src="bait.js"></script>`:
```html
<script src="tackle.js"></script>
<script src="pearlshop.js"></script>
```
build.py: add `'tackle.js', 'pearlshop.js'` to the tuple of optional files copied to out/.

BAIT STORE. In `openPanel`, the module table: `bait: window.BAIT` becomes
```js
bait: window.TACKLE || window.BAIT, pearl: window.PEARLSHOP
```
The existing `MOD.open(lh, { pearls..., owned: S.bait, equipped..., onBuy..., onEquip..., onClose: closePanel, fmt, snd })` call stays AS IT IS (same api
object, same callbacks). Two optional lines inside that object make the "TRY THIS" pick know about depth (without them it says depth is needed whenever
you have 12 pearls or more):
```js
reached: function () { return S.reached; }, zones: ZONE.length, zoneName: function (i) { return ZONE[i] ? ZONE[i].n : ''; },
```
BAIT.list / get / cost / roll / icon are still used (baitTake, baitHud): bait.js must stay loaded.

PEARL UPGRADES. A new branch beside the bait one:
```js
} else if (which === 'pearl' && MOD) {
  MOD.open(lh, { pearls: function () { return S.pearls; }, levels: S, list: PUP, fmt: K.fmt, snd: sndFn, onClose: closePanel,
    price: function (id) { var u = null; PUP.forEach(function (q) { if (q[0] === id) u = q; }); return Math.round(u[3] * Math.pow(1.8, S[id])); },
    onBuy: function (id) { var u = null; PUP.forEach(function (q) { if (q[0] === id) u = q; }); if (!u || S[id] >= u[4]) return false;
      var p = Math.round(u[3] * Math.pow(1.8, S[id])); if (S.pearls < p) return false; S.pearls -= p; S[id]++; hud(); return true; } });
```
(`price` may be left out: the module's default is the same rule. `PUP` is declared with `var` after openPanel, which is fine: it is read at call
time.) Open it from the pearl counter: `K.button($('<the pearl counter id>'), function () { openPanel('pearl'); });`, and delete the
"BUBBLE UPGRADES" heading and the `PUP.forEach` rows from the rods sheet. Both modules call `onClose` themselves (X, or a tap beside the board) and
do no sound of their own beyond `snd('ui_tap' | 'coins' | 'plop' | 'letgo' | 'ding' | 'unlock' | 'fanfare')`.
`closePanel` already calls `openMod.close()`; both `close()` are safe to call twice.

## 2. What was built
TACKLE BOX: the quest board's wood, an open box. Four paper tabs = what you WANT (GO DEEPER 5, MORE PEARLS 3, BETTER FISH 4, RISKY 4: never more
than 5 compartments). A bait lands in a tab by its fx keys, never by name. Each compartment: a 28 x 28 hand-made object with a 4-frame loop (the worm
wriggles, the fuse sparks, the star pulses, the tin's lid rattles), the name, a picture-sentence of 1 or 2 icon + word pairs built from the fx keys
(the bad half in orange), the price tag, how many you own. One "TRY THIS" note on the pick: under 12 pearls a pearl bait, else a depth bait, at the
last zone a fish bait; the dearest safe one you can buy 3 of; never one that can snap the line. Hidden baits are a dark shape, "???", "FOUND IN
QUESTS". The paper counter holds the only full sentence (30 px, rewritten in plain words: no "luck roll", no "finish"), BUY 1, BUY 10, PUT ON HOOK /
TAKE OFF. Buying: pearls fly from the purse to the compartment, the bait hops into the tin (five hop for BUY 10), the tin bumps, the count pops.
BUBBLE WORKS: one 274 x 90 canvas at 4x, a window into the sea. The picture is the state: pipes on the copper machine (1 + level, each one really
blows bubbles), a syrup jar that fills (and every bubble in the window rises slower), a foam pot under a gold tap (and more bubbles in the window are
gold), a clam whose pearl grows and whose shell opens wider, a net whose hoop widens with caught bubbles in it. A plank under each: name, pips, price.
The cheapest one you can pay for has a shaft of light and a teal plank and is already chosen when the shop opens, so the first tap can be BUY.
Buying: pearls fly, the column flashes, a ring of bubbles, the window jolts, a word floats up; the last level adds gold rain, a pennant on the part,
a gold plank and a FINISHED stamp.

## 3. Numbers (from check.js)
- Words on screen, bait: 174 before (old box, same state) -> 42 to 67 a tab. Pearl upgrades: 76 before (five rows and the heading) -> 29.
- Smallest text 22 px (the "ON HOOK" flag only); everything else 26 px or more; the sentence 30, names 38 to 40, titles 52.
- Taps: open -> BUY is 1 tap in the bubble works; in the tackle box the pick is chosen on opening (when the hook is empty), so BUY 1 is 1 tap too.
- 54 checks pass: refusals, exact prices, equip, caps, close in the middle of the show, frozen clock, two 150-click fuzzes with balanced books, errors [].

## 4. The concepts (concepts_bait.png, concepts_pearl.png) and why the others lost
Bait: A open tackle box with want-tabs (PICKED) · B a crab's stall (the 16-cell grid with a roof; its advice was kept as TRY THIS) · C one bait at a
time (cannot compare) · D a depth map (only 5 of 16 baits are about depth) · E four buckets (two taps to see anything; its sorting became the tabs).
Pearls: A the bubble machine (PICKED) · B the clam's pearl workshop (five pearls of different size = a round price list; the clam was kept as one
part) · C five jars (a glass bar chart) · D a blueprint (a document) · E a coral tree (a branch does not say what it does).

## 5. Invented here (not in the real game, not in sea.js)
The four wants and which bait is in which; the pick rule and its knobs (`TACKLE.K.poor`, `afford`); the plain sentences (`LINE` in tackle.js, `PART.say`
in pearlshop.js); the names TACKLE BOX and BUBBLE WORKS; "a tap only chooses" (the old box equipped on a tap). No number of the economy was changed.

## 6. WEAK, said plainly
- The tackle box is a tidy box, not yet a scene: nobody runs it, nothing moves except the baits. A keeper (the crab of concept B) pointing at the pick
  would give it the life the bubble works has. Not built.
- The objects are drawn with shapes in code, not pushed pixel by pixel: the glow worm is angular, the jerky and the bread crust are plain, the sinker
  only sways. They were judged enlarged once (baits_closeup.png) and four were redrawn; they did not get four variations each, as the brief's method asks.
- The concepts are rough stills only, and no layout variants of the winner were made side by side.
- The window's bubbles exaggerate: gold share and slowness are a picture (knobs in `PEARLSHOP.K`), not the game's 6% and 20%.
- FAT PEARLS has 4 looks for 3 levels and reads well; SLOW BUBBLES level 1 of 5 is a thin line of syrup and easy to miss.
- seek() freezes the canvases exactly; CSS garnish (a pop, the floating word) is only paused, so the floating word is missing in frozen stills.
- The pick does not know what the player is doing (a quest, a zone gate); it only knows pearls and the deepest zone, and only if sea.js passes it.
- Not tried inside the real page (sea.js was being edited by someone else); only in the harness with the same api shape.
- A sixth bait in one tab still fits (6 x 172 px) but the two-line picture-sentences will be tight; a seventh needs a second row or a split tab.

## 7. Roblox
All of it is ImageLabels and tweens: the wood, papers, tray and frames are 9-slice images; each bait is a 4-frame sprite sheet (112 x 28); the hop is
a position tween on an arc; the window is layered sprites (backdrop, one sprite per part per level: 4 + 6 + 6 + 4 + 5 images, weed and bellows as
2-frame sheets) with bubbles as pooled ImageLabels tweened upward; the light shaft and the flash are flat white frames with transparency. No effect
without an answer.
