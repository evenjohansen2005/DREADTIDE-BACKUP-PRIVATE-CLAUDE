# Animation, sprite sheets and Roblox

Rewritten 2026-12-13 after the first Roblox version of a figure was built. Source keys like [D1] and [F9] point into
`roblox-research-2026-12-13.md` (the research report, kept whole, with its links). "Docs" = Roblox's own documentation.
NOTHING here has been tried in Roblox Studio by us yet: Studio is on the owner's computer, and this pipeline has only run in the cloud.

## 1. What Roblox accepts
| Rule | Value | Source |
|---|---|---|
| Triangles per mesh | 20,000. Above that the importer thins the mesh itself, badly. No limit for the whole model. | D1, F1, F2 |
| Bones on one vertex | 4 at most | D1 |
| Bones | scale 1, rotation 0; root bone at the origin with no weights; names unique; a mesh must not share a bone's name; no `_joint`, `_jnt`, `_bone`, `_bind`, `_loc` endings | D1, D5, F3 |
| Bones without weights | DROPPED at import unless "Keep Zero Influence Bones" is ticked. A bone that moves must carry some skin. | D5, D2 |
| One mesh, all bones | supported. Import with Rig Type "Custom". | D4, D2 |
| Texture | one colour picture per mesh (`TextureID`), one UV set inside 0-1. 1024 x 1024 is the documented size for characters. | D6, D8 |
| FBX from Blender | Add Leaf Bones off, Apply Scalings = FBX Unit Scale, Simplify 0, do not animate the armature object, one animation per file, 30 fps or more | D22, F3, D5 |
| Animation | bone rotation and position only (no bone scale). Keys are blended by the engine. A loop does NOT blend its last key into its first: end on a copy of the first pose. Must be published to play. | D14, D13 |
| In UI | the rig sits in a `WorldModel` inside a `ViewportFrame`, with an `AnimationController` + `Animator`, played from a LocalScript | D11, D12, F5 |
| ViewportFrame light | only `Ambient`, `LightColor`, `LightDirection`. No shadows, no post effects, no environment light (unless a Sky is added: do not). | D9, D10 |
| ViewportFrame cost | redrawn whenever something in it changes, so an animated figure redraws every frame. A Roblox engineer: 20 updating at once "will definitely hurt performance". | F8, F9 |
| Sprite sheets | `ImageRectOffset/Size` is the documented way, BUT an open bug slices them wrongly on real Android, iOS and PS5 (still reported April 2026). | D17, F17, F23 |
| Shape keys, cloth sim | do not travel. Folds are frozen into the mesh; a blink is a bone or a texture swap. | D5 |
| A marketplace avatar body | 10,742 triangles in total: the yardstick for "normal" | D20 |

## 2. Two ways onto a page, and which one when
| | THE RIG in a ViewportFrame (the game model) | SPRITE SHEETS rendered in Blender |
|---|---|---|
| Motion | Roblox blends between the keyed poses at the screen's frame rate: as smooth as the screen | only as smooth as the number of pictures; 32 frames + a fade between neighbours looks continuous |
| Memory for one idle | one 1024 texture (about 4 MB) + the mesh, for EVERY animation the figure has | 32 frames of 256 x 384 = about 12.6 MB, again for every further animation |
| Look | the light is baked into the texture; no live shadows | exactly the Blender render |
| Risk | phones with many animated viewports; the "no light" trick is unproven by us | the phone bug above; blurry when shown bigger than rendered |
| Use | ROBLOX: this is the default | the web demo, and any place where one still picture is enough |

## 3. The game model: how a 273,000-triangle figure becomes a Roblox one without losing what is seen
`figures/kit/game.py`, run by a character's stage 7 (`swordsman/s7_game.py`). Each step exists because the first try (plain thinning,
automatic texture layout, soft light) visibly lost something.
1. EVERY PART GETS ITS OWN BUDGET (a table of name, subdivision level, triangles). Triangles go where the eye goes: hair, face, hands, coat.
2. THICK CLOTH LOSES ITS INNER LAYER, NOT ITS SHAPE. Solidify is asked to label its inner copy and its rim; the inner copy is deleted, the
   rim stays so the hem still has thickness. (Roblox must then draw the mesh `DoubleSided`, or the inside of a sleeve is a hole when seen from behind.)
3. WHAT ANOTHER PART HIDES IS CUT (the scalp under the hair), found by measuring, with two rings of margin.
4. OPEN EDGES ARE PROTECTED while the rest is thinned (Decimate with a vertex group; the group is thinned MORE unless `invert_vertex_group`
   is on: measured). Without this the hems came out torn.
5. THE TEXTURE LAYOUT IS CUT FRONT / BACK. Every connected piece is cut in two across its thinnest direction (the head, hair, coat and skirt
   across front/back), each half flattened with least stretch, then sized so the same number of pixels covers the same amount of surface,
   times a weight (face 2.3, hands 1.25, soles 0.45). Automatic "smart" layout gave about 1,500 crumbs; this gives about 120 pieces.
