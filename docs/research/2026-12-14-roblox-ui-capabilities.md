# What Roblox 2D UI can really do (port check for the canvas prototype)
Date: 2026-12-14 (machine). Brief 005, seat reader. Sources: official creator docs and DevForum. Nothing was run in Studio, so no cost below is measured.

To repeat: clone `Roblox/creator-docs` and read `content/en-us/ui/*.md` and `reference/engine/classes/*.yaml`.

## Effect -> how in Roblox -> cost/risk -> confidence

| Effect | How in Roblox | Cost / risk | Confidence |
|---|---|---|---|
| Sprite animation (~10 figures) | One ImageLabel per figure. Step `ImageRectOffset` on the sheet with `ImageRectSize` fixed. | Any change recomputes the whole ScreenGui's cached look, so put animated parts in their own ScreenGui. One forum report of a mobile-only ImageRect bug. | High that it works. Cost at 60 fps is unmeasured. |
| Pixel-perfect scaling | `ResampleMode = Pixelated` ("preserves the sharp edges of pixels"). | Sharp, but if the scale is not a whole number the pixels come out uneven. The 1280x720 stage has to be scaled by a whole-number `UIScale` or letterboxed. | High for the property, medium for how it looks on phones. |
| Sheet size | Uploads over 1024 on a side are silently downscaled to 1024. | Blur and shifted offsets. Keep each sheet at 1024x1024 or less. | High (many forum reports, matches the texture docs) |
| Slashes, rings, small particles | A pool of ImageLabels moved by script. `ParticleEmitter2D` exists but is in **Studio beta** (File > Beta Features > UI Particles). | Pooling is safe. A secondary source says the emitter can't be published yet. | High for the pool, low for when the emitter ships |
| Flipbook clips | Hand-made RenderStepped/Heartbeat loop over the offsets. `AnimatedImage` + `AnimationPlayer` imports Aseprite files with tags as clips. | AnimatedImage: "During the beta, animated images only work in Studio. You can't publish." | High (the docs say so outright) |
| Screen shake, zoom | Move the root Frame's `Position`. For zoom use `UIScale` on the stage. | Cheap. Zooming to a scale that isn't a whole number makes uneven pixels (fine for a short punch-in). | High |
| Hit-stop | Pause the scripted clock for N frames. | Free | High |
| One-frame white flash / tint to white | `ImageColor3` only multiplies ("white = no colorization"), so it can't make a sprite whiter. Use a baked **white silhouette sheet** with the same offsets as a second label, shown for one frame. | Twice the sheet memory for figures that flash. | High |
| Colour tint (darker, red, etc.) | `ImageColor3` per label | Free | High |
| After-images | Clone the label with the same rect and fade `ImageTransparency`. | Extra labels, pooled. | High |
| Group fade / tint | `CanvasGroup.GroupTransparency/GroupColor3` | Extra texture memory, capped by the client's quality level, and over the cap it renders **blank**. Forums: black on low-end phones, blurry at low graphics, uses memory even when hidden. | High that the risk is real. Avoid it in the fight. |
| Gradients, outlines | `UIGradient` (6 colour stops or fewer, animate Offset/Rotation rather than Color), `UIStroke` | Smooth gradients break the pixel look. Tweening UIStroke on text re-renders glyphs. | High |
| Rotation | `GuiObject.Rotation`, always around the centre | "Not compatible with ClipsDescendants". Rotated pixel sprites jag, so bake rotated frames. | High |
| Parallax backgrounds | Two ImageLabels per layer slid by Position, or `ScaleType.Tile` with a moving offset | Cheap. Each layer is at most 1024 wide, so wide scenes need tiling. | High |
| 3D in UI | `ViewportFrame` | No post-processing, no nested GUI. | High |
| Big animated numbers / pixel font | **Fonts cannot be imported** ("You cannot import fonts"). Draw numbers as a glyph sprite sheet, one ImageLabel per digit. | One label per digit, so ~10 labels for a big number. | High |
| Runtime pixel drawing | `EditableImage`: at most 1024x1024 at 4 bytes per pixel (4 MB). Off by default in published games: toggle **Enable Mesh / Image APIs**. "Strict client-side memory budgets" per device, and creation returns nil when they run out. **Only one EditableImage updates per frame on screen.** | Unusable as a 60 fps canvas. A forum user hit the budget after 5-6 images. Fine for a one-off picture. | High for the limits, low for the actual budget size |
| Per-frame vs tween | `TweenService` for simple eases. `RunService` loop for frame-exact things (offsets, hit-stop, shake). | Shares the 16.67 ms frame budget. | High |
| Sound pitch | `Sound.PlaybackSpeed` (2 = octave up and twice as fast) or `AudioPitchShifter` (pitch only) | Cheap | High |
| Sound concurrency | Several Sound or AudioPlayer instances | The docs don't give a cap. | Low (not documented) |
| Video | `VideoFrame`. Banned by the owner; noted only (2,000 Robux per upload). | Excluded | n/a |
| Many uploads | Open Cloud images: 20 MB per file, under 8000x8000. Every image passes moderation (usually within a few hours) and is invisible in the live game until approved. | Packing frames into 1024 sheets cuts the upload count and moderation risk. | Medium (the image upload quota isn't clearly documented; audio is 100 a month if ID-verified) |

## The five most at risk in our prototype
1. **Pixel-perfect look on all screens.** If the scale isn't a whole number, pixels come out uneven. Sheets over 1024 are silently downscaled, which blurs them and shifts the offsets.
2. **White flash / tint to white.** It can't be done with tint. It needs a baked white silhouette of every figure frame, which doubles that art and its memory.
3. **Particles and flipbooks.** The two native tools (ParticleEmitter2D, AnimatedImage) are Studio-only betas. Everything has to be hand-rolled with pooled ImageLabels until they ship, and no date has been announced.
4. **60 fps with ~10 figures plus effects on low-end phones.** Changing any element recomputes its whole ScreenGui. There are no published numbers, and Studio emulation is "not accurate for testing performance".
5. **Anything leaning on CanvasGroup** (group fades, whole-scene tint) can go blank or black on weak phones. EditableImage can't replace it either (one update per frame, small memory budget).

## What to prove first in a port test
1. One 1024 sheet, 10 figures stepping ImageRectOffset in their own ScreenGui, plus 60 pooled effect labels moving every frame. Record FPS and MicroProfiler on a low-end Android phone and a PC.
2. Upload one sheet, check its stored size and offsets. Compare whole-number UIScale with automatic scale on PC and phone.
3. A one-frame white flash with a silhouette sheet plus hit-stop plus shake, filmed at 60 fps.
4. A digit-sprite number counting up.

## Uncertain because documentation is thin
- How many ImageLabels can change per frame before FPS drops. No official or forum measurement found.
- EditableImage's real per-device budget in MB.
- The CanvasGroup memory cap for each quality level.
- When ParticleEmitter2D and AnimatedImage reach live games. "Not publishable yet" for ParticleEmitter2D comes from a secondary news site.
- Sound concurrency and the image upload quota.

Not checked: anything in Studio, any real device.

## Links
- https://create.roblox.com/docs/reference/engine/classes/ImageLabel
- https://create.roblox.com/docs/reference/engine/classes/GuiObject
- https://create.roblox.com/docs/reference/engine/classes/CanvasGroup
- https://create.roblox.com/docs/reference/engine/classes/EditableImage
- https://create.roblox.com/docs/reference/engine/classes/AssetService
- https://create.roblox.com/docs/reference/engine/classes/UIGradient
- https://create.roblox.com/docs/reference/engine/classes/ViewportFrame
- https://create.roblox.com/docs/ui/2D-particle-emitters
- https://create.roblox.com/docs/ui/animated-images
- https://create.roblox.com/docs/performance-optimization/improve
- https://create.roblox.com/docs/performance-optimization/design
- https://create.roblox.com/docs/cloud/guides/usage-assets
- https://create.roblox.com/docs/projects/assets (moderation, "cannot import fonts")
- https://create.roblox.com/docs/sound/objects
- https://create.roblox.com/docs/ui/video-frames
- https://github.com/Roblox/creator-docs
- https://devforum.roblox.com/t/why-is-the-max-image-resolution-1024x1024/1679078
- https://devforum.roblox.com/t/imagerectoffsetsize-not-quite-working/494480
- https://devforum.roblox.com/t/mobile-imagelabel-issue-with-imagerectsizeoffset/3935576
- https://devforum.roblox.com/t/static-ui-performance-improvements/222557
- https://devforum.roblox.com/t/canvasgroup-not-being-rendered-in-mobile-devices/4040119
- https://devforum.roblox.com/t/using-many-canvasgroups-is-unworkable-until-proper-memory-management-methods-are-implemented/3502537
- https://devforum.roblox.com/t/failed-to-create-empty-editableimage-that-was-requested-due-to-reaching-memory-budget-limits-error/3490799
- https://app.cinevva.com/news/2026-11-19-roblox-ui-particles-studio-beta (secondary)
