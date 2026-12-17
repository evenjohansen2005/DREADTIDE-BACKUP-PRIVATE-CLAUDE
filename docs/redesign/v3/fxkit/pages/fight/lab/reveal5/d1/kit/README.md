# REVEALKIT (D1 THE BLUEPRINT build). One file per module; all on `window.RK`. Every draw is a pure function of (timeline, ms).

Load order: util, timeline, cam (CAM + IMPACT), zone, chest, art, seals, fx, actors, counter, words, cutin, transitions, afterglow, hero. Then a director (reveal.js) builds beat sheets and composes the frame.

## U (util.js)
Math and easing (`clamp lerp eo ei eio sm eBack seg hash rng`), colour (`rgba mix hexRGB`), `canvas(w, h, read)` (read = CPU-backed for pixel reads), cached `sil(img, col)` and `outline(img, col, w)`, hard-pixel drawing (`box px pline ring disc glow wedge rays`), and crisp pixel TEXT from the Jersey 25 font: `text(g, str, size, style, x, y, align, sx, sy, alpha, glint)` (cap band centred on y; styles = hard colour bands, a square dark outline, an optional light rim, a hard shadow; cached), `textW`, `raster`, `fmt` (thousands commas), `ST` (shared styles).

## TIMELINE (timeline.js)
`RK.TL.build(fn(b), { waits, demoTap })` -> a compiled sheet. Builder: `b.t`, `b.go(ms)`, `b.at(ms)`, `b.add(module, action, params, dt)`, `b.span(kind, dur, params, dt)`, `b.wait(id, autoMs)` (a TAP window: a real tap passes `waits[id] = ms` and the rest of the sheet moves up), `b.freeze(ms)` (input frozen), `b.mark(name)`.
Compiled: `beats spans marks waits freeze T warnings`, queries `all(mod, act) last(mod, act, t) next spans(kind) spanAt lastSpan frozen(t) waitAt(t) table()`.
Rules at compile: THE RATCHET (omens `ACTORS shoal|shadow|flee` need `certain: true`, else dropped), SYMMETRY (`SEALS strain` may not carry the outcome), FLASH GUARD (max 3 brightness flips per 1000 ms; a two-tone frame counts 2; extras demoted to outlines). `RK.TL.warp(tl, t)`: world time during hit-stops.

## CAM and IMPACT (cam.js)
CAM beats: `zoom {z: 1|1.5|2, fx, fy}` (instant, put it under an impact), `push {px, dur}` (parallax push-in), `shake {mag, ms, dir: o|v|h}`, `tilt {deg}` (ZONE swaps to the pre-drawn tilted layers), `bars {h, ms, slam}` (0 off, 44 thin, 86 thick, 360 closed). `RK.CAM.at(tl, t)`, `blit(g, W, cam)`, `toScreen(cam, x, y)`, `drawBars(g, h)`.
IMPACT beats: `frame {a, b, n, inv}` (two-tone: subjects in tone b on tone a; never white), `hitstop {ms}`, `flash {col, ms, a<=0.45}`, `outline {col, ms}`, `grey {ms}` (the freeze: the world drains to grey in 3 steps, read by the director). `RK.IMPACT.at(tl, t)`.

## ZONE (zone.js)
Palette worlds over the deck's 4 layers, baked once by gradient maps: `dusk night gold blood abyss` (+ 6-degree tilted versions of blood/abyss). The artists' `golden_*` and `blood_*` layers replace gold/blood when present (`ZONE.usesArt`). Beats: `ZONE set {zone, ms}` (3 HARD steps), `ZONE fx {kind, ms}` / `ZONE fxend {kinds, ms}` (sky elements the director draws: skyglow, halo, godrays, storm, thunderclouds, moon, wall, wind, calm, spout, dim, tealring, veil), `ZONE world {kind}` (deck | maelstrom | risen | lower), `ZONE fall {stage}`. `RK.ZONE.bake(images)`, `at(tl, t)`, `layer(g, name, zoneState, tilt, dx, dy)`.

## CHEST (chest.js)
Six types on the round-2 ladders (art/chests/, tools/make_chests.py). `load(base)`, `bake()` (lid/body split at the seam, a baked HOARD per rung), `dims(type, n)`, `spr`, `sil`, `draw(g, type, n, x, y, {k, sx, sy, open (0..1, >1 = the lid blasts off), light, white, alpha})`. Constants `TYPES NAMES K SEALS COL`, rarity colours `RK.RAR RK.RARD RK.RARN`.

