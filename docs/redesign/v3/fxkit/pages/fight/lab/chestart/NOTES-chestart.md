# THE CHEST ART PASS (brief 122, experiment E12). Opus 5.5 helper, 2026-12-16 (first pass 16:01 UTC, coordinator fixes after). Dev files only; nothing published, no sound.

## READ THIS FIRST
- `chestart.js` = `window.CHESTART`: `designs` (A SEA-CHEST, B TREASURE CHEST, C SALVAGE CHEST), `tiers` (regular, gold),
  `draw(ctx, design, tier, x, y, opts)` (x, y = floor point under the chest's centre; opts `{ size: 'game'|'reveal', frame: i | pose, tick, scale: whole px per art px, pool, noShadow, breathMs }`),
  `frames(design, tier, { breathMs })` (14 frames with ticks at 30 fps, ms, start, pose), `breath.ms` (global HELD BREATH length; null = 200 / 267 ms), `render()`, `composite()`, `sprite()`.
- `chestart.html`: DECK (dusk deck at 2x, the captain via PEOPLE.draw, six chests at game size, gold idle gleam running) and OPEN (one chest at reveal size, opening at 30 fps).
  `?v=deck|open&d=A|B|C&t=regular|gold&breath=ms`. Robot hooks `window.CAPAGE` (`set(v, d, t, freezeTick)`, sheets and dumps as data URLs).
- `chestart-shoot.js` (node; playwright from /opt/node-tools/node_modules): `node chestart-shoot.js all` rebuilds every output.
- Outputs: `chestart-lineup.png`, `chestart-open-{A,B,C}.png` (every frame, regular row + gold row, start and hold ms), `chestart-still-{A,B,C}-gold-open.png` (1280x720 page stills at the settle),
  `chestart-shot-deck.png`, `chestart-shot-open-B-gold.png`, `chestart-dump-{A,B,C}-{regular,gold}/` (30 fps, 640x360), `chestart-sprites/` (bare closed chests at art px).

## How the chests are drawn
A small ruled-surface rasterizer: every part is a profile in (depth z, height y) extruded along x, splatted into a z-buffer at whole art px. Camera = front view with a thin
strip of top (0.3 px up per px of depth). The lid is a closed profile (box for A and C, a half-ellipse dome for B) that ROTATES ABOUT THE HINGE; every frame redraws it at
its angle (front face foreshortens, the underside comes into view). Hasp, tongue and kelp are hinged to the lid and swing with it. Squash and stretch are whole-px geometry changes.
Game size (k 1) and reveal size (k 2.6) are two drawings on the same 2 px pixel, not a scaled sprite.

## Craft rules and where each shows best
| rule | how | best in |
|---|---|---|
| one light (dusk sky, top / front-left) | tone from the normal (tops l, fronts m, away d); `bevel()` on every raised part (lit top-left edge, glint corner, dark bottom-right); internal lines d on the lit side, ink on the shadow side; 2 rows of cast shadow under the lid lip; the top silhouette row of wood and metal takes the warm h (sky rim), the left edge l; dark foot rows; a flat 2-ring contact shadow on the deck | A (brackets, hasp knuckle with a specular row), B's dome |
| hue-shifted ramps, saturation mid-peak | `RAMP` [ink, d, m, l, h] per material; wood capped at l except the sky rim; metal and gems reach h; gems inverted (dark top, bright bottom, white glint) | A gold, B gold |
| clusters, no noise | plank seams + lit bevel rows, grain dashes 3-8 px, rivets 2x2, studs, barnacle / gem motifs, rope twists, coins 4x2 (lit top, dark gap) | C (barnacles, joints, kelp), the gold heaps |
| outline | 1 art px after compositing, darkest step of the touching material, never #000 | all |
| no dither, no pillow | none; shading from normals only | all |
| gold = same chest with more on it | A: oak+iron -> walnut+gold, studs, ruby hasp. B: gold straps, gold arch edging, corner caps, teal gems, ruby lock. C: rope band -> gold band, gold lock, gold corners, gold in every seam, a doubloon. Idle: a 2 px gold sheen sweeps across every gold part (`pose.sheen`, moved by `tick`) | B |
| light = solid px, hard bands | leak, slab, rays, shards, dome, column, motes: core / mid / edge of the tier ramp (COMMON #C8D0DC, LEGENDARY #FFD23C); the rays come OUT OF the chest (drawn in front, above the front rim), turn slowly and pulse; only floor pool and contact shadow use alpha (flat rings) | all |

## The opening (30 fps; regular / gold)
rest 0+300 | rattle x3 (lid up 1-2, squash 1-2, slide 1) 3x67 | HELD BREATH (lid cracked 7 deg, bright seam + thin rays through the crack; length = parameter) +200 / +267 |
swing 38 deg +33 | SMEAR 42-92 deg (one frame) +33 | overshoot 128 deg + light slab +67 | burst (fan) +67 | burst full +133 / +167 | break (holes, shards) +100 |
bounce 103 +67 | bounce 109 +67 | settle 106 deg: the lid tipped back, its inside lit from below in 3 bands, the coin heap above the rim, a light column + motes +500 / +600.

## Coordinator's early verdict (15:59 pictures) and what changed
1 lid vanished: underside now has a thick far lip (strap ends shine), side rims, planks, 3 light bands from below; deeper chests (D 38) so the lid stands taller. 2 flat: sky rim, foot shadow, contact shadow, bevel highlights, gold idle sheen. 3 inside: a coin heap (4x2 coins, glints, a ruby and a teal gem) rising above the rim. 4 burst: rays from inside, 3 tones, turning and pulsing. 5 C: a gold/iron lid lip band, a riveted lock plate with keyhole, the lid's tongue; kelp moved aside. 6 open view lifted (floor at 78 art px above the bottom). 7 `breathMs` / `breath.ms` / `?breath=`.

## Checks (2026-12-16, headless Chromium, after the fixes)
- pixlint `--grid 1`, 12 sprites: outline dark 100%; orphans 0.2-1.8%; doubles 0. Pillow flag (|r_edge| > |r_dir|) on A game both tiers, A gold reveal, C game both: all r_edge negative
  (darker centre, bright metal / barnacles on the rim); looked: material at the edges, no inset bands.
- pixelgrid on page screenshots: six game-size chests 100% (22-35 colours); the three OPEN GOLD stills 100% (66-81 colours incl. light and pool).
- motionlint (default centre focal) on 6 dumps: 0 still runs >= 400 ms, 0 hard cuts, focal motion 5.2-5.7% px/frame.
- Page errors / console errors / failed requests / PEOPLE errors: 0 / 0 / 0 / 0. Draw median 4.2 ms.

## Weak / not done
- C SALVAGE at game size: the gold tier shows mainly by its band, lock and corners; regular C is a dull grey on purpose (sea-worn).
- Open, the three designs look alike from above the rim (an underside panel + heap + column); the closed chests carry the difference.
- Smear frame = a flat block in the lid's mid tone. The held column covers the middle of the lid's inside face.
- Not checked: fresh eyes, night / bright-sky backgrounds, tiers above regular and gold, integration into the reveal film.
