# figures: the character pipeline (Blender, headless). READ `docs/blender/` (all of it) FIRST.

One character = one rigged model, built in stages. Each stage is a script that opens the previous stage's `.blend`, adds to it, saves its
own `.blend` and renders a check picture. So a change to the clothes does not rebuild the body.

## kit/ (shared by every character)
| File | What it does |
|---|---|
| `base.py` | Loads Blender Studio's CC0 stylized body and reads the joint positions from the bundle's parts kit. Cameras. `grey_views()` = fast grey check pictures (Workbench, 1 s each). |
| `rig.py` | The ONE skeleton (Roblox-style names). `bind` (automatic weights), `proportion` (changes body proportions with exact per-bone maths, keeps the weights, moves the skeleton to match), `attach` (rigid part on a bone), `cut_by_weight`, `weights`. |
| `mesh.py` | Shapes in code: `loft` (cross-sections, used for the head and the skirt), `tube`, `lathe`, `ball`, `push` (sculpt by rule), `clay` (fuse parts with voxel remesh). Every part is tagged `col`, `cls`, `key`. |
| `cloth.py` | `shell` = clothes cut from the skinned body (they keep the weights). `extent` (measure a slab of a mesh), `surface` (nearest point), `hit` (a ray onto a garment: for straps), `bone_t`. |
| `pose.py` | Posing by intent: `turn` (about a world axis), `aim`, `reach` (two-bone reach to a point), `roll_to` (make the palm face a direction), `curl` (close the fingers). |
| `anim.py` | Animation as base pose + small changes per frame, KEYED on the skeleton. `Swing` for hanging rigid parts. |
| `paint.py` | Tags to lit materials, the drawn face printed on the head, lights, `MOODS` (studio, cabin), `render`. |
| `facepaint.py` | The drawn face (Pillow). Eye kind `fierce` is the hard anime eye. |
| `check.py` | Machine checks: `clip` (does a hand go through a sword, how deep), `part_points`, `budget` (triangles), `skin` (bones per vertex), `atlas` (texture used / overlapping). |
| `game.py` | THE ROBLOX VERSION: `build` (per-part budgets, inner cloth layer removed, hidden parts cut, hems protected, front/back texture layout, skin limited to 4), `bake` (light copied from the detailed figure in the display pose, per mood, or plain), `save_texture`, `roblox_names`, `retime`, `unlit` + `shot` (what an unlit viewport shows). |
| `preflight.py` | 17 Roblox rules on a finished game file: `blender -b <x>.blend --python kit/preflight.py`. |
| `compare.py` | Plain Python: the game model's frames against the full render's frames (outline agreement, colour difference). |
| `sheetmeta.py` | Plain Python: a sprite sheet's foot offset (for the cabin's floor rings) and its smallest margin to the cell edge over all frames. |
| `webmodel.py` | The game model as base64 in a `.json`, for a web page's 3D view (the artifact host does not serve `.glb`). |

## swordsman/ (the first character)
`s1_body.py` proportions and skeleton > `s2_head.py` head, ears, hair > `s3_dress.py` coat, trousers, sash, boots, armband, three swords >
`s4_pose.py` (pose found by the clipping search) > `s5_color.py` colour, face, stills > `s6_idle.py [studio|cabin]` 32-pose idle, keyed, rendered >
`s7_game.py [hero|small]` the Roblox version.
Run: `blender -b --python swordsman/sN_x.py -- <ABS path to swordsman/work> [option]` in order (stages 1-6: 5-80 s each; stage 7: 5.5 min hero, 2 min small).
Then: `blender -b swordsman/game/swordsman_<size>.blend --python kit/preflight.py`, `python3 kit/compare.py swordsman/work/idle_cabin swordsman/work/game_<size> cabin`,
`blender -b swordsman/game/swordsman_<size>.blend --python kit/webmodel.py -- <ABS>/swordsman/page/model/swordsman_<size>.json`, `python3 swordsman/make_page.py`.
Outputs: `swordsman_idle_studio.png` / `_cabin.png` (32 frames, 8 x 4 cells of 256 x 384); `game/` (FBX, GLB, `.blend`, four textures and two reports per size);
`qa/` (gate sheets, the first version's sheet and first texture layout for comparison); `page/` (the progress page with a live 3D view; `index.src.html` is its source,
`make_page.py` fills in the numbers). `work/*.blend` are rebuilt by the scripts and are not in the zip.

## navigator/ (the second character; the first woman)
`n1_body.py` (female base body) > `n2_head.py` (head, long hair as one waved body, skinned to `Hair1` / `Hair2`) > `n3_dress.py` (top, stripes as real bands, skirt, belt, boots,
bangle, wrist compass, map tube, staff) > `n4_pose.py` (hand on hip and a grip on the staff, both found by the clipping search; the palm side is measured) >
`n5_color.py` > `n6_idle.py [studio|cabin]` (every pose clip-checked) > `n7_game.py [hero|small]` (a table of budgets handed to `kit/game.py stage()`).
`face.json` is her face; the blink face is the same with the eyes' kind set to `shut`.

## sniper/ (the third character)
`k1_body.py` > `k2_head.py` (nose as shape, curl mass, hat + goggles) > `k3_dress.py` (shirt, ray-laid suspenders and bag strap, balloon trousers, fur belt, boots,
satchel, wrist band, slingshot) > `k4_pose.py` (slingshot lean searched clear of the hat, grip search, raised hand) > `k5_color.py` > `k6_idle.py [studio|cabin|check]`
(he laughs and waves) > `k7_game.py [hero|small]`. `faults.html` is the "still wrong" list his page prints.

## Rules every figure's scripts follow
- `base.stage_camera(sc, x)` for the idle frames and the Roblox light: ONE camera for everyone, so all feet stand on one line.
- `check.clip(..., hollow=True)` against clothes, plain against solid things (swords, a staff).
- Read `rig.weights` again after any vertices are deleted.
- Stage 7 is `game.stage(figure, OUT, DST, SIZE, TABLE, axes, density, hides, cam_at)`; then pre-flight, compare, webmodel.

## To see a figure in the crew page
`cd game && LOOK=crewsw python3 build.py` writes `game/out_crewsw/` (the normal build is untouched); `OUTDIR=out_crewsw node look.js <dir> crew`.
The test page draws the 32-frame sheet and fades each frame into the next.
