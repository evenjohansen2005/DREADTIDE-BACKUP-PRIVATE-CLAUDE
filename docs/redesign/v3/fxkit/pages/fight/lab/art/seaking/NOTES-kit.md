# SCULPT KIT v1 (brief 085, 2026-12-15). Dev files only; nothing here is published unless listed.
Files: `kit.js` (window.KIT: 3D writer, parts, rig, yaw, colourways), `recipes.js` (REEF CRAB = a KIT TEST, not a game decision; Maw colourways),
`maker.html?r=crab|maw` (builds one sheet), `sheet.js` (node runner, from the repo root: `node docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/sheet.js crab`),
writes `/tmp/claude-0/s/856526756403/scratchpad/kit/sheet-<r>.png` and prints bake times + page errors / console errors / failed requests.
`sculpt.js` got ONE thing: `SCULPT.recolor` (default null). When a function `f(rgb, slot, mat)` (slot 'ramp' | 'emis' | 'ink' | 'hi' | 'rim'), bake() passes every colour through it.

## How a creature is written
- 3D art px: x right, y DOWN (negative = up), z toward the viewer. Camera = pitch (x) then yaw (y); light stays fixed in screen space.
- `w.ell(c, [rx, ry, rz], { m, R, clip(h), uv })`, `w.tube(path3(t), rad(t), { m | m(t, v), dzk, capped })`, `w.poly(pts3, { m })`: exact ray-ellipsoid,
  sphere-swept tubes, flat webs. Each pixel also remembers its part-local coords: `KIT.q(c)` in a material's tex / emis -> {x, y, z, hx, hy, hz},
  so textures stick to the part in every pose and view (use these, not c.x / c.y).
- `w.at(at, [[axis, deg], ...], mirror)` = a child frame. The mirror applies first, so a mirrored subtree moves as the mirror image (left claw = right claw mirrored).
- RIG: node = `{ at, rot: [['z', 'poseKey', baseDeg]], mirror, draw(w, pose), kids }`. A POSE is a table of those keys.
- `KIT.geo(recipe, pose, { yaw })` builds the buffers ONCE; `KIT.bake(geo, recipe)` bakes them (call it once per colourway: bake only reads the buffers).
  Result `{ cv, wh (white outline copy), x0, y0 }`. One image per pose here (all parts in one bake: shared shadows, crevices, ink).

## Parts and knobs (KIT.parts)
- eye: r, lid 0..1, iris (fraction), pupil 'slit'|'round', pupilW, m {sclera, iris, pupil, lid, glint}; `eyeEmis.sclera(veins)` / `eyeEmis.iris` for the materials. Looks along local +z.
- fangRow: path(t), count, len [min, max], curve, dir 'up'|'down'|[x,y,z], r, seed, m.
- tentacle (the Maw's): h, r0, curl, suckers on/off, side, seed, m {skin, sucker}.
- finWeb (the Maw's fin): rays, spread [deg, deg], len, r, m {ray, web}.
- shell: r [rx, ry, rz], plates (count), lift (px), cap, bumps (barnacles), bumpFront, seed, clip, m {shell, plate, bump}; `bumpTex` = crater shading.
- horn: len, bend, r0, rings (ridges as geometry), m.   - spines: path(t), count, len, r, dir (vec or fn), lean, seed, m.
- claw: size, open (deg), teeth (per finger), spines, m {shell, tip, tooth}.   - leg: l1, l2, r, lift (deg), knee (deg), spikes, m {seg, tip, joint}.
- tex: scales, pebble, plates, rings (copied from kings.js), cells (the turtle's scutes), grain.

## Colourways
`KIT.recolor(way)` -> a function for SCULPT.recolor. way = { body, glow, light }, each { c, dh, spread, sat }: h' = c + dh + (h - c) * spread, saturation * sat,
HSL lightness kept. glow = emissive ramps (mat.glow, or a noInk material with emis) and 'emis'; light = 'hi' + 'rim'; everything else = body.
Maw: `SCULPT.recolor = KIT.recolor(w); KINGS.build('angler'); SCULPT.recolor = null;` (kings.js unchanged).

## Proof (2026-12-15): hash over all 82 part canvases of the three kings, recolor absent vs null: 5c98a942 = 5c98a942.
Crab set (3 poses x 4 colourways, 12 bakes) about 0.54-0.66 s; 3 views 0.12 s; Maw x 4 colourways 2.3 s (4 full builds).

## Weak / not done
The crab's carapace top reads as stripes of rim light; claws in idle overlap the legs; the mouth band reads a little like a grin. Not judged by fresh eyes.
Hard to port: nothing at runtime (all baked); the PNGs are the export.
