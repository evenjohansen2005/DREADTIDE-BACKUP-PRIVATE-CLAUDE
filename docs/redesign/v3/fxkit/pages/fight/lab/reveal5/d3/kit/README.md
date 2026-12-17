# REVEALKIT (d3, THE HAND): the module APIs

One file per module. Every draw is a pure function of (plan, t): no per-frame state, no per-frame allocation, so `seek(ms)` is exact and films are reproducible. Load order: util, timeline, cam, impact, words, counter, fx, art, actors, seals, zone, transitions, cutin, afterglow. All modules hang off `window.RK`.

Scales: the world is a 640x360 canvas shown at 2 screen px per world px (the shared art's 1 art px = 1 world px); the chests are drawn at 2 world px per chest art px (4 screen px); the screen layer (words, counter, cut-ins, temper, end card) is 1280x720 on a 4 px grid.

## util.js (RK.U, RK.P, RK.TIERS)
- `U.clamp, lerp, eo, ei, eio, sm, back, bounce, hash(a,b) (0..1), rng(seed), rgba(hex,a), mix(h1,h2,u), fmt(n), step(u,n)` (hard steps instead of fades).
- `P.rect, px, disc(g,x,y,r,c,q,sy), ring(g,x,y,r,th,sy,c,q), line, path, rays(g,x,y,n,len,hw,cols,a,rot,r0,jit), sil(img,col) (cached), outline(img,col,o) (cached), canvas(w,h)`.
- `RK.TIERS[0..6] = { n, c, d, l }` (the fixed rarity colours; CALAMITY = navy/teal/foam).

## timeline.js (RK.TL): beat sheets as DATA
- `B = RK.TL.builder()`; `B.add(m, a, d, p, { at, keep, after, off, id })`, `B.gap(ms)`, `B.at(t)`, `B.now()`, `B.mark(name)`, `B.done() -> plan`.
- `plan.on(t, m, a) -> [{ b, age, u }]`, `plan.last(t, m, a)`, `plan.all(m, a)`, `plan.get(id)`, `plan.frozen(t)` (input-freeze windows), `plan.dur`, `plan.marks`.
- `plan.check()`: THE RATCHET (every omen with `p.promise` is followed by a `tier.step` reaching it), SYMMETRY (no `seal.charge` beat may carry `to/delta/climb/outcome`), FALSE ENDING (a `chest.jolt` only between two real climbs).
- Taps: a `seal.wait` beat has `p.auto`; the page rebuilds the plan with `waits[id] = real ms` when the player taps.

## cam.js (RK.CAM)
- Beats `cam.zoom {S, fx, fy}` (whole-step scale 2/3/4, instant: put it under an impact), `cam.pan {fx, fy}`, `cam.shake {amp, dx, dy, hz}` (direction and size = meaning), `cam.tilt {deg}` (nearest re-raster at art resolution; replaced by the artists' pre-drawn RotSprite tilt when it is there), `cam.bars {to}` (0.06 / 0.08 / 0.12 / 0.5 = eyelids shut), `cam.hitstop` (world clock pauses).
- `state(plan,t)`, `worldTime(plan,t)`, `blit(ctx, world, st)`, `bars(ctx, st)`, `toScreen(st,x,y)`, `fromScreen`.

## impact.js (RK.IMPACT)
- Beats `impact.frame {A, B, swap}` (two-tone: screen A, subjects solid B; never full-screen white), `impact.rim {col}` (outline flash).
- `PAIRS[tier]`, `active(plan,t)`, `draw(ctx, fr, subjects)`, `rims(plan,t)`, `guard(plan)` (the FLASH GUARD: frame beats beyond 3 in any 1 s; plan.js reports them as problems).

## words.js (RK.WORDS)
- `text(ctx, s, F, style, x, y, align, sx, sy, glint)` crisp pixel text (rasterised once, thresholded, square outline, hard shadow; cached).
- `style(bands, line, o, line2)`, `STY[tier]`, `CAP[tier]` (the word grows 30 -> 156 px cap height up the ladder).
- `stamp(ctx, tier, age, x, y, { scale, out })`: COMMON fades in 4 steps, UNCOMMON squash-pops, RARE drops with a ring echo, EPIC cracks in with purple bolts, LEGENDARY slams from above with a shine sweep, MYTHICAL shakes in and CRACKS (chips fall), CALAMITY is BUILT by two waves crashing in from the sides (foam fronts, hanging spray).
- `roll(target, age, dur) -> { v, land }`, `sticker(ctx, s, col, age, x, y, F)` ("NEW!", "DOUBLE!").

## counter.js (RK.COUNTER): the Snipe-style LUCK counter as a character
- Beats `counter.enter {v}`, `pop {v, cause, from, big}` (squash 85% -> LEAP 24-64 px stretched 115% -> shake while the digits roll like reels left to right -> clover sparks -> land with a bounce; the cause label arcs up from the chest and hits it), `nod`, `mode {to: big|small|hero}`, `cheer`, `mood {m: calm|gold|fire|scared}` (LEGENDARY gold, MYTHICAL fire + wilting clovers), `strain` (digits roll BACKWARDS, cracks), `shatter` (it breaks: it causes the black), `gone`, `back {v}` (transformed teal, cracked, spilling digits), `drain`.
- Visual levels by magnitude (x10 sway, x100 gold drips, x1,000 heartbeat + spinning clovers).
- `draw(ctx, plan, t)`, `value`, `anchor`, `visible`, `stream(ctx, from, to, age, d, thick, seed)` = THE LUCK STREAM into the straining seal (the visible cause of every step; thicker with more luck).
- Numbers are composed from per-glyph rasters, so rolling reels never re-rasterise.

## fx.js (RK.FX): particles and light, all pure
- `burst, coins (rain, 4-frame spin, bounce), coin, dust, bolt (forked), speedLines, sunburst, godRays, converge (motes on curved paths into one point), spray, sparkle`.

## art.js (RK.ART): one loader for the shared art (fight/lab/revealkit-art/)
- Reads each `manifest.json` (re-polled every 15 s), waits for the images. `get(group, name)` (exact), `find(group, words)`, `frame(e, i)` (honours row AND col), `draw(g, e, i, x, y, k, o)`, `status()`. Every module falls back to its own placeholder when a piece is missing.

## actors.js (RK.ACTORS): enter / act / exit only
- `shoal(g, age, d, {kind: gold|red|normal|whale, dir, shadow})` (the omen; the kraken's shadow passes under the red shoal), `redEye` (the eye opens in the risen wall: closed, crack, opening, OPEN, glint, closing), `frameArms`, `tealEye` (the delivery's far eye), `arm(g, pts, r0, r1, o)` (a kraken arm on a curve, suckers lighting in sequence), `gulls`.

## seals.js (RK.SEALS): THE HAND
- `QUAL[type]` (iron / gold / gem / beak), `layout(box, n)`, `draw(g, box, seals, t, {k})`, `debris(g, box, seals, t, floor, {k})`, `tapHint(ctx, x, y, t, big)`.
- seal states: idle, next (glow), strain (the chain goes taut, the seal shudders faster and faster, cracks race, flakes chip; extra taps KNOCK it: feedback only, never the outcome), snap (wax bursts, links fall), gone. The strain's look depends only on (quality, age, d, knocks): symmetric.
- With the artists' seals: one chain ACROSS the chest front, seals sitting on it, crack frames during the strain, snap frames, DOUBLE burst, and the whole chain falling in pieces when the last seal goes.

## zone.js (RK.ZONE): palette worlds in 3 hard steps
- Zones dusk, gold, drain, blood, teal, night; the deck layers are re-coloured once at load. `bake(imgs)`, `layer(g, name, plan, t)`, `ZL(g, name, zone)`, `current(plan, t)`. Beats `zone.set {z}`. The artists' golden-hour and blood-night worlds replace the baked versions in reveal.js (`zonePart`).

## transitions.js (RK.TRANS)
- `black(ctx)` (#000000), `lamp(ctx, age)` (ONE teal pixel), `line(ctx, u)` (the horizon line), `eyelid(ctx, u, drawInside)` (the line splits open like an eye; staircase edges; teal lash), `maelstrom(g, age, {scale, ship, spin})` (procedural fallback: 3 pre-baked ring layers rotating), `bakeMaelstrom()`.

## cutin.js (RK.CUTIN): faces first
- Beats `cutin.panel {who, expr: grin|wow|joy|terror|determined|stunned|bored, light: goldLow|redHigh, x, y, w, h, from, slant, tilt, shake, lines, edge}`.
- `draw(ctx, plan, t)`, `panel(ctx, p, age, d, t)`, `bust(who, expr, light)`. Uses the artists' busts (`<who>_<grin|wow|tears|terror|det>[_goldlow|_redhigh]`, the MYTHICAL wind cycle) and falls back to the people builder's head.

## afterglow.js (RK.AFTERGLOW)
- `draw(g, tier, age, {life, floor})` (coin piles, gold lanterns, embers and a rose moon, a teal sea and moon ring), `zone(tier)`, `seen(tier) / mark(tier) / reset()` (localStorage: the "NEW!" sticker and the first-time skip rule).

## Using it for something else (the backbone)
A boss entrance, a level-up or a fishing jackpot is another beat sheet: build it with `RK.TL.builder()` from the same beats (`cam.*`, `impact.*`, `counter.*`, `words.stamp`, `cutin.panel`, `actors.*`, `scene.black/lamp/line/eyelid`) and draw it with the same modules. The reveal's director (reveal.js) is the worked example.
