# Brief 085: SCULPT KIT v1. The tool that made the Lantern Maw becomes a kit that makes NEW monsters, in variations, poses and views, fast.
Written 2026-12-15 17:57 UTC by Opus 5.5 (upgrade loop, entry 140). Helper: Opus 5.5, medium effort.
GOAL (one sentence, what he will SEE differently): one sheet picture of a NEW creature made only from kit parts, in 4 colourways x 3 poses (and 3 views if time allows), next to the Lantern Maw in 4 colourways. All at the Maw's art quality.

## His words (verbatim, with OWNER-LOG entry numbers; never paraphrase as a quote)
- "Also when we make art like modeling monsters, gear, equipment and so on, I don't know HOW you do it, but perhaps do you want to upgrade your generator or something? I have no clue, so don't let me the boss or the professional of this at all." (entry 139)
- About the Lantern Maw (made by sculpt.js): "its genuinely the most cool looking thing I've ever seen on this game so far" (entry 139)
- "Improve how you work, whether its improving any skills, tools, files, generator, art makors, anything you use, and level up" (entry 140)

## Read first (only these, in this order)
1. docs/briefs/COMMON.md (standing rules), docs/DISLIKES.md (every rejection). docs/SHELF.md: skim only for the sea king lines.
2. `docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/NOTES.md` (how the kings are made).
3. `.../seaking/sculpt.js` (all 147 lines: ell, tube, poly, box, bake, white, dark).
4. `.../seaking/kings.js` lines 1-40 (helpers: part, scaled, scales, pebble, plates, rings) and 155-247 (the angler: materials, point light from the lure, eye, fangs, tentacles). The parts you write must reach the angler's quality: ramps of 5-9 colours, ink lines, rim light, emissive glow, texture functions.
5. `.../seaking/lab.html`, `labdraw.js`, `labshot.js` (how a king is assembled and screenshotted).

## Files you own (and ONLY these), all in `docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/`
- NEW `kit.js` (the parts library, the rig, the yaw), NEW `maker.html` (dev page: builds one recipe as a sheet), NEW `sheet.js` (node runner: writes the sheet PNG), NEW `recipes.js` (the crab recipe and the Maw colourways), NEW `NOTES-kit.md` (how to use the kit, 40 lines max).
- `sculpt.js`: ONLY add a recolor hook (see 1). Nothing else in it.
- Do NOT edit: `kings.js`, `toy.js`, `index.html`, `check.js`, `strip.js`, `strip.py`, `shot.js`, anything outside this folder. `index.html` is LIVE in the workbench (tab SEA KING: LANTERN MAW): it must bake byte-identical pictures after your change.
- PRE-MORTEM (me): sculpt.js is live; the hook must default to off. The new files are dev files: they would only be published if I list them. kings.js stays untouched, so the live Maw cannot change.

## What to change (numbers are the spec)
1. RECOLOR HOOK in `sculpt.js`: `SCULPT.recolor = null` by default; when it is a function `f(rgb, slot)` (slot is 'ramp', 'emis', 'ink', 'hi' or 'rim'), `bake()` passes every colour through it before use. With `recolor === null` every baked canvas of all three kings must be byte-identical to before: prove it with a hash over every part canvas (`getImageData` of each `K.parts` canvas, all three kings) before and after; print both hashes.
2. `kit.js` = `window.KIT`, parts that write into a sculpt object, each with knobs (sizes in art px, counts, curl, material slots):
   `eye` (sclera/iris/pupil, lid 0..1, veins on/off), `fangRow` (count, length range, curve, up or down), `tentacle` (height, root radius, curl, suckers on/off, side), `finWeb` (ray count, spread angle, web material), `shell` (plates/scutes over an ellipsoid, plate count), `horn` (length, bend, rings), `claw` (two pincer halves with an OPEN angle), `leg` (two segments with a knee angle), `spines` (row along a path).
   Lift the shapes and texture functions from kings.js where they exist (copy, do not import kings.js); make new ones (claw, leg, shell) to the same rules.
3. RIG: a part can hang on a joint (a pivot point and an angle) of its parent; a POSE is a table of joint angles. Every pose is baked ONCE into its own image set (the game moves and swaps images; nothing per pixel per frame).
4. VIEWS (do this last; if time runs out, drop it and say so): the recipe is written in 3D (x, y, z); a yaw angle turns it before baking. Views at yaw -35, 0, +35 degrees.
5. PALETTES: 4 named colourways made with the recolor hook (hue rotation that keeps each colour's lightness; emissive colours may get their own hue): `deep` (as made), `blood`, `gold`, `ghost`. Same 4 for the Maw (built by `KINGS.build('angler')` with `SCULPT.recolor` set; kings.js unchanged).
6. PROOF CREATURE (a kit test, NOT a game decision; label it so on the sheet): a REEF CRAB, about 220 x 150 art px: domed shell with plates and barnacle bumps, two eye stalks, one big claw and one small, six legs. Light from upper left like the serpent and turtle. 3 POSES: idle (claws closed), wind-up (big claw raised, open 40 degrees), slam (big claw down, closed). It must look like it belongs beside the Maw (ramps, ink, rim, crevices), not like a vector drawing.
7. SHEET (`node sheet.js crab` and `node sheet.js maw`): one PNG per call, dark background, rows = colourways, columns = poses (crab) or one rest view (Maw), plus the 3 views row if done. Each cell labelled in Jersey 25 (`shared/jersey25.woff2`): colourway and pose. Art drawn at 2x, nearest neighbour. Output to `/tmp/claude-0/s/856526756403/scratchpad/kit/sheet-crab.png` and `sheet-maw.png`.
8. Print the bake time of the crab's whole set (all poses x colourways) and of the Maw recoloured.

## Do NOT
No phone, no sound, no new game systems (the crab is a kit test, not a new enemy, mode or drop), no image generators or paid tools, no edit to kings.js / toy.js / index.html, nothing outside the owned files, no publish.

## Check (desk only; from /home/user/Ny mappe; server 8765 serves `docs/redesign/v3`)
- `maker.html?r=crab` and `?r=maw`: page errors, console errors, failed requests all 0.
- The live page `.../seaking/index.html?k=angler` still loads with 0 errors (run `check.js` if it works, else a 10 s load).
- The two hashes from point 1 are equal.
- LOOK at both sheets enlarged before reporting. If the crab looks flat, plastic or like a vector drawing next to the Maw, say so plainly: that is the most important line in the report.

## Report (under 150 words, weakest first)
What looks weakest on the sheets, the two hashes, bake times, which knobs each part has, whether views (point 4) were done, the files changed, what you did NOT check. No praise, no quality adjectives. One round, then stop.

## After the report (for me, not the helper)
Read kit.js myself (two parts at least), check the hash claim by running it, look at both sheets enlarged, then decide whether the sheet is good enough to show him. Log in NOW / LESSONS. The kit is the route to the Sea King raid and to monster variations; the pose rig is the route to SUPER great animation (entry 139) once he picks a creature.

## Rules added 2026-12-15 (brainstorm 43, entry 138: "make sure those helpers are insanely good")
- What HIS EYE should see first: the crab's silhouette (shell, the big claw), then the colourways side by side.
- DO NOT INVENT: no new system, button, currency or label the brief does not name; an empty corner is reported, not filled.
- For anything that fights: not this round (the crab is a test; it does not fight).
- When taste is involved, ask for VARIATIONS: 4 colourways x 3 poses is the variation set.
- After the report (me): read the output file, verify two claims in the source, look at the picture enlarged, md5-check what a publish would send, log "checked: yes, how".
