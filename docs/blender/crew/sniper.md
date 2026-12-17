# Sniper (identity sheet, written 2026-12-13 before any modelling; the owner: "move onto the next ... tons of reference photos")

In our game: the brave sniper of arc 3, joins after The Black Cat (boss 3). Modelled on the crew's sniper in One Piece. Third figure; the bar is the swordsman.

References looked at (22, in `docs/redesign/v3/crew3/ref/sniper/`, sheet `_sheet.jpg`): the anime model sheet, both anime looks (early, later), two close faces, the
coloured manga (aiming his big slingshot), Dressrosa outfit, Sabaody outfit, a film outfit turnaround with BACK view, Odyssey, Bounty Rush x2, Pirate Warriors 4 x2,
Burning Will, Unlimited World Red, and SIX official small-figure versions (Thousand Storm).

## The ten things a fan checks, heaviest first
1. THE LONG NOSE, straight out, as long as his face is wide.
2. Big bushy black curly hair, a mass behind the head (tied back), curls in front of the ears.
3. A wide-open grin with teeth, round eyes with small pupils, thick lips; later a small goatee. He brags or panics, never calm.
4. Headgear: early an olive bandana with goggles; later a WHITE soft hat with a brim, goggles on it, orange headphones over the ears.
5. Yellow balloon trousers gathered below the knee (later look); a wide belt with a fur top and a brown pouch flap; red suspenders.
6. A big red or tan satchel on a strap across the chest.
7. His weapon: a huge BLACK slingshot on a long handle, carried like a staff (later); a small green one (early).
8. A blue and white striped band on the left wrist. Tan brown boots.
9. A lanky body: long thin limbs early, more muscle later. In the small-figure versions: huge head and hat, wide trousers, small torso.
10. Poses: fist in the air, laughing; or aiming the slingshot.

## Proportions
The show: 7 heads, lanky. Thousand Storm: about 3 heads, the hat adds half a head, trousers as wide as the head. Ours: about 3 heads, the swordsman's height or a
little less, LANKIER than him (thinner arms than his but NOT the first Navigator's thin bare arms: see 09 section 6), balloon trousers for volume.

## Colours (by eye from the references; adjust beside the other two)
hair #1E1B22, skin #C98E62 (tanned, darker than both others), hat #F1ECDD, goggles lens #9FD6E8 frame #6B6F78, headphones #E8842A, shirt #F2E6C4, suspenders #C8322E,
trousers #E8C63A, belt fur #F3EBD6, pouch #7A4A22, satchel #C23A2A, strap #E9DFC6, band #2F5FB3 / #F4F1EA, boots #8A6A3A, slingshot #23242B with grips #6B6F78.

## KEPT and OURS
- KEPT: 1, 2, 3 (the grin), 4 (white brimmed hat with goggles, headphones), 5 (yellow balloon trousers, fur belt, pouch flap, red suspenders), 6, 7 (the big black
  slingshot), 8.
- OURS: the face; a cream sleeveless shirt under the suspenders (the later look is bare-chested: not for a Roblox game); the hat's exact shape; the slingshot's
  fittings; the satchel's buckle; no emblem or number from the series.

## Use
Crew page: 236 px in a slot, 158 px on the bench. Idle HABIT: he tips his hat brim up with a knuckle and grins wider (or rocks on his heels with the slingshot on his
shoulder). Roblox: hero and small, the shared skeleton with second finger joints.

## What he must TEACH the pipeline (from `00-the-crew.md`)
A hat (with things on it), curly hair as a mass of round locks, a strap bag across the chest (a strap must lie ON the body: poke check), a nose that is real geometry
(not drawn), a prop resting on a shoulder (grip + clip against head, hat and hair).

## Plan for the pose (decide by the craft file, check by machine)
Weight on one leg; the slingshot's handle in his RIGHT fist, its fork up over his right shoulder; LEFT fist raised by his head (the brag). Head thrown back a little, grinning.

## BUILT 2026-12-14 (first version shown; awaiting the owner's verdict)
Files: `docs/redesign/v3/figures/sniper/`. Page: https://claude.ai/artifact/EbPB6LNj8ZkpMwpuPss284 (slug 6e13c187-6a6a-4538-b254-91d6b61017ed, version 1797167922-3c6f).
Parity sheet with the other two: `figures/sniper/qa/parity.jpg`.
What was made: male base body, lanky, two-joint fingers; our oval head with the NOSE as a tube of real shape, a goatee tuft, a drawn face (`bright` eyes without
lashes, thick high brows, a wide grin with teeth); hair = a ring of round curls + a big puff behind + curls before the ears; a white hat (flat-topped crown, small
waved brim turned up in front) with a grey goggle strap and two blue-lensed goggles; cream sleeveless shirt; red suspenders and a cream bag strap laid by rays;
yellow balloon trousers (slim hips, widest at the knee, cream cuffs); a leather belt with a fur top and a studded pouch flap; tan ankle boots; a red satchel on a
Bag bone; a striped band on the left wrist; the black slingshot (handle 0.62, fork +/- 0.122, gold fittings, bands and pad) on a Sling bone in his right fist.
Pose: weight on his left leg, chest out, head back; slingshot leaning 0.42 out so it clears hat and hair; left fist raised in front of the shoulder.
Idle: he laughs (chest and head shake) and the raised fist rocks outward; bag sways; blink. All 32 poses: 0 clipping. Frame: 1.250 m of 1.267 m; `stage_x` 0.027.
Detailed figure: 295,246 triangles.
| | hero | small |
|---|---|---|
| triangles | 18,060 | 6,362 |
| bones / most on one vertex | 43 / 4 | 43 / 4 |
| pre-flight | 17 of 17 | 17 of 17 |
| against the full render (cabin, 32 frames): outline / colour | 99.0% / 2.1% | 97.6% / 3.5% |
Sprite: margin 0.035 of the cell in every frame; feet 0.0449 of a cell LEFT of the cell's middle (`this.M[2].fx = -0.0449` in the cabin test).
MY FAULTS LIST (told the owner): rougher from the side and behind (shirt back edge, trouser cuffs, the hat band jagged in the Roblox model); only just fits the
frame; no headphones (hidden, left out); hat brim and slingshot fork smaller than the references to fit; one expression; never inside Roblox.
Time: about one and a half hours, two of the delays self-inflicted (the frame width was found by looking, twice, before it was measured).
