# Brief 307-C: 13 fight moves of their own: 5 fruits and 8 crew mates (HANDOFF 9 item 2: every pull visibly changes the fight)
GOAL (what he will SEE): when he rolls MOONFALL, the moon really drops on the enemy ship in the fight; when KUROSHIO is in front, the CREW card is Kuroshio himself cutting the whole row in ONE STROKE. Each of the 13 moves is its own scene, never a recoloured copy, and the rarer the bigger.

Written 2026-12-17 by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123 (an old doc's "/home/user/Ny mappe/X" = the repo root + X). Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (running; if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "I love the LAB toys animatons, they are genuinely incredible, but if it can get EVEN an upgrade that would be amazing, I love the variation of the different kinds, and the Tidebreaker (nr 4) was the most memorable one." (74)
- "I gotta say I really like the ghost fleet skill, it has uniqueness, its cool, it looks nice etc." (244)
- "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171)
- "does it have the right pixel count, it feels like choppy just looking at it" (286)
- "really get creative on the crew : why will people want them?" (276)

## Read first (only these, in this order)
1. docs/briefs/ART-DIRECTION.md and docs/briefs/HIS-TASTE.md IN FULL (the look rules and his taste), docs/army/WHY-IT-WORKED.md (why Ghost Fleet and the Bishop worked), docs/briefs/COMMON.md.
2. docs/redesign/v3/fxkit/pages/fight/lab/skills2/NOTES.md, kit.js, basics.js, wild.js (12 skills made on the dojo engine last round: copy that method), and its shoot.js (films, strips, sheet).
3. docs/HANDOVER-TECH.md sections 3.8 (how the fight plays a clip through SPLIT: a clip must work in HIT and KILL form; the fight strips the clip's own numbers, shouts, cut-ins and camera and keys out magenta) and 9 (a new skill card).
4. The moves' data: crew/lab/c276/crew.js lines 7-14 (each mate's move, numbers, reach, shout), skills/skills.js lines 30-62 (fruit and crew skill rows), rolls/rolls.js lines 19-24 (the five fruits and their one-line ideas). The mates as engine figures: crew/art/rigs.js (window.C276_RIGS; push them into RIG.CREW once, as crew/art/mates.js line 50 does).

## Files you own (and ONLY these)
- A NEW folder docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/: crewfruit.js (registers 13 clips with DJ.def, keys `cf/<id>`: cf/gulls, cf/salt, cf/undertow, cf/lantern, cf/moonfall, cf/knox, cf/vesper, cf/nettle, cf/fathom, cf/kuroshio, cf/marrow, cf/barnaby, cf/biscuit), index.html (a lab page that plays each, like skills2's), shoot.js, NOTES.md, films/, strips/, sheet.png, reel.mp4.
- Do NOT edit anything outside that folder (slice2/ is brief 307-A's, the pages are brief 307-B's). Brief 307-A will load `../crewfruit/crewfruit.js` before slice.js and use your keys: the file must define clips only, no globals other than an optional window.CREWFRUIT = { keys, meta }, and must not throw if loaded twice.

## What to make (numbers are the spec)
1. FRUITS (the captain does the move; the fruit's idea from rolls.js is the scene): GULLS (rarity t2, "ten thousand gulls carry one enemy off"), SALT STATUES (t3, the front row turns to salt and cracks), UNDERTOW (t4, the sea drains, then hits back as a fist), LANTERN (t5, one light, they all walk into the jaws), MOONFALL (t6 MYTHICAL, the moon drops on their ship). Each bigger and longer than the one below it (rarity = screen share: a t2 move stays in the fight band, MOONFALL may take the whole screen for its peak).
2. CREW (the MATE does the move, standing on our deck in the fight's crew spot, using its own engine figure; the captain does not move): KNOX ANCHOR UPPERCUT (RARE, the front enemy launched up), VESPER CHECKMATE (EPIC, marks 3 enemies, the next hits on them +80%: show the marks), NETTLE STING OPERATION (EPIC, poison on all, a heal on ours), FATHOM ECHO (EPIC, replays the last card at 70%: show the echo), KUROSHIO ONE STROKE (LEGENDARY, one cut through the whole row), MARROW UNSEAL (LEGENDARY, the sealed arm opens: one huge hit on ONE), BARNABY STILL GOT IT (LEGENDARY, one harpoon that pierces the row), BISCUIT SNACK TIME (MYTHICAL, the baby kraken in a bucket: the rest of the kraken under our ship eats the enemy row; the biggest crew move).
3. Every clip: a HIT form and a KILL form that SPLIT accepts (check `SPLIT.analyze('cf/<id>')`: asHit and asKill true, no repairs); the enemy spot where the fight puts its target (fx 142/162/166 as the existing clips); length 1.2-2.4 s for t2-t4 and RARE/EPIC, up to 3.2 s for LEGENDARY/MYTHICAL; the art on the engine's 256x144 art grid (whole pixels, nothing smooth-scaled; tools/pixelgrid.py on 3 frames of each: >= 80% on the grid of the clip as shown, < 64 colours per object). No white-fill silhouettes on hits (an outline or a tint). No signs or labels inside the clip (the fight shows the name on its band).
4. VARIETY: no two clips may share their main shape (no "a projectile flies and hits" twice); write each clip's ONE idea in one line in NOTES.md before you draw it.

## Do NOT
No phone, no sound, no image-generation tools (all art is code-drawn, his 113), no new systems, no files outside crewfruit/, no publish, no git.

## Check
- Your lab page: every clip plays, 0 page errors, 0 failed requests.
- shoot.js: films/<id>.mp4 (1280x720, 30 fps), strips/<id>.png (16 frames, real ms printed), sheet.png (one key frame each, labelled with name + rarity), reel.mp4 (all 13 in rarity order, each labelled, about 40 s). LOOK at the sheet and at least 4 strips enlarged before reporting, and fix what looks wrong once.
- Print for each id: SPLIT.analyze asHit/asKill, its length in ms, pixelgrid % and colours of its main object.

## Report (under 150 words, weakest first)
The weakest 3 clips by your own eye and why; numbers; what you did NOT check. No praise. One round (with your one fix pass), then stop.
