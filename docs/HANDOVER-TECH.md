# HANDOVER-TECH: the fight page engine, art and animation, written from the CODE (for an AI)

Written 2026-12-15 15:00-15:20 UTC (lane K of brief 080). Read `docs/HANDOVER.md` first: rules, owner, state, publish recipe. This file does not repeat them.
It is the technical manual for extending FIGHT PAGE 2. Everything here was read from the source; where a module's NOTES file says something, it is quoted as "NOTES says".

## 0. Read this before trusting any line number
- CHECKED 2026-12-15 16:04 UTC (Opus 5.5): slice.js is still 1451 lines and fire 861, heroStart 649, foeStart 369, drawBackdrop 1091, schedule 358, feel 181, spawnWave 253, cast2Install 328, bossDie 789 all match this manual. Re-check after any edit.

- Root of everything below: `R = /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/` and `S2 = R + slice2/`. Shared builder: `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/shared/`.
- Preview server root is `/home/user/Ny mappe/docs/redesign/v3` on port 8765, so the page is `http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html`.
- `S2/slice.js` was read at 15:00:09 UTC (mtime 14:53:47, 1451 lines, 194,529 bytes). Lane A (the only owner of slice.js) saved it again at 15:00:37 UTC (194,475 bytes, still 1451 lines). The only difference I found: line 317 had `f.dead.ext = xd;` swallowed inside a `//` comment (so rare deaths could not show in the live fight: the death was picked, logged and slowed time, but `drawFoe` never skipped the body and `drawXDeaths` never drew); the 15:00:37 save moved it out of the comment. A copy of the 15:00:37 file is at `/tmp/claude-0/s/856526756403/scratchpad/slice-1500.js` (volatile). Lane A was mid "wiring round" at that time: line numbers in slice.js may have moved by the time you read this. Search by function name (all names below are unique in the file).
- `S2/warden.js` mtime 12:59, `S2/hud.js` 11:41, `S2/hud-extra.js` 14:35, `S2/defeat.js` + `defeat.css` 14:53 (lanes I/J were editing these today).
- `/home/user/Ny mappe/tools/wb/chk.js` (118 KB) is an older copy of slice.js, not loaded by anything. Ignore it.
- Style of the code base: one IIFE per file, `'use strict'`, ES5 (`var`, `function`), very long lines, comments at line ends explain the "why". Keep that style when editing; other AIs search these comments.

---

## 1. Load order and globals (`S2/index.html`, 28 lines)

`index.html` makes `#stage` (1280x720, scaled by a small inline script to fit the window, `transform-origin 0 0`), inside it `canvas#fight` (1280x720, `image-rendering:pixelated`, background `#0C1030`) and `div#hud`. A second, hidden `canvas#lab` (1280x720, `display:none`) is where the dojo engine draws skill clips (slice.js reads it back). CSS: `hud.css`, `defeat.css`, `hud-extra.css`. Font: `@font-face 'Jersey 25'` from `../../../shared/jersey25.woff2`.

Script order (each one is a plain `<script src>`; the order matters):

