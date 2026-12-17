# C1 Pixel art fundamentals: what makes code-drawn pixel art clean, intentional and readable

Researched 2026-12-16 for brief 110, section C1. Every important finding is recorded in the brief's 9-field form: **Claim / Source / Date / Kind / Establishes / Does not establish / Limits / Confidence / Implication (code rule)**. Our context: a 640x360 art canvas shown at 2x; figures 55-68 art px tall; flat 2-3 tones per material plus 1 highlight; a dark 1 art px outline; warm saturated dusk palette; all art drawn by code.

Source notes: several of the suggested primary sources could not be read in this pass. Derek Yu's tutorial pages (derekyu.com/makegames/pixelart.html and pixelart2.html) came back empty, probably because the content is mostly images, and the Wayback Machine is blocked here. Pedro Medeiros' (saint11) tutorial index is image-only. Mark Ferrari's GDC talk is behind the GDC Vault. AdamCYounis and Brandon James Greer are video only. The rules below therefore rest mainly on Slynyrd, Pixel Parmesan, Lospec, Pixel Logic's table of contents and forum material. These gaps are listed under each question.

---

## Q1. Clusters, pixel placement, jaggies and line rules: the concrete rules, and why they work

### Takeaway
Clean pixel lines are 1 px wide, connect only at corners (diagonally), and are built from runs of equal length. Curves change run length gradually and symmetrically, for example 5,2,2,1,1 and never 5,2,1,2,1. Every pixel should belong to a cluster of the same colour and purpose. Orphan pixels, lumps in step patterns and parallel same-length runs (tangents or banding) are what make art read as noise. All of these rules can be checked by a program.

