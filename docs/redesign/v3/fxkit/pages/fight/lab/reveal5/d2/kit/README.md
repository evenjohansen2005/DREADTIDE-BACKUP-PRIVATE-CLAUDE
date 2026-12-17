# REVEALKIT (D2 THE BOLD): the modules and their APIs
One JS file per module; each hangs itself on `window.RK`. Load order: util, words, timeline, cam, art, zone, impact, fx, counter, seals, actors, cutin, transitions, weapon (see ../reveal.html). Every film made with it is a BEAT SHEET (data) and every frame is a pure function of (sheet, ms), so `seek(ms)` is exact and films can be dumped frame by frame.

## The shot model (one pixel size per shot)
The scene is built on a 1280x720 canvas at 2 screen px per art px (the artists' 640x360 world layers drawn at 2x; chests, the captain, seals at 2x). The CAMERA picks the shot: z = 2 is the base shot (everything shows at 4 px), z = 3 the EPIC punch-in (6 px), z = 1.5 the wide shots (KRAKEN'S delivery, the MYTHICAL print, the standing sea: 3 px). Zoom changes only at beats that sit under an impact frame, a flash or a cut. The temper and the end card are their own 4 px shots.

## util.js: RK.U, RK.TIERS, RK.woodOf
- `U.clamp/lerp/eo/ei/eio/eb/sm/bounce/step3/snap`, `U.hash(a,b)` (seeded, deterministic), `U.rng(seed)`, colour `U.rgba/mix`.
- Pixel drawing on a 2-px grid: `U.prect(g,x,y,w,h,col,k)`, `U.pdisc(g,cx,cy,r,col,k,sy)`, `U.pring(...)`, `U.pline/ppath(...)`, `U.wedge(g,cx,cy,a,halfW,r0,r1,col)`.
- `U.canvas(name,w,h)`: the canvas POOL (named, reused every frame). `U.bake(w,h,fn)`: one-off sprites at load. `U.sil(img,col,key)`: cached one-colour silhouettes.
- `RK.TIERS[i] = {n, c, d, l}`: the fixed rarity colours. `RK.woodOf(img,key)`: a 3-colour woodblock copy (baked once).

## words.js: RK.WORDS
- `text(g, str, F, style, x, y, {k, align, sx, sy, a, per(i,n)->{dx,dy,a,hide,fillCol}, shine, white})`: crisp pixel text, rasterised glyph by glyph at art size (cached), so rollups never read back pixels.
- `stamp(g, tier, age, x, y, {F, k, out})`: the seven tier stamps (fade, squash pop, ring drop, crackle, slam + shine, shake + crack + chips; CALAMITY is built by waves in reveal.js `calWord`).
- `roll(from, to, u)`: an accelerating count-up. `fmt(n)`. `sticker(g, str, x, y, age, col)`. `ST` styles (`ST.tier(i)`).

## timeline.js: RK.TL (beat sheets and the rules)
- `B = TL.builder()`: `B.now`, `B.at(ms)`, `B.wait(ms)`, `B.add(k, a, dt, d, p)`, `B.mark(name)`, `B.sheet()`.
- `S = sheet`: `S.of(k)`, `S.active(k,t)`, `S.last(k,t,a)`, `S.next(k,t,a)`, `S.wt(t)` (the world holds its pose inside a hit-stop), `S.frozen(t)` (input freeze), `S.flashes()`, `S.guard()` (the FLASH GUARD: max 3 big flips in any 1,000 ms; extras become outline flashes), `S.check()` (strain symmetry by key, omen promises kept, flash guard), `S.marks.end` (skip lands here and holds).

## cam.js: RK.CAM
Beats `k:'cam'`: `zoom {z,cx,cy}` (whole steps), `push {to}` (parallax dolly), `tilt {deg}`, `shake {amp, dir, hz}` (33 ms steps, 2-px grid; size = meaning), `lb {h, slam}` (letterbox thin/thick/closed). `state(S,t)`, `apply(g, scene, st)`, `bars(g, st)`.

## art.js: RK.ART (one loader per art group)
`load()`, `deck` (the deck layers), `chest(type, tier)` -> `{img, lid, box, seam, top, bot, w, h}` (round 2 ladders per chest TYPE with type marks), `chestOpen7(type)`, `has(group,name)`, `frame(group,name,i)` -> `{img,sx,sy,w,h,ax,ay,n}` from the artists' manifests (busts, seals, creatures, world), `status()`, `TYPES` (seal counts, seal quality, luck per type).