## ART (art.js)
`load(base)` reads `revealkit-art/<busts|seals|creatures|world>/manifest.json`; `frame(group, name, i)` -> `{img, sx, sy, w, h, ax, ay, n, fps}` or null (null = draw your placeholder); `canvas(group, name, i)` (a frame as its own cached canvas); `draw(g, frame, x, y, k, flip)`; `has`, `list`, `used()`.

## SEALS (seals.js)
Beats: `show {n, q}`, `ready {k, prompt}`, `strain {k, ms}` (never the outcome), `snap {k, kind: exhale|surge|double}`, `fall`, `hide`. `draw(g, tl, t, box{x0, y0, w, h, k}, light)`, `pos(box, n, k)`, `count(tl, t)`. Uses the artists' seals, chains and snap frames.

## FX (fx.js)
Stateless particles (seeded): `burst coins coinrain ring dust bolt (art: blood_lightning) motes speed sunburst runes arcs spray rays pillar`; params.layer = world | back | screen. `draw(g, tl, t, layer)`, `drawOne(g, kind, params, age)`, `coin(g, x, y, frame, k)`.

## ACTORS (actors.js)
Enter, act, exit only. Beats: `shoal {kind: gold|red|plain, certain}`, `shadow {certain}`, `flee {certain}`, `eye {ms}` (the artists' kraken eye sequence), `arms {ms}`, `deliver {ms, to}` (the KRAKEN'S delivery: a pale moon-gold eye, the arm brings the chest), `shut` (eye and arms leave), `hush`. `draw(g, tl, t, layer: sea|front|deliver|eyeonly, hooks)`, `presence(tl, t)` (who is on screen: the test log).

## COUNTER (counter.js)
The Snipe-style LUCK counter as a character. Beats: `enter`, `pop {value, cause, from}` (squash, leap 24-64 px, shake, the value ROLLS UP from the old total to the new one (never above it), sparks, land), `dock`, `big`, `cheer`, `glow {col}`, `fire`, `strain` (the REAL number shakes and cracks), `shatter`, `reborn`, `drain`, `hide`, `show`, `stream {t1, to, thick, col}` (the luck stream into the lock: the visible cause of every step). Five visual levels by magnitude. `draw(g, tl, t, {streamTo})`, `state`, `anchor`.

## WORDS (words.js)
Beats: `stamp {tier, y}` (each tier its own entrance; the word evolves in place), `clear {ms}`, `sticker {text, col}`, `banner {text, col, y, ms, size}`. `style(n)`, `size(n)`, `draw(g, tl, t)`.

## CUTIN (cutin.js)
Beat `panel {who, expr: grin|wow|joy|terror|determined, light: goldlow|redtop, slot: left|right|bottom|center|big, ms, col, tilt, shake}`; the artists' busts at 2x (the MYTHICAL wind cycle for terror lit from above). `draw(g, tl, t, {bust})`.

## TRANSITIONS (transitions.js)
Beats: `black {ms}`, `lamp {ms, col, y}`, `line {ms, col, y}`, `eyelid {ms, col, y}`, `blackout {ms}`. `at(tl, t)`, `draw(g, state, t)`.

## AFTERGLOW (afterglow.js)
`set(tier, t)`, `clear()`, `k(t)`, `draw(g, t, layer: sky|deck)`: coin piles and lanterns after LEGENDARY+, a red rim after MYTHICAL, the teal sea and foam after CALAMITY.

## HERO (hero.js)
The captain and the weapon (dojo sprites + M4 pixel weapons): `cap`, `hold(g, id, anim, tick, fx, fy, {k, aura, behind})`, `weapon(g, id, ang, cx, cy, sc, {held: true = the one sprite he holds, sil, aura})`, `grip`, `plen`; THE TEMPER `temperPlan(gi, grand, t0, tier)`, `temperAt`, `temperDraw` (the same held sprite at a bigger whole-number scale fills F -> S); the grade SEAL `seal`, `sealArt`; data `WEAPONS GL GMUL GODDS RODDS YOURS power pct oneIn`.