6. THE LIGHT IS BAKED FROM THE DETAILED FIGURE onto the light one ("selected to active"), with the figure IN ITS DISPLAY POSE, lit by the
   room's mood, seen FROM THE GAME'S CAMERA (`view_from = ACTIVE_CAMERA`), so shadows, gloss and gold are the same as in the render.
   Where a ray finds nothing, the light mesh's own shading is used. One texture per mood (cabin, studio), same mesh.
   A light face lying INSIDE the detailed figure samples its unlit inside (black shards): such texels are detected (much darker than the face's own shading) and replaced.
7. A PLAIN texture is baked too (rest pose, soft even light): for animations that move far from the idle pose, where baked shadows would be wrong.
8. The picture is saved THROUGH the scene's view transform and look (`Image.save_render`), or it comes out flatter than the sprites.
9. Bones renamed (`UpperArm.L` to `LeftUpperArm`), keys spread to 30 fps, a closing key added, FBX and GLB written.

## 4. Sizes
| Size | For | Triangles | Texture |
|---|---|---|---|
| hero | a close-up: the Fight page, a figure shown large | under 19,000 | 1024 |
| small | the crew line-up at 158-236 px | about a third of hero | 512 |
Both come from the same table (`scale`). Ten small figures are about 60,000 triangles; ten heroes would be 185,000 skinned triangles redrawn
every frame, for no visible gain at that size.

## 5. The light is frozen: what that buys and what it costs
- Bought: the Roblox figure matches the render at the display pose (numbers in section 8) with NO lights in the viewport.
- Cost: the shadows are painted on. In the idle (a few degrees of motion) nobody can tell. In an attack the hand's shadow would stay on the
  coat: use the plain texture, or bake one for that animation's main pose. Same mesh, same layout: a texture swap.
- A figure shown from behind or turned needs the plain texture as well: gloss baked "from the camera" is wrong from other sides.

## 6. Animation rules
- Rotation (and position) keys only. A breath is the chest ROTATING and the shoulders lifting, never a bone scaling.
- Every motion in a loop is a whole number of sine waves; things that hang (sash ends, skirt, hair) get the same wave a little late.
- 32 keyed poses over 3.2 seconds. 16 at 10 a second looked choppy to the owner (mean change between frames 2.74 against 1.74 at 32).
- For Roblox: keys 3 frames apart at 30 fps (97 frames), the last equal to the first. The engine blends between them.
- For sprites: 32 pictures, and the page draws the NEXT picture on top with rising opacity. Roblox could do the same with two ImageLabels (untested).
- A blink in the rig version: swap to the blink texture for two poses (baked: `<figure>_<size>_cabin_blink.png`). Cheaper later: two eyelid
  patches on their own bone, moved over the eyes by a position key. Not built yet.
- One habit per character (see each `crew/<role>.md`): the swordsman drums his fingers on the hilts.

## 7. The Roblox side (to do in Studio; every line is untested)
1. Import the FBX with the 3D Importer: Rig Type Custom, Keep Zero Influence Bones ON. Expect ONE MeshPart with Bones inside. Set `DoubleSided`.
2. Animation Editor > Import > From FBX Animation > publish (owner = the game's owner or group) > an `Animation` with that id.
3. ScreenGui > ViewportFrame (`BackgroundTransparency` 1, `BackgroundColor3` = the room's edge colour, `LightColor` 0,0,0, `Ambient` 255,255,255,
   no Sky) > WorldModel > the model + `AnimationController` > `Animator`. A Camera as `CurrentCamera`, placed like ours: 14 degrees to the
   figure's right, 6 degrees up, close, narrow field of view.
4. LocalScript: `animator:LoadAnimation(anim)`, `track.Looped = true`, `track:Play()`.
5. Check with a colour chart that the no-light trick shows the texture's own colours. Check a real phone with ten figures on screen.
6. Destroy the WorldModel of any figure that is not on screen.

## 8. The machine checks for a Roblox version (run them; put the numbers in chat)
- `blender -b <figure>_<size>.blend --python kit/preflight.py`: 17 rules from section 1, PASS or FAIL each.
- `python3 kit/compare.py <sprite frames> <game frames> <mood>`: outline agreement and colour difference per frame against the full render.
  Two neighbouring frames of the SAME render differ by 0.991 / 1.6; the game model must stay in that neighbourhood.
- `check.atlas`: share of the texture used, share overlapping (must be about 0).
- Re-open the FBX in an empty Blender (as the importer will) and count: one mesh, one material, one action, bones, frames.

## 9. Not proven yet
The no-light trick's exact colours; `DoubleSided` inside a ViewportFrame; how many animated figures a phone carries; whether SurfaceAppearance
gloss shows in a ViewportFrame (reports say not properly); the largest size a viewport renders at; sprite cross-fade in Roblox; an outline
(Highlight does not draw in viewports: it would be an inverted-hull mesh, a second MeshPart on the same skeleton).

## 10. Blender 5.x traps for scripts
- `action.fcurves` is gone: `action.layers[].strips[].channelbags[].fcurves` (see `game.fcurves`).
- `scene.node_tree` is now `scene.compositing_node_group`; passes were renamed ('Z' is 'Depth').
- `ImageFormatSettings.media_type` before `file_format`. The EEVEE engine id is `BLENDER_EEVEE`.
- Vertex group NAMES live on the mesh: `new_from_object` brings them along; do not add them a second time.
- A bake ignores the view transform and look; `save_render` applies them.
- Automatic weights fail on loose parts, tiny faces and tiny scale: weight loose parts on their own, then limit to 4 and normalise.

## Sources
The research report beside this file, and: developer.blender.org/docs/release_notes/5.0/python_api/, docs.blender.org/manual (Solidify, Decimate, UV unwrap, Render baking).
