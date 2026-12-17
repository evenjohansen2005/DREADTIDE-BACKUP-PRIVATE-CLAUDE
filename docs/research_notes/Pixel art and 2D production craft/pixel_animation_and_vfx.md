# C4: Pixel animation and pixel VFX, executed at low resolution

Scope note: hit-stop, screen shake, Celeste squash numbers, anime impact frames, integer scaling and dithering shimmer are already in `Brain science and cinema for reveals/game_feel_and_anime_craft.md` (sections 2 to 5). They are not repeated here. These notes cover how the frames and effect sprites are drawn in pixels.

Source quality, read first: The best primary text sources reachable in this session were Raymond Schlitter's (SLYNYRD) Pixelblog posts, a Game Developer postmortem on 2D part rigs (Blightbound), a write-up of Mariel Cartwright's GDC 2014 Skullgirls talk, and a Kenney guide on effect sprites. Pedro Medeiros' (saint11) tutorials are animated GIFs with almost no text, so a text fetch can't read what they say; only their topic list could be confirmed. Paul Robertson, Metal Slug's own staff, Brandon James Greer and AdamCYounis returned no fetchable text sources here. The Dead Cells 3D-pipeline article (Game Developer, Jan 2018, Thomas Vasseur) came up in search, but both fetch attempts returned index pages, so only the search snippet is used. Several findings come from asset-store listings and forums, and they are marked low confidence.

Each finding uses the brief's 9 fields: Claim / Source / Date / Kind / Establishes / Does not / Limits / Confidence / Implication.

---

## 1. Frame counts and timing that work for idle, walk/run, attack, hurt, death at 55-68 px

### Takeaway
Practitioners build cycles from a few strong key poses and then set the timing, rather than adding frames. A run or walk takes 4 to 8 frames: 4 keeps only the keys, 6 is the default that "works well in most cases", and 8 is the smooth ceiling. The same motion with half the frames is held twice as long (8 frames x 80 ms becomes 4 frames x 160 ms). Attacks use uneven timing: short holds on the anticipation and follow-through poses and 50 ms frames through the strike. Most pixel games make attacks snappier than tutorials do. No primary source gave numbers for hurt or death.

### Cited Findings

