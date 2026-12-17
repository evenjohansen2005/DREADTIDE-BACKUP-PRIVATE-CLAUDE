# Lessons (every failure and its cause; add one after every rejection)

| When | What was made | What was wrong | Cause | Rule that came out of it |
|---|---|---|---|---|
| 2026-11-10 | "Captain Brine", a clay toy boss from primitives, 4 animations as sprite sheets | "Balls and tubes. No hands, no cloth, no surface detail." The weakest art in the game. | Typed shapes, no anatomy, no reference. | The sprite-sheet METHOD worked (16 frames of 256 px per animation, about 5 minutes). The MODEL method did not. |
| 2026-11-10 | The anime Clown boss: tapered curves for limbs and hair, skin-modifier torso, inverted-hull outline | Better ("decent indie, 6.5 of 10") but tube limbs, stick shins, no folds, simple face. Owner: it reads 2D beside the 3D avatar; and "you're not using reference photos". | Still typed numbers; references refused. | Curves with profile and taper are right for hair. Limbs and faces need real anatomy. |
| 2026-12-13 | The crew swordsman as a chunky "inked figure": lathe and tube body, ball hands, face drawn as a decal, thick ink line | "Genuine slop ... What is this shit style? ... How does it represent the character at all." | The same cause a THIRD time, plus: no references looked at, likeness held back on my own, style chosen alone, shown after the build. | This folder. Gate 1 before Blender. Base meshes. The owner picks the look. |
| 2026-12-13 | The first Navigator (second figure of the pipeline) | "She doesn't feel as well made as Zoro ... details, face, hair, clothes ... all a BIT off ... doesnt feel as alive, or authorative." | I checked her against her references and my own faults list, never against the ACCEPTED figure. Seven gaps were visible the moment they stood side by side: doll pose, a cruder eye, helmet hair, few details, matte low-contrast materials, peg limbs, an idle with no habit. | THE PARITY GATE (`03-pipeline.md`): before anything is shown, the new figure stands beside the accepted one, same camera and light, and is scored on the seven points. Weaker on any = not shown. Polish in private, show once. |
| 2026-12-13 | A "sunlit deck" version of the crew page | "It makes no sense having them there"; the cabin's own animation was better. | Changed the place without asking what the place is for. | A scene must make sense for what happens in it. Ask before moving a page somewhere else. |

| 2026-12-13 | The swordsman again, with the new pipeline (base body, skeleton, clothes cut from the body, lit render) | Owner: "a huge step up ... memorable enough", BUT "you see his hand clipping through his swords right?" and the idle "looked quite choppy". | The pose was set by eye from one camera; 16 poses shown 10 a second, each held. | A pose is CHECKED BY MEASUREMENT (`check.clip`) and found by search. 32 poses; pictures fade into each other; the rig is blended by the engine. |
| 2026-12-13 | The first Roblox version of him (thin every part, automatic texture layout, soft even light) | Torn hems, blotchy boots, about 1,500 texture crumbs, no shine: clearly worse than the render. Caught by me before showing. | I treated "make it light" as one button. Each loss had its own cause. | The recipe in `07` section 3, and two numbers (`compare.py`) that say how far the light version is from the render. Never show a light version without them. |

## Traps met while building the first figure (each cost a broken render)
- `matrix_world` of a freshly appended object is NOT valid until `view_layer.update()`. The body sat 27 cm off the skeleton and the automatic weights bound the right leg to the right hand.
- Do not change proportions by scaling pose bones and "apply as rest pose" with `inherit_scale`: unpredictable. Use `rig.proportion` (our own matrices on the skin weights).
- Measure a waist on the HIPS (trousers), never on the coat: its sleeves hang beside the body and doubled the width.
- "Nearest surface point from far away" finds the wrong surface. Measure a limb's radius from vertices near its axis.
- A render re-reads keyframes at the scene's current frame: pose, KEY every frame first, then `frame_set` and render. Otherwise every frame is frame 1.
- A hair lock rooted over the face and pointing outward reads as a horn: locks within about 65 degrees of the front must sweep up.
- A long brush stroke drawn as 8 dots is a dotted line: scale the steps with the length.
- A lit render made for a blue studio is blown out in the dark cabin: render a second mood (`paint.MOODS['cabin']`).
- Whatever a skirt hides is cut away (the trousers above the hem), so a moving thigh cannot poke through.

