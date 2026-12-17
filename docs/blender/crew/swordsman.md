# Swordsman (identity sheet; the owner called the first figure "a huge step up ... memorable enough" on 2026-12-13)

In our game: the wandering swordsman of arc 1, joins after Captain Ironaxe, passive +10% damage in fights. Modelled on the crew's
swordsman in One Piece (after the time skip, the look most players know).

References looked at (in `docs/redesign/v3/crew3/ref/swordsman/` and `ref/swordsman_now.jpg`, `swordsman_early.jpg`): the anime model sheet,
the manga colour scheme, the early outfit, and five official 3D versions (Odyssey, Pirate Warriors 4, Bounty Rush, Burning Will, Thousand
Storm x2, Unlimited World Red). STILL MISSING: a back view, a close face, the three swords up close.

## The ten things a fan checks, heaviest first
1. Three katanas worn together at his right hip, hilts forward and up.
2. Short green hair, brushed up and back into a low, flat-topped brush of small spikes. NOT long flame spikes.
3. The left eye closed under a vertical scar; the open eye narrow and hard, brows low.
4. A long dark-green coat to the shins, open at the chest, held by a wide dark-red sash with long hanging ends.
5. A big diagonal scar across a bare chest.
6. Tall, wide shoulders, thick neck, arms that hang heavy. He stands planted or leans, never bouncy.
7. Three gold drop earrings on the left ear.
8. A black bandana tied round the left upper arm (on his head when he is serious).
9. Black trousers into black boots.
10. Attitude: bored scowl or a wolfish grin; arms crossed, or one hand resting on the hilts.

## Proportions (to measure properly at stage 1)
The show and Bounty Rush: about 7 to 7.5 heads tall. Thousand Storm: about 3.3 heads, head as wide as the shoulders, hands and boots large.

## KEPT and OURS (PROPOSAL for the owner; see 05-style.md "How close")
- KEPT: 1, 2 (the hair mass and that it is green), 4 (long coat and sash silhouette), 6, 9, 10, the bandana, green as his colour.
- OURS: the face; the shade and exact cut of the hair; the coat's cut, trim and fastenings; the scars (ours, placed differently) and the
  earrings; the three swords' fittings and colours; no emblem from the series.

## Use
Crew page: 236 px in front, 158 px in the back row. Animations: idle (weight on one leg, slow breath, thumb pushing a sword's guard up and
letting it click back), tap reaction (draws an inch of steel, glint), mission leave and return. Fight set later.

## BUILT 2026-12-13 (first version, awaiting the owner's verdict)
Files: `docs/redesign/v3/figures/swordsman/`. Page: https://claude.ai/artifact/L1fn8FsSQtfshNiKCTqVzd (slug 99f58847-a4b9-49cd-ab13-ce981e6251fe). 16 reference pictures in `crew3/ref/swordsman/`.
What was made: about 3 heads tall; our own lofted head with a drawn face (both eyes open, cheek scar); hair = cap + about 35 locks fused; coat top and trousers cut
from the body; skirt lofted on hip measurements with folds; sash with knot and two ends; boots; armband; three sheathed swords (ivory, teal, black; gold guards
round, square, eight-sided); pose: right forearm across the hilts, left arm loose; idle of 16 frames (breath, shoulders, head, drumming fingers, swaying ends, a blink).
MY FAULTS LIST: hair too glossy and crown-like (the references are flatter and messier); coat top has no seams or creases; the sleeve across the chest is bulky;
boot tops and knees lumpy from behind; one expression only; no outline; 283,000 triangles (Roblox allows 20,000 a mesh: needs a light version); never tried in Roblox.
KEPT: three katanas at the hip, short green brushed-up hair, long green coat with sash, black boots, arm bandana, scowl. OURS: both eyes open, cheek scar, no earrings,
no chest scar, sword colours and fittings, the coat's trim and gold toggles.

## SECOND PASS 2026-12-13 (after the owner's verdict; awaiting his next one)
Fixed: hand through the swords (pose found by `check.clip` search: 0 points inside, smallest gap 0.8 mm, right arm lift 0.07; left arm moved out 0.06 to clear the skirt);
hair v2 (lower, wider, less glossy); coat seams, rolled hem, creases; slimmer sleeve; boot tops lowered to knee - 0.085 with slimmer cuffs; body under the clothes removed
(4,145 vertices); idle 32 poses over 3.2 s. Detailed figure: 273,090 triangles.
ROBLOX VERSION (`figures/swordsman/game/`):
| | hero | small |
|---|---|---|
| triangles | 18,440 | 6,482 |
| texture | 1024, 124 pieces, 59% used | 512, 122 pieces |
| bones / most on one vertex | 35 / 4 | 35 / 4 |
| pre-flight | 17 of 17 | 17 of 17 |
| against the full render (cabin, 32 frames): outline / colour | 99.0% / 2.0% | 98.2% / 2.9% |
| files | `swordsman_hero.fbx` 2.0 MB, `.glb` 1.7 MB | `swordsman_small.fbx` 1.0 MB, `.glb` 0.6 MB |
Textures per size: `_cabin`, `_studio`, `_neutral` (plain, for big moves), `_cabin_blink`. Animation: 97 frames at 30 fps, rotation keys only, loop closed.
Bones without weights: LeftToe, RightToe (not animated). Camera the light was baked for: 14 degrees to his right, 6 degrees up, orthographic.
STILL WRONG: never inside Roblox; one expression; no outline; from behind the back hem is a little uneven and the sheaths streak each other in the plain texture;
the blink is a whole second texture. Page: https://claude.ai/artifact/L1fn8FsSQtfshNiKCTqVzd (now with a live 3D view of the game model).