| # | file (path from slice2/) | provides (globals) | notes |
|---|---|---|---|
| 1 | `../../../shared/state.js` | `window.PLAYER` (demo player: name, level, look, gear, rolls, daily, upgrades) with `PLAYER.on(fn)`, `PLAYER.changed()` | The captain's look comes from `PLAYER.look = { hair:'gale', hairColor:'hcopper', skin:'skin2', face:'keen', colorA:'seateal', colorB:'indigo' }` and `PLAYER.gear`. |
| 2 | `../../../shared/people.js` | `window.PEOPLE` (P) | Loads `shared/builder/{maker,stamps,art,pd_art,rig,data,boss,chibi}.js` itself, in that order, by script tags; then `boot()` fills P and calls every `PEOPLE.ready(fn)` callback. Gives `window.MAKER`, `window.RIG`, `window.CHIBI`. |
| 3 | `../dojo/engine.js` | `window.DJ` (the slice calls it `E`) | The animation dojo: sprite cache `spr`, clip timelines `Clip`, foes `Foe`, effect painters `FXT`, palettes `PAL`, colours `COL`, the clip player `S`/`draw()`. Draws into `#lab` at 5x of a 256x144 art stage. |
| 4 | `../dojo/labclips.js` | registers clips with `DJ.def` | the first lab's clips (baseline). |
| 5 | `../dojo/clips.js` | `window.BEATS` + clips | shared beats (letterbox, deathFx ...) used by skills and swarm kits. |
| 6 | `../dojo/clips2.js` | more BEATS + clips | crit, overkill, crew assist, ultimate, boss break. |
| 7 | `../dojo/skills.js` | `window.SKILL_LIB`, `SKILL_ORDER`, `SKILL_PARTS` | skills composed from parts (not used by the slice's cards directly). |
| 8-10 | `../swarm/s1-blades/kit.js`, `blades_a.js`, `blades_b.js` | `S1` kit (`S1.reg(id, meta, build)` -> clips `s1/<id>S` short and `s1/<id>F` full) | skills: lantern, scissor, keel, tether, needle, boomerang, still, moonwell, treasure, ribbon, sender. Cards use `s1/keelS`, `s1/moonwellS`, `s1/lanternS`. |
| 11-14 | `../swarm/s2-body-powder/kit.js`, `items1-3.js` | `window.S2` (`S2.clip(id, name, rarity, o)`) | cards use `s2/smokefan_s`, `s2/skyfire_s`. |
| 15-17 | `../swarm/s3-element/kit.js`, `elements_a.js`, `elements_b.js` | `window.S3` | skills wire, forge, ice, bilge, hourglass, smoke, lighthouse, quake, pressure, lodestone. Cards use `s3/wireS`, `s3/lighthouseS`, `s3/forgeS`. |
| 18 | `../swarm/m1-enemies/m1_cast.js` | `window.M1CAST = { list, install, byId, FAM }` | 28 enemy recipes (4 families x 6 + elites) + 2 hidden variants. `install()` pushes them into `RIG.FOES`/`RIG.FOE` (slice.js calls it in `PEOPLE.ready`). |
| 19 | `../parts/p6-splitter/kit.js` | `window.SPLIT = { TIERS, SLOT, analyze, build, play, hpAt, after, layout, raw, plans }` | plays any swarm clip against live enemies with real HP (cards). |
| 20 | `warden.js` | `window.WARDEN` | the boss rig. |
| 21-23 | `cast2.js`, `deaths.js`, `world.js` (each `onerror="void 0"`) | `window.EXT.cast2`, `EXT.death`, `EXT.world`, `EXT.arrive` | brief 080 plug-ins, optional. |
| 24 | `slice.js` | `window.SLICE` | the fight. Must come after everything above and before the HUD. |
| 25-29 | `hud-icons.js`, `hud.js`, `hud-extra.js`, `defeat.js`, `sound.js` (all `onerror`) | `window.HUDICONS`, `window.HUD` (+`HUD.extra`), `window.DEFEAT`, `window.SOUND`; sets `window.SLICE_MUTED`, `SLICE_VOL`, `SLICE_OPTS` | the frame (DOM over the canvas). |

NOT loaded by index.html at 15:00 UTC: `cast3.js`, `crewlife.js`, `seas/seas.js` (their demos load them). Wiring them is open work (section 5).

Boot sequence (slice.js line 1450): `PEOPLE.ready(function () { P = PEOPLE; M1CAST.install(); E.boot(function () {}); start(); })`.
- `E.boot` (engine.js 503): `hero = P.avatar()` (from PLAYER.look/gear), `mate = P.crewmate('brakka')`, sets `DJ.hero`, `DJ.mate`, gets `#lab`'s context, makes two 256x144 work canvases, warms the sprite cache, then `DJ.ready = true` and starts the engine's own rAF loop (`frame` at engine.js 480; it only draws when `S.clip` is set and not paused).
- `start()` (slice.js 1443): `COL = E.COL; E.PAL.slicedawn = DAWN; cast2Install(); S.started = true; S.wave = 1;` preloads band card images, `?boss=1` jumps to wave 5 with level 2, `spawnWave()`, `SL.ready = true`, loads the font, starts `requestAnimationFrame(frame)` and `setTimeout(warm, 300)` (slice.js 1435: prebuilds every enemy's walkin/idle/hit/windup/attack/stagger frames and the mates' idle/attack frames, 6 ms per slice of work every 40 ms).

---

## 2. HOW A CHARACTER IS DRAWN

### 2.1 The layers, bottom to top

1. `MAKER` (`shared/builder/maker.js`): materials and pixels. `M.mat(name, base, o)` (line 28) makes a 5-tone ramp for a colour; `M.MAT` holds them (rig.js registers every named colour of its `COL` table: skin1-5, fishblue, crimson, navy, hcopper, seateal, ..., and `r_<rarity>` glow materials). `M.stamp(name, rows, {ax, ay})` (line 33) registers a hand-drawn pixel stamp: rows of letters, `.` empty, digits `0-4` = tones of the stamp's material A (`m`), `a-e` = tones of material B (`g`), fixed letters `K` ink, `W/w/g/h` whites, `R/r/P` mouth, `G/H/J` glow, `Y/y/u/U` gold, `S/s/t/T` steel, `N/n/M` wood, `L/l` leather, `B/b/o` bone (table `FIX`, line 31). `M.paint(frame)` turns a built frame into a canvas; `M.put(ctx, frame, x, y, k, o)` draws it (aura, finish, flash).
2. `RIG` (`shared/builder/rig.js` + `data.js`): a character is a RECIPE (a small object); a POSE is a set of joint angles; `R.frame(rc, pose, opt)` builds the part list; `R.anim(rc, name)` (data.js 205) returns `[{hold, pose, fr}]` (fr is built lazily and cached, 400-entry cache); `R.frameAt(frames, tick, loop)` (data.js 215) picks the frame for a tick; `R.draw(ctx, rc, name, tick, x, y, k, o)` (data.js 216) draws it with aura, trinket shadow and white flash.
3. `PEOPLE` (`shared/people.js`): handles. `P.avatar(look, gear)` (the player/captain), `P.enemy(id)` (from `RIG.FOE[id]`), `P.boss(id)`, `P.crewmate(id)` (from `RIG.CREW`: wren, brakka, sorrel ...). A handle is `{ rc, kind, id, name }`. `P.len(h, anim)` = total ticks of an animation. `P.draw(ctx, h, x, y, o)` with `o = { size:'stage'|'small'|'bust', anim, tick, flip, k, white, trail:'#rrggbb', noWeapon }`; x, y = the point between the feet.
4. `DJ.spr` (engine.js 43): the cache every fight drawing goes through. `E.spr(h, anim, tick, flip, trail, mode, nw)` returns a 200x150 canvas with the figure's FEET AT (100, 130), 1 canvas px = 1 ART px. Key = `id|anim|tick|flip|trail|nw|mode`. `mode` strings: `''` plain; `'fill:#hex'` silhouette in that colour (white hit flash, outlines); `'tint:#hex:a'` colour laid over at alpha a; `'ghost:#hex:lv'` dithered silhouette (after-images); `'edge:#hex'` outline only. `h.half` = drawn at 2x then halved by `halve()` (big bosses of the old dojo).
5. `slice.js sfig(h, o)` (line 111): draws a cached sprite onto the 1280x720 canvas: `X0 = Math.round(OX + o.x * KK)`, `Y0 = Math.round(OY + o.y * KK) + bob`, `setTransform(KK*sx, 0, 0, KK*sy, X0, Y0)`, `drawImage(img, -100, -130)`. So the ART is crisp at 2 stage px per art px, but the POSITION is a whole STAGE px (motion moves in 1 px steps, not 2). `o.rot` rotates around a point 28 art px above the feet. `o.outline` draws the `fill:` silhouette 4 times offset 1 art px first. `o.clipY` draws only some rows (sinking). `o.alpha` sets globalAlpha.

### 2.2 Sizes and scale

- Engine art stage: 256x144 art px (`DJ.W, DJ.H`), shown at `DJ.K = 5` in the old dojo. Hero home `DJ.HX = 92`, foe strike slot `DJ.FX = 136`, ground `DJ.GY = 126`.
- The fight: ONE whole scale `KN.scale = 2` (`KK`). Captain 58 art px tall -> 116 px. Enemies 110-136 px; the boss rig is separate (2.6 px per art px, ~230 px).
- Camera (slice.js 99-107): art (x, y) -> stage (OX0 + 2x, OY0 + 2y), `OX0 = 400 - 92*2 = 216`, `OY0 = 500 - 126*2 = 248`. So art y 126 = stage y 500 (feet), art x 92 = stage x 400. `OX/OY` = OX0/OY0 + the current shake offset. `toS(wx, wy)`, `stX(ax) = OX0 + ax*KK` (no shake), `rightEdge() = (1280 - OX0)/KK = 532` art px. No camera moves, no zoom.
- `bbox(h, anim, tick, flip)` (127) measures a sprite's real pixels (alpha > 60): `{ top (art px above the feet), l, r }`, cached; `headOf(f)` = idle top, used for bars, numbers and the death info.

### 2.3 The recipe language (what an enemy is)

Every enemy is one object in `RIG.FOES` (data.js 231 has the builder's own forty; `m1_cast.js` adds 28 at run time). Fields seen in use (see m1_cast.js, cast2.js, cast3.js):

- `id` (unique), `fam` (family tag, free text), `name`, `why` (one line of intent), `elite: 1`, `hidden: 1` (variants not listed), `own: 'watch'|'spider'` (non-biped special, skipped by install).
- `build`: proportions from `RIG.BUILDS` (rig.js 21): `hero, slim, stout, brute, kid, lanky, chunk, chunkG, chunkS, chunkB, chunkF, chunkK, mini, chibi, real, toon, shonen`. Each is `{ headW, headH, neck, shW, chW, waW, hipW, torso, aU, aL, rA[3], lU, lL, rL[3], foot, st[2], hand }`. The m1/cast2/cast3 enemies use the big-headed `chunk*` family: `chunk` normal, `chunkS` slim, `chunkB` broad brute (shW 30), `chunkF` fat, `chunkK` kid/small, `chunkG` giant. `scale: 1.24` scales the whole figure. `prop: { lU, lL, torso, shW, chW, waW, hipW }` overrides single proportions. `longArm: 1.4` lengthens arms.
- `race: 'seaborn'` (fish people), `head: 'square'|'round'|'frog'`, `skin` (a material name like `skin1..skin5`, `fishteal`, or a `#hex`), `headM` (head material), `noear: 1`, `abs: 0`.
- `hair: [style, colour]` (styles: crop, mop, tail, long, bald, slick, fin, tufts, buns ...), `beard: [style, colour]` (full, stache, chops, long), `eyes`.
- `hat: { k, c, trim, band }` (k: bandana, tricorn, kepi, beret, hood, helm, crown, tophat, souwester ...).
- `top: { k, c, in, trim, sl, stripes, belt, tails, ep, cuff, collar, tatter, pads, padc, apron }` (k: shirt, vest, jacket, coat, robe, plate, straps, bare).
- `bottom: { c, len (0.5 shorts / 1 long), boots: [mat, height, trim], shoe, sash, baggy }`, `barefoot: 1`, `float: 1`.
- `weapon`: `{ k:'blade', len, w, curve, belly, guard:'bar'|'cup'|'tsuba', m, g, twin }` or `{ k:'pole', len, head: <stamp name e.g. 'w_trident','w_hammer','w_anchor','c3_harpoon'>, h (shaft mat), m, g, cls:'thrust', hold }` or `{ k:'stamp', s: <stamp name>, m, g, cls:'gun'|'fist', len, embers, r (rarity glow) }`. `off`: a second weapon in the back hand. `trinket: { k:'worn', at:'shoulder', s, c, c2 }` (a worn stamp: cast3's drum).
- `st`: the stance/attack style (`R.ST`, data.js 111): `blade, brawler, kicker, agent, heavy, swing, gun, thrust, fist, carry`. Each is joint angles `{ py, lean, px, aF:[shoulder, elbow], aB:[...], fF, fB, w (weapon angle), ow, splay, bounce }`. `stance: { ... }` overrides any of them per recipe (e.g. `{ lean: 18, py: 3, px: 2 }`).
- `face: { e (eyes: angry, mean, keen, wide, focus, glow, dead, shut, happy, dot, hit...), m (mouth: grit, grin, frown, smirk, line, shout, fang, oh, none, stitch, smile), ey }`, `glowM` (glow material for glowing eyes), `marks: [['scarX', .5, .1]]`, `spines`, `trailM` (attack streak colour), `finish: 'ghost'`.
- `R.attackOf(rc)` (data.js 115) picks the attack class from weapon/style: `gun | fist | kick | thrust | swing`.

### 2.4 Poses and animations

- `R.ANIMS` (data.js 116-200) is a table of functions `(S = stance, cls = attack class) -> [[pose, ticks], ...]`. A pose is the stance mixed with overrides: `px, py` (body offset), `lean`, `twist`, `nod`, `aF/aB` (front/back arm: shoulder and elbow angles, degrees, 0 = hangs down, 90 = forward, 180 = up), `fF/fB` (feet), `w` (weapon angle: 0 up, 90 forward), `hB/hF` (hand: 'open', 'fist'), `drag` (cloth lag), `sx, sy`, `face`, `fx: [{ k:'arc'|'burst'|'ring'|'dust', at:'hand'|'off', x, y, r, a0, a1, w, sk, n, core }]` (built-in streaks), `white` (the TELL: weapon drawn white), `flash` (whole body white), `rot` (quarter turns for tumble), `ph` (phase for cloth), `noWpn`.
- Animations and lengths (ticks; the stage runs 10 ticks per second): `idle` 8 x1 (loops), `attack` (class dependent; the first frame is duplicated as two 2-tick TELL frames with `white`, data.js 202-203), `cast` 5 frames, `hit` 3 frames (1+2+2), `walkin` 4 x2 = 8 (contact/passing walk), `windup` = attack frame 0 held 4 ticks, `stagger` 1 x4, `getup`, `crouch` (2+3), `dash` 2, `jump` 2, `fall`, `land`, `downslash` 3 frames, `palm`, `flurry_a/b/c`, `hurt_air`, `tumble` 4 x1, `victory` 6 frames, `defeated` 4 frames. Sea beasts (`rc.rig === 'serpent'`) use the `SERP` table instead.
- `P.len(h, anim)` sums the holds. `P.tell(h)` / `P.isWhite(h, tick)`: the white tell ticks of the attack.
- HOW A FRAME IS CHOSEN: the caller passes an integer `tick`; `R.frameAt` walks the holds (looping for idle). There is NO interpolation between rig poses: a figure's animation steps frame to frame. Smoothness in the fight comes from (a) position, scale (`sx/sy`), rotation and bob being eased per frame by slice.js and drawn at whole stage px, (b) the rig's own `drag` cloth lag inside each frame.

### 2.5 How slice.js chooses a pose

- ENEMY: `foePose(f)` (slice.js 611) returns `{ anim, tick, x, y, sx, sy, rot, flip, bob }` from the enemy's state machine `f.st`:
  - dead (plain fall): `hit` tick 2, flying `x + vx*s`, `y = 126 + vy*s + 750*s^2` (capped at the deck), `rot = 3.6*s`.
  - `leave`/`walk`: `walkin`, tick `floor(S.g/60) % len`.
  - `countered`: `hit` 1. `stagger`: `stagger` with a 1 px jitter every 90 ms. `blow`: windup + scale.
  - `dash`: `walkin` at 35 ms per tick, `sx 1.12, sy 0.92` (stretched forward).
  - `strike`/`shoot`/`cast`: `attack` from tick 3 (after the white tell), one tick per 40 ms.
  - `back`: `walkin` 1, `sx .96 sy 1.04`.
  - `wind` (the tell): `windup` ticks spread over `tellMs`, leaning back `x + 1.5*eo(u)`, `sx 1+0.05u, sy 1-0.05u, rot 0.06u`.
  - low HP (`f.finish`): `stagger` swaying every 260 ms. Otherwise `idle` tick `floor(S.g/100 + f.ph) % 8` with a breathing bob `round(sin(S.g/520 + ph) * 1.5)`.
  - x always = `f.x + f.kb - f.off - f.leadV`; y = `126 + f.dy - f.hop`.
- `drawFoe(f)` (1205): boss -> shadow + `drawWarden(f,'body')`; rare-death body -> skipped (drawn by `drawXDeaths`); `arrive` -> `drawArrive`; else `foePose`, white `fill:#FFFFFF` for the feel ladder's flash ms, then 90 ms recoil (`x + 1.5`, `sx * 0.94`); shadow (`shadow(x, 22, y)`: two dark rects 4+2 px); dimming: while another ENEMY holds the token, the others are drawn with `filter = brightness(60%) saturate(60%)` (`KN.dimTo 0.6`); `nw` hides the Fuse Bosun's bomb after the throw; a cast2 Shieldman block draws `EXT.cast2.fx.block(...)`.
- CAPTAIN: `heroPose()` (679) by priority: defeat fall (real time) > pushed stagger > counter (crouch hidden, `attack` 1 behind him flipped, cut ticks, `jump` home) > basic attack (`attack` 1 draw-back, lean in `dashLean 0.26` rad, `slashPose`, hop home `hopHome 4`) > punish (crouch, jump 46 art px, downslash) > dodge (`crouch` sliding back `dodgePx 12`) > band READY (`attack` 1 crouched) > clip fx-only cast > clip pre-dash > return from a clip (`jump` 2 over 200 ms) > brace (`crouch`) > idle (`E.idle(S.g, HX())`, bob `sin(S.g/540)*1.5`). `drawHero()` (1221) adds the grey after-images (`fill:#9AA4B8`), the white hit flash, the hurt knock-back `hurtOff` (out 160 ms eo, back 240 ms eio, px from the ladder), 90% squash for 90 ms, the gold blinking outline in LAST STAND, and the blue `E.TRAIL` (`#5FD4FF`) streak colour.
- `slashPose(a, k, x)` (632): kinds `KINDS = ['a','c','a','c']` only (upright cuts). `c` uses `attack` ticks 5-7, `a` uses `flurry_a` ticks 0-2. Timing: <14 ms windup, <40 strike (smear, `sx 1.06`), <140 hold, <240 follow, then settle.
- CREW: `drawCrew()` (1185): `E.mateH('wren'|'sorrel')`, aiming -> `attack` 1; shot kick -> `attack` ticks 2+ over 45 ms each; down -> `hit` 2 rotated -1.5 rad; guarding -> drawn by `drawGuards` in front of the captain; else `idle` (or `walkin` when pushed) with bob and brace squash; heal tint `tint:#7CFFB0:0.4`.

### 2.6 How cast2.js / cast3.js compose NEW enemies from existing parts

Pattern (cast2.js, 87 lines; cast3.js, 147 lines):
1. Optional new prop as a pixel stamp generated in code (`shieldRows()`: 22x22 round shield; `bombRows()`: 12x15 bomb; cast3: `HARPOON` head rows, `netRows()` 20x16, `drumRows()` 22x22). Registered once in `stamps()` with `MAKER.stamp('c2_shield', rows, { ax: 11, ay: 11 })` (ax, ay = the grip point).
2. A recipe in the m1 language, reusing builds/hats/weapons/palettes of the Tarbacks (`TAR '#2E2A36'`, `RUST '#B0522C'`, `CANVAS '#D8C8A0'`, `RAG '#2C3A5A'`). The new prop goes into `weapon: { k:'stamp', s:'c2_shield', m:'wood', g:'iron', cls:'fist' }` or `weapon: { k:'pole', head:'c3_harpoon', ... }` or `trinket: { k:'worn', s:'c3_drum' }`.
3. `install()`: `stamps()`, then push every recipe into `RIG.FOES` and `RIG.FOE[id]` if absent. Called from `PEOPLE.ready` by the module itself and again by slice.js (`cast2Install`).
4. Export `window.EXT.castN = [ { key, name, h, build() -> recipe, behave: {...} } ]` plus `.install`, `.recipes`, `.fx` (drawing helpers for the caller: `block`, `slide`, `SHIELD_AT` in cast2; `drumPose`, `drumRing`, `DRUM_AT`, `harpoon`, `net`, `slowMark` in cast3).
5. Animation is the rig's own (idle 8, walkin 4, windup, attack, hit, stagger). A beat or special look is made with HIDDEN VARIANT RECIPES (cast3 `vary(DRUM, 'c3_drum_up', {stance overrides})` x3) that the caller swaps by time (`fx.drumPose(tMs) -> { id, sy, beat }`).

Current types (key -> behave):
- `c2_shield` Tarback Shieldman, chunkB, shield stamp + short blade off-hand: `{ blockFirst: true, blockSlide: 10, blockMs: 200, range: 'MELEE' }`.
- `c2_runner` Deck Rat, chunkK x1.24, twin knives: `{ speed: 1.6, hp: 0.6, hits: 2, range: 'MELEE' }`.
- `c2_bomber` Fuse Bosun, chunk, bomb stamp with embers held up: `{ range: 'LOB', fuseMs: 900 }`.
- `c3_harpoon` Gale Harpooner (pole + harpoon head): `{ range: 'REACH', tellMs: 600 }`.
- `c3_net` Gale Netcaster (net bundle stamp): `{ range: 'LOB', tellMs: 400, slow: { k: 0.6, ms: 1500 } }`.
- `c3_drum` Gale Drummer, chunkF, drum trinket, two knob sticks: `{ aura: { dmg: 1.25 }, hp: 0.8, noAttack: true, beatMs: 600, tellMs: 400 }`; variants `c3_drum_up/_mid/_hit`. Sea-2 mark: coat `forest`, sash `#4F7F6A`.

How slice.js runs cast2 (line 327-331, 246, 304, 374-375, 393, 410, 416, 1217): `cast2Install()` at start: `EXT.cast2.install()`, then for each entry whose `RIG.FOE[key]` exists: `C2B[key] = behave`, `KN.range[key] = behave.range || 'MELEE'`, key pushed into `KN.tier.regular.ids`. `Foe()` sets `this.bh = C2B[id]` and multiplies HP by `bh.hp`. `dmgFoe` blocks the first blow when `bh.blockFirst` (0 damage, `emit('block')`, slide `blockSlide/KK` art px, BLOCK word 600 ms). `foeStart` sets `f.spd = bh.speed`, tell = `bh.fuseMs` for LOB, tell / 1.3 when speed > 1. Walk, dash and hop-back speeds are divided by `spd`. `bh.hits >= 2`: two cuts of 0.55 x damage 110 ms apart. `drawFoe` passes `nw` (no weapon) to hide the bomb in flight. Wave mix in `spawnWave` (266-268): `c2keys()` types replace the LAST regular slots: sea 1 wave idx 2 -> 1 new, idx 3 -> 2 new, idx 1 -> 0; from sea 2 one or two (50%) in every regular wave.
- cast3's `behave` (tellMs, slow, aura, noAttack, REACH visuals) is NOT read by slice.js yet.

### 2.7 Worked example: adding ONE new enemy type (complete)

Goal: a "Chain Bosun" (REACH, a hook on a chain, sea 1 Tarback colours), as `castX.js` owned by one helper.

```js
/* castX.js: one new enemy composed from existing parts. Contract: window.EXT.castX = [{key, name, h, build, behave}] + install, fx */
(function () {
  'use strict';
  var TAR = '#2E2A36', RUST = '#B0522C', CANVAS = '#D8C8A0';
  function hookRows() { return ['..aa..', '.a..a.', '.a....', '.a..3.', '..a33.', '...32.', '....2.']; }   // 6x7: rope eye (g) + iron hook (m tones 2-3)
  var stamped = false;
  function stamps() { if (stamped || !window.MAKER) return; stamped = true; MAKER.stamp('cx_hook', hookRows(), { ax: 2, ay: 0 }); }
  var CHAIN = { id: 'cx_chain', fam: 'tar', name: 'Chain Bosun', build: 'chunkB', skin: 'skin3', hair: ['bald'], beard: ['chops', 'hblack'],
    hat: { k: 'bandana', c: RUST }, top: { k: 'straps', c: 'leather' }, bottom: { c: TAR, len: 1, boots: ['leather', .5] },
    weapon: { k: 'pole', len: 14, head: 'cx_hook', h: 'iron', m: 'iron', g: 'rope', cls: 'thrust', hold: .2 },
    st: 'carry', stance: { lean: 6, py: 2 }, face: { e: 'mean', m: 'grin' }, why: 'swings a cargo hook on a chain across the gap' };
  var REC = [CHAIN], installed = false;
  function install() { stamps(); if (installed) return true; var R = window.RIG; if (!R || !R.FOES) return false; installed = true;
    REC.forEach(function (f) { f.prop = f.prop || {}; f.stance = f.stance || {}; if (!R.FOE[f.id]) { R.FOES.push(f); R.FOE[f.id] = f; } }); return true; }
  var list = [{ key: 'cx_chain', name: CHAIN.name, h: 0, build: function () { install(); return CHAIN; }, behave: { range: 'REACH' } }];
  list.install = install; list.recipes = REC; list.fx = {};
  window.EXT = window.EXT || {}; window.EXT.castX = list;
  if (window.PEOPLE && window.PEOPLE.ready) PEOPLE.ready(function () { try { install(); } catch (e) { } });
})();
```

Steps:
1. Check the look first on a demo page (copy `cast2-demo.html` + `run-cast2.js`: lineup at game size and a 16 x 50 ms strip idle -> tell -> attack). Measure the height: `bbox` top x 2 must land in 110-136 px. Check the face is not covered by the weapon at rest (cast3's harpoon does cover it: a known fault).
2. Wiring (owner of slice.js only): add `<script src="castX.js" onerror="void 0"></script>` BEFORE `slice.js` in index.html. Make `cast2Install()` loop over every list (`['cast2','cast3','castX'].forEach(...)`) instead of only `EXT.cast2`; today it reads `window.EXT.cast2` only. That gives `C2B`, `KN.range`, `KN.tier.regular.ids` and the wave mix for free.
3. Behaviours that do not exist yet need code in `foeStart` / `foeUpdate` (e.g. `slow`, `aura`, `noAttack`). A `range` alone needs nothing: MELEE, GUN, LOB and REACH already work for any id. REACH draws the generic chain (`drawAims`, 1175); a special projectile (cast3 `fx.harpoon`) needs a branch in `drawAims` that calls the module's helper with `f.chain` geometry converted to stage px (`stX`, `OY0 + y*KK`).
4. Warm: `warm()` (1435) prebuilds frames of every id in `KN.tier.*.ids` (so a key pushed by cast2Install is warmed).
5. Check with `SLICE.test.lineup(['cx_chain','m1_swinger'])` (a still of these types on their spots) and `SLICE.test.holdOn('REACH')` strips (section 8).

---

## 3. HOW ANIMATION WORKS (slice.js)

### 3.1 The frame loop and the clocks

- `frame(now)` (1428): `dtR = now - last` (first frame 16), pushed into `FT` (fps stats, 600 kept), capped at 120 ms. `total = (S.held || S.paused) ? 0 : dtR * S.speed * FAST`. Then `while (total > 0.01 && n++ < 40 && !S.held) step(min(33, total))`, then `render()`. Errors are caught: pushed to `ERR`, the first 3 to the console, and the token, band and clip are reset so the game keeps running. `visibilitychange` resets `last`.
- WORLD TIME = `S.g` (game ms). Everything in the fight (poses, timers, effects, numbers, the Warden rig, EXT modules) reads `S.g`. Real time (`performance.now()`) is used only by the defeat fall/greying and by the HUD.
- `S.speed` 1 or 2 (`SLICE.setSpeed`). `FAST` = `SLICE.test.fast(k)` multiplier for tests. `S.paused` = `SLICE.pause(bool)` (true freeze). `S.held` = test freeze (`SLICE.test.hold`, `holdOn`).
- `step(dt)` (976), in this order:
  1. SKILL BAND slow-motion: `dt *= bandScale(S.band)` (band time `B2.t` advances by the UNSCALED dt; world dt goes to `low` = 0.25 with ease in 80 ms / out 120 ms).
  2. Death/defeat slow (`S.slow`, same `bandScale` shape).
  3. HIT-STOP: `if (S.stop > 0) { S.stop -= dt; return; }` (the world does not advance; `S.stop` is set by `feel()` as `max(S.stop, ms)`).
  4. `S.g += dt`; `numStep()` (numbers pay/expire); `guardStep()`; due `after()` timers (`S.timers`).
  5. A card clip's pre-dash (`S.clip.pre`, 200 ms; waits while the band crosses unless `underBand`), then the clip itself (`clipStep`; the boss's death frame in a clip runs at 0.22 for 100 ms) and RETURN (nothing else moves during a clip).
  6. Palette flash on a new sea, storm level (`S.storm` toward 1 over 1200 ms with a live boss, back over 1500 ms), rage ease (`S.rageV`, 450 ms), far lightning (rage >= 2, every 4-6 s, `emit('thunder',{near:false})`), near strikes (rage 3, every 2-3 s).
  7. Shots in flight land (`q.hit()` at `born + dur`).
  8. Phases: `pushed` (old), `reward` -> fight/boss after `rewardMs 2600`, `sail` -> fight after `sailMs 3000`, `defeat` (enemies idle, nothing else).
  9. `chargeCards`, slots (`slotsFor(n)`: 3 -> `slots3 [272,317,362]`, 2 -> `[292,342]`, 1 -> `[292]`, more -> `+gap 45` each; boss -> `bossX 351`; all `+ gapOff()`), feet offsets `KN.feet [0,-2,1]` by index, crew x.
  10. `heroUpdate`, `wavesUpdate` (the travelling sweep), `foeUpdate` per enemy, `crewUpdate` (shots + `healTick`), `bossUpdate` (break/punish).
  11. Dead enemies are removed after 900 ms (boss 2300, an EXT death its own ms).
  12. Wave clear: `emit('cleared')`, `coin(10)`, heal 10% of max, next wave after `calmMs 200` (or the sail).
  13. `computeFinish()` (finish flags), `cardFlags()`, `schedule()` (who acts next).
- `S.timers` via `after(ms, fn)` run on world time (so they pause, slow and stop with the world).

### 3.2 Easing helpers (slice.js 70-76, the same set in most modules)

`eo(u)` ease-out cubic `1-(1-u)^3`; `ei(u)` ease-in cubic `u^3` (NOTE: engine.js's `ei` is `u^2`); `eio(u)` ease-in-out cubic; `eback(u)` overshoot `1 + 2.9(u-1)^3 + 1.9(u-1)^2`; `bounceOut(u)` (1230) the standard 4-bounce; `clamp`, `rnd(a,b)`, `pick(arr)`. All clamp u to 0..1.

### 3.3 The ACTION TOKEN (brief 073): one main action at a time

- `S.tok = { who, kind, t0, n }`. `takeTok(who, kind)` (355; an overlap is logged as `overlap`), `relTok(who)` releases it and sets `S.tokAt = S.g + KN.mainGap (180)` (180 ms of stillness), and flips `S.turn` to `'us'` after an enemy/boss action, else `'them'`. `tokFree()` = no token, past `tokAt`, not held.
- `schedule()` (358), every step: nothing during a clip, pushed, defeat. 1) a QUEUED ready card fires first (if `canFire()`). 2) during a boss BREAK only cards (AUTO). 3) turn 'us': `autoCards()` if AUTO, else `heroStart()`; if that fails the enemies go. Turn 'them': `enemyStart()` (round robin over idle enemies standing on their slots, `S.eIdx`), else the captain (with a boss countdown running only a basic fits).
- Who holds it: `'captain'` (basic, punish), an enemy object `f` (its attack until `foeDone`), the boss foe, `'card'` (a clip). A counter keeps the enemy's token until the captain is home.

### 3.4 An enemy attack: tell -> dash -> contact -> return

`foeStart(f)` (369): decides HEAVY (one per wave in waves 2-4 of a sea: regular, or elite after 2500 ms; not before `heavy.after 700` ms into the wave), the range `rg = rangeOf(f)` (`KN.range[id]`, heavy forces MELEE), takes the token, `f.st = 'wind'`, `f.skill` every 3rd attack of a regular MELEE/GUN (`atkN % 3 === 2`; tell +220 ms), targets (`pickTarget(KN.toCrewR 0.25)` for GUN/LOB/REACH; a MELEE picks a crew mate 20% = `toCrew`), the INTENT (`intentOf`), and test holds (`S.holdOn`).

Tell lengths `f.tellMs`: heavy 500; LOB with `fuseMs` that; GUN `gunAim 500`; LOB `lobTell 450`; REACH `reachTell 300`; MELEE regular `tellMs 450`, others `max(450, tier.tell)`; +220 skill; /1.3 when `spd > 1`. During the tell: the windup pose leans back; a MELEE blade glint after 35% (`drawAims` 1182); a red "!" over the head (`overheads` 1283, 34 px, 52 px for the slam); an intent number with a blade icon (`blade()` 14x14 px + red `fmtN(v)` 24 px) and the blinking slice of each target's bar it would remove; MELEE also gets a blinking red mark on the deck under the captain (`marks()` -> `winder()`).

- MELEE (`foeUpdate` 403-424): at `age >= tellMs` -> `dash`: `f.cx = target x + foeReach 40` (+6 elite); `dashMs = clamp((f.x - f.cx) / 140 * (regular ? sprintMs 220 : tier.dash) / spd, 70, dashMax 300)` (same speed at every gap); `f.off = off0 + (x - off0 - cx) * ei(u)` (eases in, snaps on); dust at start and at 30%. Contact at u >= 1 -> `strike` (90 ms): damage (`meleeHit`: crew target -> `hurtCrew`; captain -> 35% (max of `dodge 0.25`, `counterP 0.35`) dodge + SHADOW STEP counter unless guarded; else `hurtHero`). Specials: `m1_keg` skill hop 20 art px and x1.4; `m1_swinger` skill two cuts 0.6 each 120 ms apart; Deck Rat two cuts 0.55 each 110 ms apart; heavy = `heavyD()` = 15% of the captain's max, no dodge, no guard, a red arc + dust ring. Then `back`: hop home over `hopMs 320 / spd`, arc `hopH 16` art px, `off = (x - cx)*(1 - eo(v))`; `settle 100` ms; `foeDone` (idle, release token).
- GUN: at tell end -> `shoot`: `gunShot` = muzzle star + puff, a tracer `{ kind:'tracer', dur: gunFly 80 }` (drawn as a 4 px dark line + 2 px coloured line, head and tail both moving); lands with `landOn` (knock flag). Skill = 2 shots 200 ms apart at 0.7. Damage `gunD(f)` = 55 x seaK x foeMul for regulars. Ends at `gunFly + gunRecoil 320 (+200)`.
- LOB: -> `cast`: `lobShot` = a bomb on an arc of `arc 56` art px over `lobFly 450` ms with its shadow running on the deck (width grows as it falls), a 3-step smoke trail, a spinning fuse; at landing `emit('blast')`, damage `lobDmg 80` x seaK x foeMul + splash `lobSplash 30` x ... on the neighbour (the first standing mate, or the captain if a mate was hit); a ring + 10 parts + a star. Ends at `lobFly + lobAfter 200`.
- REACH: -> `reach`: `reachStep` (476): the chain tip goes out in `reachOut 140` ms (eo), holds `reachHold 60`, comes back in `reachIn 260` ms (ei); the hit lands at 140 ms (25% dodge on the captain); the chain is drawn by `drawAims` as alternating 6x4 / 4x6 links on a quadratic curve that arcs 20 art px over his own allies' heads, with a 13x12 hook head (gold for the boss). Then settle 240 ms.

### 3.5 The captain's basic (heroStart 649)

Target = the front enemy in reach (`inReach()`: alive, `x <= lastSlot + 14`, not arriving, not a boss entering/roaring/broken). `cx = tg.x - reach 60` (elite -4; boss: `tg.x - off - wReach 44`). Dash `D = clamp((cx - HX)/120 * dashMs 180, 80, 300)`. Crit 20% (`critMul 2`). Damage `baseDmg [66, 86]` x `lvMul()` (`(1 + 0.10*(lv-1)) * (lastStand ? 1.5 : 1)`). Hit at `D + slashHit 40`; the act ends at `D + slashMs 120 + retMs 260` (560 ms whole at MID). In `waveMode 'together'` the cut becomes a travelling wave (`S.waves`, `waveSpd 0.55` art px/ms, a blue crescent, gold on a crit) that grazes every other enemy in reach for `sweep 0.5` (`sweep2 0.7` if only one other). One crew shot is started with each basic (`crewShot`).

SILENT FINISHING CUT (`finCut`, 517): decided at the dash: a regular/fodder whose HP after this blow would be > 0 and <= `finCutAt 0.3` x max is cut down at once with a wide gold arc and the full remaining HP as a gold kill number.

SHADOW STEP counter (494-499): `counterMs 620`; hidden for `counterVanish 120`, reappears `counterBehind 23` art px behind him (flipped), cuts at `counterCut 200` for `1.5 x` basic as a crit, slides home (jump pose); the enemy freezes in `countered` (`hit` 1) and is knocked toward our side; "COUNTER" in small gold 20 px for 400 ms.

CREW TAKES IT (500-516): `tryGuard(by, d, min)` when the blow at the captain is ladder step >= 2 (our thresholds); a mate with HP > `guardHp 30%`, off cooldown (`guardCd 6000`), chance `guardP 0.5`: she dashes in `guardDash 140` ms to `HX + 26` art px with a "!" in her colour (`GCOL wren #7FD8FF, sorrel #FF9AC8`), takes the whole blow in `hurtHero` (`S.guard.by === S.curBy`), knocked 5 art px max, back in 360 ms.

Governor (`hurtHero` 713, `KN.gov [0.5, 0.7, 0.3, 0.8, 2.4]`): ordinary enemy blows (not the slam, not the heavy) are scaled by the captain's HP fraction fr: fr >= 0.8 -> `1 + 1.4*(fr-0.8)/0.2` (up to 2.4x at full HP); else `clamp(0.3 + 0.7*(fr-0.5)/0.2, 0.3, 1)`. Against the boss it only shrinks. SECOND WIND: at <= 15% once per run/sea -> 50% HP. LAST STAND when both mates are down (+50% damage, gold outline). DEFEAT at 0 HP.

### 3.6 THE FEEL LADDER (brief 078): one reaction for every hit on anyone

`feel(amount, maxHp, o)` (181) -> `{ step 1-4, stop, shake, kb, flash, edge }`. Step = share of the VICTIM's max HP: enemies `at [0.10, 0.25, 0.50]` (step 1 < 10%, 2 < 25%, 3 < 50%, 4 above or a kill); OUR side (captain, `o.ours && !o.crew`) `atUs [0.03, 0.08, 0.15]`; crew mates use the enemy thresholds of their own small pool. A boss move raises our step to `KN.bossMin` (swing/throw/reach step 3, slam step 4) through `S.feelMin`.

| step | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| hit-stop ms (`stop`) | 0 | 30 | 60 | 90 |
| shake px, enemy hit (`shake`) | 0 | 0 | 3 | 6 |
| shake px, our side (`shakeUs`) | 0 | 2 | 3 | 6 |
| knock-back stage px (`kb`) | 8 | 14 | 22 | 34 |
| white flash ms (`flash`) | 40 | 60 | 60 | 80 |
| red edge alpha, ours (`edge`) | 0 | 0.15 | 0.30 | 0.55 |

Plus the slam's own `slamShake 14` px over `slamMs 350`. Shake (`shake(a, ms)`, 178; default ms = a*40 + 80) alternates sign every 33 ms with a linear fall, y at half amplitude; `SLICE_OPTS.shake = false` turns it off. Enemy knock-back `kbOf` (350): out in 70 ms (eo), back over 350 ms (eio). The red edge: 4 nested red bands at the fight band's edges (y 92-516), 380 ms.

### 3.7 NUMBERS (one number ladder, 192-230, 1296-1316)

One number slot per target (`t.num`); blows within `num.join 500` ms add into it (counts up over `roll 120` ms with ease-out, bumps 1.22x for 140 ms); birth pop 0.6 -> 1.3 -> 1.0 in 160 ms; it rises 28 px over 500 ms and lives `life 650` ms after the last blow (+150 at step 4). Size by the TOTAL: `num.px [22, 30, 40, 52]` (boss target: `bossPx [26, 34, 42, 52]` by the ratio to the captain's average basic `bossAt [1.2, 3, 8]`). Colours: ours `#FFF4D8 ... #FFD23C`, theirs (damage to us, shown with a minus) `#FF8070 ... #FF3A2A`. Step 3 gets an extra 2 px outline; step 4 a 110 ms white ellipse behind. CRIT word 16 px over crits. `freeLift` moves a new slot up in 17 art px steps until no live number is within 56 x 19 art px; the middle enemy's and Wren's slots start 34 px higher (`numLift`).
FINISH GOLD: the killing blow's number turns gold, punches 1.3x, holds `goldHold 250` (or longer for an EXT death), then flies `goldFly 350` ms on a cubic Bezier that first climbs above y 300 and comes into the coin counter from below (`goldPos`); on arrival the coins are paid and `emit('coin_land')`. GROUP TOTAL: a card hitting 2+ enemies shows ONE gold total "2,608 x3" (52 px) over the group for 700 ms after the last blow (`groupAdd`). Heal number: "+55" green 30 px rising 34 px with small pluses. `SLICE_OPTS.numbers = false` hides all of them.

### 3.8 Skill cards played through SPLIT, and why clips STEP

- Cards (`CARD`, line 51): keel (MELEE, `s1/keelS`, splash, 6 s), smoke (REACH, `s2/smokefan_s`, chain, 9 s), moon (REACH, `s1/moonwellS`, all, 13 s), sky (ULTIMATE, LOB, `s2/skyfire_s`, all, power 600, 26 s), snuff, wire, beacon, forge (spare). `power` = the HIT form's damage; the KILL form is at least 2x and never less than the target's HP. `fx` = the clip's own enemy spot (art x, 142 or 162/166). Loaded slots: `cards = [keel WEAPON, smoke STYLE, moon FRUIT, sky ULTIMATE]` (line 96). Charge: `+dt/1000/sec`, starts at `charge0 0.4`.
- `tap(i)` (855): fires now if ready and `canFire()`, else QUEUES (never refused; fires when full at the next free token). `autoCards()` (846) on AUTO: a ready card fires after `autoDelay 1200` ms (boss fight `wCardWait 6000`) or at once on a finisher; the ultimate only on a finisher or with >= 50% of a boss segment left. `canFire()` (838): no clip, no hit-stop, captain home and still, no shot in the air, no fresh hurt within 520 ms, token free, the first 3 enemies standing on their slots and not mid-attack.
- `fire(i)` (861): builds `opt` (mode hit|kill, power, spread, pct, target {hp, max, tier}, crowd of other enemies within 250 art px with their x relative to `CX = tgX - clipFx`), `plan = SPLIT.build(clipKey, opt)`; swaps each clip foe's sprite to the live enemy's handle (`e.foe.h = list[q].h`); a boss is never drawn by the clip (`visible = false`); strips the clip's own numbers, shouts, words, cut-ins, counters, coins, camera; `cl.bg` returns our palette; paints the clip's background MAGENTA `#FF00FF` (key colour) so it can be cut out; computes the end (`clipTailHit 380` after the last hit, `clipTailKill 650` after a death, extended until the clip's captain is home); fx-only mode against the Warden (only the effect layer plays, our captain casts from home); sets `S.clip`, pauses the engine's own loop (`E.S.paused = true`), takes the token `'card'`; THE SKILL BAND (`S.band`: full `band.ms 420` / ult 560 ms; the same card again within `again 12000` ms -> short form 200 ms at 0.4 with only the name over the captain).
- Each render during a clip (`render` 1330-1340): `E.S.t = k.t; E.S.clip = k.c; E.draw()` -> the engine renders the clip into `#lab` at 5x (1280x720); slice copies `#lab` down to `CP` (256x144 = 1:1 art px), `keyClip()` cuts the magenta key out (and turns a darkened key into a full-stage veil: Skyfire's nightfall, Snuff's blackout), and pastes it at `OX + k.dx*KK`, scale 2 (fx-only: lifted `wClipLift 66` px onto the boss's chest).
- WHY THEY STEP: the clip's effects are rasterised by the engine on the 256x144 art grid and pasted at 2x, so every effect pixel and its motion move in 2-stage-px steps (and the engine's clip time is in whole ms of a 5x display drawn for the old dojo). The FIGURES are not stepped any more: since brief 080 slice.js redraws the clip's enemies and captain itself with `clipFigs` (931) at whole stage px using the engine's own pose logic re-implemented in `clipFoePose` (908: walk-in squash, hit pose 200 ms, white flash, hit-stop jitter, death kinds shatter/split/pop/bounce/sink/star/lab/launch, scorch tint), hiding the engine's copies (`hide`, `visible` wrappers). This is switched off during an `invert`/`neg` flash of the clip (`clipBlack`) and in fx-only mode; any error in it sets `S.clipSelfOff` for good. Known fault: "clip effects stepping" (HANDOVER 5.6). A real fix = draw the clip's fx list with `E.FXT` painters directly on `V` at `atArt` (whole stage px), as `render` already does for the slice's own `S.fx`.
- `clipStep()` (943): walks each enemy's event list `e.ev` (`{ g, after, dmg, shown }`) by the clip's warped game time `g = cl.warp(k.t)`; sets HP to `after` (a boss never below the segment floor), `addNum`, `emit('hit', { by: 'card:<key>' })`, `feel`, `groupAdd`; kills at `e.dieG` (boss: `segFinish`). `clipDone()` (961) reconciles with `SPLIT.after(plan)`, moves survivors to where the clip left them, deletes the temporary `p6/<uid>` clip, sends the captain home (`h.ret`, 200 ms jump), releases the token.

### 3.9 The skill-name band, words, and other overlays

`drawBand()` (1352): full band y 150, 64 px high (ult y 130, 104 px), slides in from the left in `band.in 120` ms (eo) and out to the right in 120 ms (ei); background `rgba(14,10,24,0.94)`, gold 4 px edges, three streaks in the card's colour (`BANDCOL`) sweeping behind, the card picture `hud-card-<key>.png` at full band height from the first frame, the name 46 px (ult 60) at x 680, ult: a white line growing under it. The boss's stage band `S.sband` ("THE WARDEN: ANGRY" / "RAGE") y 150, 64 px, dark red, `stageMs 500`. Captain words (`heroWord`, 30 px over his bar: LAST STAND, SECOND WIND, short-band names), `word2` (DODGE 22 px), `cword` (COUNTER), BLOCK over a Shieldman, BREAK 36 px over the boss bar. Overhead bars: enemy 64x10 (fodder 50, elite 84x12 on a gold/violet plate, boss 130x14 with segment ticks), crew 50x7 green, captain 64x10 green (gold in LAST STAND), white ghost part, a green heal tick.

### 3.10 Gap, numbers of the layout, joining

- Rest gap presets `KN.gaps { NEAR: 200, MID: 280, FAR: 360 }` stage px from the captain's front edge to the nearest enemy's front edge (`gapFront [26, 26]` art px), default MID; keys 1/2/3 or the GAP buttons -> `setGap(n)`; eased over `gapMs 400` (eio). `gapOffOf(n) = (gaps[n]/2 - 128) / 2` art px: NEAR -14, MID +6, FAR +26; our spots move left and theirs right by that. At MID: captain feet stage 388, crew 288 and 203, enemies 772 / 862 / 952, boss ~930. `measureGap()` measures the real pixel gap.
- Waves: `spawnWave` (253). Wave index in the sea `idx = (wave-1) % 5`: 0 = three fodder (powder, flounder, puffer), 1 = `waves.a` (swinger, gunner, hatch, rotated by a random offset from sea 2), 2 = `waves.b` (keg, brawler, gunner), 3 = elite chief + hatch + brawler, 4 = the BOSS. HP grows 15% a wave (`waveHp`), x1.25 per sea (`seaMul`); the boss +15% per sea (`wSeaHp`). New waves walk in over `walkInMs 700` from the right edge (or arrive through `EXT.arrive`). The very first wave starts with one enemy already at the captain's blade and his crit swing in the air (the hook).

### 3.11 KN constants (slice.js 9-50): meaning of every knob

| knob | value | meaning |
|---|---|---|
| scale | 2 | stage px per art px |
| hxS, gyS, heroX | 400, 500, 92 | captain's feet stage x/y; his art x |
| slots3 / slots2 / slots1 | [272,317,362] / [292,342] / [292] | enemy foot spots (art x) for 3/2/1 enemies |
| gap, bossX | 45, 351 | extra slot spacing; boss spot (art x) |
| walk, feet, waveSpd | 0.24, [0,-2,1], 0.55 | walk art px/ms; per-index foot y offsets; sweep speed |
| crewX, crewY | [42,-0.5], 123 | crew art x (wren, sorrel); crew feet art y (6 px higher) |
| heroHp, swingEvery, baseDmg | 1000, 700, [66,86] | captain HP; (legacy) swing interval; basic damage range |
| crit, critMul, critSize | 0.20, 2, 1.4 | crit chance and multiplier |
| sweep, sweep2 | 0.5, 0.7 | sweep share on others (several / one) |
| lvDmg, lvHp, lastStand | 0.10, 0.10, 1.5 | per level; last stand damage multiplier |
| dashMs, dashLean, hopHome | 180, 0.26, 4 | captain dash at MID (ms), lean (rad), hop home (art px) |
| slashMs, slashHit, retMs, reach | 120, 40, 260, 60 | slash length, its hit time, return, stop distance (art px) |
| tellMs, sprintMs, strikeMs, hopMs, settleMs, hopH | 450, 220, 90, 320, 100, 16 | regular MELEE timings |
| foeReach, toCrew, toCrewR | 40, 0.2, 0.25 | melee stop distance; chance a melee / ranged attack targets a mate |
| waves | a/b/elite id lists | wave make-up |
| gaps, gap0, gapMs, gapFront, dashMax | see 3.10, 300 | gap presets; longest dash ms |
| range | id -> MELEE/GUN/LOB/REACH | each fighter's attack range (cast2 adds its keys) |
| gunAim, gunFly, gunRecoil | 500, 80, 320 | GUN tell, tracer flight, recoil |
| lobFly, lobTell, lobAfter | 450, 450, 200 | LOB |
| reachTell, reachOut, reachIn, reachHold, reachSettle | 300, 140, 260, 60, 240 | REACH |
| crewAim | 250 | crew GUN aim time |
| mainGap, cardWait, lead, dimTo | 180, 900, 6, 0.6 | stillness between main actions; (legacy); the attacker steps 6 art px forward; others dim to 60% |
| gunDmg, lobDmg, lobSplash | 55, 80, 30 | ranged damage (x seaK x foeMul) |
| hurtKbOut, hurtKbBack, hurtSquash, ghostMs | 160, 240, 90, 400 | captain hurt motion; HP ghost delay |
| walkInMs, calmMs | 700, 200 | new wave walk-in; pause after a clear |
| band | ms 420, ult 560, in 120, out 120, slow 0.25, slowIn 80, slowOut 120, again 12000, shortMs 200, shortSlow 0.4, stageMs 500 | skill band |
| wRelease, wWait, wFirstWait | 200, 850, 300 | boss gives the token back 200 ms after his last contact; first wait |
| wSeaHp, wDmg, wSeaDmg, wCycle, wCardWait, wClipLift | 0.15, 0.55, 0.1, 1420, 6000, 66 | boss scaling, move cycle, card wait, clip lift |
| shotMs, lobMs | 260, 300 | (legacy) |
| dodge, dodgeMs, dodgePx | 0.25, 380, 12 | dodge chance (ranged/REACH), its pose ms and slide |
| heal, healEvery, numJoin, clipDash | 55, 8000, 500, 200 | Sorrel's heal; number join; skill pre-dash |
| crewEvery, crewDmg | 1500, [36,46] | crew shot damage |
| healWave, secondWind, secondWindTo, pushedMs | 0.10, 0.15, 0.5, 1500 | heal on clear; second wind threshold/target; old pushed phase |
| tier.fodder/regular/elite/boss | hp 60/220/300/5200; dmg 12/70/110/95; coin 3/6/20/0; xp 5/12/40/80 | tiers (+ tell, dash, gap, ids) |
| waveHp, seaMul, finishOne, finishAll | 0.15, 1.25, 0.25, 0.35 | scaling; FINISH flag at 25% (all at 35% together) |
| bossSegs, breakAt, crewHp, crewShare, openMul, stageSpd, throwDmg, ultBoss | 3, [0.5,0.62,0.62], 220, 0.4, 1.5, [1,0.75,0.6], 80, 0.4 | boss segments, break points, crew HP, shared blow, open x1.5, (stageSpd read but unused), throw damage, ult share |
| wPx, wStride, wReach, wGap, wFirst, wHd, wLists | 930, 120, 44, [1200,1600], 300, 118, [[swing,throw],[reach,swing,throw],[slam,swing,reach,throw]] | Warden spot, stride, reach, move lists per stage |
| wDeaths, wChest | ['death','death2'], {death:1100, death2:1900} | alternating deaths; chest delay |
| breakMs, blowWind, blowDmg, blowDelay | 2000, 1500, 0.25, 600 | BREAK window; slam = 25% of max HP |
| segCoin, bossCoin, rewardMs | 40, 150, 2600 | rewards |
| autoDelay, charge0, clipTailHit, clipTailKill | 1200, 0.4, 380, 650 | cards |
| xpMax0, xpGrow, clearCoin, chestMs | 60, 1.6, 10, 2600 | XP curve, coins |
| feel | see 3.6 | the ladder |
| counterP, counterMs, counterCut, counterVanish, counterBehind, counterMul | 0.35, 620, 200, 120, 23, 1.5 | shadow step |
| guardP, guardHp, guardCd, guardDash, finCutAt | 0.5, 0.3, 6000, 140, 0.3 | crew guard; finishing cut |
| bossMin | swing 2, throw 2, reach 2, slam 3 | min ladder index of a boss blow |
| num | px, bossPx, bossAt, join 500, life 650, roll 120, group 700, goldHold 250, goldFly 350 | numbers |
| bossName | 'THE HARBOUR WARDEN' | |
| foeMul, fodMul, heavy, gov | 1.4, 1, {share .15, tell 500, step 14, after 700}, [.5,.7,.3,.8,2.4] | mobs hurt (brief 080) |
| sailMs, sailAt | 3000, 1900 | the sail between seas (with world.js) |

Danger numbers known (HANDOVER): lowest HP median 67-77% in waves 2-4; boss sea 1 26-31 s, 8-10 moves.

---

## 4. THE BOSS RIG (`S2/warden.js`, 709 lines)

### 4.1 Structure

- Rig space: art px with his feet at `(BX 300, FY 166.67)`, drawn at `SC = 2.6` screen px per art px (~230 px tall). `draw(ctx, x, feetY, T, st)` sets `setTransform(SC, 0, 0, SC, x - BX*SC, feetY - FY*SC)` and draws parts at fractional positions, nearest neighbour.
- Palette `C` (line 28): 14 colours with shades (navy coat `n`, brass `b`, skin `s`, grey beard `g`, eye `e #ff5a3c`, iron `i`, maroon trousers `m`, leather `br`, hot anchor `or/hot` ...).
- PARTS (`buildParts`, line 65): each part painted in code by `part(w, h, px, py, fn)` (a small canvas; px/py = the pivot; painter `o.R` rect, `o.poly`, `o.ell`, `o.line`, `o.clr`), then `finish()` adds a 1 px `#120c1c` outline and keeps a black and a white copy (hit flash, silhouettes). Parts: `thigh, shin, torso, uarm, uarmT, farm, farmT, flapF/Fs/Ft, flapB/Bs/Bt` (coat flaps: normal / strips (stage 2) / torn), `head, headO` (mouth open), `hat, hair, beard, braid, eye, eyeE, anchor, anchorH` (hot), `link0/1` (+`h` hot, `o`) chain links, `coin, coinE` (death).
- JOINTS (`solve(p)`, 213): pose fields `F = ['x','y','hip','lift','lean','headA','fS','fE','bS','bE','eye','flap','mouth','sy','rot','drop','kn','wk']` -> joints: hip, torso, shoulders `shF (-12,-30)`, `shB (11,-30)` rotated by `lean`, neck, legs (`legPose`: hip height crouch, `kn` kneel blend, `wk` stride), head angle `H = lean + headA`, arms (`aF`, `aB`: upper 14 art px, forearm 13 art px, angles `fS/fE`, `bS/bE`). Angles: 0 = down, +PI/2 = forward (toward the left, toward us), PI = up (`dir(a) = (-sin a, cos a)`).
- `idle(T)` (191): breathing period 2400 / 1900 / 1400 ms by stage, lean -0.04 / -0.08 / -0.15, eye flicker.
- SECONDARY MOTION: coat flaps, beard, braids and chain read the body 100-210 ms in the past (`rigItems` uses `poseAt(T-100)`, `T-120`, `T-140`, `T-160`, `T-170`, `T-210`; velocity from the hip). Every frame is a pure function of T (so hit-stops freeze him exactly and strips are exact).

### 4.2 How a move is keyed

`M.<name> = { dur, name, keys: [[t, {field: value}, ease], ...], hold, hits, shakes: [[t, amp, ms]], dust, cracks, anchor(t, J, at), flash, dead }`. `keysEval(def, t, base)` (198) interpolates every field from the idle base through the keys (ease per key: `eio` default, `ei`, `eo`); `hold` keeps the last key after `dur`. `poseOf(m, t)` adds per-move extras (stage head shake, slam tremble, kneel panting, swing stride/hop) and blends from the previous pose over `BL = 220` ms (`m.from`). The ANCHOR is separate: `def.anchor(t, J, at)` returns `{ cx, cy, a, back }` (crown position, angle, behind the body?) from the joints, with helpers `heldAt(J, a, r)`, `restA()`, `toRest`, `anchorBlend`, arcs and drags; it also blends over 220 ms.

Moves (line): `idle` 2400; `swing` 1300 (238; stride `GEO.stride` 46 art px = `wStride 120`/2.6 into the gap over 350 ms with an 11 px hop, contact 470, home 900-1300); `throw` 1400 (258; contact 560, yank back 560-860); `slam` 2200 (276; anchor raised, contact 1140, shock ring `SHOCK { r: 270, ms: 700 }` reaches the crew later); `wait` 1000 hold (296; paces and twirls, plays until the next move, `W.play('wait', T, ms)` stretches it); `hurt` 300 (306); `stage` 1000 (308; the coat tears at 333 ms; to stage 3 the hat flies off); `enter` 1200 (314; on the moored ship's rail `ENT {dx 23, dy -65}`, leap, lands at 700 with a 12 px shake); `kneel` 300 hold (323; the BREAK window); `death` 2200 hold (329; two slashes 0-60, 120-180, grey freeze 240-360, pieces fly from 360, simulated with gravity 733 art px/s^2 in `simDeath`); `reach` 2450 (336; REACH SLAM: 300 ms tell, flight in a high arc to `GEO.reach.x` (contact 440), crack stays 2 s, drag back 520-1020 through the captain = second contact); `death2` 2200 (354; over the rail, drawn partly in the `back` layer).
- Stage 3: attacks play 15% faster (`kOf`: move time runs at 1/0.85).
- `play(name, T, ms)` (396) pushes `{ name, t0, geo: copy of GEO, k, stageFrom, stageTo, from, fromA }` into a 4-entry history; `moveAt(T)` finds the move at any time (so drawing at an earlier T works).

### 4.3 Geometry and aiming

`GEO` (173) = strike points in rig art px: `land` (swing), `tg` (throw), `reach {x, y, back, H, cap}`, `slam {x, y, crew[]}`, `zone`, `stride`, `railTop`, `deckTop`. `aim(o)` converts SCREEN px targets (`o.x` = his feet x on screen) to rig px: `ax(v) = BX + (v - o.x)/SC`. slice.js calls `W.aim(aimObj(f))` at the tell (`aimObj`, 544: the declared targets' BODY CENTRES from `bodyC`) and `W.retarget(aimObj(f), S.g)` every step of the move (a GAP change mid-move carries the landing). Contacts: `contactsOf(name, G)` (406): swing [470], throw [560], reach [440, 520 + 500 x (drag fraction to the captain)], slam [1140, then each crew x: 1180 + 700 x (1 - cbrt(1 - k))].

### 4.4 Stages, weather, intents (slice.js side)

- Spawn (wave idx 4): `new Foe('warden','boss', bossX + gapOff())`, `S.boss = { foe, name, seg 0, breakOpen, breakT, breakStart, moveN, t0 }`, `W.reset(); W.setStage(1); W.aim({ x, y: 500, railTop: 398, deckTop: 440 }); W.play('enter', S.g)`, `emit('boss_in')`.
- `bossAI` (585): `enter` -> landed at 700 ms (`boss_land`, 90 ms stop, brace), idle at 1200 and `planNext(f, wFirstWait)`. `roar` (stage change, 1000 ms; at 150 `boss_stage`, gust, at 333 `S.rage` = seg+1). `atk`: retarget, guard tries 140 ms before a captain contact, `bossContact` at each contact time (freezes the rig on the exact contact frame through `f.freezeT` during the hit-stop, records the crown-to-body distance in `S.land`, applies the damage closure with `S.feelMin`), `open` after the last contact (x1.5 damage taken), releases the token `wRelease 200` after the last contact, idle at `dur`.
- `planNext(f, wait)` (575): next move = `b.force` or `wLists[min(2, seg)][moveN++ % len]`, its target (throw: a mate 35%; reach: Wren, else the first standing mate), `b.next = { mv, tg, t0, at }` with `at = max(S.g + 300, mt0 + wCycle 1420)`. `startWait` plays `wait` until then. `bossTurn` starts it when the token comes to him and `S.g >= b.next.at`.
- `SLICE.state().boss.next = { move: 'SWING'|'THROW'|'REACH'|'SLAM', inMs, total, target: 'captain'|'wren'|'sorrel'|'all' }` (null during a BREAK). The HUD's intent row reads it (6.4).
- Damage (`bossMove`, 552): `sea = (1 + 0.1*(sea-1)) * 0.55`; SWING `95*sea` (shared 40% with the last standing mate unless guarded); THROW `80*sea` on the target; REACH `80*sea` on the mate then `80*sea` on the captain; SLAM 25% of the captain's max (`slamLand`) + `40*sea` on each standing mate by the ring. Intent: `bossIntent`. Ground warnings: red ellipses under each declared target filling until contact (`marks`, 1146).
- BREAK (`bossUpdate`, 772): when HP <= segment floor + segment x `breakAt[seg]` (stage 3 only after the slam has landed) and he is idle: `breakOpen`, `W.play('kneel')`, 100 ms stop, 7 px shake, crack, ice-blue parts, BREAK text; any card is then a finisher (`fire`: `bossFin`); after `breakMs 2000` with no card the captain's PUNISH (jump + downslash, `punishLand`). `segFinish` -> next stage (`W.play('stage')`, `roar`, red stage band) or `bossDie`.
- WEATHER/RAGE: `S.storm` 0..1 with the boss (darkens the sky by 45%, rain `weather()` 80 x rage drops, slanted 0 / 30 / 40 degrees by rage, far lightning stage 2+, near strikes stage 3, waves over the rail stage 3, sails flapping harder, red-purple tint stage 3). After his death warm light returns (`S.warmT`, 2.6 s).
- `bossDie` (789): alternates `death` / `death2` (`S.deathN`), `emit('boss_death'|'kill'|'boss_dead'|'cleared'|'reward')`, the chest after `wChest[kind]` (drawChest: drops with a bounce, opens at 600 ms, light rays, coins), 10 coin bursts, `S.sea++`, then either the sail (with world.js: `startSail` after `dl + sailAt`) or the next wave.

### 4.5 API (`window.WARDEN`, line 685)

`SC`, `errors()`, `ready` (getter), `draw(ctx, x, feetY, T, { layer: 'back'|'under'|'body'|'over', white })`, `play(name, T, ms)`, `busy(T)`, `move(T) -> {name, t, over}`, `setStage(1-3)`, `stage()`, `deathPieces()`, `aim(o)`, `contacts(name)` (real ms with the stage speed), `contactsNow(T)`, `durOf(name)`, `retarget(o, T)`, `headAt(T, x, feetY)` (face centre, portraits), `crownAt(T, x, feetY)` (anchor's strike point), `slamAt(screenX)`, `dragAt(screenX)`, `strideNow(T)` (screen px), `shakeNow(T)` ([x, y] his own shakes), `greyNow(T)` (death freeze: world at 40% saturation), `dur(name)`, `reset()`.
Layers in slice.js: `back` before our deck (death 2 behind the rail), `under` after marks (shadows, dust, cracks), `body` in the enemy pass, `over` after all fighters (thrown anchor, chain, slashes).

### 4.6 Recipe: a second boss as a rig

1. Copy warden.js to `boss2.js` with a new global (`window.BOSS2`), keep the WHOLE API (slice.js calls `draw, play, busy, aim, retarget, contacts, contactsNow, durOf, crownAt, strideNow, shakeNow, greyNow, headAt, setStage, reset, deathPieces, move, errors, ready`). No sprite clips, no image tools (owner rule: no boss art by image tools).
2. Replace `C` (palette), `buildParts` (paint each part on its own small canvas around its pivot; reuse `part()`, `finish()`), `solve()` only if the skeleton differs (e.g. no anchor: make `anchor()` return the weapon's strike point; the API name `crownAt` can stay).
3. Write 4 attack moves as `M.<name>` key lists plus `contactsOf` entries; a `wait`, `hurt`, `stage`, `enter`, `kneel`, and one or two deaths (`dead: true`, `hold: true`). Keep every effect a pure function of the move's time.
4. slice.js changes (lane owner): `var W = window.WARDEN` becomes a per-sea pick (e.g. `S.sea % 2 ? WARDEN : BOSS2`), `KN.wLists`, `KN.bossMin`, `bossMove`'s damage closures and `aimObj` per move name, `bossIntent`, `state().boss.next.move` names, `KN.bossName`, the HUD's `STCOL`. Check with `node run2.js boss` (the `?boss=1` page).

---

## 5. THE EXT PLUG-IN CONTRACT, as implemented in slice.js

### 5.1 Machinery (slice.js 77-83)

- `window.EXT` is a plain object; modules add their key. `xmod(name)` returns `EXT[name]` unless switched off (`XOFF[name]`). `xcall(name, fn)` runs `fn(module)` inside try/catch; any throw -> `xfail(name, e)`: the module is SWITCHED OFF FOR GOOD for this page (`XOFF`), the message goes to `XERR` (`SLICE.test.extErrors()`), the log gets `{e:'ext_off', v:name}`, `console.warn`. A missing module is a no-op. Every drawing hook is called inside `V.save()/V.restore()` and the transform/alpha are reset afterwards.
- `emit(n, d)` sends EVERY slice event to `EXT.world.event(n, d)` too.

### 5.2 Every hook, its arguments, when it is called

| hook | called from | when | arguments | must return |
|---|---|---|---|---|
| `EXT.world.event(name, d)` | `emit` (77) | every SLICE event | event name, payload (section 7) | nothing |
| `EXT.world.back(ctx, tMs, s)` | `drawBackdrop` 1111 | every frame, after the sky, far layer, moored ship (and sail), BEFORE our mast/sail, rail, deck | ctx = the fight canvas (identity transform), tMs = `S.g`, s = `worldS()` | nothing |
| `EXT.world.deck(ctx, tMs, s)` | `drawBackdrop` 1126 | after the deck, cracks and scorch, before any fighter | same | nothing |
| `EXT.world.front(ctx, tMs, s)` | `render` 1341 | after all fighters and clips, before weather, flashes, numbers and the HUD | same | nothing |
| `EXT.world.sail(ctx, u, fromSea, toSea)` | `drawBackdrop` 1104 | during `S.phase === 'sail'` (3000 ms after a boss), full frame behind our ship | u 0..1 over `sailMs` | nothing |
| `EXT.world.sailOver(ctx, u, from, to, shipDX, bob)` | `drawBackdrop` 1110 | during the sail, over the sliding moored ship | shipDX = how far the ship has slid (780 px out in the first 30%, a new one in during the last 30%) | nothing |
| `EXT.arrive.pick(info)` | `arrive` 278 (from `spawnWave` for every enemy of a new wave, not the first wave) | wave spawn | `{ id, slotX (stage), feetY, h (px), tier, index, wave, sea, shipRail: { x:1120, y:326±2, x0:572, x1:1270, bob } }` | null or `{ ms (100-4000), kind, at(t01) -> {x, y (feet, stage px), rot, pose:'idle'|'hurt'|'walk', sx, sy}, extra(ctx, t01) }` |
| `EXT.death.pick(info)` | `extDeath` 339 (from `killFoe` for regulars/elites; also card kills when the clip's figures are drawn by the slice) | a kill | `{ id, x (stage), feetY, h, facing: -1, tier, cause: 'last'|'overkill'|'crit'|'plain', dmg, hpMax, body(ctx, x, feetY, o), now: S.g }` | null or `{ ms (clamped 100-3000), slow?: {k, ms}, key, name, draw(ctx, tMs, info) }` |
| `EXT.death.make(key, info)` | `extDeath` when `S.forceDeath` (test) | `SLICE.test.death(n)` | as pick | same |
| `EXT.death.list` | `SLICE.test.death(n)` | test | | array of `{key, name, cause, ms, parts}` |
| `EXT.cast2` (array) + `.install()` + `.fx.block(ctx, x, feetY, t01, facing, k)` | `cast2Install` 328 at start; `drawFoe` 1219 | start; 200 ms after a block | | |

- `worldS()` (1129) = `{ wave, sea, phase: 'wave'|'boss'|'sail'|'defeat', wavesToBoss, bossStage (1-3 or 0), foes: [{ x, feetY, alive, tier, id }], ours: [{ x, feetY, alive, id:'captain' }, { ...wren }, { ...sorrel }] }` in stage px. Computed once per frame into `S.ws` (only when a world module exists).
- Arrival drawing (`drawArrive` 286): transform `(1,0,0,1, OX-OX0, OY-OY0)` (stage px + shake); `extra(V, u)` first (behind), then the body via `bodyFn(f)(V, p.x, p.y, { pose, rot, sx, sy })`. During `ms` he cannot be hit or act (`st 'arrive'`, `inReach` excludes him; `canFire` waits). At the end `arriveStep` puts him idle at `at(1).x` (walks the rest if not on his spot). `holdAt('arrive')` for strips.
- `bodyFn(f)` (332) = `body(ctx, x, feetY, o)`: draws HIS sprite at any place: `o = { pose: 'idle'|'hurt'|'walk', rot (radians around the feet), sx, sy, alpha, tint (fill colour), clip: [x0,y0,x1,y1] fractions of his body box }`.
- Rare death drawing (`drawXDeaths` 347): one layer after all enemies, clipped to the fight band (y 92-516), transform with shake, `draw(V, ageMs, info)`; the plain body is not drawn while it plays (`drawFoe` returns early on `f.dead.ext`); the clip's own figure is hidden too (`visible` wrapper 888). A `slow` slows the WORLD (so the death itself slows too). Coins are paid at the end of the death (`goldNum(..., xd.o.ms)`).

### 5.3 The modules

#### deaths.js (lane B, 287 lines) -> `EXT.death`
- API: `list`, `pick(info)`, `make(key, info)`, `reset()`.
- Eight deaths (line 257): `cut` CLEAN CUT (crit, 800 ms), `shatter` FROST SHATTER (crit, 820), `pin` PINNED (crit, 760), `launch` OVER THE RAIL (overkill, 900), `punt` PUNTED (overkill, 900), `last` THE LAST ONE (last, 900, slow k 0.3 for 350 ms), `bones` BONE PILE (plain, 850), `balloon` BALLOON (plain, 880).
- Odds: crit 50%, overkill 70%, last 100%, plain 3%; never a boss; never two starts within 2500 ms (`info.now` world ms); not the same key twice in a row. `causeOf` in slice: last = no enemy left; overkill = blow >= 2x remaining HP and >= 25% max; crit; plain.
- Internals: on its first frame each death takes snapshots through `info.body` (idle, hurt, a white silhouette) on a 400x360 canvas with the feet at (200, 330), measures the body box, then cuts/moves those pixels; at most 24 particles; everything inside y 92-516. Rail target `{1120, 330}`.
- NOTES says (weak): the "hat" is the top 20% of the body box; balloon reads "shrinks and flies off"; punt's off-screen is y 92; pieces draw over neighbours; strips stop at 750 ms. Wiring: done by lane A (line 317 fix at 15:00:37 makes it visible).

#### world.js (lane C, 257 lines) -> `EXT.world`, `EXT.arrive`
- Exports: `EXT.world = { back, deck, front, event, sail, sailOver, _W (state), _pal }`, `EXT.arrive = { pick }`.
- `back`: sea swell lines, the moored ship's hull colour per sea (multiply), the sea's look `applyTint` (a `color` blend then `multiply`, alpha <= 0.6) over y 0-398, dusk-to-night by wave (`night = 0.35 * waveInSea/4`, eased 1.4 s), an emblem on the far sail at (1084, 188), 4 lanterns `LANT` that come on one per wave, a 5-head crowd on the far rail `CROWD` that cheers on our hurt and slumps on a kill, a gull flock. RESTRAINT: at most one background animation starts per 4 s (`GAP 4000`, `gate()`); every alpha passes `A()` (max recorded in `_W.stats.maxAlpha`).
- Palettes per sea `PAL` (cycling): 1 dusk violet (no tint), 2 storm green-grey, 3 ember red. NOTE: the sea tint is a stopgap; never present it as "sea 2" (HANDOVER).
- `deck`: marks that stay one wave: scorch (from `blast`, `slam`, `boss_contact` slam) and a dropped hat or blade every 3rd kill.
- `front`: draws nothing (keeps the fight band clear).
- `sail(ctx, u, from, to)`: 3000 ms full-frame scene (sky gradient, clouds, islands, sea lines scrolling, `drawShip` a redrawn ship), `sailOver`: the new sea's look over the incoming ship.
- `arrive.pick`: kinds `['rope','plank','jump']` by `(index + wave) % 3`, base ms rope 700 / plank 800 / jump 600, staggered 180 ms per index. Rope: a pendulum from a pivot on the yard at y 150 to his slot; plank: a plank tips down from the rail, he walks it; jump: crouch on the rail, a forward roll through the air (apex y 262), land squash. Dust rings on landing.
- NOTES says (weak): tested on the stand-in page only; slice.js's own gull also flies (slice turns its gull off when a world module exists: `drawBackdrop` 1097); waiting enemies stand stacked on the rail up to 540 ms; the rope reads fast; the tint covers our sail and mast; marks small and faint; the sail's ship is redrawn, not slice.js's bitmap.

#### cast2.js (lane E) -> `EXT.cast2`: see 2.6. Wired (behaviours block, speed, hp, hits, fuse, empty hand). NOTES says: fuse spark 1 px; bomb small; bomber's raised arm covers part of his face, stiff idle; the throw shows the rig's swing arc; the shield is pulled back at the tell; the Shieldman overlaps the Hatch Bearer's idea; the runner reads young.

#### cast3.js (lane F) -> `EXT.cast3`: see 2.6. NOT loaded by index.html, NOT wired. Needs: a script tag; `cast2Install` to read `EXT.cast3` too; REACH drawn with `fx.harpoon(ctx, x0, y0, x1, y1, t01)` (stage px, out 35% / stay 10% / back 55%) instead of the generic chain, tell 600; LOB with `fx.net(...)` (apex 110 px) and a SLOW on the target (`slow {k 0.6, ms 1500}`: slice must slow that fighter's actions, `fx.slowMark` on him); the drummer: no attack (`enemyStart` must skip `noAttack`), `fx.drumPose(S.g)` picks which hidden variant to draw (`c3_drum_up/_mid/_hit`) plus `sy`, `fx.drumRing` every 600 ms beat, aura x1.25 damage for his allies (multiply `f.dmg`/intent while he lives), hp 0.8. Sea-2 only. NOTES says (weak): drummer's sticks hide behind the drum, tell close to idle; net bundle looks like a basket; harpoon covers his face at rest, looks short in the tell; harpooner and Gill Raider both long-pole.

#### crewlife.js (lane G, 240 lines) -> `EXT.crewlife`. NOT loaded, NOT wired.
- API (header lines 4-17 and 187-239): `pose(who, tMs, s) -> null | { pose (anim or null = keep slice's), tick, dx, dy (stage px), rot (rad, around 28 art px above the feet), flip, nw, bob, sy, extra(ctx, x, feetY), back(ctx, x, feetY) }` for `who = 'captain'|'wren'|'sorrel'`; `s` = worldS plus `capHp` (0..1), `bossMove`, `band`. `event(name, d)`: 'cleared' starts ONE between-wave idle (captain, Wren, Sorrel in rotation, 150 ms after the clear), 'boss_land' (all slide back 8 px and lean 6 deg for 500 ms), 'crewdown' (the captain looks back 300 ms), 'kill' with crit (a fist pump, at most every 6 s), 'boss_move'/'band' (busy until `dur`), 'wave'/'runstart' clear idles. `due(who, tMs, s)`: true when a signature should start (every 20 s of FIGHT time, Wren at 20 s, Sorrel offset 10 s; never during a boss move, a band, the other's signature + 300 ms; Sorrel waits at full HP). `signature(who, tMs, nAlive)`: WREN 'FULL BROADSIDE' 900 ms, `hits` x5 at 140/220/300/380/460 ms, each `{ atMs, target:'each', targetIndex: i % n, mul: 0.6 }` (+ `bossHits`); SORREL 'LAST BOTTLE' 900 ms, `heal: { atMs: 500, pct: 0.18, all: true }`; both with `draw(ctx, tMsSinceStart, info)` where `info = { x, feetY, targets: [{x, y}], boss: {x, y}|null, ours: [{x, feetY}] }`. `clock`, `reset`, `_force`, `_state`, `K` (all timings).
- Wiring still needed (HANDOVER + NOTES): call `pose()` in `drawHero`/`drawCrew` and apply dx/dy/rot/flip/tick; call `pose().back(ctx, x, feetY)` BEFORE the captain sprite and `extra` after; pass `s.capHp`; forward events (or call from `emit`); in `step`, ask `due()` and start `signature()`, apply its hits (damage = basic x mul on `targetIndex`, recoil) and heal; the signature must take the action token. Broadside tracers are weak: HANDOVER asks tracer width 6 px + glow and a 28 px muzzle flash.

#### seas/seas.js (lane H, 385 lines) -> `window.SEAS = [ sea1, A, B, C ]`, `SEAS.TEST`
- Each: `{ key, name, paint(ctx, tMs, s, opt), light, (A) nextFlash(t) }`; paints the FULL 1280x720 backdrop (static art built once at 640x360 art px, blitted x2; moving parts on the full canvas). `s = { ours, foes }` for things attached to fighters; `opt.skyOnly`. Sea 1 = slice.js's `buildBackdrop` copied verbatim. A STORM STRAIT (rain, lightning flashes, swell), B EMBER REEF (volcano light from the right, long shadows), C WRECK FOG (low pale sun, fog, frost).
- Not wired. Waiting for the owner's pick. Wiring = in `drawBackdrop`, when `S.sea >= 2` draw the chosen `SEAS[k].paint(V, S.g, S.ws)` instead of the BD bitmaps (keep the storm, the Warden's `back` layer, `world.back/deck` order) and give `sail()` the new place.
- NOTES says: C weakest for fighter contrast (gunner/wren); A's swell moves only sea, stacks and ship; C's frost reads as grey walls; B's shadows and C's breath use fixed test positions; none judged in a live fight. Numbers: sky hue sea1 298 / A 94 / B 235 / C 174; fighter contrast 31.3 / 57.2 / 67.1 / 33.3.

---

## 6. THE FRAME (DOM over the canvas)

### 6.1 hud.js (245 lines) -> `window.HUD = { ready, el, fit, target(name), rects(), cover(), openFishing (set by hud-extra), extra }`

- `#hud` 1280x720, `pointer-events: none` except controls, `z-index 50`; `HUD.fit()` scales it onto `canvas#fight` wherever the page put it (runs on resize and every 1 s). Plates are 16 px pixel frames generated at load (`frame({line, trim, hi, face, lo, lip})` -> CSS vars `--h-plate, --h-buy, --h-org, --h-blue, --h-purp, --h-red, --h-bossp/1/2, --h-tile, --h-trough, --h-wood ...`), the same recipe as `pages/shared/shell.js`.
- Every control has `data-k` (use `HUD.rects()` to click it in tests). Positions (stage px, from hud.css / hud-extra.css):
  - captain chip `.h-chip` left 8 top 2, 236x64 (face bust 28x28 from `PEOPLE.avatar()`, LV, XP bar); `data-k="captain"` (hud-extra makes it the CUSTOMIZE button). LEVEL UP text.
  - goal sign `.h-goal` left 8 top 66 (NEXT: BEAT THE BOSS / REACH WAVE 10).
  - PAUSE `.x-pause` left 250 top 8, 96x60 (hud-extra).
  - AUTO `.h-auto` left 352 top 8, 98x60 (hud-extra.css overrides hud.css's 320/128) -> `SLICE.setAuto(!auto)`; shows MANUAL.
  - centre plate `.h-plate` left 456 top 4, 368x74: SEA n, WAVE n, BEST n, BOSS IN n + pips; in the boss fight: boss name, STAGE I-III, one thick bar per stage (red / orange / violet frames), skull pips; BREAK. A stage falling shatters into 16 bits inside `.h-clip` (y 0-84 only).
  - speed `.h-spd` left 832 top 8, 104x60 -> `SLICE.setSpeed(1|2)`.
  - SETTINGS `.x-gear` left 944 top 8, 116x60 (hud-extra).
  - coins `.h-coins` left 1068 top 8, 204x60 (spinning coin canvas, count-up; coins fly to it on `coin`; the gold numbers land on it: `coin_land`).
  - MODES `.x-modes` left 556 top 84, 168x30; boss intent row `.x-intent` left 728 top 86, 316x26; DMG/S `.x-stats` left 1072 top 84, 196x28.
  - GAP test control `.h-gap` right 8 top 120 (NEAR / MID / FAR, `data-k gap-near|mid|far`) -> `SLICE.setGap`.
  - ribbon `.h-rib` centred top 94 (y 120 after brief 074 in JS): "WAVE n CLEARED", "BOSS DOWN!"; boss warning `.h-warn` left 344 top 94/120, 592x38 "BOSS: <name>".
  - captain HP `.h-hp` left 8 top 540, 280x92 (CAPTAIN / LAST STAND +50% / SECOND WIND!, bar 280x48 with ghost, "hp / max").
  - crew plates `.x-crew` top 548, left 8 and 151, 137x34 (hud-extra; face, bar, job line "HEAL n s").
  - four cards `.h-card` top 520, left 306 + i*242, 230x118: picture `hud-card-<key>.png`, slot name, word, charge bar, TAP, NEW, QUEUED, seconds; classes `chg1, hot (>=90%), rdy, fin (boss BREAK finisher: gold rim), q, new, man, fire, kill, shake`. Press -> `SLICE.tap(i)`.
  - dock `.h-dock` top 648, 1280x72 wood: tabs at left 8 + i*212 (204x80): HOME, FIGHT (lit), FISHING (opens the fishing layer), REROLLS, TRAIN, MORE (locked: pressing flips the label to the unlock line for 1.2 s).
  - pointing hand `.h-hand` over the first ready card after 6 s of no tap in MANUAL.
- Events it listens to: `coin`, `levelup`, `cleared`, `boss_in`, `boss_dead`, `hurt`, `secondwind`, `pushed`, `card`, `reward`. Every frame it reads `SLICE.state()` and writes only what changed (`set(key, val, fn)`).
- `HUD.target('coins'|'xp'|name)` = the centre of a widget in stage px (slice.js flies gold numbers there). `HUD.cover()` = % of the stage covered by solid widgets.

### 6.2 hud-extra.js (297 lines, loaded after hud.js) -> `HUD.extra = { el, stats(), paused(), setPause(b), closeFishing(), fishOn(), fishFrame() }`
1. MODES button + "CHOOSE A MODE" panel (left 360 top 150, 560x300; dim layer; mode cards 120x190 at left 16 + i*136; only the current mode is lit, the others say LOCKED/SOON; X, outside click, Escape close).
2. PAUSE: `setPause(b)` -> `SLICE.pause(b)` (true freeze), veil over the fight band (y 92-516) with PAUSED, the button says PLAY.
3. Crew plates (see above); bars from `state().crew`; DOWN badge on `crewdown`; reset on `wave`; HEAL countdown.
4. CUSTOMIZE pop-up (click the captain chip; left 20 top 96, 380x300): palette swaps of hair, skin, shirt, scarf on the PREVIEW and the CHIP only (never the fight canvas). It finds each colour family by rendering the captain once with one family changed and diffing pixels (exact masks), then recolours by lightness steps (`learn`, `mapCol`).
6. STATS: DMG/S chip (5-second window of `SLICE.log()` `hit` entries, count-up 200 ms) and the THIS RUN panel (TIME, KILLS, DAMAGE DEALT, TAKEN, BIGGEST HIT, SKILLS USED), reset on `runstart`.
7. FISHING: the approved fishing page `../../../../sea/out/index.html?full=1` in an iframe layer `.x-fish` (z 200, full stage) with a BACK TO FIGHT button (left 228 top 96); the fight is paused while it is open; closing REMOVES the iframe (its sound stops); if its own dock navigates away, the layer closes. Escape closes. `HUD.openFishing`.
8. BOSS INTENT row: `state().boss.next` -> "NEXT: SLAM", the target's bust (or three dots for 'all'), a 200x10 bar filling as `inMs` falls, coloured by stage (`#FF3C6E, #FF9A2E, #B06CFF`), two white flashes in the last 400 ms, a wipe when the move starts.
9. SETTINGS panel (left 700 top 76, 360x330): SOUND (mute speaker, MASTER / MUSIC / EFFECTS sliders), GAME (SCREEN SHAKE, DAMAGE NUMBERS switches), CODES (input, CLAIM -> always "CODE NOT FOUND"). Globals and window events: `window.SLICE_MUTED` (bool) + `slice-mute {muted}`; `window.SLICE_VOL = { master 70, music 50, sfx 80 }` + `slice-volume` on release; `window.SLICE_OPTS = { shake, numbers }` + `slice-opts`. slice.js reads `SLICE_OPTS` through `OPT(k)` every frame. Nothing is stored (visit only).
- Escape closes every panel. Owner rule: NO new button may be invented on this frame (the empty-corner trap; ROLL, LOOT and a separate SOUND button were rejected).

### 6.3 hud-icons.js: `window.HUDICONS = { PAL, INK, ICON }` copied by script from `pages/shared/shell.js` (do not edit by hand): pixel matrices of the dock icons, lock, hand, heart, chev, fight ...

### 6.4 defeat.js (lane I/J, being edited today) -> `window.DEFEAT`
- slice.js side: `defeat()` (742): phase 'defeat', 120 ms stop, world at 20% for 700 ms, tokens/shots/band cleared, enemies lower their weapons (idle), best updated, the run summary `sum = { wave, best, prevBest, newBest, by: { name, kind (CUTLASS/FLINTLOCK/BOMB/CHAIN/THE WARDEN'S ANCHOR), face (dataURL) }, time, enemies, bosses, dealt, big, bigBy, skills, topCard, lv0, xp0, xpMax0, lv, xp, xpMax, coins, crew: [{ id, name, face, fact, downs }] }` -> `emit('defeat', sum)`. The captain falls (knocked back, rotated 90 deg, 6 px bounce, real time) and the canvas desaturates to 35% over 500 ms (render 1346). `SLICE.hopBackIn()` restarts at the first wave of the current sea, full HP, cards at 40%, level/coins/best kept (a PLACEHOLDER rule), `emit('hopback')`, `runstart`.
- defeat.js sequence (real ms from the blow, `T` table): 0-700 red vignette; 700 title DEFEATED slams in (1.7 -> 1.0 in 180 ms, 6 px shake); 900 DOWNED BY plate; 1100 six rows 220 ms apart (WAVE REACHED, ENEMIES DEFEATED, BOSSES DEFEATED, BIGGEST HIT, TOTAL DAMAGE, TIME SURVIVED), each counting 300 ms, a gold BEST stamp; 2650 near-miss line; 2950 THIS RUN vs BEST bars; 3400 HOP BACK IN pulses (AUTO: 5 s ring countdown; MANUAL: waits). A click/key after 600 ms skips to the end; Enter/Space hops. Hooks `DEFEAT.state() / click(where) / skip() / hold(t) / times() / T / rect() / rects()`. Phases: 'seq' | 'count' | 'wait' | 'paused' | 'out'. It also listens to `boss_move` and `heavy` (to know the killer). Key L (slice.js) = TEST DEFEAT (`SLICE.test.lose()`), a hint "L = TEST DEFEAT" is on the stage.

### 6.5 sound.js: SOUND IS STOPPED (owner entry 121): do not work on it or raise it. What is there: Web Audio buses, one-shots on SLICE events, files in `snd/`, reads `SLICE_MUTED/SLICE_VOL` and the `slice-mute`/`slice-volume` events, nothing plays before the first pointer/key, `window.SOUND` = trigger log.

---

## 7. `window.SLICE`: the full API (slice.js 1383-1423)

Fields: `ready` (true after the first spawn), `insets: { top: 92, bottom: 204 }` (the fight band is y 92-516), `knobs` (= KN, live object).

Methods:
- `state()` -> `{ t (s), phase ('fight'|'boss'|'reward'|'sail'|'defeat'|'pushed'), sea, wave, bossIn, best, coins, lv, xp, xpMax, hero: { hp, max, lastStand }, auto, speed, gap, waveMode, cards: [{ slot, name, word, key, charge, ready, finish, queued, isNew }], boss: null | { name, hp, max, segs, seg, breakOpen, next: null | { move, inMs, total, target } }, crew: [{ id, name, hp, max, down }], goal, clip: null | { card } }`.
- `tap(i)` -> 'fired' | 'queued'. `setGap('NEAR'|'MID'|'FAR')`. `setAuto(b)`. `setSpeed(1|2)`. `setWaveMode('together'|'drip')`. `pause(b)` (emits `pause`). `hopBackIn()`. `addCoins(n, x, y)`. `on(name, fn)`. `log()` (copy of the log: `{ t (s), e, v }`, keys: hit, kill, wave, card, band, hurt, crewhurt, gold, goldin, special (levelup, crew_down, last_stand, second_wind, boss_land, stage_n, rage_n, break, punish, defeat, hopback, sail, test_lose, captain_finisher, gap_X ...), fb (dodge, counter, fincut, crit, heal, strike, intent_shatter), mainS/mainE (token), overlap, atk, bmove, land, ring, payoff, wavemin, bossmin, bosslen, boss_in, boss_dead, reward, coins, block, heavy, guard, guardgo, arrive, xdeath, ext_off, clipcheck, defeat). `secondsLeft(i)`.

Events (`emit(name, payload)`; also forwarded to `EXT.world.event`):

| event | payload | when |
|---|---|---|
| `wave` | `{ n }` | a wave spawns |
| `runstart` | `{ t }` | first wave / hop back |
| `boss_in` | `{ name }` | boss wave |
| `boss_land` | `{}` | Warden lands (700 ms) |
| `boss_move` | `{ move, contacts: [ms], dur }` | a boss move starts |
| `boss_contact` | `{ move, i }` | each boss contact |
| `boss_stage` | `{ stage }` | stage change roar |
| `boss_break` | `{ seg }` | BREAK opens |
| `boss_death` | `{ kind: 'death'|'death2' }` | boss dies |
| `boss_dead` | `{}` | same moment |
| `slam` | `{ x, y: 500 }` | slam ring reaches the captain |
| `thunder` | `{ near }` | lightning (near = a strike, weather only) |
| `hit` | `{ amount, by ('captain'|'crew'|mate id|'card:<key>'|'card:finisher'), target (id), crit }` | we damage an enemy |
| `block` | `{ id, by, x }` | Shieldman blocks |
| `kill` | `{ id, x, y, finisher, cause, rare }` (boss: `{ x, y, finisher: true }`) | an enemy dies |
| `coin` | `{ n, x, y }` | coins burst at a stage point (HUD flies them) |
| `coin_land` | `{ n, x, y }` | a gold kill number reaches the counter (coins added) |
| `levelup` | `{ lv }` | |
| `cleared` | `{ n }` | wave cleared (also after the boss) |
| `reward` | `{ coins, xp }` | boss reward |
| `sail` | `{ from, to, ms }` | the sail starts (world.js only) |
| `hurt` | `{ dmg, amount, by, target ('captain'|mate id) }` | we take damage |
| `heavy` | `{ by, amount, share }` | a heavy blow lands |
| `guard` | `{ id, amount }` | a mate took the blow |
| `blast` | `{ x, y, by }` | a lob lands |
| `crewdown` / `crewup` | `{ id }` | |
| `laststand` | none | both mates down |
| `secondwind` | none | |
| `heal` | `{ amount, from, to: 'captain' }` | Sorrel's heal |
| `crew_shot` | `{ id, range }` | |
| `card` | `{ i, form: 'hit'|'kill' }` | a card fires |
| `queued` | `{ i, ready }` | a tap is queued |
| `band` | `{ short, dur, ult?, key }` | the skill band starts |
| `defeat` | the run summary (6.4) | captain at 0 HP |
| `hopback` | `{ wave }` | restart |
| `pushed` | none | old phase (test only) |
| `pause` | `{ on }` | |

`SLICE.test.*` (all for scripts; none is a game feature):
`hurt(n)`, `secondwind()`, `pushed()`, `coins(n)`, `fast(k)` (time multiplier), `boss()` -> `{st, move, seg, brk, hp}`, `crew()`, `clipInfo()`, `jump(w)` (go to wave w), `effects()` (feel/number/intent counters and live numbers), `death(n)` (kill the front enemy with rare death n 1-8; returns its key), `extErrors()`, `lineup(ids)` (a still of these types on their spots), `errors()`, `gap()` (measured gap), `counts()`, `gapNow(n)` (a preset at once), `hold(b)`, `held()`, `holdOn(k)` (freeze the moment k starts: 'MELEE','GUN','LOB','REACH','captain','crewGUN','crewLOB','heavy','heavyhit','counter','guard','fincut','shatter','band','arrive','sail','B:swing'/'B:throw'/'B:reach'/'B:slam'/'B:death'), `adv(ms)` (step the frozen game by exactly ms in ~16.7 ms sub-steps, then render; returns S.g), `rest()`, `calm()` (clear in-flight shots, sparks and numbers for a clean picture), `cardBoss(i)`, `bossIdle(seg)`, `land()`, `rage()`, `holdEvery(on)` (freeze at every boss stage/card), `heldWhy()`, `busyNow()`, `lose()` (the next hit kills: shows DEFEAT), `run()`, `phase()`, `bossNext(mv)` (force the Warden's next move), `warden()`, `bossRest()`, `atkState()`, `stats()` -> `{ minFight, minBoss, fps, frameMax }`, `resetStats()`, `foes()`.

Keys: `1`/`2`/`3` = gap NEAR/MID/FAR (slice.js 1442); `L` = test defeat; `Escape` closes HUD panels / fishing; `Enter`/`Space` hop back in on the defeat panel. Query `?boss=1` = straight to the boss with level 2, every boss fight at full HP, next fight = next boss.

---

## 8. HOW TO CHECK AND SHOOT

### 8.1 Running anything
From `/home/user/Ny mappe` with the preview server up (`cd "/home/user/Ny mappe/docs/redesign/v3" && nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &`). Playwright is `require('playwright')` (chromium), always `viewport 1280x720, deviceScaleFactor 1`. Desk only. Each run script collects `pageerror`, console errors, failed requests and HTTP >= 400 and prints the numbers; most write a `.json` beside them.

### 8.2 The run scripts (all in slice2/ unless noted)
- `run2.js` (517 lines): default mode: waits for wave 2 at rest -> `r2-rest.png`, the three gaps -> `r2-gaps.png`, motion strips `r2-strip-captain/dash/gun/reach/lob.png` (16 frames, 75 ms), the boss at rest `r2-boss.png`, AUTO to 70 s, then 20 s of real clicks on cards/AUTO/speed through `HUD.rects()`, prints log counts and errors -> `run2.json`. Modes (`node run2.js <mode>`): `boss` (`?boss=1`: Warden checks, land distances, moves), `bosssheet` (stage-change contact sheet), `defeat`, `effects` (brief 078 counters, `e1-*`, `e2-*` strips), `wire` (brief 080 wiring pictures `x-*`), `lanea` (lane A strips `a-strip-*`), `danger [N] [speed]` (N runs in parallel batches of 5, lowest HP per wave), `pace`. Each writes `run2-<mode>.json`.
- `run-deaths.js` (deaths-demo.html: all 8 deaths, lengths 500-900, pixels inside y 92-516, <= 24 particles, odds, the 2500 ms gap; `d-strip-1..8.png`, `d-sheet.png`).
- `run-world.js` (world-demo.html?manual=1 driven by `DEMO.runTo`: `w-strip-arrive(-b)`, `w-strip-sail`, `w-night`, `w-marks`, `w-seas`, background starts/gaps, max alpha).
- `run-cast2.js` / `run-cast3.js` (lineups `c-lineup.png`, `c3-lineup.png`, strips idle -> tell -> attack 640x360 crops tiled 4x4).
- `run-crewlife.js` (keys live, signature cadence over 75 s, brightness of extras; `g-strip-*`).
- `run-defeat2.js` (three pages: lose at wave 3/4, in the boss fight, held strip, skip check; `df-*.png`).
- `run-frame.js` (every HUD click must change DOM within 100 ms; `f3-*`, `f4-*`). `run-fish.js` (fishing layer open/close x3, its errors, sound off). `run-sound.js` (stopped topic). `seas/run-seas.js` (sea pictures, contrast, hue).
- `sheet2.py OUT.png SKIP:STEP|gaps FRAME.png ...` tiles fight-band frames (1280x424, cropped x 100-1180) 8 per row with "+N ms" labels.

### 8.3 The frame-strip pattern (exact game time)

```js
// freeze the game at the START of a move, then step exactly 50 ms between screenshots
await ev(() => SLICE.setAuto(false));                     // no card clip may cut in
await ev(k => SLICE.test.holdOn(k), 'MELEE');             // or 'GUN','LOB','REACH','captain','B:slam','arrive','band',...
await p.waitForFunction(() => SLICE.test.held(), null, { timeout: 25000, polling: 20 });
for (let i = 0; i < 16; i++) {
  await p.screenshot({ path: `f${i}.png`, clip: { x: 0, y: 92, width: 1280, height: 424 } });   // or a 640x360 crop, scaled 2x later
  await ev(ms => SLICE.test.adv(ms), 50);                 // world time +50 ms, rendered
}
await ev(() => { SLICE.test.hold(false); SLICE.setAuto(true); });
```
`S.held` stops `frame()` from stepping (render still runs every rAF). When the held move starts, `holdOn` also sets `S.solo` to its actor, so during `adv()` only that actor starts a move (`enemyStart`, `heroStart` and `crewShot` check `S.solo`); `SLICE.test.hold(false)` clears `S.solo`. Demo pages expose their own clocks (world-demo `DEMO.runTo(ms)`, deaths-demo, cast demos) so their strips are exact too. Deliver strips as 16 frames at 50 ms in ONE PNG, 640x360 or larger per frame; then LOOK at them with the Read tool before reporting.

### 8.4 Reading numbers out of the page
`SLICE.state()`, `SLICE.log()` (filter by `e`), `SLICE.test.effects()`, `.stats()` (fps, longest frame), `.foes()`, `.atkState()`, `.land()` (boss crown-to-target distances), `.extErrors()`, `.errors()`, `WARDEN.errors()`, `EXT.world._W.stats` (starts, max alpha, events), `HUD.rects()`, `HUD.cover()`, `HUD.extra.stats()`, `DEFEAT.state()/times()/rects()`, `PEOPLE.errors`. Luminance contrast of a fighter vs the backdrop is measured on screenshots in Python (PIL): mean luminance of the fighter's pixels minus the backdrop under them (seas/run-seas.js does it).

### 8.5 Publishing: `tools/wb/crawl3.js` line by line (11 lines)
Usage: `node tools/wb/crawl3.js <BASE url> <OUT dir> <page path>`.
1. Requires playwright, fs, path.
2. `BASE = argv[2]` (e.g. `http://127.0.0.1:8765/`), `OUT = argv[3]` (the build folder, `<scratchpad>/wb`), `ROOT = /home/user/Ny mappe/docs/redesign/v3` (where 8765 serves from).
3. Launches chromium, one page 1280x720, `seen` = set of requested paths, `errs` = list.
4. Every request that starts with BASE is recorded as a path relative to BASE (query and hash cut, URL-decoded).
5. Page errors, failed requests and HTTP >= 400 go into `errs`.
6. Opens `BASE + argv[4]` and WAITS 55 s (the fight plays: waves, cards, the boss, so lazily loaded files are requested too).
7. Reads `SLICE.state()` (from the first iframe if the page is the wrapper, else the window): `{t, wave, phase}`.
8. Screenshot to `OUT/../wb-slice2.png`; closes the browser.
9. ONLY when BASE is the 8765 server: for every seen path, the source file under ROOT is copied to `OUT/<path>` (folders made); MISSING is printed for absent ones; a file counts as NEW when it did not exist in OUT or its bytes differ. New files go into `out`.
10. Prints `state {...} seen N errs [first 5] count`; if anything is new, writes `OUT/../wb-new.json` = the new files plus `index.html` as `[{ as: <path>, path: OUT/<path> }]` (exactly the `files` list `mcp__claude-artifacts__publish_files` takes); prints `new N`.
Run it twice: against 8765 with `fxkit/pages/fight/lab/slice2/index.html` (copies), then against the copy server 8767 with `index.html` (the wrapper; it must print `errs [] 0`: proves the copy is complete). Then publish with `slug`, the LATEST `base_version`, `files` from wb-new.json (patch mode). The wrapper (`tools/wb/wrapper-index.html`, copy of the artifact's `index.html`): a tab bar `P = [[label, path], ...]` (FIGHT PAGE 2, NEW BOSS SAMPLE, SOUND SHEET, PICK EFFECTS) and one 1280x720 iframe scaled to fit.

---

## 9. COOKBOOK: how to add X (file + function to touch)

- A NEW ENEMY TYPE: a new module `castN.js` (recipe + install + `EXT.castN` + optional `fx`), demo page + run script + NOTES (copy cast2's trio). Wiring by the slice.js owner: script tag before slice.js; `cast2Install` (328) to read every cast list; behaviours in `foeStart` (369) / `foeUpdate` (383) / `dmgFoe` (302) / `drawFoe` (1205) / `drawAims` (1171); wave mix in `spawnWave` (266). Full example in 2.7. Owner wants WILD enemies with cool weapons and skills, built from existing parts + one new prop each.
- A NEW RARE DEATH: deaths.js (lane B's file): add a draw function `dX(ctx, t, info, st)` (use `prep`, `put`, snapshots, at most 24 particles, inside y 92-516, 500-900 ms) and a row in `DEF` (257) with `cause` and `ms` (+`slow`); `pick` odds in `P` (line 13). Check with `run-deaths.js` and `SLICE.test.death(n)` in the real page. Nothing in slice.js changes.
- A NEW ARRIVAL: world.js `pick` (214): add a kind to `KINDS`/`BASEMS` and a branch that returns `{ ms, kind, at(t01), extra(ctx, t01) }` (stage px, the body is drawn by slice via `at`). Check with run-world.js. No slice change.
- A NEW BACKDROP / PLACE and wiring it to the sail: paint it like seas.js (static 640x360 art canvases built once and blitted x2, moving parts on the full canvas, landmarks: horizon y 310, enemy gunwale ~(1120, 330), our rail y 398-440, feet y 500, fight band y 92-516 must keep fighters the highest-contrast things). Wiring (slice.js owner): `drawBackdrop` (1091) chooses per `S.sea` (keep the storm overlays, `drawWarden(bf,'back')` before the deck, `world.back` and `world.deck` order, gull, lanterns); `EXT.world.sail(ctx, u, from, to)` paints the crossing (world.js `sail` 177) and must end on the new place; the incoming ship = `shipDX` slide in `drawBackdrop` 1103. Owner must pick the place first (seas sheet).
- A NEW SKILL CARD: the clip must exist in the swarm library (`DJ.DEFS`, e.g. `s1/<id>S`); add a row to `CARD` (51) with `range, name, word, clip, spread (single|cleave|splash|pierce|chain|all), pct, power, sec, fx (the clip's enemy spot art x: 142/162/166; check with SPLIT.analyze(key))`, a colour in `BANDCOL` (1350), a picture `hud-card-<key>.png` (hud.js `PIC` map + preload list), and put it in `cards` (96) or swap at run time. Check `SPLIT.analyze(key).asHit`, then a strip with `holdOn('band')`.
- A NEW BOSS MOVE: warden.js: `M.<move> = { dur, name, keys, shakes, dust, cracks, anchor }`, a `contactsOf` entry, `kOf` regex if it should speed up in stage 3; slice.js: `KN.wLists` (where it appears), `KN.bossMin`, `bossMove` (552: targets + damage closures, one per contact, in contact order), `aimObj` (544), `bossIntent` (443), the name map in `state()` (1378), `marks()` if it needs a ground warning. Test with `SLICE.test.bossNext('<move>')` + `holdOn('B:<move>')` on `?boss=1`.
- A NEW HUD BUTTON: DO NOT invent one. The owner rejected every invented control (the empty-corner trap). Only add a control he asked for; then put it in hud-extra.js style (`mk`, `press`, `data-k`, a 16 px frame var, a position that does not overlap `HUD.rects()`), and add it to run-frame.js's click list.
- A NEW TAB IN THE WORKBENCH WRAPPER: add `['LABEL', 'fxkit/pages/fight/lab/<page>.html']` to `P` in `tools/wb/wrapper-index.html` and in `<scratchpad>/wb/index.html`, run crawl3 on the new page against 8765 (copies its files), then on 8767 with `index.html`, then publish the new files + `index.html`. Keep publishes small (cost lesson in HANDOVER 3).

---

## 10. Things I could not verify

- Nothing was run (brief: read code only). All behaviour above is from reading the source at the times given in section 0.
- Lane A was editing slice.js while this was written; any wiring of cast3/crewlife/seas that appears after 15:00:37 UTC is not described here.
- defeat.js/defeat.css were being reworked (lanes I/J): the sequence timings in 6.4 are from the 14:53 version's header.
- SPLIT internals (parts/p6-splitter/kit.js, 285 lines) and the swarm kits' painters are described only at the API level used by slice.js.
- The m1 cast's own entrance/death verbs (M1CAST.FAM: rope, rail, crate, leap; overboard, wash away, burst, flop) are data only; the fight uses its own walk-in, EXT.arrive and EXT.death instead.
