# What Roblox's 2D interface can really do in December 2026 (research round 2)

Written 2026-12-13 (machine date: Sun Dec 13 22:13 UTC 2026) by a research agent. NOTHING here was tried in Roblox Studio by us.
It does not repeat `docs/blender/07-animation-and-roblox.md` and `docs/blender/roblox-research-2026-12-13.md` (mesh limits, the
ViewportFrame + WorldModel + Animator basics, sprite-sheet basics, the no-light trick). Where those notes already answer something, this file says "earlier note".

Source keys: [D..] = Roblox's own documentation, [A..] = announcement by Roblox staff on the developer forum, [B..] = bug thread or staff reply,
[C..] = community (weaker: one developer's word). Every key is listed at the end with its link and date. "Not verified" means I could not find a source; it is not a polite "probably yes".

## Summary in one paragraph

Roblox's 2D toolbox changed a lot in the second half of 2026, and it changed in our favour. An OFFICIAL 2D PARTICLE EMITTER for interfaces
(`ParticleEmitter2D`) was fully released on 9 December 2026: it has sprite-sheet flipbooks, slow motion, and real ADDITIVE blending with
brightness above 1, which is the first true "glow adds light" in Roblox UI [A1][D7]. Soft shadows and glows (`UIShadow`), radial / conic /
elliptical gradients, per-corner rounding, clipping of rotated elements, and style-sheet transitions are all released [A6][A7][A8][A9][A10].
Sample-accurate audio scheduling exists for music sync [D29][D30]. Phone haptics are released [A15]. What is NOT usable in a live game today:
UI blur (`UIBlur`, Studio beta since 9 December 2026, planned early 2027) [A2][A13], the new animated-image asset (`AnimatedImage`, Studio beta,
early 2027) [A4][A5], the orthographic camera (Studio beta) [A14], and the particle "warp / detail / erosion" layers (Studio beta) [A11].
What does not exist at all: shaders for UI, blend modes on ordinary images, masking an interface with a picture, distortion or refraction of
what is behind, and pictures stored larger than about 1024 pixels for UI (the last one is community-reported, not re-confirmed in 2026)
[C16][C15][A21]. The open phone bug with sprite-sheet slicing (`ImageRectOffset`) has no fix announcement [B1][B2]. A full-screen movie made
of pre-rendered frames is therefore a memory problem, not a "can it be drawn" problem; the strong recipe is to compose the intro from a few
layers (paintings, a 3D rig in a ViewportFrame, additive particles, gradient wipes, sound, haptics) and to consider a real 3D stage behind
the interface for the moments that need bloom, depth of field and light rays (question 5).

## Status board (December 2026)

| Thing | Status | Source |
|---|---|---|
| `ParticleEmitter2D` (2D particles in UI, additive blend, flipbooks, time scale) | RELEASED, publishable since 2026-12-09 | A1 |
| Particle Detail / Warp / Alpha Erosion layers (2D and 3D emitters) | Studio beta (2026-12-04). A published game shows the particles WITHOUT these layers | A11 |
| `UIBlur` (blur what is behind a UI element) | Studio beta (2026-12-09), not publishable. Roadmap: early 2027 | A2, A13 |
| `AnimatedImage` + `AnimationPlayer` (import GIF / Aseprite / sprite sheet / image series, play on an ImageLabel) | Studio beta, not publishable. Staff: "We expect all these tools to be released in early 2027" | A5, A4 |
| Orthographic camera | Studio beta (2026-10-30), not publishable | A14 |
| `UIShadow` (drop shadow, glow, text shadow, inset, gradient shadow) | RELEASED (2026-06-23; upgrades 2026-11-05) | A8, A9 |
| Upgraded `UIGradient` (radial, conical, elliptical, tile modes, scale) | RELEASED (2026-10-29). Known issue at release: banding in dark gradients | A6 |
| Per-corner `UICorner` | RELEASED (2026-06-23) | A8 |
| Clipping of rotated elements and Path2D by their parent | ON by default since 2026-09-24 | A7 |
| UI Styling (style sheets), StyleQuery, Styling Transitions | RELEASED (styling 2026-01-20, https://devforum.roblox.com/t/4275082 ; transitions 2026-07-27) | A4, A10 |
| `Path2D`, `UIDragDetector` | RELEASED | A4 |
| `EditableImage` / `EditableMesh` in live games | Allowed since 2024-11-20 (called "client beta" then), with conditions; 7 new blend modes 2026-12-03 | A17, A3, D4 |
| Haptics (`HapticEffect`) | RELEASED on all clients 2025-09-16 | A15 |
| Audio API (`AudioPlayer`, wires, effects), scheduled play at a mixer time | In the documentation; "Accurate audio playback" is in the roadmap's "shipped" list of 2026-09-18 | D29, D30, A13 |
| Video (`VideoFrame`) | Available; uploads need a 13+ ID-verified account and cost 2,000 Robux each (we will not use it) | D26 |
| UI shaders, blend modes on images, image masks | DO NOT EXIST (only feature requests) | C16 |

---

## 1. ViewportFrame today

WHAT IT DOES. Draws 3D objects inside a rectangle of the interface, seen through its own `Camera` [D1].

LIGHT. Still only three settings: `Ambient`, `LightColor`, `LightDirection` [D1, read 2026-12-13]. No newer lighting or shadow support was found
in the documentation or in any 2025-2026 announcement. The documentation's caveat list is unchanged: "No shadows or post-processing effects
are rendered", Neon and Glass "render at the lowest quality", nested GuiObjects are not supported, and environment light is off unless a
`Sky` child is added [D1].

WHAT DOES NOT DRAW INSIDE.
- Post-processing (bloom, blur, depth of field, colour correction, sun rays) and shadows: no [D1].
- Neon glow: no real glow, "lowest quality" [D1].
- ParticleEmitter, Beam, Trail, BillboardGui, SurfaceGui: do not render (community, 2023-01-10) [C1]. Still the working assumption in
  2024-2026 threads: developers say a ViewportFrame cannot show particle effects or Highlights [C2][C3]. Not stated in the documentation.
- Highlight: reported not to draw (earlier note).
- SurfaceAppearance: colour and normal maps draw; metalness looks different because there is no environment light (earlier note, [D1]).
- Decals / Textures on parts, and transparency sorting between see-through parts: NOT VERIFIED either way.
- NEW in 2026: a `ParticleEmitter2D` can be put ON a ViewportFrame (it is a GuiObject), so 2D particles can be laid over the 3D picture.
  A Roblox engineer, 2026-11-20: "no, but you can [put] particles on the viewport frame" [A1 post 56]. The question he answered was not
  captured; I read it as "not inside the 3D scene, but on top of the frame". Community modules fake 3D particles this way: ViewportEmitter
  (2025-12-26) and RichViewport (2026-11-23, built on ParticleEmitter2D) [C7]. Weak sources; untested.

CAMERA MOVES. The viewport's camera is an ordinary `Camera`: set its `CFrame` and `FieldOfView` every frame from a script. The official guide
does exactly this in a per-frame loop and says "be sure to update the camera, not the objects within the view" [D2]. So a scripted flight
through or around an object is supported. Limits: the object is lit by the three settings above only, and each move redraws the viewport.

SKELETAL ANIMATION. Works through `WorldModel` + `AnimationController` + `Animator` (earlier note).

LAYERING SEVERAL VIEWPORTS. Each is a normal interface element, so they stack by ZIndex with transparent backgrounds, and pictures or
particles can sit between them. Two cautions: the edge-colour bleed on transparent backgrounds (earlier note), and timing: a 2026 thread
reports that things animated in several viewports drift apart because each viewport re-renders on the next render step after its camera is
touched [C4] (community, 2026-09-02).

COST. Earlier note (redraw only when something changes; 20 updating at once "will definitely hurt"). Nothing newer found. No number exists
for one FULL-SCREEN animated viewport on a low-end phone: NOT VERIFIED, must be measured.

RESOLUTION. Nothing official; the 2019 claim of a 1024-pixel cap is still the only figure (earlier note). NOT VERIFIED.

CHANGES 2025-2026. None found for ViewportFrame itself. Community requests for "ViewportFrame upgrades" (2025-09, 2026-09) are open.
The orthographic camera beta is for the main camera; whether it works inside a ViewportFrame is NOT VERIFIED [A14].

PLATFORMS / STATUS. Released, all platforms.

## 2. Image animation (sprite sheets, flipbooks)

HOW. Still `ImageLabel.ImageRectOffset` / `ImageRectSize` stepping through a sheet from a script; the documentation recommends sheets for
many small images [D16][D15].

MAXIMUM STORED SIZE. The picture is confused, so here it is plainly:
- Community (2022 and 2025): images above 1024 x 1024 are downscaled to 1024 [C15]. Weak sources, but consistent.
- Staff, 2024-06-27/28: Roblox began STORING originals above 1k, but "we have no timeline to support high-resolution images in-experience yet" [A21].
- Staff, January 2026: 4K rendering arrived through texture streaming for textures on 3D surfaces [A22]; the earlier note found that the list
  covers 3D instance types, not GUI. I found no staff statement in 2026 that ImageLabels show more than 1024.
- CONCLUSION: plan for 1024 x 1024 as the largest useful UI image. NOT VERIFIED for late 2026: upload one 2048 test card and look.

MEMORY. "The number of pixels in the texture determines memory usage"; most images need "at most 512x512", minor ones under 256x256 [D16].
A 1024 x 1024 image is about 4 MB uncompressed (my arithmetic: 1024 x 1024 x 4 bytes; Roblox publishes no per-image figure). On phones the
engine applies lossy texture block compression: staff, 2025-07-01, call it "unavoidable for performance on certain platforms" [B5]. That lowers
memory but can add blocks and banding to soft gradients and pixel art.

HOW MANY BIG SHEETS ARE SAFE ON A LOW-END PHONE. No official number exists. NOT VERIFIED. My working budget (a guess to be tested, not a Roblox
figure): keep everything the interface has loaded at one moment under roughly 25 sheets of 1024 x 1024 (about 100 MB uncompressed), and any
single effect under 4 sheets.

FRAME RATE. A script can change the rectangle every rendered frame, so up to the screen rate. The phone client is capped at 60 frames a second
(community feature request, 2026-07-26) [B15]. Inside `ParticleEmitter2D` a flipbook plays at 30 frames a second at most [D7].

PRELOADING. `ContentProvider:PreloadAsync` for images, and `ImageLabel.IsLoaded` to check [D15]. During the beta, PreloadAsync "doesn't load
AnimatedImage clips yet" [A5].

THE PHONE BUG. Still open as far as the forum shows: sheets sliced with ImageRect show the wrong region on real Android, iOS and PS5, never in
Studio's emulator. Staff confirmed two reports share one cause (2025-10-09) and asked for repro files; a developer still had it on 2026-04-07;
no fix post exists [B1][B2]. One affected developer "temporarily resolved it by just disabling any spritesheets on mobile or console" [B2].
A staff hint (2025-09-23): "We do use the original image size even when images are scaled down, though ... there could still be a bug in there" [B1],
which suggests it appears when the phone loads a reduced copy of the sheet. CONSEQUENCE: on phones, either one image per frame (separate assets),
or a flipbook inside `ParticleEmitter2D` (whether it shares the bug is NOT VERIFIED), or wait for `AnimatedImage`.

NEW: `AnimatedImage` + `AnimationPlayer` (Studio beta only). Import an image series, a sprite sheet, a GIF or an Aseprite file as ONE asset with
named clips and per-frame timing; an `AnimationPlayer` under an ImageLabel plays it (Play, Pause, Stop, Loop, Speed, jump to a frame, `Ended`
event) [D13][D14][A5]. Beta limits: up to 2,048 frames per asset with a shared total-size cap (the cap is not stated); sheets must be a uniform
grid; "Playback isn't synced across clients"; cannot be published yet [A5]. Planned for early 2027 [A4]. This will replace hand-written
ImageRect code, and Blender image series are a supported input.

NINE-SLICE, RESAMPLING, TILING. `ScaleType` (Stretch, Slice with `SliceCenter` / `SliceScale`, Tile with `TileSize`, Fit, Crop) and
`ResampleMode` (Default = bilinear, Pixelated = nearest) are released ImageLabel properties [D15].

BUDGETS (arithmetic is mine; 4 bytes per pixel uncompressed):
- FULL-SCREEN BURST, 2 SECONDS. (a) Soft and cheap: frames of 256 x 144, 28 on one 1024 sheet; 48 frames (24 a second) = 2 sheets = about 8 MB.
  Stretched five times on a phone it is soft, which suits light, smoke and fire but not sharp shapes. (b) Sharper: frames of 512 x 288, 6 per
  sheet; 24 frames (12 a second, with a cross-fade between two ImageLabels, untested) = 4 sheets = about 16 MB; 48 frames = 8 sheets = 32 MB.
  (c) True full-resolution frames (1024 x 576 each, 2.4 MB) cost about 113 MB for 48 frames: too much for a low-end phone. Do not do (c).
- SMALL LOOPS (fire, water, sparks, smoke). 16 frames of 128 x 128 fit one 512 sheet (1 MB); 64 frames of 128 x 128 fit one 1024 sheet (4 MB),
  which is exactly the 8 x 8 flipbook layout `ParticleEmitter2D` reads [D7].
- LIGHTNING, SHOCKWAVES. 4 to 16 frames; one 512 or 1024 sheet each, played once.

## 3. EditableImage and EditableMesh

WHAT. An image (or mesh) a script creates and changes while the game runs; it can be shown in any ImageLabel through `ImageContent` [D4].

WHO CAN USE IT IN A LIVE GAME. It fails by default in published games until "Allow Mesh / Image APIs" is switched on in the game's settings [D4].
The 2024-11-20 announcement added that the game's owner (or the group's owner) must be 13+ and ID-verified [A17]. THE TWO SOURCES DISAGREE IN
WORDING: today's documentation mentions only the switch, not ID verification. Staff in March 2026 still listed "ID verification" among the
limitations they were working on [A19 thread], so assume it is still required. Loading an existing image into an EditableImage only works for
assets owned by or shared with the game's owner [D4][A20]. Drawing our own effects is not "free-form user creation", so the 13+ content rule in
[A17] should not apply to us (my reading).

LIMITS. Maximum size 1024 x 1024; default 512 x 512; cannot be resized [D4][D5]. "Strict client-side memory budgets": creation returns nil when
the device's budget is used up, so every use needs a fallback [D4][D5][A17]. The budget's size per device is not published. "One 1k x 1k image
uses the same budget as four 512 x 512 images" [A17]. AND THE BIG ONE: "Only a single EditableImage can be updated per frame on the display
side ... if you update three ... it will take three frames for all of them to be updated" [D4].

WHAT CAN BE DRAWN. Circles, lines, rectangles; another EditableImage at a position (`DrawImage`) or with position, rotation and scale
(`DrawImageTransformed`); raw pixels in and out (`ReadPixelsBuffer`, `WritePixelsBuffer`) [D4][A17]. Blending inside the image: source-over,
overwrite, ADD, multiply, alpha blend, and since 2026-12-03 darken, lighten, difference, screen, overlay, hard light, soft light [D6][A3].
Staff note that overlay and hard light are slower and soft light "significantly" slower; keep them to small images [A3]. This blending happens
INSIDE the editable image; the finished image is still laid over the rest of the interface with ordinary transparency.

SPEED. No official figures. Community evidence: Super Mario 64 rendered pixel by pixel into ONE full-screen EditableImage at 20-30 frames a
second with native code generation (2026-07-24) [C12]; a 2 x 2 box blur of a 256 x 256 image in under a millisecond on a desktop (2026-09-16)
[C14]. Warning from a live game (2026-09-18): rewriting 8 EditableImages every frame (1280 x 720 in total) left some of them blank or frames
behind on "mostly Macs and phones" (a Samsung Galaxy A07 is named); staff answered it is "most likely ... on the rendering side. We'll look
into this" and that "new APIs other than EditableImage better supporting 2D games" are coming [B6].

REAL USES FOR US. One small canvas (256 or 512) for an effect that nothing else can do: a noise-shaped dissolve (write the transparency of each
pixel), a light sweep with a custom shape, a hand-drawn trail, a ripple computed on a small copy of a picture. Not for anything full-screen
on phones, and never more than one canvas changing in the same frame.

IS `AssetService:CreateEditableImage` USABLE IN A LIVE GAME ON PHONES IN DECEMBER 2026? Yes, with the switch on (and, as far as I can tell, an
ID-verified owner), within a device budget nobody publishes, and with the one-update-per-frame rule [D4][D5][A17]. Confidence: medium. Treat it
as an optional garnish with a fallback, not as a foundation.

EditableMesh: same switch and budget; 60,000 vertices / 20,000 triangles (earlier note). Use inside a ViewportFrame: NOT VERIFIED.

## 4. UI building blocks for effects

- UIGradient. Properties: Color, Transparency (a sequence along the gradient), Offset, Rotation, and since 2026-10-29 Type (Linear, Radial,
  Conical, Elliptical), TileMode (repeat, mirror) and Scale [D12][A6][D11]. Offset and Rotation are ordinary properties, so they can be tweened:
  this is the classic light sweep and wipe. Staff suggest radial for "spotlights, vignettes, and glowing buttons" and conical for "sunburst
  effects" and radial progress [A6]. Works on images, text, strokes, shadows, blurs and Path2D [A6][A2][A9]. Phone note: a regression in October
  2026 made a UIGradient on a CanvasGroup or UIStroke vanish on Android phones with Adreno 7-series chips; staff rolled out a fix on 2026-11-09 [B7].
- CanvasGroup. Draws all its children into one texture, then applies `GroupTransparency` and `GroupColor3`; a UICorner or UIGradient on it
  applies to the whole group; it ALWAYS clips its children [D3]. So CanvasGroup + UIGradient transparency = a soft-edged wipe over a whole page,
  and CanvasGroup + UICorner = a rounded mask. Costs: "consumes extra texture memory. The quality of the texture and total memory usage is
  limited by the [graphics quality] of the client. When exceeding the memory cap, CanvasGroup will render as a blank texture"; use fixed sizes
  [D3]. Staff 2023: a "hard limit ... to restrict the size and memory of CanvasGroup when your graphics setting is low" [B3]. A 2024 reply:
  "for lower graphics quality values, large CanvasGroups (over 1024x1024) may become blurry" [B4]. A 2026 request says a full-screen CanvasGroup
  is blurry even on a desktop monitor [C16]. RULE: use a CanvasGroup only for the half second of a transition, then put the page back under a
  normal Frame; never keep a full-screen page inside one on phones.
- ClipsDescendants and rotation. Since 2026-09-24 rotated children and Path2D are clipped correctly by an unrotated parent. A ROTATED parent
  still cannot clip unless it is a CanvasGroup [A7].
- UIStroke. Outline for shapes or text with thickness, colour or gradient child, transparency, join style, border position / offset, ZIndex
  (several strokes can be layered) [D11].
- UICorner. Rounded corners, each corner separately since June 2026 [A8].
- UIShadow. Blurred shape or text shadow with colour, transparency, offset, spread, inset, "knockout", gradient child; follows rotation and
  rounded corners; several per element [D10][A8][A9]. A light-coloured, blurred, zero-offset shadow is a soft glow (staff: "perfect for ...
  creating glowing effects" [A8]). It is NOT additive, cannot use a texture, and does not work on Path2D [D10].
- UIScale. Multiplies the size of its parent and everything inside [D36]: the tool for "slam" and "pop" animation and for zooming a whole layer.
- ZIndex and layering. `ScreenGui.DisplayOrder` orders whole ScreenGuis; ZIndex orders inside one; `IgnoreGuiInset` / `ScreenInsets` /
  `ClipToDeviceSafeArea` control whether a layer covers the notch and system bars [D35].
- Rich text. Tags for colour, size, face, weight, transparency, stroke, bold, italic and more [D24]. No tag moves or animates a character.
  `MaxVisibleGraphemes` reveals text one character at a time (typewriter) [D23][D25]. Font size tops out at 100 [D23]; bigger "slam" text needs
  UIScale or a picture. Per-character animation = one TextLabel per character, done by community modules: HyperText (2025-12, active 2026-11),
  Chirp (2026-10), Inkwell (2026-10), FancyText (2026-07) [C9]. Weak sources, untested.
- Blend modes / additive drawing. Ordinary images and frames have NO blend mode; the request "Add blend modes to all Roblox GUI objects" dates
  from 2019 and is still only a request [C16]. The ONE released exception: `ParticleEmitter2D.Blend` ("a value of 1 uses additive blending")
  with `Brightness` above 1 so particles "appear to glow brighter than fully opaque white" [D7][A1]. So yes, additive glow in 2D UI exists since
  9 December 2026, but only as particles.
- Blur. `UIBlur` blurs everything behind its parent element, "both other UI elements and the 3D world"; three strengths; tint; fade with
  `Transparency`. Limits: at most 10 active blurs covering 1.5 screens of area, ScreenGui only, not inside a CanvasGroup [A2][D9]. STUDIO BETA,
  not publishable [A2]. A Roblox engineer on why strength is three presets: "low/medium end devices constitutes essentially every single mobile
  device except for newer iPhones" [A2 post 80]. The 3D `BlurEffect` "applies a Gaussian blur to the entire rendered game world" [D17]; the
  guide's own example is "blurring the 3D world view when they have a UI menu open" [D21]. It does not blur ScreenGui pictures, so in a game
  whose art is all ScreenGui it blurs nothing. Same for DepthOfField. Until UIBlur ships: pre-blurred copies of the paintings, cross-faded.
- UI shaders. None. No class, no announcement, nothing on the roadmap [A13].
- UI Styling. Released: style sheets (CSS-like rules and tokens), StyleQuery, and Transitions that tween a styled property when a rule starts to
  apply, with full TweenInfo [D37][A10][A4]. Useful for hover / press states; a cutscene still needs a script.
- UIDragDetector. Released; drag, slide, rotate UI elements [A4].
- Path2D. Released; a 2D spline with control points, colour and thickness, plus `GetPositionOnCurve` / `GetTangentOnCurve` to move things
  along it [D34]. It is a stroked line; a FILLED vector shape is NOT VERIFIED (no fill property in the class). Good for lightning bolts, trails
  and flight paths of coins.
- VideoFrame. Exists; at most two videos at once, no transparency, uploads cost 2,000 Robux and need a 13+ ID-verified account [D26]. Noted only.
- RDC 2025 (2025-09-05): nothing for 2D UI found in the summary; 4K textures and audio were the relevant items [A23]. RDC 2026 (2026-09-11):
  "Capabilities for 2D Games (Late 2026): New orthographic camera, animated image containers, and direct sprite-sheet import; UI improvements
  including blur, text shadows, and improved gradients" [A12]. The 2026-12-07 follow-up adds: "We're improving sprite performance, getting the
  Studio Betas ready for full release" [A4].

## 5. The hybrid: a real 3D stage behind a transparent ScreenGui

IS IT COMPATIBLE WITH "NO WORLD TO WALK IN"? Yes. The rule is about the player, not the renderer. Nothing in Roblox requires a character or a
walkable map: the camera can be fixed or scripted, and the stage can be one small set that nobody ever enters. (Standard practice; I did not
fetch a source for "no character", so treat the exact settings as to be confirmed in Studio.)

WHAT IT BUYS (things a ViewportFrame and a ScreenGui cannot do):
- Real 3D ParticleEmitters, Beams and Trails, which do not draw in a ViewportFrame [C1][C2][C3].
- Post-processing on the stage: Bloom, Blur, ColorCorrection, ColorGrading, DepthOfField, SunRays [D21], plus real lights, shadows and neon glow.
- Text and pictures that GLOW with bloom: a SurfaceGui on a part has `Brightness` (0 to 1000, used when `LightInfluence` is 0) [D22], and
  developers use it for exactly that [C13]. The Screen3D module turns a ScreenGui into SurfaceGuis in front of the camera [C11] (weak, untested).
- Textures above 1024: 4K texture streaming is for textures on 3D surfaces [A22], so a painting on a part may be allowed to be sharper than the
  same painting in an ImageLabel. NOT VERIFIED for our case.

WHAT IT COSTS AND WHERE IT STOPS:
- The ScreenGui on top is NOT touched by the effects: bloom, depth of field and blur apply to the "rendered game world" [D17][D21]. Anything that
  must glow or blur has to live IN the stage (parts, decals, SurfaceGuis), not in the ScreenGui.
- Phones: post effects "may render differently on low-end devices" (Blur, DepthOfField) and SunRays "may not render on low-end devices" [D17][D18][D19].
  The player's graphics-quality setting changes the look; an interface is expected to look the same everywhere. So the stage must still read
  well with every effect off.
- One stage only, always BEHIND all ScreenGui layers. A ViewportFrame can sit between two interface layers; the world cannot.
- Aligning a 3D stage with 2D layout across aspect ratios takes care. The orthographic camera that would make this easy is Studio-beta only [A14].
- Performance of a small stage with a few emitters is ordinary Roblox work, but no measurement exists for our case. NOT VERIFIED.

HOW THE KNOWN GACHA / SUMMON REVEALS ARE MADE. I found NO post-mortem by the developers of a named top game. What exists is developers rebuilding
those reveals (2024): both threads say the same thing. "If I use ViewportFrame, the effects of the pets (ParticleEmitter, Highlight) are not
visible, but if I use camera position, they are visible"; the viewport is steadier and cheaper [C2]. "You can't put vfx in [a viewport], only play
animations", so the anime-banner look was built by cloning the chest and pointing the world camera at it [C3]. So: the effect-heavy reveals are
most plausibly world-camera cutscenes or 3D objects held in front of the camera, with the interface drawn over them. Evidence strength: weak
(two help threads), direction: consistent. Since November 2026 there is a third way: viewport for the model plus `ParticleEmitter2D` on top [A1].

MY VIEW. Use the hybrid as a SECOND STAGE, not as the foundation. Keep pages as ScreenGui. Build ONE small 3D set for the moments that need
real light (the intro's hero shot, a rare-reward reveal), switch to it with a hard cut or a wipe, and make sure it degrades gracefully.
Confidence that it works technically: high. Confidence about phone cost: low until measured.

## 6. Motion

- TweenService: fixed duration and easing; simple; documented for position, size, rotation, transparency, colour, stroke, sequences [D25].
  A tween cannot be retargeted smoothly mid-flight or slowed down globally.
- Springs: target-chasing motion that can be interrupted, which is what makes UI feel alive. Community libraries that exist today: spr, Flipper,
  Ripple, roact-spring, Fusion's springs [C10] (existence checked 2026-12-13; I did not test or date them).
- RunService-driven: `PreRender` (old name RenderStepped) fires before each frame with the frame time [docs class RunService, read 2026-12-13].
  FRAME-RATE INDEPENDENCE: always multiply by the frame time or, better, compute positions from a clock. Phones are capped at 60 frames a second
  [B15]; desktops can run faster, so anything written "per frame" will run fast there.
- Screen shake: no built-in for UI. Offset one root Frame (or its UIScale / Rotation) by decaying noise each frame. In the hybrid, shake the camera.
- Hit-stop and slow motion: there is NO global time scale. Each system has its own knob: `ParticleEmitter2D.TimeScale` ("at 0 it freezes in
  time") [D7][A1]; `AnimationPlayer.Speed` for animated images (beta) [D14]; `AnimationTrack:AdjustSpeed` for rigs (earlier note);
  `PlaybackSpeed` for sound [D29]. Tweens have no speed knob. RULE: drive every scripted animation from ONE clock that we can slow or stop, and
  set the knobs above from the same value. A 2024 thread reports 3D particles vanishing when their TimeScale is changed [C17]; test it.
- Timeline / sequencer tools: Moon Animator 2 files can be played at run time by Moon2Cutscene (2024-06, active 2026-07); also CutsceneManager
  2.0 (2025-05), CineCam v3 (2026-07), OpenTimelines (2026-11) [C8]. All are built for 3D camera cutscenes. I found NO timeline tool for
  ScreenGui animation. Plan on our own small sequencer: a list of (time, action) played against the audio clock.
- Syncing to sound. Old way: read `Sound.TimePosition` each frame [D33]. Known trouble: setting TimePosition got slow in an update and staff
  rolled it back (2025-03-20) [B11]; drift after the app loses focus on iOS [B13]; a 2026 "latency" report turned out to be Studio-only [B12].
  NEW WAY: `AudioPlayer:Play(atTime)` and `:Stop(atTime)` are scheduled against `SoundService:GetMixerTime()` "for sample-accurate,
  framerate-independent timing — useful for rhythm games" [D29][D30]. Staff explain why: scripts hand messages to an audio thread that picks them
  up on its next tick, so un-scheduled plays can land late; planning about 0.1 second ahead fixes it (2026-04-15, 2026-10-13) [B10].
  LATENCY ON PHONES: no official figure. NOT VERIFIED. Design so that the picture follows the audio clock, and keep an offset setting in reserve.

## 7. Sound and feel

- The Audio API is a graph: `AudioPlayer` -> wires -> effects -> `AudioDeviceOutput`. Effects found in the reference: AudioFader (volume),
  AudioCompressor, AudioEcho, AudioReverb, AudioFilter, AudioPitchShifter; AudioAnalyzer reads `PeakLevel`, `RmsLevel` and a spectrum
  (`GetSpectrum`) for sound-reactive visuals [D29][D31][D32].
- DUCKING (music dips under a voice or a hit): AudioCompressor has a "Sidechain" input pin; the documentation carries a side-chain sample [D31].
  Simple alternative: tween an AudioFader's Volume.
- 2D versus 3D: sound wired straight to the device output, or a `Sound` that is not on a part, plays at the same level everywhere (2D).
  3D needs an emitter on a part; in the hybrid a sound can sit on the stage. Roblox video frames document the same rule [D26].
- Slow-motion sound: `PlaybackSpeed` (0 to 20) changes speed and pitch together [D29]; AudioPitchShifter changes pitch alone.
- HAPTICS. `HapticEffect` is the current API; `HapticService` is "superseded" [D28]. Ready-made types: UIHover, UIClick, UINotification,
  GameplayExplosion, GameplayCollision, and Custom with a hand-drawn waveform (`SetWaveformKeys`); `Looped`; an `Ended` event [D27][A16].
  Devices: "Android and iOS phones supporting haptics including most iPhone, Pixel, and Samsung Galaxy devices", PlayStation and Xbox gamepads,
  Quest controllers [D27]. Fully released 2025-09-16 after an Android fix: "haptics should now work across all clients when published" [A15].
  Strength is scaled by the player's own setting [D28]. Tablets and PCs without a motor feel nothing, so haptics can never carry information alone.

## 8. 2D particles in UI

OFFICIAL: yes, `ParticleEmitter2D`, released 2026-12-09 [A1]. Parent it to any GuiObject. What it has [D7][A1]:
rate or one-shot `Emit(n)`, `Clear()`; lifetime; speed, spread angle, emission angle, acceleration (gravity), drag; emit from a point or from
the parent's whole box; size, colour and transparency over life; rotation and spin; squash; flipbook textures (2x2, 4x4, 8x8 or custom grid,
loop / one-shot / ping-pong / random, frame blending, at most 30 frames a second); `Blend` 0..1 (1 = additive) and `Brightness` above 1;
`TimeScale` 0..1; `LockedToParent`; ZIndex among emitters on the same parent. Particles draw on the very top layer of their parent.
Limits and known issues: not supported by Styling; not clipped in SurfaceGui / BillboardGui; particles vanish suddenly when the parent is
culled off-screen [A1]. No maximum particle count is documented. Reports since release: textures look blurry / low resolution as particles
(2026-11-20, 2026-12-11), a claimed 500 x 500 size limit per particle (user, 2026-12-08), and a crash with the beta Detail layer under a
CanvasGroup on the Vulkan graphics backend, which staff reproduced and are fixing (2026-12-09) [B9][B8]. Vulkan is what Android phones use, so
keep emitters out of CanvasGroups for now. Particles cannot be steered to a target: they only have speed, acceleration and drag.
Performance on phones: staff say only that they "made performance improvements, so your UI particles run more smoothly across devices" [A1].
No numbers. NOT VERIFIED on a low-end phone.

COMMUNITY MODULES (all move ImageLabels from a script; weaker sources): Spray (2026-09), Emitter2D (2025-06), UIEmitter (2024, updated 2026),
Spark2D (2026-08) [C5][C6]. The only measurement found: Spray's author measured, in Studio on his own computer, 6.4 ms of CPU per frame for
1,000 particles and 25.6 ms for 4,000, and says "most of what a UI particle costs is the engine work of writing ImageLabel properties" [C5].

PRACTICAL LIMIT OF SCRIPT-MOVED IMAGELABELS ON A PHONE. No official number. From [C5]: about 6 microseconds per label per frame on a desktop.
A low-end phone is several times slower (my assumption), and a frame is 16 ms in total for everything. My working limit, to be measured:
100 to 200 script-moved labels at once on a low-end phone; use the engine's `ParticleEmitter2D` for anything more numerous.

## 9. Examples known for strong UI or UI-only presentation

1. Roblox's own "2.5D Demo" (place 121782308419693): "a 2.5D pixel-art RPG with five areas, a four-player co-op battle, and over 200 effects",
   built with AnimatedImage, 2D particles and the orthographic camera; a making-of video is linked from the post [A4] (2026-12-07). It is the
   official showpiece of the new 2D tools, and it uses beta features, so it is what will be possible to PUBLISH in early 2027.
2. Sample place files from staff: the 2D particle examples (`pe2d-forum.rbxlx`) [A1], the UIBlur showcase [A2], the "Spelunker Showcase 2D"
   for animated images [A5]. Openable, so the technique is fully visible.
3. Super Mario 64 inside one EditableImage (2026-07-24): "The entire screen is one ImageLabel", 20-30 frames a second [C12]. Proof of how far
   per-pixel drawing goes, and of its cost.
4. A live game that "draws everything into EditableImages" (8 tiles, rewritten every frame) and hit the phone / Mac display problem [B6]:
   the cautionary example.
5. "Phighting-esque 3D UI": the Screen3D module exists because that game's tilted, 3D-feeling menus are admired; it rebuilds a ScreenGui as
   SurfaceGuis in front of the camera [C11]. How the game itself does it is NOT VERIFIED.
6. Pet Simulator 99's egg opening is the look developers keep trying to copy [C2]; its technique is not documented by its makers. NOT VERIFIED.
7. Creator Spotlight on the UI designer "unroot" (Marble Mania and others): process and mobile-first advice, not rendering technique [C18].
I did not find a public, documented UI-ONLY Roblox game with film-grade presentation. That gap is the opportunity and the risk.

---

## THE RECIPE BOOK

"Phones?" means low-end Android and iPhone. "Confidence" is my confidence that the recipe works as written in a LIVE game today.

| Effect | Roblox recipe | Hard limits | Works on phones? | Confidence |
|---|---|---|---|---|
| Moving camera through a 3D object | ViewportFrame + its own Camera; script sets `Camera.CFrame` and `FieldOfView` every frame from a clock [D2]. Lay `ParticleEmitter2D` and gradients over it [A1]. For real light, shadows, bloom: do the shot on the 3D stage with the world camera (section 5) | In a viewport: 3 light settings, no shadows, no post effects, no 3D particles / beams / trails, neon without glow [D1][C1]. 20,000 triangles per mesh; faces are one-sided unless DoubleSided (earlier note) | Yes in principle; a full-screen viewport redrawn every frame is unmeasured | Medium-high (viewport); high (3D stage) |
| Parallax depth from layered paintings | Several ImageLabels in one clipped Frame; move each by a different fraction of one offset (time, drag or page change); far layers pre-blurred in Blender | About 1024 pixels per image (community-reported [C15]); a sharp near layer needs 2 to 4 tiles; about 4 MB per 1024 tile | Yes. Watch memory: 4 layers of 2 tiles = about 32 MB | High |
| Full-screen pre-rendered burst (2 s) | Blender image sequence at 256 x 144 (2 sheets) or 512 x 288 (4 to 8 sheets), preloaded with `PreloadAsync`, stepped by a script from the audio clock; stretched full screen; better: split it into 2 or 3 additive flipbook particles plus a gradient flash | Not full resolution: 48 frames at 1024 x 576 = about 113 MB. ImageRect slicing is bugged on real phones [B1][B2]: use one image per frame there, or test | At reduced resolution, yes. Sheet slicing: AT RISK | Medium |
| Looping fire / water / smoke | `ParticleEmitter2D` with a Blender flipbook (8 x 8 on one 1024 sheet), `FlipbookBlendFrames` on, `Blend` near 1 for fire, 0 for smoke [D7] | Flipbook at most 30 frames a second; reported blurry textures and a 500-pixel particle size (users) [B9]; keep out of CanvasGroups [B8] | Yes (released on all clients); cost unmeasured | Medium-high |
| Lightning flash | One-shot: `Emit(1)` of an additive flipbook particle or a Path2D bolt with a white UIShadow glow; plus a full-screen white Frame whose transparency snaps 0.3 to 1 in 0.1 s; plus `HapticEffect` and a scheduled thunder sound | The white Frame is ordinary transparency, not additive | Yes | High |
| Glow and additive light | TRUE additive: `ParticleEmitter2D` with `Blend = 1`, `Brightness > 1`, speed 0, long lifetime, `LockedToParent` [D7]. Soft glow: light-coloured blurred `UIShadow` [A8]. Cheapest: a pre-rendered glow picture with transparency | No additive mode on ordinary images or frames [C16]. UIShadow takes no texture | Yes | High (UIShadow), medium-high (additive particles: 4 days old) |
| Light rays | Conical `UIGradient` (staff: "sunburst") on a big rotated Frame, slowly tweening Rotation, with a radial gradient fading the ends [A6]; or a pre-rendered ray picture as an additive particle. On the 3D stage: SunRays | Gradient banding issue noted at release [A6]. SunRays "may not render on low-end devices" [D19] | UI version yes; SunRays not reliably | Medium-high |
| Blur and depth of field | TODAY: pre-blurred copies of each painting, cross-faded with the sharp one; far parallax layers rendered blurred. EARLY 2027: `UIBlur` (10 blurs, 1.5 screens, 3 strengths) [A2]. On the 3D stage: DepthOfField / Blur on stage content only | `UIBlur` cannot be published yet. 3D blur never touches ScreenGui [D17]. Pre-blurred copies double the memory of each painting (a blurred copy can be 4 times smaller) | Pre-blurred: yes. DepthOfField: "may render differently on low-end devices" [D18] | High (pre-blur); low for real-time blur this year |
| Screen shake | One root Frame holds the page; each frame add decaying noise to its Position (and a degree of Rotation); paintings drawn 5% oversize so no edge shows | Rotating the root breaks clipping by that root unless it is a CanvasGroup [A7] | Yes | High |
| Slow motion and freeze frame | One master clock for all scripted motion; on a hit set it to 0 for 3 to 6 frames, or 0.2 for slow motion; mirror the value into `ParticleEmitter2D.TimeScale`, `AnimationTrack:AdjustSpeed`, sound `PlaybackSpeed` [D7][D29] | No global time scale. Tweens cannot be slowed: do not use TweenService for anything that must freeze | Yes | High (own clock), medium (particle and rig knobs untested) |
| Dissolve / reveal wipes | `UIGradient` with a Transparency sequence, tween Offset (straight wipe), or Radial / Conical type (iris, clock wipe) [A6]; on a temporary CanvasGroup to wipe a whole page [D3]. Noise-shaped dissolve: a pre-rendered sequence, or one small EditableImage | No image masks [C16]. CanvasGroup goes soft at low graphics quality and blank over its memory cap [D3][B3]. EditableImage: 1024 max, one updated per frame, needs the switch [D4] | Gradient wipes: yes (Adreno bug fixed 2026-11-09 [B7]). CanvasGroup: brief use only | High (gradient), medium (CanvasGroup), medium-low (EditableImage) |
| Text slam and per-letter animation | One TextLabel per letter under a layout; each letter gets a UIScale driven by a spring (start 3x, land 1x) with a small delay per letter; `UIStroke` + text-mode `UIShadow` for weight and glow; shake + haptic on landing. Typewriter: `MaxVisibleGraphemes` [D23] | Font size max 100 [D23]. No built-in per-character animation; community modules are untested [C9] | Yes; keep letters on screen in the tens, not hundreds | High |
| Coins flying to a counter (many small sprites) | Burst with `ParticleEmitter2D` for the spray; then 20 to 60 pooled ImageLabels flown along curves (`Path2D:GetPositionOnCurve` or hand-made Béziers) to the counter; the counter ticks with `UIClick` haptics | Particles cannot aim at a target [D7]. Script-moved labels: my working limit 100 to 200 on a low-end phone (from [C5], unmeasured) | Yes within that count | Medium-high |
| Ripple or distortion | NOT POSSIBLE as true distortion of what is behind. Substitutes: a pre-rendered ring sequence drawn over the scene; a quick UIScale pulse of the layer behind; ripple computed on a small EditableImage copy of ONE picture; particle Warp (beta, warps the particle's own texture only [A11]) | No shaders, no refraction for UI. Warp is Studio beta. EditableImage limits as above | Substitutes yes; EditableImage route risky [B6] | High that the real thing cannot be done; medium for substitutes |
| Breaking the frame (effects above the whole interface) | A separate "overlay" ScreenGui with the highest `DisplayOrder`, `IgnoreGuiInset` on, safe-area clipping off [D35]; effects are parented there, outside every clipping parent and CanvasGroup; a character can be a ViewportFrame that overlaps the page's border | Cannot draw outside the game window or over Roblox's own top bar buttons (not verified which system UI stays on top) | Yes | High |
| Music-synced beats | Start the track with `AudioPlayer:Play(atTime)` where `atTime = SoundService:GetMixerTime() + 0.1`; every frame compute song time from the mixer clock and fire the sequencer's cues; `AudioAnalyzer.RmsLevel` for loudness-driven pulses [D29][D30][D32][B10] | Phone output latency unpublished; keep a global offset setting. Drift after the app is backgrounded was reported for the old `Sound` API [B13] | Yes; tightness on cheap Android is unmeasured | Medium-high |
| Haptics | `HapticEffect` with `Type` UIClick / UINotification / GameplayExplosion, or Custom waveform keys for a rumble that follows the visual; `Ended` to clean up [D27][A16] | Only devices with a motor; scaled by the player's setting [D28] | Yes: "most iPhone, Pixel, and Samsung Galaxy devices" [D27] | High |

## What a web prototype can do that Roblox cannot

- Shaders of any kind (WebGL): distortion, refraction, heat haze, chromatic aberration, noise-driven dissolves, film grain, real-time colour grading of the interface.
- Blend modes on any element (screen, add, multiply, overlay). Roblox: additive only for 2D particles [D7]; everything else is plain transparency.
- Real-time blur and backdrop filters of any strength, animated. Roblox: nothing in live games until `UIBlur` ships; then 3 presets, 10 at once [A2].
- Bloom over the INTERFACE. Roblox bloom only touches the 3D world [D21].
- Masking one picture by another, arbitrary clip shapes, filled vector shapes, SVG. Roblox: rectangles, rounded corners, CanvasGroup, stroked paths [C16][D34].
- Video with or without transparency. Roblox video has no alpha, costs Robux, and we ruled it out [D26].
- Full-resolution images and long full-screen frame sequences; the browser streams and compresses them. Roblox UI images: about 1024 pixels, uncompressed-size budgeting, lossy compression on phones [C15][B5].
- Text set at any size, with per-letter transforms in one element. Roblox: size 100 at most, one label per letter [D23].
- One global time scale and frame-exact CSS / JS timelines with ready-made tools. Roblox: build the clock and the sequencer ourselves.
- Above 60 frames a second on phones. Roblox phones: 60 [B15].
- 3D inside the page with full lighting and post effects (three.js). Roblox ViewportFrame: 3 light settings and nothing else [D1].
RULE FOR THE PROTOTYPES: any shot that depends on a shader, a blend mode other than additive-on-particles, real-time blur, or a mask shape must
carry a note saying which Roblox substitute from the recipe book replaces it, or it is promising something we cannot ship.

## Still not verified (test list, in order of how much rides on it)

1. A full-screen animated ViewportFrame on a low-end phone: frame rate and heat.
2. `ParticleEmitter2D` on a low-end phone: how many particles, the blurry-texture reports, the claimed 500-pixel particle size, behaviour under a CanvasGroup.
3. The ImageRect phone bug today (last report 2026-04-07): does a sliced sheet show correctly on a real Android and a real iPhone? Does a flipbook inside `ParticleEmitter2D` have the same fault?
4. Largest ImageLabel image really shown in late 2026 (upload a 2048 test card), and how soft gradients survive phone compression.
5. Memory ceiling: how many 1024 sheets can be loaded before a 2-3 GB phone struggles.
6. The 3D stage: which post effects survive at low graphics quality on phones; cost of a small set; whether a SurfaceGui picture can exceed 1024 pixels.
7. EditableImage on phones: the device budget, the ID-verification requirement as of today, the one-update-per-frame rule in practice.
8. Audio latency on cheap Android with `Play(atTime)`; whether a scheduled start really lands with the picture.
9. Cross-fading two ImageLabels between sprite frames (earlier note); `AnimationTrack:AdjustSpeed(0)` and particle `TimeScale` for freeze frames.
10. Decals, transparency sorting and DoubleSided inside ViewportFrames; orthographic camera inside a ViewportFrame.
11. Whether particles are clipped by a parent with ClipsDescendants (a user asked for an option, which suggests they are not, or not controllably).
12. Release dates: `UIBlur`, `AnimatedImage` and the orthographic camera are "early 2027" by staff word only [A4][A13].
13. Which top games' summon scenes are world-camera cutscenes: no developer statement found.

## How this was done, and how to repeat it

- Read the two existing notes first.
- Documentation: read as source text from the public repository the Creator Hub is built from
  (`https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/<Class>.yaml` and `.../content/en-us/<page>.md`),
  on 2026-12-13. New classes were found by asking for guessed names: `UIBlur`, `UIShadow`, `ParticleEmitter2D`, `AnimationPlayer` exist;
  `UIShader`, `UIMask`, `UIEffect`, `UIParticleEmitter`, a `BlendMode` enum do not.
- Developer forum: its public JSON (`https://devforum.roblox.com/search.json?q=...`, `/raw/<topic>/1` for a first post,
  `/posts/by_number/<topic>/<n>.json` for one reply; staff replies carry the group "Roblox_Staff"). Short queries work; long ones return nothing.
- Four general web searches (gacha technique, audio latency, image size, UI-only games) gave little beyond the forum threads cited.
- No project name, person or address was used in any query.

## Sources

Documentation (Creator Hub; all read 2026-12-13)
- D1 https://create.roblox.com/docs/reference/engine/classes/ViewportFrame
- D2 https://create.roblox.com/docs/ui/viewport-frames
- D3 https://create.roblox.com/docs/reference/engine/classes/CanvasGroup
- D4 https://create.roblox.com/docs/reference/engine/classes/EditableImage
- D5 https://create.roblox.com/docs/reference/engine/classes/AssetService (CreateEditableImage)
- D6 https://create.roblox.com/docs/reference/engine/enums/ImageCombineType
- D7 https://create.roblox.com/docs/reference/engine/classes/ParticleEmitter2D (the repository copy still carries the "NotBrowsable" tag; the release post A1 is newer)
- D8 https://create.roblox.com/docs/ui/2D-particle-emitters
- D9 https://create.roblox.com/docs/reference/engine/classes/UIBlur
- D10 https://create.roblox.com/docs/reference/engine/classes/UIShadow
- D11 https://create.roblox.com/docs/ui/appearance-modifiers
- D12 https://create.roblox.com/docs/reference/engine/classes/UIGradient
- D13 https://create.roblox.com/docs/ui/animated-images
- D14 https://create.roblox.com/docs/reference/engine/classes/AnimationPlayer
- D15 https://create.roblox.com/docs/reference/engine/classes/ImageLabel
- D16 https://create.roblox.com/docs/performance-optimization/improve
- D17 https://create.roblox.com/docs/reference/engine/classes/BlurEffect
- D18 https://create.roblox.com/docs/reference/engine/classes/DepthOfFieldEffect
- D19 https://create.roblox.com/docs/reference/engine/classes/SunRaysEffect
- D21 https://create.roblox.com/docs/environment/post-processing-effects
- D22 https://create.roblox.com/docs/reference/engine/classes/SurfaceGui
- D23 https://create.roblox.com/docs/reference/engine/classes/TextLabel
- D24 https://create.roblox.com/docs/ui/rich-text
- D25 https://create.roblox.com/docs/ui/animation
- D26 https://create.roblox.com/docs/ui/video-frames and https://create.roblox.com/docs/reference/engine/classes/VideoFrame
- D27 https://create.roblox.com/docs/reference/engine/classes/HapticEffect
- D28 https://create.roblox.com/docs/reference/engine/classes/HapticService
- D29 https://create.roblox.com/docs/reference/engine/classes/AudioPlayer
- D30 https://create.roblox.com/docs/reference/engine/classes/SoundService (GetMixerTime)
- D31 https://create.roblox.com/docs/reference/engine/classes/AudioCompressor
- D32 https://create.roblox.com/docs/reference/engine/classes/AudioAnalyzer
- D33 https://create.roblox.com/docs/reference/engine/classes/Sound
- D34 https://create.roblox.com/docs/reference/engine/classes/Path2D
- D35 https://create.roblox.com/docs/reference/engine/classes/ScreenGui
- D36 https://create.roblox.com/docs/reference/engine/classes/UIScale
- D37 https://create.roblox.com/docs/ui (Universal styling) and https://create.roblox.com/docs/ui/styling

Staff announcements (developer forum)
- A1 [Full Release] UI Particles. Studio beta 2026-11-19; full release update 2026-12-09. https://devforum.roblox.com/t/full-release-ui-particles/4996850
- A2 [Studio Beta] UIBlur. 2026-12-09; staff replies 80-100 on 2026-12-10/11. https://devforum.roblox.com/t/studio-beta-uiblur/5025072
- A3 New ImageCombineType Modes for EditableImage. 2026-12-03. https://devforum.roblox.com/t/new-imagecombinetype-modes-for-editableimage/5014489
- A4 Be Part of What's Next for 2D on Roblox. 2026-12-07. https://devforum.roblox.com/t/5022211
- A5 [Studio Beta] AnimatedImage: Bring Your 2D Animations to Roblox. 2026-12-02. https://devforum.roblox.com/t/studio-beta-animatedimage-bring-your-2d-animations-to-roblox/5012654
- A6 [Full Release] Upgraded UI Gradients. Beta 2026-09-02; full release 2026-10-29. https://devforum.roblox.com/t/full-release-upgraded-ui-gradients/4846594
- A7 Clipping Support for Rotated Elements & Path2D. 2026-07-14; default on 2026-09-24. https://devforum.roblox.com/t/opt-out-phase-introducing-clipping-support-for-rotated-elements-path2d/4737864
- A8 [Full Release] New UI Capabilities: Shadows & Individual Corners. Beta 2026-05-14; full release 2026-06-23. https://devforum.roblox.com/t/full-release-new-ui-capabilities-shadows-individual-corners/4636263
- A9 [Full Release] Upgraded UIShadow Capabilities. Beta 2026-10-14; full release 2026-11-05. https://devforum.roblox.com/t/studio-beta-upgraded-uishadow-capabilities/4934553
- A10 [Full Release] Styling Transitions. Beta 2026-05-21; full release 2026-07-27. https://devforum.roblox.com/t/full-release-styling-transitions/4646870
- A11 [Studio Beta] ParticleEmitter Secondary Detail Texture, Warp, and Alpha Erosion Effects. 2026-12-04. https://devforum.roblox.com/t/5016333
- A12 RDC26: What We Announced. 2026-09-11. https://devforum.roblox.com/t/rdc26-what-we-announced/4865880
- A13 Creator Roadmap 2026: Fall Update. 2026-09-18. https://devforum.roblox.com/t/4880208
- A14 [Studio Beta] Orthographic Camera. 2026-10-30. https://devforum.roblox.com/t/studio-beta-build-2d-isometric-and-top-down-games-with-orthographic-camera/4966772
- A15 [Full Release] You can now publish Haptic Effects. Client beta 2025-05-22; full release 2025-09-16. https://devforum.roblox.com/t/3660577
- A16 Introducing New Updates to the Haptics System. 2025-11-13. https://devforum.roblox.com/t/4067702
- A17 [Client Beta] In-experience Mesh & Image APIs now available in published experiences. 2024-11-20. https://devforum.roblox.com/t/client-beta-in-experience-mesh-image-apis-now-available-in-published-experiences/3267293
- A19 [Full Release] CreateDataModelContent. 2026-03-27. https://devforum.roblox.com/t/4541898
- A20 EditableMesh and EditableImage Now Support Shared Assets. 2026-04-15. https://devforum.roblox.com/t/4578818
- A21 Retaining High Fidelity Images. 2024-06-27, update 2024-06-28. https://devforum.roblox.com/t/retaining-high-fidelity-images/3042460
- A22 4k Texture Rendering. 2026-01-30. https://devforum.roblox.com/t/4k-texture-rendering/4316229
- A23 RDC25: What we announced. 2025-09-05. https://devforum.roblox.com/t/rdc25-what-we-announced/3920245

Bug threads and staff replies
- B1 UIRectSize / UIRectOffset does not work properly on physical PS5 or Android. 2025-09-21; staff 2025-09-23; still reported 2026-04-07. https://devforum.roblox.com/t/3949642
- B2 Mobile ImageLabel issue with ImageRect. 2025-09-14; staff 2025-10-09. https://devforum.roblox.com/t/3935576
- B3 CanvasGroup quality at low graphics, staff. 2023-06-26. https://devforum.roblox.com/t/2312514/3
- B4 CanvasGroups are blurry, reply (reads as official; staff status not confirmed by me). 2024-05-20. https://devforum.roblox.com/t/2136621/6
- B5 Compression of pixelated ImageLabels on mobile, staff. 2025-07-01. https://devforum.roblox.com/t/2506241/16
- B6 EditableImages rewritten every frame never display on some devices. 2026-09-18; staff 2026-09-28. https://devforum.roblox.com/t/4879403
- B7 UIGradient on a CanvasGroup or UIStroke does not render on Android (Adreno 7-series). 2026-10-14; fix rolled out 2026-11-09. https://devforum.roblox.com/t/4933832
- B8 ParticleEmitter2D + Secondary Detail crash on CanvasGroup (Vulkan). 2026-12-08; staff 2026-12-09. https://devforum.roblox.com/t/5023759
- B9 ParticleEmitter2D particles blurry. 2026-12-11. https://devforum.roblox.com/t/5027790 ; also A1 posts 57 (2026-11-20) and 131 (2026-12-08). Users, not staff.
- B10 Sync of sounds, staff on the audio thread and scheduling. 2026-03-13 to 2026-06-11: https://devforum.roblox.com/t/4518239 ; 2026-10-13: https://devforum.roblox.com/t/2446731/19
- B11 Sound TimePosition inaccuracies, staff rollback. 2025-03-20. https://devforum.roblox.com/t/3555246
- B12 Sound has a latency when played (Studio-only). 2026-01-06. https://devforum.roblox.com/t/4223378
- B13 Audio desyncing on focus lost / output device disconnected (a developer's bug report). 2024-01-15, last reply 2025-08-07. https://devforum.roblox.com/t/audio-desyncing-on-focus-lost-output-device-disconnected/2794500
- B15 Unlock FPS limits for high-end mobile devices (feature request, a user). 2026-07-26. https://devforum.roblox.com/t/4757070

Community (weaker)
- C1 Trail in a viewport (list of what does not render). 2023-01-10. https://devforum.roblox.com/t/2133446/5
- C2 Is it better to use ViewportFrame or camera position to open an egg? 2024-03-01. https://devforum.roblox.com/t/is-it-better-to-use-viewportframe-or-camera-position-to-open-egg/2861023
- C3 Chest opening / gacha / banner help. 2024-06-04. https://devforum.roblox.com/t/chest-openinggachabanner-help/3003309
- C4 Having many problems with ViewportFrames (summon UI). 2026-09-02. https://devforum.roblox.com/t/having-many-problems-with-viewportframes/4846415
- C5 Spray, 2D particle library with benchmark. 2026-09-30. https://devforum.roblox.com/t/4905086
- C6 Emitter2D 2025-06-16 https://devforum.roblox.com/t/3742009 ; UIEmitter 2024-04-05 https://devforum.roblox.com/t/2913477 ; Spark2D 2026-08-26 https://devforum.roblox.com/t/4830864
- C7 ViewportEmitter 2025-12-26 https://devforum.roblox.com/t/4185696 ; RichViewport 2026-11-23 https://devforum.roblox.com/t/5000986
- C8 Moon2Cutscene 2024-06-02 https://devforum.roblox.com/t/3001411 ; CutsceneManager 2.0 2025-05-02 https://devforum.roblox.com/t/3635714 ; CineCam v3 2026-07-02 https://devforum.roblox.com/t/4713811 ; OpenTimelines 2026-11-10 https://devforum.roblox.com/t/4986149
- C9 HyperText 2025-12-23 https://devforum.roblox.com/t/4176619 ; Chirp 2026-10-02 https://devforum.roblox.com/t/4909086 ; Inkwell 2026-10-07 https://devforum.roblox.com/t/4920245 ; FancyText 2026-07-22 https://devforum.roblox.com/t/4750182
- C10 Spring libraries (repositories exist on 2026-12-13; dates not captured): https://github.com/Fraktality/spr ; https://github.com/Reselim/Flipper ; https://github.com/littensy/ripple ; https://github.com/chriscerie/roact-spring ; https://github.com/dphfox/Fusion
- C11 Screen3D, a 3D UI framework. 2024-11-25. https://devforum.roblox.com/t/3273671
- C12 Super Mario 64 running inside Roblox (EditableImage). 2026-07-24. https://devforum.roblox.com/t/4754431
- C13 Everything about Neon shader in Roblox 2025-11-07 https://devforum.roblox.com/t/4053408 ; UI bloom through SurfaceGui brightness 2024-10-04 https://devforum.roblox.com/t/3178450/5
- C14 Box blur with DrawImageTransformed. 2026-09-16. https://devforum.roblox.com/t/4861881/5
- C15 Images above 1024 are downscaled: 2025-02-17 https://devforum.roblox.com/t/is-it-possible-to-keep-the-original-resolution-of-an-image-when-uploading/3482714 ; 2022-03-25 https://devforum.roblox.com/t/1731035/3
- C16 Feature requests showing what does not exist: blend modes 2019-09-14 https://devforum.roblox.com/t/349549 ; native alpha masking 2026-10-07 https://devforum.roblox.com/t/4919764 ; CanvasGroup maximum resolution 2026-10-27 https://devforum.roblox.com/t/4960987
- C17 Particles disappear when adjusting ParticleEmitter.TimeScale. 2024-02-06. https://devforum.roblox.com/t/2824385
- C18 Creator Spotlight: how unroot designs UI. 2024-07-19. https://devforum.roblox.com/t/creator-spotlight-how-unroot-designs-ui-for-marbles-mermaids-and-more/3077233
