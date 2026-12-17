# The demo against the Roblox recipe book: which web-only tricks it already uses

Made 2026-12-13 (night, cloud session), right after the technical report (`docs/research/2026-12-13-r2-roblox-ui-tech.md`). Told to the owner in chat
the same night. Nothing in the demo was changed.

## How it was done (repeat it the same way)
Counted in the BUILT demo, `docs/redesign/v3/game/out/pages/*.js` and `out/index.html`, with `grep -o <pattern> | wc -l` per file. Patterns:
`mix-blend-mode`, `backdrop-filter`, `blur(`, `mask-image|-webkit-mask|mask:`, `clip-path`, `drop-shadow(`, `getContext(`,
`hue-rotate(|saturate(|brightness(|contrast(`. A count is "times written in the page's code", not "times seen on screen". It does not say how visible each
use is: that needs a look per page when the page is redone.

## Counts
| Page | blend mode | blur behind a panel | blur( | mask shape | clip shape | drop-shadow | canvas | colour filter |
|---|---|---|---|---|---|---|---|---|
| crew | 0 | 1 | 1 | 0 | 0 | 0 | 1 | 2 |
| daily | 0 | 2 | 2 | 0 | 0 | 0 | 1 | 2 |
| fishing | 0 | 2 | 2 | 0 | 0 | 2 | 1 | 4 |
| gear | 5 | 0 | 0 | 0 | 3 | 4 | 0 | 5 |
| home | 1 | 0 | 0 | 12 | 9 | 16 | 0 | 14 |
| jobs | 0 | 2 | 2 | 0 | 0 | 0 | 1 | 2 |
| pass | 0 | 2 | 2 | 0 | 0 | 0 | 1 | 6 |
| premium | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| rankings | 0 | 0 | 0 | 0 | 3 | 1 | 0 | 2 |
| rebirth | 0 | 5 | 5 | 0 | 0 | 0 | 1 | 2 |
| rerolls | 1 | 0 | 0 | 0 | 0 | 3 | 1 | 3 |
| settings | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| skills | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 4 |
| train | 4 | 8 | 11 | 0 | 1 | 6 | 0 | 9 |
| upgrades | 0 | 0 | 0 | 2 | 2 | 1 | 0 | 1 |
All 11 blend modes are `screen`. No video, no SVG filters, no shaders anywhere.

## What it means
EVERY page uses at least one thing Roblox's interface does not have. None of it is fatal: each has a substitute in the recipe book. But the substitutes cost
work and memory, and until now nobody wrote them down per page.
| Web trick in the demo | Where | Roblox substitute |
|---|---|---|
| Blur of what is behind a panel (`backdrop-filter`) | 7 pages, 22 uses; Training most (8) | A PRE-BLURRED copy of the background painting behind the panel (backgrounds are still pictures, so this is exact); each blurred copy can be 4 times smaller. Real `UIBlur` is Studio beta, early 2027 |
| `screen` blend (light that adds) | gear 5, train 4, home 1, rerolls 1 | Additive `ParticleEmitter2D` (`Blend = 1`) holding one still sprite, or a pre-rendered glow picture with transparency |
| Mask shapes (soft fades, cut-outs) | home 12, upgrades 2 | Bake the fade into the picture's transparency, or a `UIGradient` transparency ramp (straight, radial, conic only) |
| Clip shapes (`clip-path`) | home 9, gear 3, rankings 3, upgrades 2, train 1 | Pre-cut pictures; rectangles and rounded corners are free; other shapes are not |
| `drop-shadow` that follows a picture's outline | home 16, train 6, gear 4, skills 4, others | Bake the shadow into the picture (Blender), or a darkened, offset copy behind it. `UIShadow` follows rectangles and text only |
| Colour filters (`brightness`, `saturate`, `contrast`, `hue-rotate`) | every page, 62 uses | Tinting an image can only DARKEN it (`ImageColor3`); brighter or more saturated states need a second picture or a glow on top |
| Canvas drawing (embers, sparks, dust) | 9 pages | `ParticleEmitter2D`, or pooled ImageLabels |

## Rule from now on (also NORTH-STAR gate line 11)
When a page is redone to the new bar, each of these is replaced or carries its Roblox substitute by name in the page's notes. A new effect is designed FROM
the recipe book, not ported to it afterwards.
