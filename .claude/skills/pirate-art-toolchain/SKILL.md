---
name: pirate-art-toolchain
description: How every picture in the Pirate game prototype is made and checked, and which tool to use for which art (figures and equipment, weapons, big monsters and bosses, effects, readability sheets). Use before making or changing ANY art, sprite, monster, boss, gear or mockup image for this project.
---
# The art toolchain (written 2026-12-15 by Opus 5.5; the owner: "the art ... it cant be slop at all", entry 81)

## Rules first
- No image-generation AI for bosses (owner, entry 113); any paid tool needs his yes. Everything below is code-drawn pixel art, free, repeatable.
- Look at every picture at the real size (desk 1280x720) before anyone else sees it; make VARIATIONS when taste is involved, he picks.
- Readability tests for any gear or monster: at fight size (the captain is ~116 px tall) can you still see the person, does it read while a skill plays, is it cool at a glance (entry 139).
- Never invent a picture of something that does not exist in the game as if it did; label mockups as mockups.

## STYLE MATCH FIRST (added 2026-12-15 22:24 UTC after his entry 160: "does it even match how our game currently looks?")
- The game is drawn on a 2-SCREEN-PX GRID (1 art px = 2x2 screen px), flat tones (2-3 per material + a highlight), a 1-art-px dark outline, side view, no noise. Sprites scale only by WHOLE screen px per art px (2, 3, 4, 6).
- Every new object: look at it NEXT TO THE CAPTAIN at fight size (fight/lab/chest/stage.html = the real HUD + deck) and run `python3 tools/pixelgrid.py <png> <x0> <y0> <x1> <y1> [grid]` (PASS >= 80%). Captain 90%; the live SLAM chest 91%; the sculpted 094 chests 37% (the look he doubted).
- The SCULPT KIT is for GIANTS seen as a backdrop (bosses, sea kings); bake at ART resolution, draw 2x. NEVER for props or items next to the captain (my 094 mistake: chests).
- Start from the in-style piece he already picked (the live SLAM chest) before inventing a new rendering.

## Which tool for what
1. FIGURES + EQUIPMENT: the avatar maker, docs/redesign/v3/fxkit/pages/shared/ (people.js, builder/data.js, maker.js). Gear slots: hat, coat, boots, trinket, weapon, aura (59 items, common to mythical; higher rarities ADD an effect). Render any look + gear set to PNG with docs/plan-canvas/hero.js (Playwright on people_test.html: PEOPLE.avatar(look, gear) + PEOPLE.draw). Also PEOPLE.random(seed) for crowds, PEOPLE.boss('leviathan').
2. WEAPONS WITH MOVES: swarm m4-weapons (36 weapons, each a clip; arts.js primitives, a native pixel rasteriser, any angle). Sheet: m4-weapons/sheet.png. Not wearable yet (the known gap).
3. BIG MONSTERS / BOSSES ONLY (not props, not items): art/seaking/sculpt.js (3D ellipsoids, tubes, webs and blocks stamped into a depth buffer and baked ONCE with one light, shadows, crevices, palette ramps, dither). It made THE LANTERN MAW, the owner's favourite image (entry 139). Use this method for every big monster; kings.js shows the part recipes.
4. SKILL CLIPS AND EFFECTS: dojo/engine.js + the swarm lanes s1-s6; the live page plays them through the SPLIT kit (parts/p6-splitter).
5. CHECK SHEETS: film any boss move frame by frame with tools/finish-strip.js / finish-strip3.js (SLICE.test holdOn + adv); a 16-frame strip of a card with the ult strip tool in <scratch>/u082 (an old session scratch folder: it may be gone; <scratch> = `python3 tools/root.py`) (strip.js writes frames, mont.py makes the sheet: look at the NEW sheet, not an old one).
6. MOCKUP BOARDS: the plan canvas (Design type, slug 733edbf4-e7d0-4381-b433-fcedb4b071e0); upload real crops as assets, never invented art.

## Added 2026-12-15 evening (brief 085, gear check)
- SCULPT KIT: art/seaking/kit.js (+ recipes.js, maker.html, sheet.js, NOTES-kit.md): monsters written in 3D from parts (eye, fangRow, tentacle, finWeb, shell, horn, claw, leg, spines), a rig with pose tables, yaw views, and colourways through SCULPT.recolor (null by default: the live kings bake byte-identical, hash 3f80be96 over 41 canvases). `node docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/sheet.js crab|maw`.
- WHY THE MAW WORKS (a monster brief must name all three, or the result is a toy, as the kit's test crab proved twice): (1) SCALE: it fills the frame (600+ art px); (2) ONE STORY LIGHT: its own lure is a point light lighting the body with a coloured rim; (3) ONE FOCAL GLOW: the huge emissive eye.
- GEAR CHECK: shared/builder/gearcheck/ (index.html, shoot.js, NOTES.md): every gear item on the captain at fight size (rest | swing | cast) with FACE (face skin kept), CONTRAST (vs the plain captain against the dusk sky / deck) and SIZE. Run it after ANY gear change. 2026-12-15: no item hides the face; 4 dark coats + the storm hat blend into the sky; mid-swing every weapon is the same white streak; fire auras melt into copper hair.
- A METRIC IS CHECKED AGAINST THE PICTURE BEFORE IT IS BELIEVED (the gear check's first three versions measured the wrong thing; each was caught by looking).

