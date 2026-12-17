# Brief 121: THE UPGRADE WITH A CAUSE, five MOTION prototypes (experiment E11). Written 2026-12-16 15:41 UTC by Opus 5.5 after his 169 rejected reveal v3 (audit: docs/atlas/audits/AUDIT-2026-12-16-reveal-v3.md; read it first).
GOAL (what he will SEE): a chest on the deck going RARE -> EPIC -> LEGENDARY where he can SEE and FEEL WHY each upgrade happens, in continuous animation (no slideshow, no jump cuts), slow enough to savour. Five far-apart ways to cause the upgrade; one will become the reveal.
THE FIRST THING HIS EYE SHOULD SEE: the chest, big and centred, starting to react to something happening TO it.

## His words (verbatim) and how each is met (traceability: your report must say which frames meet each line)
- "why did it upgrade, it felt nothing like upgrading?" (169) -> every upgrade has a CAUSE shown BEFORE the new colour.
- "The animation from opening the chest was choppy, bad, not planned out" (169) -> continuous animation with anticipation, action and follow-through; no jump cuts; the chest never jumps position or size by a cut.
- "its INSANELY fast I cant even process" (169) -> each upgrade lasts 2.0-3.5 s; each new rarity word held >= 1,200 ms; total for two upgrades 6-9 s.
- "a THUNDERSTRIKEN chest, where lighting keeps striking the chest like starting slow, then coming more, more, the chest gradually being more insane, then it like turns to a lightning chest" (157) -> variant 1.
- "the numbers might go up like 12345, then a jump to like 12" (161) -> variant 3.
- "goes up and up and up" (153) -> every variant escalates: the second upgrade is visibly bigger than the first (more force, more light, faster build).

## Read first (only these)
1. `docs/atlas/audits/AUDIT-2026-12-16-reveal-v3.md` (what failed and why), `docs/REVEAL-BIBLE.md` section 0 (MOTION FIRST: binding) and sections 4, 5, 10.
2. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (rules 0-24 + R0-R26: one pixel size per frame).
3. `docs/research_notes/Pixel art and 2D production craft/pixel_animation_and_vfx.md` (frame counts, anticipation, smears, VFX stages) and `docs/research_notes/Brain science and cinema for reveals/game_feel_and_anime_craft.md` (hit-stop, shake, hold-then-snap).
4. Art to reuse (do NOT redraw the chest; another helper is redrawing it in parallel): `docs/redesign/v3/fxkit/pages/fight/lab/chest/chests.js` (the game-style tier chests: `CHESTS` API; read its NOTES-chests.md), `chest/thunder.js` (its lightning painters, read-only), the deck backdrop PNGs in chest/ (deck-*.png).

## Files you own (and ONLY these)
NEW folder `docs/redesign/v3/fxkit/pages/fight/lab/upgrade/`: `upgrade.html`, `upgrade.js`, `NOTES-upgrade.md`, outputs `upgrade-*`, frame dumps in `upgrade/dump-v<N>/`. Nothing else.

## The scene (same for all five)
1280x720; the deck at dusk as the backdrop; ONE constant pixel size for the whole prototype: 4 screen px per art px (the chest drawn large, centred, its feet ~70% down the frame, about 45-55% of the frame height). NO zoom changes, NO cuts. The camera may only SHAKE (decaying, whole pixels) and drift by whole pixels. The chest starts as a RARE chest (blue light leaking at the seams) and ends LEGENDARY. Each new rarity word (EPIC, LEGENDARY) appears AFTER the colour has flooded, 64-80 px, held >= 1,200 ms. `?v=1..5`, `?speed=1.5`, `window.UPG = { ready, v, t(), seek(ms), beats() }`.

## The five causes (far apart; each = two upgrades, the second bigger)
1. THUNDERSTRUCK (his 157): storm clouds gather (darkening 600 ms); strikes start slow then come faster (intervals 900, 700, 500, 350 ms); each strike: 1-frame bolt (fat, filled, >= 3 art px), hit-stop 80 ms, the chest shudders (squash 1 frame), a band cracks and the NEW colour leaks through the crack; the last strike of the second upgrade transforms the chest (planks burst off, it becomes a lightning-charged chest).
2. THE BANDS BURST: the chest strains from inside: it bulges (squash/stretch on the art grid), rivets pop one by one (each a small arc + spark), the lid lifts and slams back (anticipation x2), then an iron band SNAPS off with a smear and spins away; the light behind is the new colour. Second upgrade: two bands at once and the lid blows open.
3. THE LOCK TUMBLERS (his 161): the lock is a big dial; tumblers click round one by one with a number on the dial counting 1, 2, 3, 4, 5 (each click 200-300 ms, a 1 px jolt), then a JUMP to 12 (the dial spins hard, sparks) = the first upgrade; then it keeps going (20, 30) faster to the second. The number is ON the lock (in the world), big.
4. THE SEA GIVES: waves rise behind the rail and crash over the chest (each crash: a curl, a white-foam burst of filled shapes, the chest hidden for 2-4 frames, then revealed CHANGED: barnacles -> coral -> pearls and the new colour glowing); the second upgrade is a giant wave.
5. THE CREW PRIES IT: two crew mates (reuse PEOPLE.draw from `docs/redesign/v3/fxkit/pages/shared/people.js`) jam crowbars under the lid and heave (anticipation lean, strain shake), the lid cracks open a finger-width and the new colour blasts out; second upgrade: the captain runs in and kicks it (smear frame), the lid flies open.

## Motion rules (numbers)
Anticipation 3-6 frames before every impact; impact = 1-2 frames + hit-stop 60-120 ms; follow-through 6-10 frames; one moving thing per beat (the cause, then the chest); the colour flood lasts >= 400 ms; no more than 2 large luminance flips in any rolling second; nothing white full-screen; whole art pixels only; no dithering on moving shapes.

## Check (from /home/user/Ny mappe; server 8765)
- 0 page errors / console errors / failed requests for v=1..5.
- A 30 fps dump per variant and `python3 tools/motionlint.py upgrade/dump-v<N>`: TARGET still runs >= 400 ms only where planned (the held breath), at most 25% of the time still; 0 hard cuts.
- A MOTION STRIP per variant: `upgrade-strip-v<N>.png` = 36 CONSECUTIVE frames (every frame, 33 ms apart) around each upgrade's impact (two strips per variant), labelled with ms. LOOK at them: is every frame part of a motion?
- One overview sheet `upgrade-sheet.png` (6 frames per variant).

## Do NOT
No sound, no phone, no new UI, no rarity hue changes, no chest redesign (reuse chests.js), no zoom or cuts, no publishing, no edits outside your folder.

## Report (under 150 words, weakest first)
Per variant: total length, still share, cuts, and which frames meet each of his lines; what reads worst; what you did NOT check.