## zone.js: RK.ZONE (palette worlds, 3 hard steps)
Beats `k:'zone'`: `set {z}` (dusk, golden, dawn, storm, blood, abyss, vortex), `rise {h:0..3}` (the sea wall heights), `moon {size: 48|72|104}`, `bolt {x, seed}`, `tilt {on}` (the artist's pre-tilted world), `vsink` (the standing sea lies down), `calm`. `sky(g,S,t)`, `wall(g,S,t)`, `deck(g,S,t)`, `state(S,t)`, `art(g,name,i,x,y)`. The woodblock medium is a beat `k:'medium', a:'wood'`.

## impact.js: RK.IMPACT
Beats `k:'imp'`: `two {a, b, frames, rev, lines, big}` (two-tone frames, never full-screen white), `black {big}` (the 6-frame BLACK FLASH, dark on average), `outline {col}` (white OUTLINE only, then the sprite redrawn). `draw(g,S,t,sils)`; `speed(g,cx,cy,col,seed,n,r0)`.

## fx.js: RK.FX (pure functions of age: nothing to allocate per frame)
Beats `k:'fx'`: burst, ring, rays (grow: the match-cut), pillar, runes, arcs, speed, motes, coins, dust, splash, sunburst, veins. `p.screen=1` draws after the camera; `p.q=1` animates on the escalation clock.

## counter.js: RK.COUNTER (the LUCK counter as a character)
Beats `k:'cnt'`: enter, `pop {v, cause}` (squash, leap 24-64 px, shake, an HONEST count-up from the old value to the new, clover sparks, land), small, big, cheer, `stream` (the luck stream into the chest), fire, strain (real number only: shake, cracks), shatter, gone, ret (teal, cracked, spilling digits), drain. `draw(g,S,t,{target,tq})`, `stream(g,S,t,from,to,tq)`, `level(v)`.

## seals.js: RK.SEALS
Beats `k:'seal'`: `wait {i}` (NEXT glow + the tap hand), `strain {i, key}` (identical whatever the outcome), `snap {i, from, to, dbl}` (the RESOLVE frame), `allfall`. `draw(g,S,t,{x,y,w,h,s,n,q})`. Uses the artists' seals (4 qualities, crack/snap/double, chains, pieces) or a placeholder.

## actors.js: RK.ACTORS (enter, act, exit: nothing there at all times)
Beats `k:'act'`: `shoal {kind: normal|gold|red|whale|flee, dir}`, `shadow`, `eye {col: gold|red|wood, x, y, wink}`, `arms {wood, xl, xr, yb}`, `deliver` (the KRAKEN'S arm, coil pose), `spout {x}`, `gulls`. `draw(g,S,t,layer)` with layers sea / eye / arms / front; `deliverTip(S,t)`.

## cutin.js: RK.CUTIN
Beats `k:'cut'`: `panel {who, expr: grin|wow|joy|terror|det, light: null|goldlow|redhigh, from, box, tilt, shake, wood, n}`: the artists' busts in their masked panels (fill, speed lines, bust, border). `BOX.one / BOX.page3`.

## transitions.js: RK.TRANS
`shatterOut(g, frozen, a, seed, cx, cy)` (freeze, grey, glass cracks from a point, shards fall holding the frozen world), `openIn(g, a, style, next)` (one teal pixel, the sea line, then `shatter` (the black itself cracks and falls away) or `eyelid`), `blackout(g, frozen, a)` (the slot machines' puchun).

## weapon.js: RK.WEAPON
`init()`, `cap(g, anim, tick, fx, fy, {k, sil})`, `hold(g, id, anim, tick, fx, fy, {k, ang, aura, behind, sil})`, `at(g, id, cx, cy, ang, len, {k, sil, aura})`, `tplan(tier, gi, slow)` + `temper(g, P, a, {id})` (grade v5 THE TEMPER), `power(tier, gi)`, `oneIn(tier, gi)` (the END trophy: chain-sim rarity per chest x the grade's odds), `name(id)`, `WPN` (a weapon per tier).

## Reuse for later films
A boss entrance or a fishing jackpot is a new plan file: write beats with these modules (an arrival verb, a counter pop, a zone switch, a cut-in, an impact, a transition) and draw the new subject in place of the chest.
