# What makes a figure feel WELL MADE (the recipes; read with the parity gate in 03)

Written 2026-12-13 after the owner said the first Navigator "doesn't feel as well made" as the swordsman, "not as alive, or authoritative", her arms "like
shes disabled", "her hair is odd", "shes not even holding the staff". Every line below is something that was wrong in her first version and right in his,
with the numbers that fixed it. The owner also noted the session runs at a lower effort setting: THE GUIDELINES MUST CARRY THE QUALITY. Follow them literally.

## 1. Pose: a line of action, never a doll
- Weight on ONE leg: pelvis tipped 5-6 degrees toward it, that leg upright under the body; the other leg out 15-20, forward 15, knee bent 15, toes turned out.
- Shoulders tip AGAINST the hips (8-9 degrees) and turn 10-12 toward what the hands do. Head tilted 8, turned back to the viewer, chin up or down by 5 for attitude.
- After posing the legs, put the lower foot back on the floor.
- THE FIGURE LOOKS AT THE VIEWER (owner on the Sniper: "the swordsman is looking AT US, he isnt"). The stage camera stands 14 degrees to the figure's RIGHT:
  the head turns TOWARD it (a negative turn about Z; the swordsman -9, the navigator -14; the Sniper was +11, away). Lean with the chest, never with the gaze.
  Check before rendering: the head's forward direction and the direction to the camera within about 10 degrees.
- Both arms DO something. An arm hanging straight beside a small body reads as lifeless.

## 2. Face: the same drawing craft for everyone
- Eyes are drawn with `facepaint` kinds `fierce` (narrow, hard) or `bright` (big, open): shaded iris with a darker rim and a light crescent, pupil, TWO glints,
  the lid's shadow on the white, a heavy upper line with a wing. The plain `round` kind is a placeholder: never ship it.
- An expression that says who this is: one brow raised (`"raise": 1`) and an open grin for the cunning navigator; low brows and a frown for the swordsman.
- Brows thick enough to read at 158 px (th 0.06+), in a darker shade of the hair colour.

## 3. Hair: sculpted from distinct locks
- The whole head of hair is LOCKS (tubes about 0.07 wide and 0.035 thick, tips tapered), fused with `mesh.clay(voxel=0.0075, smooth=3)`. A smooth cap alone is a helmet.
- Top of the head: locks swirl out of a parting, over the skull, to where the fall begins. Fringe: thick locks standing off the brow (1.085-1.13 of the skull), tips at different heights.
- Long hair: ONE broad waved body first (as wide as the head), then locks laid on it, then two flaring locks at each edge that curl up at the tip so the outline is not a sheet.
- Thin strands (before the ears) taper to a curled tip: 0.031 wide, tip 0.16. Thick and blunt reads as rope.
- Long hair is skinned (Head above the nape, then Hair1, Hair2 hanging from the chest), and the staff, the arms and the elbows are checked against it.

## 4. Detail: about ten made things
Count them before colouring. Navigator v2: neck band, two chest stripes, sleeve stripes, belt, ring buckle, coin pouch with clasp, map tube with caps, bangle, wrist
compass, boot cuffs with buttons, heels, staff joints and knobs. Seams, rolled hems and creases go in with `cloth.shell(post=...)`.

## 5. Materials and contrast
At least one `gloss` (boots, a lacquered prop), one `metal` (gold fittings), one glass or gem if the character has it, one DARK anchor and one LIGHT anchor.
All-matte mid-tones read as cheap. Pleats and folds deep enough to shade (skirt: 5 pleats, 0.105 of the radius).

## 6. Weight: limbs for a three-heads figure
| | Swordsman | Navigator v2 (v1 in brackets: too thin) |
|---|---|---|
| UpperArm thick | 1.34 | 1.10 (0.94) |
| LowerArm thick | 1.44 | 1.18 (1.00) |
| Hand | 1.42 | 1.30 (1.16) |
| UpperLeg thick | 1.36 | 1.06 (0.92) |
| LowerLeg thick | 1.50 | 1.18 (1.04) |
BARE SKIN SHOWS EVERY WEAKNESS of the base body and of the pose. Cover it (sleeves to just above the elbow, tall boots) or give it weight. Never thin bare arms.

## 7. Hands that hold
- `rig.split_fingers` right after `rig.proportion`: every finger gets a second joint. A finger that bends only at the knuckle cannot wrap anything.
- A grip is SEARCHED (`navigator/n4_pose.py`): the prop lies in the crook between palm and fingers along the knuckle line; over a grid of positions and of both
  joints' angles, keep the pose with 0 points inside the prop and the MOST finger points touching it; then the thumb, over both of its directions.
- The prop must be thin enough: half its girth shorter than a finger (staff radius 0.021 for her; at 0.027 no fist fitted).
- Which side is the palm: `PALM_L = (-1, 0, 0)`, `PALM_R = (1, 0, 0)` in the rest pose. Do not "measure" it with a looser test: that put the staff behind her hand.
- A hand on the hip rests on the BELT, where the skirt has not flared yet, fingers forward; a relaxed hand has its fingers bent 10 + 22 degrees.

## 8. Clothes that move with the body
- A skirt is skinned: the Skirt bone at the waist, more and more to each thigh toward the hem (0.8 at the hem). A rigid skirt lets a leg swing out from under it.
- Leg skin is kept only where ONE leg owns it (weight above 0.88): shared inner-thigh skin stretches into a sheet when the legs part.

## 8b. Things worn on the body and on the head
- Straps (suspenders, a bag strap): points found by rays onto the garment (`cloth.hit`), a flat tube through them, skinned to the chest.
- A hat is a crown (loft) + a brim (lathe, waved by rule, the front turned up so the face shows) + what rides on it. A brim wider than 1.45 of the head's half
  width collides with anything held near the head.
- Curly hair is a mass of round curls (balls 0.05-0.08) fused with `mesh.clay(voxel=0.008, smooth=2)`: a low ring round the head, a big puff behind, curls before the ears.
- A feature a fan checks first (his nose) is real shape, never paint.

## 8c. The figure must fit the frame
The stage frame is 1.32 m wide at the figures' scale; a figure may use 1.267 m of it over its whole idle. Wide props and raised arms eat this fast. Stage 6's
`check` run prints the width; decide the pose with that number, before any long render.

## 9. Life: one habit
The idle has one thing only this character does (the swordsman drums his fingers on the hilts; the navigator lifts her staff and taps it down; the sniper laughs and waves). Plus: breath, head, hair and cloth late.
A limb resting on something may only move away from it; every pose is clip-checked (`... check`).

## 10. Editing scripts by text replacement
A comment goes on its own line ABOVE the code. A `#` or `//` added after code on a one-line chain of statements comments out the rest of the line (it cost three broken builds).