### Cited Findings
- **F1.1 Line width and connection.**
  Claim: "The most basic line in pixel art is a single pixel wide". Segments should touch only diagonally; pixels that also touch orthogonally ("doubles") are removed so the line reads as one stroke. At corners you may break the diagonal-only rule to make a sharp point, and one corner pixel visibly changes the shape.
  Source: [skeddles (Sam Keddy), Lospec "Pixel Art Outlines Tutorial"](https://lospec.com/articles/pixel-art-outlines). Date: 2016-04-03. Kind: practitioner rule.
  Establishes: a standard definition of a clean 1 px line. Does not establish: rules for thick or stylised lines. Limits: a single tutorial, but it matches community consensus. Confidence: high.
  Code rule: after rasterising any outline, run a pass that deletes any outline pixel whose removal keeps the line 8-connected. That gives "pixel-perfect" strokes with no L-shaped doubles. Allow exceptions only at marked corner vertices.

- **F1.2 Straight lines use equal segments.**
  Claim: a straight diagonal "should be made up of identical line segments". Clean slopes are integer ratios such as 1:1, 1:2, 1:3 and 1:4, and only a limited set of angles can be drawn cleanly. One resource lists 0:1, 1:2, 1:1, 2:1 and 1:0 as the "perfect lines".
  Sources: [Lospec outlines](https://lospec.com/articles/pixel-art-outlines); [Aseprite community thread](https://community.aseprite.org/t/how-do-i-make-straight-curved-lines-properly/10246); [OpenGameArt "Lines and curves" chapter](https://opengameart.org/node/5490). A beginner-level example shows a 3-1-4 run read as a jaggy and 2-2-2 read as clean ([Adobe guide, secondary](https://www.adobe.com/uk/products/firefly/discover/how-to-make-pixel-art.html)). Dates: 2016 to 2021. Kind: practitioner rule.
  Establishes: why Bresenham-style lines at arbitrary angles look jaggy, since their run lengths alternate unevenly, for example 2,3,2,2,3. Does not establish: that other angles are forbidden. Artists accept slightly uneven runs on long lines. Limits: mostly forum and tutorial consensus. Confidence: high.
  Code rule: snap edge angles of hard-surface props (masts, planks, sword blades, chest lids) to slopes 0, 1:4, 1:3, 1:2, 1:1, 2:1, 3:1, 4:1 or vertical. Draw each slope as identical runs instead of using the canvas' own line routine. Never call canvas `lineTo`/`stroke` with antialiasing on art pixels.

- **F1.3 Curves change run length gradually.**
  Claim: the longest runs sit at the top, bottom, left and right extremes of a curve and shrink steadily toward 45°. In the article's circle the top uses 7, then 2, then 1. Run sequences must be monotonic: 5,2,1,2,1 makes a "lump" and 5,2,2,1,1 reads smoothly.
  Source: [Lospec outlines](https://lospec.com/articles/pixel-art-outlines). Date: 2016. Kind: practitioner rule. Confidence: high.
  Establishes: a checkable rule for smooth curves. Does not establish: exact run tables for each radius.
  Code rule: for ellipses, hulls, barrels and coins, generate the octant run list and force it to be non-increasing from the extreme toward the diagonal (sort or clamp). Reject any curve whose run list changes direction more than once per octant.

- **F1.4 Clusters carry information.**
  Claim: pixels should be grouped into clusters of the same colour and function to carry information, and clusters should avoid features that prevent readability. Separately, two clusters that do not touch still form a tangent if they are "the same length and run exactly parallel to each other".
  Sources: [Misbug, "Pixel Art: Simple Shapes for Better Designs" (slideshow)](https://de.slideshare.net/speckandtech/pixel-art-simple-shapes-for-better-designs); [Pixel Parmesan, AA Fundamentals](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists) (2020-09-14). Lospec also lists dedicated cluster tutorials by Artem Brullov (2018) and Cyangmou (2017) ([Lospec cluster tag](https://lospec.com/pixel-art-tutorials/tags/clusters)). Kind: practitioner rule. Confidence: medium-high. The concept is universal, but I read only secondary summaries of the cluster tutorials.
  Code rule: after shading, find single isolated pixels whose 4 neighbours all differ from them in colour (orphans) and merge each into its largest neighbour unless it is a deliberate highlight or specular. Highlight orphans: at most 1-2 per material area.

### Inferences
- Code-drawn art fails mainly through vector-style rasterisation: arbitrary angles, canvas antialiasing and fractional coordinates. A small post-pass of "pixel-perfect" stroke cleanup, monotonic curve runs and orphan removal fixes most of the "noisy" look before any taste-level question arises.
- These rules matter more at our figure size (55-68 px) than on bosses, because one stray pixel is a larger share of the shape.

### Gaps
- I could not read Derek Yu's tutorial (empty page) or Pixel Logic's line-art chapter text, only its table of contents. Their exact wording on jaggies is unverified.
- The Brullov and Cyangmou cluster tutorials are image posts on Twitter and DeviantArt and were not read.

---

## Q2. Palettes, colour ramps, value grouping and contrast

### Takeaway
Experts build ramps whose value rises steadily, whose hue shifts in one direction as value changes, and whose saturation peaks in the middle of the ramp and falls toward both ends. Slynyrd's published recipe: 9 swatches per ramp, +20° hue per step ("about as high as I go"), 8 ramps spaced 45° apart, and brightness steps that shrink near white. Small sprites use only a short slice of such a ramp.

### Cited Findings
- **F2.1 Slynyrd ramp recipe.**
  Claim: 9 swatches per ramp with "20 degrees of positive hue shift between each swatch". 20° "is about as high as I go". The palette has 8 ramps offset by 45°, and the full "Mondo" palette has 128 colours. Brightness rises steadily left to right, usually not starting at 0, with smaller steps near 100%. Saturation peaks near the middle, never reaches 0% or 100%, and its steps are larger at the ends and smaller in the middle. Positive shift is preferred because colours "warm as they brighten". Desaturated ramps are made by duplicating the middle of the palette and desaturating it. Avoid high saturation combined with very high or very low brightness.
  Source: [Slynyrd, Pixelblog 1: Color Palettes](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes). Date: January 2018. Kind: practitioner rule.
  Establishes: a reproducible HSB recipe. Does not establish: exact S and B numbers. The author says they came from "tuning and eyeballing". Limits: one artist's house method, though widely cited. Confidence: high that this is what the artist does, medium that it is universal.
  Code rule: generate each material ramp in HSB with brightness stepping up monotonically, hue rotating +10° to +20° per step toward yellow/orange as it brightens (shadows drift toward blue/purple), and saturation following an arch (for example 45 → 70 → 80 → 70 → 50%). Never use S≥90 with B≥95 or B≤15.

- **F2.2 Value carries form; AA colours are picked by value.**
  Claim: AA and intermediate colours should be chosen by their perceived value, not by a mathematical average of the two neighbours, and colours can be reused from elsewhere in the sprite.
  Source: [Pixel Parmesan AA Fundamentals](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists). Date: 2020-09-14. Kind: practitioner rule. Confidence: high.
  Code rule: pick in-between colours from the existing material ramps by closest perceived lightness (CIELAB L* or OKLab L), never by RGB averaging, which produces muddy greys. This keeps the global palette count small.

- **F2.3 Readability is treated as its own discipline.**
  Claim: the book *Pixel Logic* (Michael Azzi, 2019, revised 2022, 242 pages) has separate chapters for line art, anti-aliasing, colours and readability. The readability chapter is about improving sprite clarity "big or small".
  Sources: [Pixel Logic store page](https://michafrar.gumroad.com/l/pixel-logic); [80.lv](https://80.lv/articles/pixel-logic-a-pixel-art-tutorial-book/). Kind: book. Confidence: high on the structure. I did not read the content.

### Inferences
- Ramp length vs sprite size: Slynyrd's 9-step ramps are palette-wide. A single sprite at our 55-68 px size can visibly separate only 3-4 values per material: shadow, base, light and highlight. That matches our "2-3 tones + 1 highlight" spec. The right rule is to pull 3-4 *adjacent* steps from a 7-9 step master ramp so that every material shares one hue-shift logic. That is how hundreds of assets stay consistent: one master palette, short local slices. This is my synthesis from F2.1 and our measured look, and is not stated by a source.
- Because our setting is a dusk sea with a warm key light, the positive hue shift (shadows cooler, lights warmer) suits it directly. Shadows can lean toward the navy and teal family already in our palette, which ties figures to the environment.

### Gaps
- No source fetched gave numeric value-contrast thresholds, such as a minimum ΔL between figure and background. Brandon James Greer and AdamCYounis cover hue shifting in video, but I could not read those videos.
- Lospec's palette-design articles were not read in this pass.

---

## Q3. Anti-aliasing, dithering, outlines (sel-out vs black), pillow shading and banding: when each helps or hurts, especially in motion

### Takeaway
Treat all four as opt-in tools that must justify themselves. Manual AA: keep it inside the silhouette, make its length follow the segment length, and skip it on small sprites, where it reads as noise. Dithering: rarely needed today, and "not recommended for most character sprites, especially those that will need to be animated". It belongs mainly in large backgrounds and gradients. A pure dark outline is easier to animate and read in-game. Sel-out gives more form but must have a purpose. Pillow shading is what you get when you shade parallel to the contour (banding) instead of from a light direction.

### Cited Findings
- **F3.1 Manual AA rules.**
  Claim: AA "is not necessary for all styles". "If a sprite is too small, AA might read as noise." "The longer the segment, the longer the AA." Prefer a few stacked shades over many single-pixel shades. "I generally recommend keeping the AA to inside the sprite", because outside AA "can really inhibit the readability". AA is tied to the background colour: "if the background color changes the AA may no longer read correctly".
  Source: [Pixel Parmesan AA Fundamentals](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists). Date: 2020-09-14. Kind: practitioner rule.
  Establishes: when AA helps or hurts. Does not establish: a pixel-count formula. The author says to check at 100% zoom. Limits: one site, but it agrees with the Wikipedia technique definitions. Confidence: high.
  Code rule: no outer AA on any sprite that moves over varying backgrounds (all of ours). Allow inner AA only on segments with run length ≥3: 1 AA pixel for runs of 3-4, 2 pixels for runs ≥5, coloured from the material ramp. On figures under 70 px, AA is optional and should be off by default.

- **F3.2 Sel-out vs pure outline.**
  Claim: sel-out is "AA applied to the outlines" and can show where a form pushes out or recedes. "A pure black outline may be easier to animate and easier to 'read' in-game", but it gives a flatter, more symbolic look. "Sel-out shouldn't just be 'making the corners dark.'" Broken interior lines can replace AA to separate masses at zero colour cost.
  Source: [Pixel Parmesan](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists). Date: 2020. Kind: practitioner rule. Confidence: high.
  Related: leave outlines off where objects touch, such as a hand on a held item or feet on the ground. Otherwise the object looks like it is floating. Use partial interior lines ("enough of the line to suggest the separation") where internal contrast is low, for example head against neck. Source: [Lospec outlines](https://lospec.com/articles/pixel-art-outlines), 2016.
  Code rule: keep our dark 1 px outline. It suits animated 55-68 px figures. Make it a very dark, hue-shifted shade of each material (the darkest ramp step) rather than pure #000, so that sel-out becomes a per-material choice. Optionally lighten outline pixels on the lit side by 1 ramp step (a limited sel-out) only on bosses and big monsters (≥115 px). Drop the outline on contact edges between a hand and a weapon grip.

- **F3.3 Banding, tangents and pillow shading.**
  Claim: banding is same-length lines placed parallel to each other. It "reinforces the grid and draws the eye". Applied all the way around a contour, it produces pillow shading and weakens the sense of directional light. "Tangents are generally to be avoided."
  Source: [Pixel Parmesan](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists). Date: 2020. Kind: practitioner rule. Confidence: high.
  Code rule: never make shading by insetting or eroding the silhouette (offset contours). That is exactly how pillow shading arises, and it is the default trap for code. Compute shade bands from a fixed light vector (our key light is the low dusk sun, for example from upper-left or behind) with a per-pixel normal or height estimate, so that one side gets dark and the opposite side gets light. Reject a shading result if the dark band runs ≥80% of the way around the silhouette.

- **F3.4 Dithering.**
  Claim: dithering is "rarely, if ever, necessary in modern contexts". "Extraneous dithering often creates visual noise or the unwanted illusion of texture", and using it to "add texture" is a cliché. Fill dithering suits 1-bit or low-colour work. Transitional dithering suits higher-resolution painterly work, used sparingly. The more contrast between the two colours, the more steps a dither needs; adding intermediate colours beats using many patterns. "I would not recommend dithering for most character sprites, especially those that will need to be animated." Patterns become more obvious when shown at larger scale, and CRTs used to hide them.
  Source: [Pixel Parmesan, Dithering for Pixel Artists](https://pixelparmesan.com/dithering-for-pixel-artists). Date: 2021-01-18. Kind: practitioner rule. Confidence: high.
  Does not establish: behaviour across animation frames. The source does not discuss shimmer. My inference: a dither pattern on a moving sprite or a scrolling layer that is not locked to the world grid crawls or shimmers.
  Code rule: no dithering on figures, weapons or effects. Allow ordered (checkerboard or Bayer 2x2) dithering only on large static or slowly parallaxing background gradients such as the dusk sky and fog. Anchor the pattern to world or screen coordinates, not sprite coordinates, and use at most 1 dither band between two adjacent ramp steps. Remember our 2x display makes patterns more visible.

- **F3.5 Sub-pixel animation.**
  Claim: sub-pixel animation is AA applied over time and shows movement smaller than one pixel. It is most useful on small sprites, where one pixel of movement is too much.
  Sources: [Pixel Parmesan](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists); [Wikipedia, Pixel art (techniques)](https://en.wikipedia.org/wiki/Pixel_art). Confidence: high. Details belong to C4.

### Inferences
- For code: these techniques depend on context, such as the background colour and the light direction, so the generator must know the light vector and must not assume a background. A dark outline makes every sprite independent of its background, which is the main reason it suits a procedural pipeline.

### Gaps
- Derek Yu's classic tutorial, the canonical source on pillow shading and "don't outline in black", was unreadable in this pass.
- Pedro Medeiros' "Outlines", "Shading" and "Shine" tutorials exist ([index](https://saint11.art/blog/pixel-art-tutorials/)), but they are images and their content was not read.

---

## Q4. Materials at small size (wood, iron, gold, gems, water, cloth, rope, skin, scales)

### Takeaway
Sources available here were thin. The reliable principles: metal reads through *reflectiveness*, meaning high contrast and sharp specular highlights with no dithering texture. Translucent gems invert normal shading: dark on top, glowing at the bottom. Artists are told to "think in materials, not colours". Medeiros has dedicated metal, wood, water, fabric, gem and shine tutorials, but they could not be read.

### Cited Findings
- **F4.1 Metal.**
  Claim: metal is usually smooth, so avoid dithering, which reads as texture. What makes metal look like metal is its reflectiveness.
  Source: [PixelJoint forum tutorial thread](https://pixeljoint.com/forum/forum_posts.asp?TID=5178), read only through a search summary. Kind: practitioner rule (forum). Confidence: medium.
  Code rule: iron and steel use a 4-step cool ramp with a jump of 2 or more steps between adjacent bands (hard edges, no gradual blend), a 1-2 px near-white specular placed on the edge facing the light, and a reflected-light band in the horizon colour. Gold uses the same structure on a warm ramp (dark orange-brown, then orange, then yellow, then pale yellow-white), with hue shifting strongly toward yellow at the top. Generic "shiny" is achieved by value contrast, not by saturation.

- **F4.2 Gems.**
  Claim: gems are translucent, so light passes through and creates an inner glow. They often appear dark on top and bright at the bottom, the opposite of opaque objects.
  Source: [Polycount discussion, hand-painted materials](https://polycount.com/discussion/191774/hand-painted-sculpt-defining-materials). Kind: practitioner opinion, from hand-painted 3D, not pixel art. Confidence: medium.
  Code rule: gem sprite = darkest step at the top facet, brightest internal step at the bottom facet, plus 1 white specular pixel near the top on the lit side. Rarity colour drives the hue.

- **F4.3 Material thinking.**
  Claim: artists should think in terms of materials rather than colours.
  Source: [PixelJoint thread](https://pixeljoint.com/forum/forum_posts.asp?TID=5178). Confidence: medium.
  Medeiros' tutorial set includes Metal, Wood, Water, Ice, Fabric, Gems, Shine, Rock and Sand ([saint11 index](https://saint11.art/blog/pixel-art-tutorials/)). The topics are confirmed; the content was not read.

### Inferences (my synthesis from F2-F4 and general practice, not sourced; verify before using as rules)
- At our scale each material differs mainly in **contrast between steps** and **highlight shape**:
  - wood and rope: low contrast, linear grain runs following the length (horizontal 2-4 px dashes one step darker), no specular;
  - cloth: medium-low contrast, folds as long soft diagonal bands;
  - skin: low contrast, warm, the shadow hue shifted toward red;
  - iron: high contrast with a hard specular;
  - gold: high contrast and warm with a hard specular;
  - gems: inverted gradient with a point specular;
  - water: horizontal highlight dashes;
  - scales: a repeated 2-3 px arc motif.
- A material generator could be a table per material: {ramp, step contrast, highlight shape, texture motif, motif density}.

### Gaps
- No primary source on wood, cloth, rope, skin, scales or water rendering was readable in this pass. Medeiros' tutorials, Slynyrd's later Pixelblog entries and Brandon James Greer's videos are the obvious follow-ups.

---

## Q5. Mixed pixel densities ("mixels"), and readability at native size

### Takeaway
Mixels are pixels of different sizes, or pixels off the shared grid or rotated, combined in one image. They break the "one grid" contract that makes pixel art read as pixel art, and players notice them as jank or stutter even when they cannot name it. The common causes are scaling art by non-integer or different factors, rotating sprites, and fractional positions. Deliberate exceptions exist, such as small UI or emote effects drawn at a coarser grid.

### Cited Findings
- **F5.1 Definition and causes.**
  Claim: "In their strictest and simplest definition, mixels are pixels of different sizes combined together." The term also covers off-grid pixels ("not pixel perfect") and, by some definitions, rotated pixels. They arise from pixel brushes on large canvases, odd scales and improper scaling. Accepted uses are VFX such as hearts, anger marks, sweat drops and dust, which can feel "more playful, more retro". Minecraft, Terraria and Stardew Valley are cited as games that contain mixels.
  Source: [Yari, "My fascination with mixels"](https://yari-pixels.github.io/Articles/mixels.html). Date: undated. Kind: practitioner opinion essay. Confidence: medium-high.
- **F5.2 Players feel them.**
  Claim: a developer found that off-grid ("janky") gem sprites "felt wrong", making the game feel like it was stuttering although it ran smoothly. The fix was pixel-perfect placement.
  Source: [Unicopia devlog, "A tale about chasing a pixel perfect tail"](https://squeakypig.itch.io/unicopia/devlog/787703/a-tale-about-chasing-a-pixel-perfect-tail). Kind: observed in a shipped game, anecdotal. Confidence: medium.
  Related rule from developer forums: all art on the same grid, no sprite visibly scaled 2x, and identical outline thickness everywhere ([itch.io post](https://itch.io/post/8448610)). Counterpoint: some studios mix densities on purpose ([search summary, same results](https://itch.io/post/9267691)). Confidence: medium.
- **F5.3 Pixel-art readability chapter.**
  *Pixel Logic* devotes a chapter to readability at any size ([store page](https://michafrar.gumroad.com/l/pixel-logic)). Content not read.

### Inferences / code rules
- One art-pixel grid: draw everything at 640x360 art resolution, round every sprite and particle position to whole art pixels before blitting, and scale only by an integer (2x) with nearest-neighbour filtering (`imageSmoothingEnabled = false`).
- Never draw a sprite at 1.5x or 3x "for emphasis". A boss "zoom" or a chest "pop" must be redrawn at the target size, or scaled by whole integers only, and kept brief.
- No rotation of pixel sprites by arbitrary angles. Use pre-drawn rotation frames, or restrict rotation to 90° steps. Exception: short motion-blurred VFX, where breaking the grid is accepted as a stylistic choice.
- Outline thickness = 1 art px on every asset, from a 16 px icon to a 300 px monster. Thicker outlines on big monsters create a visible density mismatch.
- Readability check at native size: render every new asset at 1x art scale over the 3 main background tones (dark sea, dusk sky, deck wood) and confirm the silhouette separates. This is a generator test, not a sourced threshold.

### Gaps
- No measured study (perceptual experiment) on mixels was found. The evidence is practitioner opinion and anecdote.

---

## Q6. Brief history: artists and games that changed pixel art

### Takeaway
Pixel art grew out of hardware limits: fixed palettes of 2 to 16 colours, low resolutions and dithering hidden by CRT blur. It became a recognised art form through 1980s-90s artists working with richer palettes. Mark Ferrari at Lucasfilm Games is the key figure for colour cycling and palette shifting. Since about 2010 it has been a chosen style in indie games such as Fez, Shovel Knight, Owlboy and Celeste.

### Cited Findings
- **F6.1 Hardware era.**
  Pre-1990s systems mostly used 16 fixed colours. Resolutions and colour counts: Commodore 64 320x200 with 16 colours, ZX Spectrum 256x192 with 15, Game Boy 160x144 with 4. 1990s machines offered 512 (Mega Drive, Atari ST), 4,096 (Amiga ECS) and 32,768 (SNES) colours. The term "pixel art" was first published in 1982 (Goldberg and Flegal, Xerox PARC). Deluxe Paint on the Amiga came out in 1985.
  Source: [Wikipedia, Pixel art](https://en.wikipedia.org/wiki/Pixel_art). Kind: secondary encyclopedic. Confidence: medium-high.
- **F6.2 Ferrari.**
  Mark Ferrari joined Lucasfilm Games in 1987, saying then that "pixel graphics was not thought of by anyone as an 'art form'" ([Wikipedia](https://en.wikipedia.org/wiki/Pixel_art)). His GDC 2016 talk "8 Bit & '8 Bitish' Graphics-Outside the Box" covers colour cycling and palette shifting for animated 8-bit backgrounds, and "8-bitish" techniques used for Thimbleweed Park ([GDC Vault](https://gdcvault.com/play/1023586/8-Bit-8-Bitish-Graphics)). Kind: talk. Confidence: high that the talk exists and on its topics. Its content was not viewed.
- **F6.3 Dithering's origin.**
  Dithering was historically a necessity on limited platforms, and CRT blur made it less visible than on modern displays. Non-square C64 pixels gave it a different look ([Pixel Parmesan dithering](https://pixelparmesan.com/dithering-for-pixel-artists)).
- **F6.4 Modern era.**
  Paul Robertson and Ivan Dixon's pixel version of the Simpsons intro drew international attention. Indie retro titles include Sword & Sworcery (2011), Terraria (2011), Fez (2012), Shovel Knight (2014), Undertale (2015), Owlboy (2016) and Celeste (2018). The Smithsonian's "The Art of Video Games" (2012) had almost 700,000 visitors. eBoy is known for isometric pixel illustration ([Wikipedia](https://en.wikipedia.org/wiki/Pixel_art)). Confidence: medium-high.

### Inferences
- The history explains the rules. Dithering and limited palettes were constraints, and modern artists keep the look but drop the noise (F3.4). For us, "authentic" means honouring the grid and palette discipline, not copying CRT-era dithering.
- Colour cycling (Ferrari) is an indexed-palette technique that procedural code can reproduce cheaply. Water shimmer, lure glow and lava are good fits. Details belong to C3 and C4.

### Gaps
- Arcade-era studios (Capcom, SNK/Nazca/Metal Slug) and their influence were not covered with sources here. C4 covers Metal Slug.
- I did not find a sourced account of what Celeste's art specifically changed. Medeiros' own write-ups were unreadable.

---

## Cross-cutting: why some pixel art looks clean and intentional, and some looks noisy or muddy (summary for the report writer)

**Single image** (sourced rules above):
1. Every pixel belongs to a cluster; no orphans (F1.4).
2. Lines are 1 px, 8-connected, with no doubles (F1.1).
3. Slopes are clean integer ratios (F1.2).
4. Curve runs change monotonically (F1.3).
5. Shading comes from one light direction, with no contour-parallel bands (F3.3).
6. AA is inside the silhouette, sparing, and absent on small sprites (F3.1).
7. No decorative dithering (F3.4).
8. Ramps step steadily in value with a hue shift, and saturation is highest mid-ramp (F2.1).
9. In-between colours are picked by perceived value, not RGB average (F2.2).

**Hundreds of assets** (inference from the same sources):
1. One master palette of hue-shifted ramps, with each asset taking a 3-4 step slice.
2. One grid, one integer scale and one outline width (F5).
3. One global light direction.
4. One material table.
5. Automated lint passes in the generator: doubles, orphans, run monotonicity, off-palette colours, non-integer positions and pillow-band detection. Code can enforce these, whereas a human artist enforces them by eye.