**F1.1 Run cycle: 8 frames at 80 ms each, cut to 4 frames at 160 ms each. "6-frame cycles work well in most cases." Mega Man runs on 3 drawn frames (4 in the loop, with the pass frame used twice).**
- Source: Raymond Schlitter, [Pixelblog 8: Intro to Animation](https://www.slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation)
- Date: 2018-08-19
- Kind: practitioner rule, plus a shipped game (Mega Man)
- Establishes: a frame budget for locomotion, and that removing frames needs longer holds so the cycle keeps the same speed. Keyframes should be readable on their own. "Too many in-betweens can make motion look sluggish."
- Does not: give a sprite height. The examples are small sprites.
- Limits: one artist's practice.
- Confidence: high (that this is common practice).
- Implication: `run = 6 frames x ~100 ms` as the default. Low-cost crew get `4 x 160 ms`, the hero or a boss gets `8 x 80 ms`. Keep `frames x ms_per_frame` (the cycle length) the same when the frame count changes.

**F1.2 Walk cycle: 8 frames is the optimum. 6 drops the least important frames and still stands alone. 4 keeps the key poses but feels "somewhat lacking". Frame 1 (contact) is the lowest point of the body, frame 3 (pass) the highest, and frames 5-8 mirror 1-4. The head bob should be a triangle wave, not a sine wave. Going beyond 8 frames is "an aesthetic choice, not a functional necessity".**
- Source: Schlitter, [Pixelblog 50: Human Walk Cycle](https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle)
- Date: 2024-05-24
- Kind: practitioner rule (traced from 60 fps video reference: a 72-frame raw slice reduced to 8 keys)
- Establishes: the pose order and the vertical bob pattern. A single pixel matters: "Moving the breast down one pixel on the contact frame makes all the difference."
- Does not: give ms per frame or the sprite's height. Schlitter only says the sprites are larger than his usual.
- Limits: one artist. The sprites are larger than his usual work but of unstated size.
- Confidence: high.
- Implication: generator rule for walk: `body_y_offset = [0(low,contact), 0, -1(high,pass), 0]`, mirrored for frames 5-8, in whole art px. At 55-68 px tall, a 1-2 art px bob is enough. Keep clothing fold lines few and anchored to the same points on every frame.

**F1.3 Top-down run: 6 frames. Head bob per stride is down 1 px, down 1 px, up 2 px, so the body rises faster than it falls. Idle uses offset timing that holds the extremes longer. Hair shifts only in idle frames 2 and 4.**
- Source: Schlitter, [Pixelblog 55: Top Down Character Animation](https://slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation) (26x32 px dummy)
- Date: 2025-03-24
- Kind: practitioner rule
- Establishes: uneven easing done in whole pixels, and cheap secondary motion (see 2.x).
- Does not: give a frame count or timing for idle.
- Limits: top-down view and a 32 px sprite, not side-view at 60 px.
- Confidence: medium-high.
- Implication: for side-view, `run_bob = [-1,-1,+2]` per stride. Rising fast and falling slow reads as springy. At about 60 px it can scale to `[-1,-1,+2]` or `[-1,-2,+3]`; test it.

**F1.4 Attack timing example: a 6-frame sword attack timed 100, 50, 50, 50, 100, 50 ms (about 400 ms total). The 100 ms frames are holds on the anticipation and follow-through poses.**
- Source: Schlitter, [Pixelblog 56: Top Down Character Attack Animation](https://www.slynyrd.com/blog/2025/5/23/pixelblog-56-top-down-character-attack-animation), as quoted in a search snippet. The page itself was not fetched.
- Date: 2025-05-23
- Kind: practitioner rule
- Establishes: the shape of attack timing: hold, fast, fast, fast, hold, settle.
- Does not: separate frame-data style active frames from visual frames.
- Limits: only seen via a snippet, and the view is top-down.
- Confidence: medium.
- Implication: default player light attack = `[wind-up 100][strike 50][strike/smear 50][contact 50][follow-through hold 100][recover 50]`. Heavy weapons stretch the wind-up and recovery (F1.5). Enemy wind-ups should be longer than the player's (F1.6).

**F1.5 Melee: "Usually a single smear frame can get the job done". Smears "should always be few and fast". The follow-through is held "a slight moment longer". Heavy weapons need "a slower anticipation and recovery". Limbs and weapons are "slightly elongated at the max extent". Overshoot: shift the stance 1 px for one frame after recovery. "Most pixel art games … can get away with even fewer frames than my examples." The sword arc covers about 90 degrees, from above the head to straight in front.**
- Source: Schlitter, [Pixelblog 9: Melee Attacks](https://slynyrd.com/blog/2018/9/8/pixelblog-9-melee-attacks)
- Date: 2018-09-08
- Kind: practitioner rule
- Establishes: a smear budget of about 1 frame per strike, overshoot measured in pixels, and stretching limbs at the extreme pose.
- Does not: give frame counts or ms (those are in the GIFs).
- Limits: one artist.
- Confidence: high.
- Implication: `smear_frames_per_strike = 1` (max 2 for big swings). At the extreme pose, lengthen the weapon or arm by +1 to +3 art px. After recovery, a 1-frame 1 px overshoot. Heavy weapon: wind-up x1.5-2 and recovery x1.5-2 compared with a light one.

**F1.6 Skullgirls (Mariel Cartwright, GDC 2014 Animation Bootcamp): "even a frame of anticipation" makes a move much more readable. A single overshoot frame that pulls back adds power and can be combined with a smear. Player characters and enemies need different amounts of anticipation. When frames are limited, spend them on the key moments, and use follow-through (hair, details) to fill gaps where there are no in-betweens. A good smear shows the start pose, the motion and the end state. Motion only has to read; individual frames don't have to look right.**
- Source: talk on [GDC Vault](https://gdcvault.com/play/1020575/Animation-Bootcamp-Fluid-and-Powerful); summary at [80.lv](https://80.lv/articles/tips-on-making-fluid-and-powerful-animations). A Siliconera write-up mentions a "six-frame punch" but returned 403.
- Date: talk 2014. Write-up about 2020.
- Kind: practitioner rule from a shipped fighting game (hand-drawn HD, not low-res pixel art)
- Establishes: the minimum anticipation is 1 frame, overshoot is 1 frame, and enemies need more anticipation than players.
- Does not: give per-move frame data. The write-up is secondhand.
- Limits: Skullgirls sprites are high-res, so applying this to pixel art is an inference.
- Confidence: medium-high.
- Implication: player attacks need ≥1 anticipation frame. Enemy attacks aimed at the player need a readable wind-up of several frames and ≥300 ms (our assumption, untested), because 9 to 17-year-olds must be able to react. A boss tell should be its biggest silhouette change.

**F1.7 Asset-store reference points for attacks and hit effects: a basic sword attack of 10 frames at 100 ms. Hit effects commonly 6 to 10 frames on 48x48 or 64x64 canvases.**
- Source: [pixelatedthunder devlog](https://pixelatedthunder.itch.io/animated-character-base/devlog/693691/added-basic-sword-attack-w-and-without-vfx); hit-pack listings summarised in search (e.g. [pimen battle VFX](https://pimen.itch.io/battle-vfx-hit-spark), [OpenGameArt hit animations](https://opengameart.org/content/hit-animation-frame-by-frame))
- Date: various, undated
- Kind: observed in commercial assets
- Establishes: market norms, not best practice.
- Does not: show that these counts read well.
- Limits: low authority.
- Confidence: low.
- Implication: treat 6 to 10 frames as the upper range for a hit effect. Our default should sit at the low end (see 4.x).

### Inferences
- At 55-68 px the counts in F1.1-F1.5 transfer directly. Those sources work at 26-64 px, which is close to our size, so we don't need Skullgirls-scale counts.
- "Timing on 2s and 3s" maps to 60 fps like this: 2s = 33 ms per drawing, 3s = 50 ms, 6 frames at 60 fps = 100 ms. Schlitter's 50/100 ms values match 3s and 6s at 60 fps. Suggested code rule: frame durations are multiples of 1/60 s, chosen from {33, 50, 67, 83, 100, 133, 160} ms.
- A proposed (unsourced) budget for our crew: idle 4 frames (holds of 200-300 ms on the extremes), walk 6, run 6, light attack 5-6, heavy attack 7-8, hurt 2-3, death 5-8 ending on a held last frame. These are our inference from the patterns above, not a cited standard.

### Gaps
- No primary source in this session gave frame counts or ms for hurt or death animations.
- Metal Slug's frame counts (it is well known for very high counts) could not be checked from a primary text source.
- Fighting-game frame data (startup / active / recovery measured at 60 fps) for 2D sprite games was not fetched. The other researcher's notes cover hit-stop only.

---

## 2. Smears and multiples, sub-pixel animation, squash/stretch on a grid, secondary motion, arcs, volume

### Takeaway
In pixel art, a smear is one frame that bridges two key poses with a stretched shape or a gradient band. Use one frame per strike. Sub-pixel animation changes the colours of pixels along an edge instead of moving the shape. It suits small, subtle motion such as breathing or a head nod, but if only the idle is sub-pixelled it blurs next to the other animations. Secondary motion is cheaply done by moving a hair or cloth highlight 1 px on a set rhythm. Parts drawn on separate layers (cape, gear) make it easy to animate.

### Cited Findings

**F2.1 A smear is a coloured shape that shows where an object came from and where it is going. It stands in for motion blur.**
- Source: Blender Studio, ["One thing I've learned from Sprite Fright, animation edition"](https://studio.blender.org/blog/one-thing-ive-learned-from-sprite-fright-animation-edition) (search snippet); Cartwright via [80.lv](https://80.lv/articles/tips-on-making-fluid-and-powerful-animations) (a smear shows the start pose, the motion and the end state, and can cover large gaps).
- Date: about 2021; 2014/2020
- Kind: practitioner rule (3D film and a 2D fighting game)
- Establishes: what a smear is for.
- Does not: give pixel-specific rules.
- Limits: neither source is pixel art.
- Confidence: medium-high.
- Implication: in pixel art, draw the smear frame as one flat shape. Its outer edge follows the weapon tip's arc from the previous key to the next. It fills with the weapon's light colour, or with white fading to the effect colour. Show it for exactly 1 frame of 33-50 ms.

**F2.2 Smears in pixel art "should always be few and fast". Smears use "color gradation".**
- Source: Schlitter, [Pixelblog 9](https://slynyrd.com/blog/2018/9/8/pixelblog-9-melee-attacks)
- Date: 2018. Kind: practitioner rule. Confidence: high.
- Establishes: a limit on how many smears to use.
- Does not: give smear colours.
- Limits: the colour rule is only described, not specified.
- Implication: a smear uses 2-3 colours from the weapon's ramp, brightest on the leading edge. No alpha.

**F2.3 A slash VFX is treated as the result of the swing. Commercial slash packs ship it as a separate overlay, not drawn into the body.**
- Source: [Slash FX tutorial #2, Slash Shape Fundamentals](https://jasontomlee.itch.io/slashfx/devlog/629732/tutorial-2-slash-shape-fundamentals) (search snippet; the fetch timed out)
- Kind: practitioner (asset maker). Confidence: low-medium.
- Implication: generate the slash arc as its own sprite, parented to the weapon hand, so one body animation can carry many weapon or rarity variants (common = grey arc, legendary = gold arc).

**F2.4 Sub-pixel animation changes "the colors of pixels, instead of outright moving pixels". It is used at low pixel counts because moving whole pixels causes big, jerky jumps. Metal Slug's Fio (an idle sprite 34 px tall) breathes and nods through colour shifts only, while her ponytail toggles 4 whole pixels. Higher-resolution art still uses colour shifting for perspective.**
- Source: ["Animator Techniques: Sub-Pixel Animation"](https://someanimatorwannabe.substack.com/p/animator-techniques-sub-pixel-animation), analysing Metal Slug and pointing to an Ansimuz video
- Date: undated Substack
- Kind: observed in a shipped game (Metal Slug), secondary analysis
- Establishes: the technique, and that a top arcade pixel game used it on a 34 px figure.
- Does not: give a palette rule for the shifting pixels.
- Limits: secondary source.
- Confidence: medium-high.
- Implication: our 55-68 px figures are about twice Fio's height, so a 1 px whole-pixel move is a smaller fraction of the body for us. Sub-pixel use should therefore be limited to the slowest motions (breathing, a gentle sway on a ship's deck). Implement it by swapping an edge pixel between the outline colour and the next tone up on alternating idle frames.

**F2.5 If only the idle is sub-pixelled, it can "read blurry" in play next to the whole-pixel animations.**
- Source: [PixelJoint forum thread](https://pixeljoint.com/forum/printer_friendly_posts.asp?TID=16389) (search snippet)
- Kind: practitioner opinion (forum). Confidence: low-medium.
- Implication: choose one approach per character and use it in every animation. Since our art is code-drawn with a hard 1 px dark outline, default to whole-pixel motion everywhere and allow sub-pixel only on interior tones, never on the outline.

**F2.6 Medeiros' (Celeste / TowerFall artist) 512x512 GIF tutorial series includes topics named Squash, Easings, Subpixel, MotionBlur, characterIdle, AttackSheet, Death, Impact, Explosion, Bullets, Breaking, Fire, SmokeSheet, Water, Electric, LightMagic, DarkMagic, Shine, Stars, Swords and RocketTrail.**
- Source: [saint11.art pixel-art tutorials index](https://saint11.art/blog/pixel-art-tutorials/)
- Kind: primary practitioner tutorials (images only)
- Establishes: that these effect types each have a practitioner tutorial worth having someone look at.
- Does not: let us quote them. Text fetching can't read the GIFs.
- Confidence: high (that they exist); none on their content.
- Implication: a human or vision pass over the GIFs (e.g. Impact, Explosion, SmokeSheet, Fire, Squash) would fill most of the VFX gaps below.

**F2.7 Secondary motion at small sizes: hair bounce "adds extra liveliness with little effort". The hair highlight shifts a small amount on a consistent rhythm, and capes and gear sit on separate layers from the base costume. Cartwright: when there's no budget for in-betweens, follow-through on hair and details fills the gap.**
- Source: Schlitter, [Pixelblog 55](https://slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation); Cartwright via [80.lv](https://80.lv/articles/tips-on-making-fluid-and-powerful-animations)
- Kind: practitioner rule. Confidence: high.
- Implication: in our paper-doll system, give each soft attachment (hat feather, coat tail, rope, bandana tail, hair) a lag of 1 frame behind the body bob with a max offset of 1-2 art px. That is a code-generatable secondary-motion rule.

**F2.8 Volume and line consistency: fold lines need "consistent tension anchor points and direction throughout all frames". Keep the details of folding lines minimal. "A single orphan or misplaced pixel in a looping animation is obvious."**
- Source: Schlitter, [Pixelblog 50](https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle); [Pixelblog 8](https://www.slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation)
- Kind: practitioner rule. Confidence: high.
- Implication: an automated check. For every looping clip, compare each frame's pixel count for each body-part colour. Flag differences above ±10% (our threshold, untested) as a volume pop. Flag single isolated pixels that appear in only one frame.

### Inferences
- Squash and stretch on a pixel grid can't be a smooth scale. It has to be whole-pixel redraws, e.g. landing = width +2, height -2 for 1 frame. The other researcher covers Celeste's scale numbers. The pixel-execution point is to round to whole art px and redraw rather than resample. Rotating or resampling pixel sprites makes jaggies (the [Godot forum](https://forum.godotengine.org/t/approach-animations/18310) snippet: pixel art "can't hold its shape when rotated").
- Arcs: Schlitter's 90-degree sword arc and the triangle-wave head bob show that paths are designed as stepped integer curves. A generator should sample the arc and round each frame's position to whole pixels.

### Gaps
- No primary pixel-art text source on "multiples" (drawing several copies of a limb in one frame). The technique is known from animation generally, but no pixel source was found.
- No source with numbers for squash ratios in pixels at about 60 px.

---

## 3. Big creatures with few frames: frames vs part rigs

### Takeaway
Big characters drawn frame by frame cost a lot of memory and labour, so screen-filling bosses get "few frames or lower crispness". Studios split them into parts, animate the parts on a skeleton (move, rotate, scale), and swap frames only on parts that need it (hands, mouths). Rotating pixel-art parts breaks the grid, so pixel rigs use part translation and pre-drawn part frames rather than free rotation. Hollow Knight split on-screen creatures larger than 500x500 into parts.

### Cited Findings

**F3.1 Blightbound / Awesomenauts (Ronimo): frame-by-frame sprite sheets allow anything (extreme squash, perspective, morphs) but use a lot of memory. One Awesomenauts character could use up to 16 MB and had to fit a 4096x4096 sheet, and "screen-filling bosses were limited to few frames or lower crispness". Blightbound switched to 2D skeletal animation plus frame-to-frame swaps on specific parts (hands, faces by switching layer visibility). They baked part transforms at 30 fps, interpolated to 60/144 fps, and needed "hold" keys for jumps between positions. 2D skeletons can't turn a head away from the camera, and horizontal sword swings need perspective. Blightbound used about 4,600 parts and about 65 MB for all characters.**
- Source: Joost van Dongen, ["Finding a suitable toolchain for animating Blightbound's 2D characters"](https://www.gamedeveloper.com/programming/finding-a-suitable-toolchain-for-animating-blightbound-s-2d-characters)
- Date: 2021-03-11
- Kind: observed in a shipped game, postmortem
- Establishes: the trade-offs between frames and rigs, the hybrid, and that hold keys are needed.
- Does not: cover pixel art. Blightbound is hand-painted HD.
- Limits: the memory figures are for HD textures. Our code-drawn art has no texture budget in the same sense.
- Confidence: high.
- Implication: build big sea monsters as rigs: body, head, jaw, eye or lure, and N tentacle segments as separate code-drawn parts. Animate by moving parts in whole art px, with frame swaps for the jaw (open, closed, roar) and eye (open, closed, glow). Use held keys (stepped motion) instead of smooth tweening, because this keeps the pixel look.

**F3.2 Hollow Knight's largest single sprite is reportedly 500x500, and bigger on-screen creatures are broken into separate parts. Death's Gambit: Afterlife packed a boss's parts into one 2048x2048 atlas.**
- Source: forum and secondary reports summarised in search ([GDevelop forum](https://forum.gdevelop.io/t/large-sprite-issues/49302), [foro3d on Death's Gambit](https://foro3d.com/en/2026/mayo/pixel-art-epico-en-gamemaker-el-arte-tecnico-de-deaths-gambit-afterlif.html))
- Kind: observed in shipped games, secondhand
- Confidence: low-medium.
- Implication: for our 300+ px giants, plan on parts, not whole frames.

**F3.3 Pixel parts can't be rotated freely without jaggies. One developer's rig works around this with a scaled-up atlas. Another notes a skeleton pays off when there are many swappable items.**
- Source: [Godot forum, "Approach animations"](https://forum.godotengine.org/t/approach-animations/18310); [Vapor Trails skeletal tutorial](https://sevencrane.itch.io/vapor-trails/devlog/214252/tutorial-basic-skeletal-animation) (search snippets)
- Kind: practitioner opinion. Confidence: medium.
- Implication: rule for code-drawn parts: rotate by redrawing the part at the new angle from its primitives (our art is code, so this is cheap), never by rotating a bitmap. Snap rotations to a small set, e.g. 8 to 16 angles, so each angle can be checked.

**F3.4 Dead Cells: the artist built animations in 3D, designing on key frames and only adding interpolated frames around them once the timing worked. The 3D models are rendered out to pixel sprites.**
- Source: Thomas Vasseur, "Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells", Game Developer, Jan 2018 (seen via search snippet and a [mirror listing](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells); the full text was not retrieved)
- Kind: observed in a shipped game. Confidence: medium.
- Implication: same as F1.1. Lock timing on keys first and add in-betweens last. (C6 covers the pipeline.)

### Inferences
- Make giants feel heavy with a few large part motions and slow holds, not many frames: e.g. a 4-key tentacle sway at 200-300 ms per key plus constant small secondary motion (fins, the glowing lure bobbing 1 px). The owner's favourite monster (one glowing lure) fits this. Spend frames on the lure and the jaw, and let the body move as a rigid part.
- A pixel-art boss's attack tell can be done with rig parts alone: pull the head back a few px over 300-500 ms, flash the eye, then lunge.

### Gaps
- Metal Slug bosses and Paul Robertson's work (e.g. Scott Pilgrim bosses) are widely discussed as frame-by-frame showpieces, but no primary text was retrievable in this session.

---

## 4. Pixel VFX: shapes, palettes, frame counts, solid vs alpha, layering, simplicity

### Takeaway
The practitioner sources agree on the pattern: a 1-2 frame bright flash, then a shape that grows and breaks up, then particles that scatter, shrink and fade. Edges stay hard (solid pixels, on/off alpha). Effects get checked against both light and dark backgrounds. Effect sprites can start as a handful of simple shapes. Commercial pixel hit effects run 6-10 frames. Few retrievable primary sources give per-effect numbers. The Medeiros GIF tutorials (F2.6) are the obvious next primary source.

### Cited Findings

**F4.1 An impact unfolds in stages: on the impact frame a big effect forms around the point of contact (a harder hit gets a bigger shape), then holes appear in it as weak points, then particles spread outward and fade over several frames.**
- Source: Toon Boom-style impact tutorial summarised in search via [80.lv: impact frames accents](https://80.lv/articles/learn-how-to-add-accents-to-your-animations-with-impact-frames)
- Kind: practitioner rule (2D animation, not pixel-specific). Confidence: medium.
- Implication: generator for a hit: frame 1 = solid star/burst shape (radius scales with damage tier); frames 2-3 = same shape with 2-4 holes cut and an outer ring; frames 4-6 = 3-6 shards moving outward 2-4 px per frame, shrinking 1 px per frame, gone by frame 6-7.

**F4.2 Phase model for a hit: contrast, flash, peak, decay, linger. The initial flash should last only 1-2 frames. One CC pack's impact is a white-and-yellow flash, then radial hit lines. Pixel effects use on/off alpha (no soft edges). Pale effects vanish on light backgrounds, so test on the backgrounds they will appear over. Sync the sound to the spark frame.**
- Source: [spritefx SKILL.md (GitHub)](https://raw.githubusercontent.com/HoangLong256/spritefx/main/SKILL.md); [Godot VFX strips guide](https://www.getly.store/store/procedural-pixel-works-mwgcav1z/posts/how-to-add-pixel-art-vfx-sprite-strips-to-godot-4-step-by-step); [OpenGameArt pixelated hit animations](https://opengameart.org/content/pixelated-hit-animations) (all via search snippet)
- Kind: practitioner advice and asset notes
- Confidence: low-medium (low-authority sources, but they agree with F4.1).
- Implication: hit spark: frame 1 white (#FFFFFF), frame 2 warm yellow, then the effect's own colour, all solid pixels. Each effect sprite gets a 1 px dark outline, or a dark core, on light backgrounds (the sky, foam), so it reads on both the dusk sky and dark decks.

**F4.3 Effect sprites can be built from very few primitives. Smoke = 4 circles at opacities from 80% down to 20%, dense near the centre and sparser outward, each scaled randomly. Star/sparkle = one horizontal and one vertical stretched ellipse crossed over a centre dot, optionally with a ring. Electricity = a main line, a thinner line crossing it, then random branches. Scratches = 3 tall ellipses rotated 45 degrees, the outer ones smaller. Muzzle flare = a half-size smoke puff plus stretched and ±45-degree copies. Engines expect a transparent or black background. "Keep the effects simple."**
- Source: Kenney, ["Drawing particle effect sprites"](https://www.kenney.nl/learn/drawing-particle-effect-sprites)
- Date: 2024-01-06
- Kind: practitioner rule (aimed at smooth, blurred particles, not pixel art)
- Establishes: recipes from a few primitives, which suit code generation.
- Does not: apply as-is to pixel art. The blur steps must become 2-3 flat tone rings.
- Confidence: medium (recipes), high (for code-friendliness).
- Implication: pixel conversions:
  - Smoke puff = 3-5 overlapping circles in 2 tones (light top-left, dark bottom-right) that grow 1 px per frame and lose their smallest circles. Lifetime 6-10 frames at 83-100 ms.
  - Sparkle (coins, gold) = a plus-shaped cross 5-9 px long with a 1 px centre highlight. 3-4 frames: dot, small cross, big cross, small cross. Use rarity colour plus white.
  - Lightning = a jagged polyline with 2-3 random branches, a 1 px white core and a 1 px coloured edge. Show for 1-2 frames, then redraw a new random path rather than animating the same one.
  - Slash scratch = 3 parallel 45-degree tapered lines.

**F4.4 Explosion sheets in the wild run 6, 9, 10 and 12 frames (e.g. 12 frames at 96x96, 10 frames at 32x32).**
- Source: [OpenGameArt pixel explosion 12 frames](https://opengameart.org/content/pixel-explosion-12-frames); [2D pixel explosion 9 frames](https://opengameart.org/content/2d-pixel-explosion-9-frames); itch listings summarised in search
- Kind: observed in assets
- Confidence: low (norms only).
- Implication: explosion = 8-12 frames total, made of 1-2 flash frames (white/yellow disc), 3-4 frames of an expanding fireball broken into 2-3 lobes (yellow, then orange, then red), and 4-6 frames of dark smoke that rises 1 px per frame and breaks into holes (F4.1). Bigger explosions add frames to the smoke phase, not the flash.

**F4.5 Effects are designed as part of the attack, not added afterwards. In the Slash-FX approach the effect is "a result of the swinging motion". In the itch attack tutorial the wind trail "dissipates gradually" during recovery.**
- Source: [Slash FX tutorial #2](https://jasontomlee.itch.io/slashfx/devlog/629732/tutorial-2-slash-shape-fundamentals); [itch.io attack tutorial thread](https://itch.io/post/7564165/view-in-topic) (snippets)
- Kind: practitioner. Confidence: low-medium.
- Implication: the slash arc's start frame equals the body's smear frame. The arc then thins 1-2 px per frame over 2-3 recovery frames and breaks into dashes before it disappears.

### Inferences (labelled as ours, for the report writer to weigh)
- Solid vs alpha: every pixel source here uses hard edges. Partial alpha only appears in non-pixel recipes (Kenney). Rule: effects use solid palette pixels. Fading is done by thinning or breaking up the shape and stepping down the colour ramp, not by alpha. The exception is a whole-screen darkening overlay (covered by the other researcher).
- Effect palettes: build each effect from 3-4 colours: white core, a bright hue, a mid hue and a dark edge or smoke colour. Tint by rarity. The rarity hexes in the shared context then work as the "bright hue" slot, e.g. LEGENDARY #FFD23C coin sparkle = white, #FFD23C, a darker gold, outline.
- Layering without clutter: (a) one hero effect at a time per hit, (b) secondary particles ≤ 6 per event, (c) an effect's bright core never larger than the target's head, (d) effects never use the same hue as the target's main material. Rules (b) to (d) are our proposals, not sourced.
- When simple beats complex: Kenney's "keep the effects simple", Schlitter's "few and fast" smears and the 1-2 frame flash rule all point the same way: short, bold, few colours. Effects that linger compete with the next action and hide the characters.
- Water splash and waves: no primary pixel source was retrieved. By analogy with F4.1/F4.4: crown splash = 2-3 frames of rising droplets plus a white foam ring (#E8FFF9 is already in our CALAMITY palette), then 3-4 frames of droplets falling back.
- Fire: no primary text source was retrieved. The common practice of looping 4-8 frames of tongues that rise and break off was not verified here.

### Gaps
- No retrievable primary text on fire, water, waves, magic circles or coin sparkle frame counts in shipped pixel games. Medeiros' GIF tutorials (Fire, Water, SmokeSheet, Shine, LightMagic, DarkMagic, Electric, Explosion, Impact) are the best next source and need a visual review.
- SLYNYRD's explosions Pixelblog (an Aseprite forum post refers to it as "Pixelblog 84"; [thread](https://community.aseprite.org/t/wip-aerial-explosion/20902)) could not be found at a guessed URL.
- No measured study on VFX clutter or readability in pixel games was found. The rules above are practitioner opinion plus our inference.
- No primary source on palette size for effect layers (the other researcher's notes also flag this).
