# C3: Environments, light and colour in 2D pixel-art games

Researcher notes, written 2026-12-16 (machine date). Brief 110, section C3. About 24 search and fetch calls. Each important finding uses the brief's 9-field form: **Claim / Source / Date / Kind / Establishes / Does not establish / Limits / Confidence / Implication for our game**. Our numbers come from the brief's shared context: a 640x360 art canvas shown at 2x, a dusk sea setting, code-drawn art.

A warning about the sources. The best primary craft sources I found are Raymond Schlitter's Pixelblog (Slynyrd), Mark Ferrari's own Q&A, and Noel Berry's Celeste lighting post. Most studio interviews (Hyper Light Drifter, Owlboy, Eastward, Sea of Stars, Kingdom) talk about intent and give almost no numbers. Every number marked "rule for us" is my translation to our canvas, not a sourced figure.

---

## Q1. Foreground/midground/background separation: how many layers, how colour and value shift per layer, how parallax speeds are chosen

### Takeaway
Depth in pixel backgrounds comes mainly from colour, not from parallax. Each plane further back loses saturation and contrast and moves toward the sky's hue and lightness. Parallax only adds motion to depth the still frame already shows. A few layers (about 3 to 5) are enough. Speeds should be whole-pixel steps that divide evenly into the loop width.

### Cited Findings

