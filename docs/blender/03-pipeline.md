# The pipeline for one character (and where the owner looks)

Three earlier tries (two on 2026-11-10, one on 2026-12-13) all failed the same way: bodies typed as balls and tubes, no references,
no anatomy, shown too late. This pipeline exists to make that impossible.

## What a character is FOR (decides everything else)
- Crew page now: stands in the cabin, about 158-236 px tall, idle animation, reacts when tapped, leaves on a mission, comes back.
- Fight page later: the same character at about 300+ px with attack, hit and K.O. animations. "100+ models" (bosses, players) will follow.
- Roblox: the same model as a rig that Roblox can play (ViewportFrame), or as sprite sheets rendered from it.
So a character is ONE RIGGED MODEL, reused everywhere. Never a one-off statue, never a flat picture.

## Stages and gates (GATE = show the owner, wait for his word)
0. REFERENCES. At least 8 pictures per character, looked at, saved in `docs/redesign/v3/crew3/ref/<role>/`. Write `crew/<role>.md`.
   GATE 1: the reference board and the identity sheet, in chat. No Blender yet.
1. PROPORTIONS. Measure the references in heads (height, shoulder width, leg length, hand size). Choose the stylised proportions.
2. BODY. Start from the base meshes (body, head, hands, feet): real anatomy. Reshape with a proportion armature or lattice. Add volume
   as clay (joined shapes + voxel remesh + smooth), then clean quads (QuadriFlow) where it must bend.
3. HEAD AND FACE. Real head mesh reshaped to the character: jaw, nose, brow, ears. Eyes as their own meshes. Expression by shape keys
   (blink, the character's default look, one extra). The face is where recognition lives: it gets the most time.
4. HAIR. Locks as curves with a profile and a taper, laid out to match the hair MASS in the references first, strands second.
   GATE 2: grey sculpt, front / three-quarter / side / back, on one sheet BESIDE the references. No colour yet. Fix until it reads.
5. CLOTHES. Cut from the body surface (duplicate faces, shrinkwrap, solidify), coats and sashes run through the cloth simulation for
   real folds and then frozen. Buttons, knots, belts modelled. Patterns as painted textures.
6. PROPS. Each weapon or tool modelled from its own references.
7. COLOUR AND MATERIAL. Colours sampled from the references, then adjusted to the game. Shading per `05-style.md`.
   GATE 3: the coloured still at the real on-screen sizes (236 and 158 px) and large, beside the references and beside the old crew.
8. RIG. One shared skeleton for every character (same bone names; Roblox-style names so it exports), automatic weights, then fix
   shoulders, hips and fingers. Extra bones for hair, coat tails, weapons.
9. ANIMATION. Idle loop first (breath, weight shift, blink, hair and cloth follow-through). Then the tap reaction. Fight sets later.
   GATE 4: the idle playing in the real cabin page.
10. OUTPUT, two kinds from the same model (rules and recipe in `07-animation-and-roblox.md`):
    a. SPRITE SHEETS for the web demo: 32 frames, one sheet per mood.
    b. THE ROBLOX VERSION (`sN_game.py` using `kit/game.py`): a hero size and a small size, each one mesh under 20,000 triangles with one texture,
       the light baked from the detailed figure, FBX + GLB, a texture per mood, a plain texture, a blink texture.
    GATE 5: the Roblox version BESIDE the full render (same camera), with the pre-flight result and the two comparison numbers, in chat.
    The Roblox version is built for EVERY figure as part of making it (owner asked 2026-12-13 whether to skip the detailed figure: no, the light is copied from it;
    but a part that reduces badly must be found while the figure is still being shaped).
11. IN ROBLOX (needs the owner's computer with Studio): import, publish the animation, viewport set-up, phone test. Untested so far.

## THE PARITY GATE (owner, 2026-12-13: the swordsman is the bar; polish in private, show once)
Before a figure is shown, render it beside the accepted swordsman with `base.stage_camera` in the same light, and answer each line in writing:
1. POSE: is there a line of action (weight on one leg, a twist, a tilted head), or does it stand like a doll? DOES IT LOOK AT THE VIEWER?
2. FACE: is the eye drawn with the same craft (shaded iris, two glints, lid shadow, lashes)? Does the expression say who this is?
3. HAIR: is it sculpted from distinct locks that catch light, with an outline that is not a ball?
4. DETAIL: count the made things (trim, fastenings, belts, props with fittings). The swordsman has about ten.
5. MATERIALS: is there gloss, metal, and at least one dark and one light anchor? All-matte mid-tones read as cheap.
6. WEIGHT: hands, feet and limbs chunky enough for a three-heads figure?
7. LIFE: does the idle have ONE habit that belongs to this character?
Weaker on any line = keep working. The sheet is saved as `figures/<name>/qa/parity.jpg`.

## Checks made by the machine every time (so judging is not only my eye)
- Silhouette overlap: the model's front silhouette laid over the reference silhouette, scaled to the same height; the mismatch is shown in red.
- Palette: the model's main colours next to colours sampled from the references.
- Size test: the render shrunk to 236 px and 158 px. If the face or the signature item is lost there, the design is not done.
- One sheet per round: references on the left, model on the right. Saved as `crew3/qa/<role>_<round>.jpg`.
- CLIPPING (`kit/check.py` `clip`): after every pose, the hands and arms against whatever they rest on or pass. 0 points inside, or the build stops and the pose is searched again.
  Clothes are hollow: use `hollow=True` for them. Run it on EVERY pose of an animation, not only the base pose.
- SMOOTHNESS: mean change between neighbouring frames of the idle, and across the loop's seam (the seam must not be larger than the rest).
- LIMBS UNDER CLOTH (`check.poke`): a leg under a skirt, an arm in a sleeve: 0 points outside the cloth, in the pose and in every pose of the idle.
- SPRITE FRAME (`kit/sheetmeta.py <sheet>`): the figure stays 2% or more inside its cell in every frame; it also gives the foot offset the cabin needs.
- ROBLOX PRE-FLIGHT (`kit/preflight.py`): 17 rules, all must pass.
- FIDELITY (`kit/compare.py`): the Roblox version against the full render, per frame: outline agreement (0.99 here) and colour difference (2% here).

## The tools that now carry this pipeline
`docs/redesign/v3/figures/` (see its README): `kit/` is shared, one folder per character with numbered stage scripts. The swordsman's seven stages are the
template for the next character: copy the folder, change the numbers, keep the gates.
