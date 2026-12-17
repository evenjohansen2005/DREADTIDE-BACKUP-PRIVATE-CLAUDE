# What Blender can do where it runs (tested 2026-12-13; re-test and correct when the machine changes)

## The machine
- This work runs in a CLOUD container, NOT on the owner's computer: 4 CPU cores, 15 GB memory, NO graphics card. If the session is
  replaced, Blender and the base meshes must be downloaded again (about 3 minutes).
- Blender 5.2.2 LTS: `/opt/blender/blender-5.2.2-linux-x64/blender` (`blender` on PATH). Run headless: `blender -b --python x.py -- <ABS out> ...`.
- A session on the owner's own PC (Claude desktop app, local folder) would have his graphics card and Roblox Studio. Nothing in the
  pipeline needs that yet; importing into Roblox does.

## Engines
| Engine | Works headless here? | Notes |
|---|---|---|
| Cycles (CPU) | yes | Flat passes at 1 sample: 1-3 s for 1024 x 1536. A lit 512 x 768 at 96 samples with denoise: about 20-30 s. |
| EEVEE | it runs, after `apt-get install -y libegl1 libgl1 libgl1-mesa-dri libglx-mesa0`, but about 25 s a picture | Software graphics: too slow to use here. Without those packages Blender ABORTS the whole run. |
| Workbench | yes, same packages | 0.4 s. Good for quick grey sculpt checks. |
| Freestyle lines (with Cycles) | yes | 0.6 s on a test head. |

## Speed, measured 2026-12-13 (a base body with two subdivision levels, about 200,000 faces, at 512 x 768)
| What | One picture | Use it for |
|---|---|---|
| Cycles, 1 sample, flat pass | 0.4 s | the passes `crew3/comp.py` shades from |
| Workbench | 1 s | grey sculpt checks |
| Cycles, 16 samples + denoise, `use_persistent_data`, one Blender process for all frames | 1 s | animation frames |
| Cycles, 64 samples | 3 s | final stills |
| EEVEE (software graphics) | 25 s | NOT HERE. Only worth it on a machine with a graphics card. |
Blender starts in 0.5 s (20 s the first time after the container wakes). A 16-frame idle renders in about 16 s.
HOW TO BE FAST: keep one Blender process for a whole animation; save each character as a .blend and change parts instead of rebuilding
from code; one shared skeleton and animation set; up to four jobs side by side (4 cores; Cycles itself already uses all four);
show the owner at the gates so little is redone. The slow part has always been deciding, never rendering.
The container can be restarted while the owner is away (it was on 2026-12-13): /opt/blender, the base meshes and the project survived;
background servers did not.

## Modelling tools that work from a script, headless (each tested)
- Voxel remesh (`obj.data.remesh_voxel_size`, `bpy.ops.object.voxel_remesh()`): fuses joined shapes into one clay surface, 0.3 s.
- QuadriFlow (`bpy.ops.object.quadriflow_remesh(target_faces=N)`): clean quads from the clay, 1.5 s.
- Metaballs to mesh, Skin modifier, Smooth / Subdivision / Solidify / Shrinkwrap modifiers.
- Curves with a bevel profile and a taper curve (the standard way to build anime hair locks), converted with `new_from_object`.
- Armature made in code + automatic weights (`parent_set(type='ARMATURE_AUTO')`), pose keyframes, shape keys.
- Cloth simulation stepped frame by frame (`scene.frame_set`) with a collision body.
- Cycles Toon BSDF. Export to glTF (`.glb`, with skin and animation) and FBX.
- Add-ons present: Rigify, glTF, FBX, Node Wrangler.
- NOT available: interactive sculpt brushes (they need a window). Sculpting is done with remesh, modifiers and code that moves vertices.

## Assets on the machine
- Blender Studio "Human Base Meshes" v1.4.1 (CC0, free for any use): `/opt/blender/assets/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend`.
  Holds: stylized male and female body, realistic male and female body, stylized head and realistic heads (real eye sockets, nose,
  lips, ears), stylized and realistic hand (fingers), foot, eye, jaw with teeth, skull, skeleton; and low "primitive" bodies split in
  parts. No armature in it. Get it again: `https://download.blender.org/demo/asset-bundles/human-base-meshes/`.

## Limits that shape the art
- Roblox images are at most 1024 x 1024: a sprite sheet holds 16 frames of 256 px, or 8 frames of 256 x 384.
- On the crew page a figure is about 236 px tall in front and 158 px in the back row. Fine detail is lost; shape, face and colour carry it.

## Measured on the Roblox stage (2026-12-13, 4 cores)
| Job | Time |
|---|---|
| Stage 7, hero: thin + lay out + 4 bakes at 1024 (each = own shading + from the detailed figure, 64 samples) + FBX/GLB + 68 preview frames | 5.5 min |
| Stage 7, small (512 texture) | 1.9 min |
| One preview frame of the unlit game model, 384 x 576 | 0.4 s |
| Pre-flight (17 rules) | 1.4 s |
| Compare 32 frames against the render | 2 s |
| The page's live 3D view: three.js 0.170 from npm, shipped inside the page (`page/lib/`); headless Chromium draws WebGL here, so it can be tested | n/a |
Two stage-7 runs side by side each take about twice as long: run them one after the other.