**F1.1 Depth is carried mainly by colour (atmospheric perspective).**
- Claim: "The illusion of depth is primarily conveyed by color choice." The nearest plane is the most saturated and has the strongest light/shadow contrast. Each plane further back loses saturation, gets lighter (in daylight or haze), and shifts its hue toward the sky colour. Distant layers reuse sky-band colours, and the distant shadow colour is taken from the sky.
- Source: Raymond Schlitter, [Pixelblog 62 – Landscape Backgrounds](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Date: 2026-05-27
- Kind: practitioner rule (tutorial with step images)
- Establishes: a repeatable per-layer recipe (saturation down, contrast down, hue toward the sky) and the trick of reusing sky colours in far layers, which saves palette slots.
- Does not establish: numeric deltas per layer. No HSV values are given.
- Limits: daylight scenes on a 192x144 canvas. Dusk and night are not covered.
- Confidence: high. Matches classical atmospheric perspective and every other source.
- Implication: rule for us: `layerColour(L) = lerp(baseColour, skyColourAtThatHeight, t_L)` with t about 0 / 0.25 / 0.5 / 0.75 for fg / mid / far / farthest, and contrast between the light and shadow tones shrinking by the same factor. The farthest layer's shadow colour should be one of the sky gradient's own colours. In our dusk setting the "sky colour" is warm orange-pink near the horizon, so distant islands and ships turn toward pink-violet, not toward blue.

**F1.2 Hue can run warm-to-cool with distance, or the reverse.**
- Claim: In the valley and desert scenes the hue runs warm in front to blue far away. Desert sand goes deep orange → light yellow → light blue at the horizon, and desert shadows go dark red → lighter violet → faded blue. In the forest scene the shift runs the other way: near greens start as dark blue tints and warm toward yellow at the sunlit edges. Detail also drops with distance: the nearest grass uses thick, short, single-pixel vertical streaks, the next plane uses clusters at most 1–2 px tall, and farther planes show no blades at all.
- Source: [Pixelblog 62](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Date: 2026-05-27
- Kind: practitioner rule
- Establishes: shadows move through the hue wheel with distance (red → violet → blue), and texture density per layer has a ceiling.
- Does not establish: which direction suits a dusk sea.
- Limits: three example scenes, each with at most 15–16 colours.
- Confidence: high
- Implication: rule for us: shadow hue per layer steps from warm (fg: dark red-brown) through violet (mid) to the sky's blue-violet (far). Texture budget: fg may use 1-px detail marks, mid only clusters ≥2 px, far only silhouettes with one internal tone. A whole background of 15–16 colours is a proven budget.

**F1.3 Parallax needs depth that is already there; few layers suffice.**
- Claim: "Parallax scrolling is well suited for layered scenes that exhibit atmospheric perspective," and "it may not be convincing if your scene doesn't already convey depth when static." In the side-view tiles post: more layers give more depth, but "just a few is usually enough."
- Sources: [Pixelblog 23 – Parallax Scrolling](https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling); [Pixelblog 28 – Side View Tiles](https://slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles) (from the search snippet; I did not open the full page)
- Date: 2019-11-12; 2020-05-21
- Kind: practitioner rule
- Establishes: colour separation comes first, motion second.
- Does not establish: an exact optimal count.
- Limits: one author (counts as ONE source).
- Confidence: medium-high
- Implication: test every background as a still image first. If the layers do not separate in a greyscale thumbnail, adding parallax will not fix it. Default: 4 layers (sky, far, mid, fg) plus an optional fg occluder strip.

**F1.4 Whole-pixel parallax speeds.**
- Claim: Start the farthest layer at 1 px per frame. Each nearer layer takes the next faster speed that divides the loop width evenly (for a 96-px width: 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48). Avoid speeds below 1 px/frame (they "may look jittery"). Sub-pixel moves are impossible on a pixel grid. Total frames in the loop = loop width. Looping props (e.g. a 4-frame car) must have frame counts that divide the total. "Balanced layers without dominant points of interest help hide the loop." Run motion tests early.
- Source: [Pixelblog 23](https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling)
- Date: 2019-11-12
- Kind: practitioner rule
- Establishes: a concrete method for choosing speeds that loop cleanly with no shimmer.
- Does not establish: perceptual best ratios. These are divisibility rules for clean GIF loops, not depth-perception measurements.
- Limits: written for looping autoscroll GIFs. A camera that follows the player is a different case.
- Confidence: high for the mechanics
- Implication: rule for us: positions are `round(cameraX * factor_L)` in ART pixels (not screen pixels), with factor about 0.1 (sky/far clouds), 0.25 (far islands), 0.5 (mid ships/rocks), 1.0 (deck), 1.25–1.5 (foreground rigging/rope occluders). Tiled layer widths should have many divisors (640 = 2^7·5 works well). No tiled layer may hold a prominent landmark that repeats visibly within one screen.

**F1.5 Far clouds belong in the sky gradient.**
- Claim: The farthest clouds are baked into the sky gradient. The nearest clouds sit among the mountains and carry the most contrast and detail.
- Source: [Pixelblog 62](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Date: 2026-05-27
- Kind: practitioner rule
- Establishes: clouds follow the same per-layer contrast rule as land.
- Does not establish: cloud shapes or motion.
- Limits: daylight only.
- Confidence: high
- Implication: draw sky bands first, then cut far clouds into the bands using only band colours, and give only the near cloud layer its own highlight (at dusk, a warm rim on the cloud's underside facing the sun).

### Inferences
- Since all our art is drawn by code, F1.1–F1.2 can be one function: given the sky gradient and a layer index, return that layer's 3-tone ramp. That keeps hundreds of background props consistent automatically, which is the C6 concern, without per-asset choices.
- Figures sit on the fg/deck layer at full saturation and contrast. The far layers' reduced contrast becomes the figures' readability margin, so background layers should never reach the fg's darkest outline value.

### Gaps
- No source gave measured numeric per-layer HSV deltas, or measured best parallax ratios. Both are craft conventions.
- I did not find primary material from Terraria's background artists, or Owlboy's parallax rationale. Reviews only say Owlboy uses "multiple layers of parallax" ([Wikipedia](https://en.wikipedia.org/wiki/Owlboy) and reviews in search results). A GDC 2017 Owlboy talk exists ([GDC Vault](https://gdcvault.com/play/1024144/contactUs)), but I could not view it.

---

## Q2. Colour scripts: how games plan mood across areas; how one scene's palette is chosen

### Takeaway
A colour script is a strip of small, simple thumbnails, one per story or emotional beat, showing only dominant shapes and colours. It is made early and kept as the reference every department checks against. Games use it the same way, and they add a fixed "colour vocabulary": a few hues with permanent meanings.

### Cited Findings

**F2.1 What a colour script is (Pixar method).**
- Claim: Eggleston, on his own initiative, made colour scripts for Toy Story: small pastel drawings of each scene concentrating on the basic colour. Romano says the purpose is mostly the emotional tone of each scene, conveyed through pure abstract shapes and colour. Eggleston called it "a map of the color". Made early, it serves as the reference across years of production, because lighting comes last. Pixar was the first studio to make one for every film, but did not invent the form.
- Sources: search summaries of [MoMA Pixar audio guide](https://www.moma.org/audio/playlist/192/2575), [Hyperallergic on The Art of Pixar](https://hyperallergic.com/610771/the-art-of-pixar-chronicle-books/), [Slashfilm on Romano's Up script](https://www.slashfilm.com/503975/cool-stuff-lou-romanos-color-script-for-pixars-up/). The MoMA Eggleston transcript returned 403 to me.
- Date: various (MoMA exhibition 2005–06; Art of Pixar book 2011)
- Kind: practitioner method (film), secondary write-ups
- Establishes: the method: sequence the beats, use tiny images, keep only dominant colour and shape, decide early.
- Does not establish: any rule for which colour fits which emotion.
- Limits: film, not games. I read secondary write-ups, not the primary interview.
- Confidence: high on the method
- Implication: before drawing new zones or fight stages, make a row of 64x36 thumbnails (1/10 of our canvas), one per zone or fight beat, each with one sky colour, one sea colour, one accent and the light direction. Check every new background against its thumbnail.

**F2.2 Colour script for a game: instinct pass, then vocabulary.**
- Claim: Beast Breaker's lead artist broke the story into beats and drew each simply in sequence. Pass 1 chose colours by instinct. Pass 2 found the repeated choices and turned them into a "color vocabulary", then edited the script to match. Rules: yellow (home farm) = "you want this, it's safe"; white stays readable on every background, so the hero is white; magenta "clashes with everything", so it marks enemy cores and corruption. The home colours fade out as the hero travels further into danger, and organic shapes give way to sharp angles. Each biome keeps one contrasting "sign of life" colour (purple flowers in an orange desert). The script then guided biome assets and character palettes.
- Source: Holly Green interviewing Jemma Salume, [Game Developer – How color scripting conveyed the emotional arcs of Beast Breaker](https://www.gamedeveloper.com/art/how-color-scripting-conveyed-the-emotional-arcs-of-beast-breaker)
- Date: 2022-04-29
- Kind: practitioner method, observed in a shipped game
- Establishes: a two-pass method, reserved meaning-colours, and the idea that home colours fade with distance from home.
- Does not establish: numbers, thumbnail counts.
- Limits: one game, one artist.
- Confidence: medium-high
- Implication: we already have reserved colours: the rarity hues. Rule for us: environments must not use LEGENDARY gold #FFD23C, MYTHICAL #FF2E63 or CALAMITY teal #19D3C5 at full saturation over large areas. Keep them for loot and story lights so they keep their "you want this" meaning (Beast Breaker's yellow). The dusk gold of the sky must sit visibly away from #FFD23C (more orange and lower in value) so a legendary item still stands out against a golden-hour sky. Give each sea zone one "sign of life" accent colour that is not a rarity colour.

**F2.3 One picture, many palettes (Ferrari).**
- Claim: One Ferrari picture switched between nine palettes to make different scenes. Some scenes run a full 24-hour cycle with light and shadow moving across surfaces "without altering or adding anything at all" to the pixel art. Nearly half of a 256-colour palette could stay unused in one scene. Palette rows were kept free for later features.
- Source: [Q&A with Mark J. Ferrari, Effect Games](http://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html)
- Date: c. 2010–2011 (page copyright 2011)
- Kind: practitioner statement, observed in shipped work
- Establishes: that a scene's mood (time, weather) can live entirely in the palette, separate from the drawing.
- Does not establish: how he picked each palette.
- Limits: indexed-colour era. We draw RGB by code, but the same separation applies.
- Confidence: high (primary)
- Implication: rule for us: draw every background prop in terms of RAMP INDICES (e.g. `ramp[layer][0..3]`), not literal hex. Then one table swap re-lights the whole scene: dusk / night / storm / calamity. This is the cheapest way to get many "places" from few assets.

### Inferences
- For hundreds of assets, F2.3's index-based drawing plus F2.2's reserved vocabulary does the consistency work. F2.1's thumbnails are only needed for the 5–10 key locations.
- The owner's praised "big golden-hour look" suggests the colour script should start at golden hour (home and safety), with danger zones drifting to storm grey-violet and night navy, ending at the CALAMITY navy+teal. That mirrors Beast Breaker's fading home colour. This is my proposal, not a sourced fact.

### Gaps
- I found no primary published colour script for Hyper Light Drifter, Sea of Stars or Celeste. Hyper Light Drifter interviews mention "a lot of use of color" and Pixar as an influence ([Game Developer 2013](https://gamedeveloper.com/business/the-ultra-modern-stylings-of-hyper-light-drifter)), but say nothing about method.

---

## Q3. Lighting in pixel art: rim light, coloured light, pools of light in dark scenes, light as focal point

### Takeaway
Set one main light first and shade everything to it. Add rim or back light only as a second, dimmer source, used to separate silhouettes from the background. In dark scenes, lights are drawn as masks over a darkened scene, and the bright pool becomes the focal point. Light must interact with the geometry (walls cut it) to feel real.

### Cited Findings

**F3.1 Fix the light source first; top-left or top-right.**
- Claim: "A light source should be established at the very start of any illustration." Overhead light feels most natural. Primary light is usually top-left or top-right. Hazy air softens cast shadows and clear air sharpens them. Mood comes from colour choice and the style of cast shadows.
- Source: Raymond Schlitter, [Pixelblog 6 – Light and Shadow](https://www.slynyrd.com/blog/2018/6/15/pixelblog-6-light-and-shadow)
- Date: 2018-06-15
- Kind: practitioner rule
- Establishes: one global light direction per scene; shadow hardness follows the atmosphere.
- Does not establish: colours for light and shadow.
- Limits: beginner-level.
- Confidence: high
- Implication: rule for us: every scene declares `light = {dir, colour, hardness}`. At dusk the sun is low and to one side, so the light dir is nearly horizontal (e.g. from the right). Highlights go on the side of each prop facing it. Fog and storm scenes give cast shadows a 1-px soft edge (one intermediate tone); clear dusk gives hard edges.

**F3.2 Rim light = secondary, dimmer, behind; used for separation.**
- Claim: Rim light looks "almost like a bright outline" when light comes from behind, and is "usually cast by a secondary, dimmer light" ([Pixel Grimoire](https://medium.com/pixel-grimoire/how-to-start-making-pixel-art-4-f57f51dcfa02)). Add extra lights only "after you've done your initial shading with the main light source" ([OpenGameArt ch. 4](https://opengameart.org/content/chapter-4-shadow-and-light)). Rim light helps separate a subject from the background (ImagineFX, via [PressReader](https://www.pressreader.com/australia/imagine-fx/20141010/281865821712703)). The Androidarts author prefers front-side-top light for form and uses "fancy colored back/rim light" only to set mood ([Androidarts pixel tutorial](https://www.androidarts.com/pixtut/pixelart.htm)). One indie team's shader finds a sprite's outermost pixels and recolours them by the light they receive ([xDasher devlog](https://pixel-beef.itch.io/xdasher/devlog/192949/4-things-we-did-to-add-light-and-depth-to-our-pixel-art-game)).
- Date: various (2014–2021)
- Kind: practitioner rules (several independent tutorials)
- Establishes: rim light's role (separation, mood) and its order (after main shading).
- Does not establish: how often to use it.
- Limits: mostly from search snippets. I did not read each page in full.
- Confidence: medium-high (independent agreement)
- Implication: rule for us: a dusk rim light is a 1-art-px line of the sky's brightest warm colour on the edge pixels facing the sun, drawn INSIDE the dark outline (it replaces the outline pixel's inner neighbour, not the outline itself). Use it on figures and monsters standing against a dark sea, and skip it against a bright sky, where the silhouette already reads.

**F3.3 Pools of light as masks that walls cut.**
- Claim: Celeste's lights "needed to actually hit walls". Each light is drawn to a texture, then every wall draws a single-quad shadow projection over it to cut it out. Light colour is multiplied by a channel mask in a shader. They used one 2048x2048 atlas with lights capped at 256x256 and one light per RGBA channel, so 256 lights in one mask pass plus one screen pass, at a 320x180 game resolution.
- Source: Noel Berry, [Remaking Celeste's Lighting](https://www.noelberry.ca/posts/celeste_lighting)
- Date: 2017-09-25
- Kind: observed in a shipped game (developer's own write-up)
- Establishes: a cheap, proven way to get light pools that occlusion cuts in a low-res pixel game.
- Does not establish: falloff curve, darkness level, art rules.
- Limits: programmer's view; no colour guidance.
- Confidence: high
- Implication: for our canvas (640x360, about 2x Celeste's), a light pool can be a radial gradient QUANTISED to 3–4 discrete rings (to stay pixel-art), multiplied over a darkened scene and cut by the silhouettes of masts and hulls. Rule for us: the brightest pixel on screen in a dark scene belongs to the story light (a lantern, a lure, a chest). This matches the owner's favourite: one glowing lure lighting a huge body.

**F3.4 Light as atmosphere in shipped games (Eastward, Sea of Stars).**
- Claim: Eastward uses shader textures and a lighting system in its custom engine to convey atmosphere, weather and time of day, with "intricate fog layers and sunlight beams" at dawn and dusk. Artists hand-paint each asset's bump map so it lights correctly ([Game Developer, Eastward](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures), 2021-10-11, Tommo Zhou). A Red Bull interview describes deferred shading so designers can place many lights and shift ambient tones ([Red Bull](https://www.redbull.com/us-en/eastward-interview), from the search snippet). Sea of Stars has a fully dynamic day/night lighting system that puzzles use, and per previews it reacts to weather, eclipses and blood moons ([Nintendo Life](https://www.nintendolife.com/news/2020/03/hands_on_first_impressions_of_sea_of_stars_the_next_project_from_the_messenger_dev_sabotage), [TechRaptor](https://techraptor.Net/gaming/news/sea-of-stars-gameplay-clip-shows-day-night-cycle)).
- Date: 2020–2021
- Kind: observed in shipped games (press and dev interviews)
- Establishes: top modern pixel games treat dynamic light as a layer over flat-shaded sprites, and dawn/dusk get extra fog and god-ray layers.
- Does not establish: technique details. Sabotage has published no primary technical write-up that I found.
- Limits: press-level detail.
- Confidence: medium
- Implication: our dusk scenes should have 2 cheap "beam" layers: diagonal sun shafts in a low-alpha warm colour quantised to 2 tones, angled to match `light.dir`, plus one low fog band at sea level. Normal-mapped sprites are out of scope for code-drawn art, but the beams and fog get most of the effect.

### Inferences
- Celeste uses lights as masks, Ferrari uses palette swaps, and Eastward uses fog and beam layers. All three keep lighting SEPARATE from the base drawing. For a code generator that means: draw base sprites in neutral ramp indices, then apply a scene light pass (tint + rim + pools). That is how hundreds of assets stay consistent.

### Gaps
- I found no source with numeric guidance on how dark the ambient should be in a "pools of light" scene, or how big a pool should be relative to the figure. No primary art-side material on Hyper Light Drifter's lighting either.

---

## Q4. Rendering water, waves, foam, reflections, storms, rain, lightning, night skies, fog and underwater; colour cycling and day-night shifts

### Takeaway
Side-view sea surfaces are built on a sine-like wave made of a chain of ovals, with crests steeper than troughs. Reflections are a flipped, slightly shortened, rippled copy. Ferrari-style colour cycling animates water, rain and snow with no extra frames by moving colours along fixed pixel paths. Ordered dither suits smooth surfaces, and diffusion dither only suits chaotic foam. Underwater and night rest on painting craft (depth → darker and bluer; fog flattens contrast). I found few pixel-specific primary sources for storms and lightning.

### Cited Findings

**F4.1 Wave shape: chain of ovals, steep crests.**
- Claim: Water animation starts from "a chain of ovals" (which tiles and tests the loop). "The crests of surface waves are actually slightly steeper than the inverse dips." Use circles for short, deep waves and wide ovals for shallow, wide waves. Pairing ovals asymmetrically gives more realistic surface waves. Check the shape before animating.
- Source: Raymond Schlitter, [Pixelblog 10 – Water in Motion](https://slynyrd.com/blog/2018/10/12/pixelblog-10-water-in-motion)
- Date: 2018-10-12
- Kind: practitioner rule
- Establishes: the side-view wave profile.
- Does not establish: frame counts for open-sea swells, or foam.
- Limits: made in After Effects, though the author says it carries over to pixel art.
- Confidence: high
- Implication: rule for us: wave profile `y(x) = A·sin(kx) + A·0.3·sin(2kx + π/2)`, or any shape that makes crests narrower than troughs, sampled to whole art pixels. Open sea: A about 3–6 art px, wavelength about 48–96 art px. Near hull: shorter. Draw far wave rows with smaller A and less contrast (F1.1).

**F4.2 Reflections and sparkle.**
- Claim: A reflection starts as a flipped image with added highlights, often "slightly shortened". A low-speed, low-amplitude ripple gives subtle motion, and a 2-second loop worked. Sparkle on the surface is a 6-frame loop of simple linear movement, and the lighter reflective areas should line up with highlights in the sky's clouds. A waterfall has three parts: mouth (bright, many reflections), flow (vertical bands that sag, darken and break apart lower down), and splash (loops in sync with the flow).
- Source: [Pixelblog 10](https://slynyrd.com/blog/2018/10/12/pixelblog-10-water-in-motion)
- Date: 2018-10-12
- Kind: practitioner rule
- Establishes: reflection construction, and the rule that water highlights must line up with the sky.
- Does not establish: how dark a reflection should be.
- Confidence: high
- Implication: rule for us: the sun or moon reflection is a vertical column of horizontal 1-px dashes below the light source, dashes getting shorter and sparser toward the viewer, cycling over 6 frames at about 100–120 ms per frame. Ship reflections: flip, compress to about 70–80% height, offset each row by `round(1.5·sin(row·0.6 + t))` art px, tinted toward the sea's mid tone. Kingdom's sparkly reflective river (made by rendering the scene from a camera below) is a shipped example of how much a reflective strip adds to a side-view world ([Retronator](https://medium.com/retronator-magazine/the-fall-and-rise-of-kingdom-f6a3da699f0d); [Game Developer interview](https://gamedeveloper.com/audio/dev-interview-thomas-van-den-berg)). The method's details were not in the results.

**F4.3 Colour cycling: water, rain, snow, foliage, with no frames.**
- Claim: Colour cycling leaves each pixel in place and moves colours through a loop. Neighbouring pixels are offset so bands seem to travel, which Ferrari compares to theatre marquee lights ([HandWiki, citing Ferrari's GDC 2016 talk](https://handwiki.org/wiki/Color_cycling)). Raindrops and snowflakes are a bright dot or dash moving along a path of colours matched to the background, so the trail reads as transparent. Rain/snow gradients use NO dither ("solid, straight-edged bands of color"). In clear weather the rain palette slots were reused for rainbows or stars. Water reflections cycle the same way as foliage. Leaves are edged with two "clown colours" so moving gradient bands make them sway. Scenes took 3 days to 3 weeks.
- Source: [Q&A with Mark J. Ferrari](http://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html); talk: Mark Ferrari, "8 Bit & '8 Bitish' Graphics – Outside the Box", GDC 2016 ([GDC Vault](https://gdcvault.com/play/1023586/8-Bit-8-Bitish-Graphics); [YouTube](https://www.youtube.com/watch?v=aMcJ1Jvtef0), not watched by me); live demos at [effectgames canvascycle](http://www.effectgames.com/demos/canvascycle/?sound=1)
- Date: Q&A c. 2010–11; talk March 2016
- Kind: practitioner rule, observed in shipped work (LucasArts-era games, Thimbleweed Park)
- Establishes: a whole toolkit of ambient motion from palette changes alone.
- Does not establish: our RGB canvas setup. It must be emulated (e.g. by drawing with index buffers and remapping per frame).
- Limits: indexed-colour hardware.
- Confidence: high (primary)
- Implication: rule for us: water shimmer, rain, waterfall flow and lantern flicker can be written as "index buffers + rotating colour table": store per-pixel `phase` (0..N-1), colour = `cycle[(phase + t) mod N]`, N about 4–8, step every 80–150 ms. This is cheap, fully code-driven, and gives the hand-made Ferrari look. Rain: diagonal 1×3 px dashes whose cycle colours are the background colour + 1 lighter step, with no dither.

**F4.4 Dither choice by surface.**
- Claim: Ferrari mostly uses patterned (ordered) dither "because I want the effect to look smooth and precise". He used diffusion dither only for the chaotic foam where a wave collapses in a sea-cave scene, and says diffusion would look bad on the smooth wave face. Random dither is too fractured.
- Source: [Ferrari Q&A](http://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html)
- Date: c. 2010–11
- Kind: practitioner rule
- Establishes: a material-based dither rule: smooth → ordered, chaotic foam → diffusion.
- Confidence: high
- Implication: rule for us: sky gradients and smooth swells use a Bayer 2x2/4x4 ordered dither (or none, in flat bands). Only breaking crests and spray use scattered diffusion-style foam pixels in foam #E8FFF9 / near white. Never random-noise dither on large areas.

**F4.5 Day-night as palette, not redraw.**
- Claim: Ferrari scenes run a full 24-hour cycle by palette alone ([Ferrari Q&A](http://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html)). Sea of Stars ships a seamless dynamic day/night cycle ([Nintendo Life](https://www.nintendolife.com/news/2020/03/hands_on_first_impressions_of_sea_of_stars_the_next_project_from_the_messenger_dev_sabotage)). Eastward adds fog layers and sunlight beams at dawn and dusk ([Game Developer](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures)). To plan a night version of a scene, one guide suggests building a palette with the same number of colours and mapping each colour across by hand ([Adobe pixel-art palette page](https://www.adobe.com/uk/products/firefly/discover/pixel-art-colour-palette.html), from the search snippet, weak source).
- Kind: observed in shipped games + practitioner
- Confidence: high for the principle
- Implication: keep a `timeOfDay → rampTable` map with 4 key tables (golden hour, dusk, night, storm), each the SAME length, and interpolate in steps (not continuously) so colours stay on-palette.

**F4.6 Night sky, moon, fog (thin sources).**
- Claim: Stars as single pixels or small clusters of varied brightness, and a hazier, lighter tone near the horizon ([Cal Poly blog, from the search snippet](https://grandavehousing.calpoly.edu/blog/create-stunning-pixel-art-skies-1764805147), weak source). Fog softens light, blurs edges and fades colour ([Clip Studio tips](https://tips.clip-studio.com/en-us/articles/11478), painting). Moonlight on water: deep blues and blacks with a pale yellow-green highlight ([pixie.haus example](https://pixie.haus/pixelart/282970/moonlit-water-reflection-night-scene-game-asset), one asset).
- Kind: opinion / weak practitioner
- Confidence: low-medium
- Implication: rule for us: night sky = 3–4 navy bands (darkest at the top, lightest just above the horizon), stars as 1-px dots in 2–3 brightness levels with about 5% as 2x2 "plus" stars, a few twinkling by colour cycling. Moon reflection follows F4.2 in a pale cool yellow, not white. Fog = a horizontal band in which every layer's colour is pulled further toward the fog colour (F1.1 with t raised), not a semi-transparent overlay over figures.

**F4.7 Underwater (painting and 3D sources only).**
- Claim: Shallow scenes are brighter and more dynamic, deep ones diffuse and dark, and colour is the hardest part. Light rays go on their own layer at low opacity ([Creative Bloq](https://www.creativebloq.com/digital-art/how-paint-underwater-lighting-effects-41514720)). Water reads as a gradient from the surface down to deep blue, with caustics sharp near the surface and blurrier deeper ([80.lv caustics](https://80.lv/articles/working-with-underwater-caustics-in-real-time)). A pixel-art water shader with caustics, specular and foam layers exists for Godot ([godotshaders](https://godotshaders.com/?p=6430)).
- Kind: practitioner (non-pixel)
- Confidence: medium (principles), low (pixel specifics)
- Implication: rule for us: underwater uses the F1.1 depth recipe applied vertically, with the "sky colour" replaced by the deep-water colour, so value and saturation drop with depth. Caustics are 1-px bright wavy lines near the top 1/4 only, cycled by colour. God rays are 2-tone diagonal bands, also fading by depth.

### Inferences
- Storms: by F1.1, a storm raises haze (t up), and by F3.1 cast shadows soften. Lightning can be a 1–2 frame palette swap of the whole scene to a high-key table (palette flash), which is the Ferrari method applied to weather. This is my inference; I found no source.

### Gaps
- I found no primary pixel-art source on storms, lightning bolts, or foam on open-sea swells. C4 (VFX) may cover lightning and splashes.
- I could not watch the Ferrari GDC 2016 video. The details here come from his written Q&A.

---

## Q5. Environmental storytelling with few assets

### Takeaway
Treat the environment as a character. Show the results of past events (decay, ruins next to the living world) without showing who caused them, and let colour and texture contrast carry the story. Keep scenes legible and lived-in, larger than the player. Since mood can live in palette and light (Q2, Q3), one asset set can make many places.

### Cited Findings

**F5.1 Environment as character; show results of past events.**
- Claim: "The environment is a character and you tell its story with as many subtle or dramatic transitions as possible." Inhabited areas show growth, while uninhabited temples and dungeons show decay, "struggling" against time. Ruins placed beside modern areas suggest loss. Bauer likes showing "the results of past events" without the cause, inviting speculation. An early overgrown temple hints at a later plot. Even unnoticed, this makes places feel real.
- Source: Joel Couture interviewing Adrian Bauer and Simon Andersen (Owlboy), [Game Developer](https://gamedeveloper.com/art/using-graphics-to-express-character-and-theme-in-i-owlboy-i-)
- Date: 2016-09-28
- Kind: practitioner opinion, observed in a shipped game
- Establishes: a storytelling grammar: growth vs decay, aftermath without the agent.
- Does not establish: asset counts or reuse methods.
- Confidence: medium-high
- Implication: rule for us: give every sea zone 1–2 "aftermath" props made from existing assets, recoloured and broken: a half-sunk mast, a chest lid floating open, a scorched sail, claw-scraped hull planks. Use these instead of new set pieces. Decay = desaturate one step + chip the silhouette by 1–3 px notches + add moss/barnacle clusters.

**F5.2 Legible, lived-in, larger than the player.**
- Claim: The fixed 2D camera gives control but the world must be adjusted so scenery never hides the player. Verticality and elevation make areas feel dense. Worlds should feel bigger than the player, lived-in, and with history (Tommo Zhou). Eastward contrasts painterly environments with flatter-shaded characters (search summary).
- Source: [Game Developer – Eastward](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures)
- Date: 2021-10-11
- Kind: practitioner, shipped game
- Confidence: medium
- Implication: rule for us: foreground occluders (ropes, rigging, rails) may cross at most about 10–15% of a figure's height and never its face. Backgrounds can carry more texture than figures (Eastward's painterly bg vs flat characters), as long as they stay lower in contrast (F1.1).

**F5.3 Constraint as a style engine.**
- Claim: Kingdom's developer chose pixel art because it is "economical" and gives the shortest path from sketch to engine ([Game Developer 2019](https://gamedeveloper.com/design/-i-kingdom-two-crowns-i-and-the-practical-intersection-of-pixel-art-and-roguelike-design), from the search snippet). Its look came from flat, watery Dutch landscapes and Amsterdam canals ([Retronator](https://medium.com/retronator-magazine/the-fall-and-rise-of-kingdom-f6a3da699f0d)). Hyper Light Drifter's lead moved to pixel art for efficiency but "didn't want to do ugly pixel art", stressed visual storytelling, and cited Pixar ([Game Developer 2013](https://gamedeveloper.com/business/the-ultra-modern-stylings-of-hyper-light-drifter)). Ferrari got nine scenes from one picture by palette swaps ([Ferrari Q&A](http://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html)).
- Kind: practitioner opinion, shipped games
- Confidence: medium
- Implication: the multiplier for memorable places is: same props × different palette tables (time/weather) × different story light × 1–2 aftermath props. Rule for us: a "new place" = new colour-script thumbnail + new ramp table + one landmark silhouette on the far layer (a lighthouse, a giant skeleton, a whirlpool) + one story light. Not new tiles.

### Inferences
- The owner's praised image (huge monster, one glowing lure, one focal glow) already follows all three Q3/Q5 rules: scale, one story light that is the brightest pixel, and aftermath readable on the body. That gives a template for "memorable place" scenes: one oversized landmark silhouette, one light, everything else lowered in contrast.

### Gaps
- I found no primary source on Terraria's background design, or on how Kingdom built biome variety from few assets. I did not open the Kingdom water-reflection explanation that Retronator mentions.

---

## Source list (primary first)
- Raymond Schlitter (Slynyrd) Pixelblog: [62 Landscape Backgrounds](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds), [23 Parallax Scrolling](https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling), [10 Water in Motion](https://slynyrd.com/blog/2018/10/12/pixelblog-10-water-in-motion), [6 Light and Shadow](https://www.slynyrd.com/blog/2018/6/15/pixelblog-6-light-and-shadow), [28 Side View Tiles](https://slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles). This is one author, so it counts as ONE source.
- Mark Ferrari: [Q&A, Effect Games](http://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html); [GDC 2016 talk](https://gdcvault.com/play/1023586/8-Bit-8-Bitish-Graphics); [HandWiki colour cycling](https://handwiki.org/wiki/Color_cycling)
- Noel Berry: [Remaking Celeste's Lighting](https://www.noelberry.ca/posts/celeste_lighting)
- [Beast Breaker colour script (Game Developer 2022)](https://www.gamedeveloper.com/art/how-color-scripting-conveyed-the-emotional-arcs-of-beast-breaker)
- [Owlboy graphics and theme (Game Developer 2016)](https://gamedeveloper.com/art/using-graphics-to-express-character-and-theme-in-i-owlboy-i-)
- [Eastward (Game Developer 2021)](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures)
- Pixar colour scripts (secondary): [MoMA audio](https://www.moma.org/audio/playlist/192/2575), [Hyperallergic](https://hyperallergic.com/610771/the-art-of-pixar-chronicle-books/), [Slashfilm](https://www.slashfilm.com/503975/cool-stuff-lou-romanos-color-script-for-pixars-up/)
- Sea of Stars (press only): [Nintendo Life 2020](https://www.nintendolife.com/news/2020/03/hands_on_first_impressions_of_sea_of_stars_the_next_project_from_the_messenger_dev_sabotage)