## Traps met on the second pass and the Roblox version (2026-12-13)
- A hand "resting on" something, placed by eye, goes THROUGH it from another angle. Measure: points of the hand against the closed mesh of the thing; search the arm's lift until 0 points are inside.
- Skin shows through cloth wherever cloth and body move differently. Delete the body under the clothes (4,145 of 7,714 vertices here); nothing can poke through that is not there.
- A boot cuff taller than the coat's hem pokes through the coat from behind. A part that goes under another must END under it.
- Two renders started side by side must not save the same `.blend` ("Cannot change old file"). One writer; the others only render.
- Automatic texture layout ("smart project") on a thinned mesh gives hundreds of crumbs: blurry, seams everywhere, half the picture empty. Cut every piece front / back and flatten each half.
- Thinning (Decimate) tears open edges. Protect them with a vertex group, and know that the group is thinned MORE unless `invert_vertex_group` is on (measured on a grid).
- Solidify makes an inner copy that nobody sees: half the triangles of every coat. It can label that copy (`shell_vertex_group`) and its rim (`rim_vertex_group`); delete the copy, keep the rim.
- Making a light copy by changing the source object's modifiers CHANGES THE SOURCE (the detailed head silently dropped to its coarse level). Put every setting back before returning.
- Soft, even baked light loses gloss, gold and the room's colour. Bake in the display pose, in the room's light, from the game's camera, FROM the detailed figure.
- A bake is saved without the scene's look, so it is flatter than the renders beside it. Save it with `save_render`.
- Roblox DROPS bones that carry no weights (unless a box is ticked at import), and with them their motion. The pre-flight lists them.
- Vertex group names now live on the mesh. Adding them again on a copy makes `Name.001` groups that no bone moves.
- Numbers on a page must be measured, not remembered (I wrote "7 bones on one point" from memory; it was 5, and I reused the first version's triangle count for the second). Measure, then write.
- THREE TIMES NOW (a viewer, n3, n4): a comment added in the MIDDLE of a one-line chain of statements comments out the rest of the line. When editing by text replacement, a comment goes on ITS OWN LINE ABOVE, never after code that has more code behind it.
- A `// comment` added in the middle of a one-line chain of statements comments out the REST of the line: the page's 3D view drew a black figure. "errors []" did not catch it; looking at the screenshot did.
- The artifact host does not serve `.glb`. A model for a page travels as base64 inside a `.json` (`kit/webmodel.py`) and is handed to the loader as bytes.
- Rays that copy colour from the detailed figure pick up a NEIGHBOUR where two parts touch (the three sheaths streak each other, seen from behind). Not visible from the game's camera; a smaller ray reach per part would cure it.

## Traps met on the second figure, the Navigator (2026-12-13). The first woman, the first long hair, the first grip.
- LONG HAIR IS ONE BODY FIRST. Two tries as bundles of separate locks read as tentacles under a knitted cap. What worked: one broad cape lofted from the back of the
  skull to the hips, waved by rule (grooves, a sideways swing, a pointed hem), THEN a few flat locks laid on it. In a small figure the hair is as wide as the head.
- A weight table read BEFORE vertices are deleted is wrong AFTER (the indices shift). It silently deleted her right forearm and left hip skin flying with the hand. Read
  the weights again after every cut.
- CLOTHES ARE HOLLOW. The clipping check called a hand inside her torso "outside", because it was not inside the cloth's thin wall. `check.clip(hollow=True)` switches
  the thickness off and counts everything BEHIND the outer surface; a point whose nearest spot is an open edge (a cuff, a hem) is beside the cloth, not behind it.
- An arm is always "inside" its own sleeve: test the hand against the top, the forearm against what lies below it.
- The waist was measured with the hanging arms in it AGAIN (second figure, same trap). Measure torso widths only on vertices that belong to the torso and legs.
- Which side of the hand is the palm was ASSUMED and was wrong: the staff went through the hand. Now measured: the side where an open hand clears the staff and a closing
  hand meets it. A grip closes only as far as the check allows.
- A prop's joints and knobs must not sit where the hand holds it: the staff was lengthened so the grip falls between two joints.
- A stripe laid on cloth must clear the cloth's own offset PLUS its thickness, or it breaks up inside it.
- Skin near a joint bends; a rigid boot does not. The knee skin must end inside the cuff's height or it comes out of the back of the boot.
- Hip skin near hanging hands carries some hand weight and travels with the hand. Keep "hand" skin only where it is also far from the body.
- A pose that is clean can clip in the ANIMATION: her hip-hand shoulder dropped with the breath and pushed the hand 11.5 mm into the skirt for 14 of 32 poses.
  The check now runs on every pose (`n6_idle.py ... check` poses and tests without rendering: 20 s). A limb that rests on something may only move AWAY from it.
- Frames from different figures must come from ONE camera (`base.stage_camera`), or their feet stand at different heights in the cabin.
- When a background build is already running with something wrong in it, stop it and restart: letting it finish "to see" costs the same minutes twice.

## Traps met rebuilding the Navigator to the swordsman's level (2026-12-13, night)
- "Measured" is only as good as the test: my palm-side test picked the side where an open hand cleared the staff soonest, which was the BACK of the hand. She was
  not holding it, and the owner saw it at once. The palm is known (`PALM_L`, `PALM_R`); what is searched is the grip (09-craft, section 7).
- A one-joint finger cannot hold anything. Second finger joints (`rig.split_fingers`) are now part of every body.
- A thick prop cannot be gripped by small hands: no fist fitted a 27 mm staff. Check half the girth against the finger length before modelling the prop.
- A staff leaning toward the head goes through long hair; leaning far out, its foot crosses the legs. Test EVERY vertex of the prop against the hair (a
  bounding-box corner gave a false alarm and would also miss a real hit).
- A rigid skirt and a leg that steps forward: the leg comes out from under it. Skin skirts to the thighs.
- Richer hair thins worse. At the first Navigator's budget the new hair came out with black shards in the Roblox model: (a) give sculpted long hair about 7,000
  of the 20,000 triangles and take them from the top, body, skirt and head; (b) `game.bake` now spots texels that sampled the INSIDE of the detailed figure (far
  darker than the same face shaded on its own) and uses the face's own shading there.
- I almost published that broken Roblox model because the page test said "errors []". The rule from the swordsman's page holds: LOOK at the picture, every time.

## The leg through the skirt (owner's last fault on the Navigator, 2026-12-13)
- Cause: one line turned the skirt's weights upside down (the WAIST followed the legs, the hem stayed put). I had "looked" at the render and missed it; he did not.
- Rule: a limb UNDER a garment gets its own check, `check.poke` (how many of its points are OUTSIDE the cloth). It measured 85 points, 35 mm, at once; now 0 in all
  32 poses. It runs in stage 4 and on every pose of stage 6. With `clip` (hands into things) and the hair checks, clipping is now measured from both sides.
- After changing an early stage, re-run EVERY later stage before reading a check: the first re-check read a stale file and reported 150 phantom points.

## Traps met on the third figure, the Sniper (2026-12-13/14). He came together in one pass because of 09-craft; these are the new ones.
- A strap laid with "nearest point from far away" (`cloth.surface`) collapses into a knot at the chest. Lay straps, seams and badges with RAYS (`cloth.hit`): one
  from the front, one from above the shoulder, one from behind. Lift = the cloth's thickness + half the strap + a hair.
- "Is this point inside you" only works for CLOSED shapes. An open band (the goggle strap) answered "yes" for every point of the slingshot, 413 mm deep. Leave open
  bands and sheets out of inside-tests, or test them with `hollow=True`.
- A wide hat brim and a prop carried over the shoulder cannot both exist. Either the brim shrinks or the prop leans out past it; the lean is SEARCHED until the
  prop is clear of hat, hair and head by 4 cm (not by zero: the finger search then moves the prop a few centimetres in the hand).
- Balloon trousers that bulge from the hip make a pear. Keep the hips slim and start the balloon a fifth of the way down; gather it in the last sixth.
- The `bright` eye's wing and lashes read as a woman's eye: `"lash": false` for men.
- A wide pose can leave the sprite frame: his raised hand touched the cell's edge and would have been cut off. Two renders were wasted finding out by looking.
  Now stage 6 MEASURES the figure's width over every pose (`base.spread`, `base.stage_fit`), fails if it exceeds the frame, sets the stage camera's x from it and
  stores it on the rig (`stage_x`) for stage 7 and the page; `kit/sheetmeta.py` double-checks the packed sheet (2% margin in every cell).
  When a figure is too wide: shrink what sticks out (hat brim, a prop's fork), drop what cannot be seen (his headphones), lower the far hand.
- A waving hand swings INTO the hat on half of each wave. A limb beside something moves away from it and back, never through the base pose to the other side;
  and it keeps a small standing margin, because the laugh shakes the head toward it.

## The Sniper's gaze (owner, 2026-12-14: "the swordsman is looking AT US, he isnt, hes like leaned to the side")
- I mirrored the Navigator's stance for him and mirrored the head turn with it, so he looks away from the camera. A stance can be mirrored; the gaze cannot:
  the camera does not move. The parity gate asked about "a tilted head" but not about where the figure looks. Added to 09 section 1; add "looks at the viewer"
  to the gate's first line. NOT YET FIXED on the figure: waiting for the owner's answer on how to go on.

## What the existing (Roblox-generated) crew does well, to match or beat
Fingers, fabric folds, belts and buckles, wear on surfaces, a clear prop for each role. What it lacks: any likeness to the crew it
stands for, one body shape for all ten, no line of action, no animation.

## Habits to keep
- After the owner's verdict: log his words (01), then the lesson (06), BEFORE fixing anything. After the fix: update the rule files the fix touched, then tell him.
- When something is made lighter, smaller or faster, put it BESIDE the original and measure the difference. "It looks about the same" is not a result.
- After ANY change to something that is looked at, look at the picture again. A clean error list is not a look.
- Turn the model round once before showing it, even if the game never will: the owner can.
- Look at the composed result at the real size before anyone else does. List its faults first.
- A fast render is not fast work: the time goes into my code, so decide on paper first.
- Blender has an abort trap: asking for EEVEE without the graphics libraries kills the whole run (see 02).

## Props and creatures (the catches of the Fishing page, 2026-12-13 night)
- FIRST TRY, stopped by the owner: four fish with lifelike proportions, a scale bump and photo references. Wrong goal: "We are literally making an ANIME GAME.
  It doesn't need to be HYPER REALISTIC". For a creature or prop, the references to study are STYLISED designs, and the recipe is: a big head (about 45% of
  the length), eyes about a third of the head's height with iris, pupil and two glints, brows or lids that carry ONE mood, a mouth with an expression,
  two or three bold colour blocks, fins larger than life, no surface noise.
- A procedural scale bump (Voronoi) reads as dirt on a glossy toy at 300 px. Pattern is PAINTED in big shapes (bands, a belly line, a cheek mark) or left out.
- The fish filled a fifth of the frame: the camera distance was typed. FRAME FROM THE MEASURED BOUNDS of the posed model (all frames of the loop), then render.
- A torus cut with `bisect_plane` in the object's own space, then rotated, left giant rings sticking out of the head. A raised line on a body is a strip
  built ON the surface (points found on the surface), never a primitive pushed into it.
- LOOK at a small test of every model before rendering a whole loop (this one cost four test frames, not four loops: keep doing it that way).
- What a prop is FOR decides its size and polish: a catch is seen about 300 px tall for a second or two, then 90 px in flight.


## Creatures: think first, and the ANGLE (2026-12-13 late night; the owner stopped the cartoon fish, owner log entry 21)
- "Creative" is not a style. He said "get creative" and gave NO guideline; I built googly-eyed cartoon fish (the same look as the old pictures he called
  weak). When no guideline is given: DESIGN FIRST and show the options (a sheet of black shapes plus colour keys), then model. Never model to find the design.
- Before modelling anything, write down what the PAGE needs from it: where on the screen it is seen, how big, from which side, moving or still, how often.
- THE ANGLE FOR AN ANIMAL IS NOT THE ANGLE FOR A PERSON. "The figure looks at the viewer" is a rule for people. Head-on, a fish is an oval with two eyes:
  the body, tail, fins and pattern are hidden. A fish is shown SIDE-ON (in the water: the outline is the fish) or THREE-QUARTER with the body in a curve and
  the head toward the viewer (caught). Check every creature as a BLACK SHAPE at 100 px: if it cannot be told from the others, the design is not done.
- Cool, not cute: attitude by posture and a small sharp anime eye; no googly eyes. Rarity reads by size, detail and inner light.
- A fish is cheap: one tube and six fins, no skeleton; movement is one wave formula. Measured: about 8 s per 512 px picture at 40 samples, three framing
  probes included. So the cost of a creature is its DESIGN. Spend the time there.
- The current proposal for the catches and the page: `docs/research/2026-12-13-brainstorm-4-fishing-page.md` (waiting for his picks).
