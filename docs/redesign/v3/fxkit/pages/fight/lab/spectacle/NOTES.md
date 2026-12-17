# NOTES: fight concepts, family "THE FIGHT AS A SHOW YOU DIRECT" (helper "spectacle", 2026-12-14)

Folder: `docs/redesign/v3/fxkit/pages/fight/lab/spectacle/`. Open (server root = docs/redesign/v3):
`http://127.0.0.1:8765/fxkit/pages/fight/lab/spectacle/a/index.html` and `.../b/index.html`. Nothing outside this folder was touched.

## The six concepts (stills: `concepts.png`, full size `concept_1.png` .. `concept_6.png`)
1. SUPER ON THE BEAT (built, `a/`). The duel on the deck runs alone; the player owns one charged super, and firing it while the enemy shows its "!" wind-up turns it into a COUNTER x2 with a cut-in.
2. TURNING POINT (built, `b/`). The hero never stops running and every normal enemy is one dash-through cut; kills charge three cards, and when the boss lifts the axe the player stops time and picks how the episode turns (a crew member, the fruit, or a gamble).
3. BLADE LOCK. When two attacks meet the weapons lock, a push bar appears and ONE tap on the white gate wins the push (boss fights only).
4. THE LAST PANEL (not seen elsewhere). The fight inks itself as a comic page, panel by panel, and the player chooses the drawing of the last panel from three sketches made from the build.
5. ONE-CUT RUN. A pure stage pusher in sunset silhouette: one dash cuts a whole row of enemies, the boss waits on the horizon as a huge shape.
6. CUT! TAKE TWO (not seen elsewhere). The boss's blow lands, the player shouts CUT, the film rewinds three seconds and take two plays with the player's answer; one take per boss.

## Scores (1 weak .. 5 strong; judged as a hostile art director, an 11-year-old, and an idle designer who needs 100 hours)
| Concept | First-screen wow | Decision / skill | Idle-friendly | Gear and skills seen | Boss potential | Roblox cost (5 = cheap) | Sum |
|---|---|---|---|---|---|---|---|
| 1 Super on the beat | 4 | 4 | 5 | 4 | 5 | 4 | 26 |
| 2 Turning point | 4 | 5 | 4 | 5 | 5 | 3 | 26 |
| 3 Blade lock | 3 | 3 | 4 | 2 | 4 | 5 | 21 |
| 4 The last panel | 5 | 3 | 2 | 4 | 4 | 2 | 20 |
| 5 One-cut run | 4 | 1 | 5 | 2 | 3 | 5 | 20 |
| 6 Cut! Take two | 3 | 3 | 3 | 2 | 5 | 2 | 18 |
The three judges, shortly. ART DIRECTOR: 4 and 5 are the best single pictures; 1 and 2 are the best in MOTION, and a fight is motion. 3 is a bar under two figures.
THE KID: wants the big button (1), the cards (2) and the rewind (6); does not care about the comic page after the third time. IDLE DESIGNER: 1 and 5 survive
hundreds of fights; 2 survives if the cards are rare (one deck per boss or per 10 stages); 4 is too slow to repeat; 6 only exists when you lose.

## Why 1 and 2 won, and what was taken from the losers
- 1 is the only one where the press is on screen in the first two seconds, costs one tap, and is never needed. It maps onto the game as it is: the super is
  the build's biggest BURST/FINISHER move, its colour is that item's rarity, the "!" is the engine's `NextEnemyMove`.
- 2 is the only one where the build is SEEN: each card is a thing the player owns (a crew member who today is an invisible +10%, the fruit, a stat gamble),
  and each plays a different ending. It gives the 100 hours: a new crew member or fruit is a new card and a new show.
- 3 (blade lock) lives on inside both: the PARRY in A and the RISK card in B are a lock with one decision.
- 5 (one-cut run) became the normal-enemy staging of B.
- 6 (rewind) is the best idea not built. Recommended as the LOSS screen of the final page (one "take two" per boss, perhaps the paid/earned revive).
- 4 (comic page) is the best still. Recommended for the story intro of an arc or the boss-defeated card, not for the fight.
- FINAL PAGE PROPOSAL: A and B are one fight, not rivals: the duel and super of A for every fight, the card moment of B once per boss.

## How each beats the reference fight screen at a glance (a kid comparing two screenshots; `docs/research/apl-art/rd-teams-clover-action.png`)
1. Super on the beat: theirs is a pile of still stickers; ours has ONE hero and ONE enemy with air between them, a giant pair of eyes across the screen, and a big blue button that says NOW.
2. Turning point: theirs has no choice on screen; ours stops time and holds up three big cards with your own crew and fruit on them.
3. Blade lock: theirs has thin bars over a crowd; ours is two figures locked weapon to weapon with one fat bar that says who is winning.
4. The last panel: theirs is one flat backdrop; ours is a whole comic page being drawn, with an empty panel that is yours.
5. One-cut run: theirs has four heroes on top of each other; ours is a black figure, a white line through five enemies and a boss shape against the sun.
6. Cut! Take two: theirs just says you lost; ours runs the film backwards with a clapperboard.
Honest gaps against their screen: they show a TEAM and a collection on the same screen; ours shows one fighter and no collection. Their numbers are in the bars; ours are not.

## What the two slices do (both: two normal enemies, a boss entrance, one boss attack, an end card with AGAIN)
A, about 21 to 25 s. First frame is mid-fight. Loop of a blow: 0.13 s step back, 0.08 s dash with a ghost and a line, contact (hit-stop 0.06 s, white
frame, spark, crescent, chips, number, shake, push), hop home. Super: tap answers in the same frame (flash, shake, sound), bars close, the eyes band,
the pose, one line of light, 0.32 s of silence, 0.22 s black/white impact frame zoomed x2, the number. Fired on the "!" = COUNTER x2 (1,260 against 630).
Boss: the light dies, a shadow grows, he lands (the heaviest shake on the page), the eyes, the name, the bar fills. Wind-up: slow motion, five pips burn down, the
axe turns white for the last 0.55 s: tap early = GUARD (-150), on the white = PARRY and a free counter super, nothing and Auto off = CRUSHED (-600). Auto on = guard.
B, about 20 to 28 s. The run (three scrolling layers + posts that rush past), cut 1, a CLASH and a second pass, "2 CUTS", the road blocked (silhouette, two
steps that shake, the eyes, the name). He hurts you (-420), then lifts the axe: TURN IT. Cards: RONIN (he takes the blow, eyes band, both cut through, an X,
3,200), FLAME (the hero becomes fire, the axe passes through him, he re-forms behind the boss, a fire pillar 2,700 + burn 3 x 300, and stays fire), RISK
(blade against axe, a coin in the air, 60%: the axe breaks, 5,400; 40%: 1 HP left). Auto calls it late and picks at random after 6 s.
Film strips: `strip_a.png` (the counter super), `strip_b.png` (the Ronin card). More: `shots/c0_sheet.png`, `c2_sheet.png`, `sb_sheet.png` (parry), `si_sheet.png` (boss entrance).

## Measured (`node check.js`, prints errors [])
- 3 fresh loads each by Auto alone reach the end (A 25 s, B 27 to 28.5 s of game time); AGAIN restarts twice by a real click; a fuzz of 220 random real
  clicks each (262 presses with doubles) with no error and the end reached again and again; one REAL-TIME run each with a player who presses at the right
  moments: A 20.9 s (counter, perfect parry), B 20 s. Time from load to the first reward flying to the counter: A 1.7 s, B 1.9 s.
- Chrome at rest, by rectangle areas: A 13.9% (two bars with faces, the counter, the button with its hint, AUTO), B 10.9%. Smallest text 28 px (the 5x7 font on the 4 px grid).
- Figure heights: hero 43 art px = 172 px = 24% of the screen height (the reference: 12%; the owner's lesson 11 asks 25%), boss 62 art px = 35%.

## What is weak (blunt)
- The figures are STAND-INS: paper dolls of hand-typed parts with arms and weapons as pixel lines. Arms are sticks, there is no real run cycle (two poses), the
  boss's flesh arm is a block. Judged enlarged they pass as placeholders, not as art. The boss is squat, not frightening, until the mood turns dark.
- The hero is 24% high, not above 25%, and the upper 55% of the deck picture is sky and mast: the fighters are not the largest thing. The final page should
  either draw figures about 56 art px high or lower the horizon and bring the camera in.
- NOT JUDGED AS MOTION by eyes: only stills and strips. Sound was wired (reused files) but never heard. No phone, no real GPU, no Roblox.
- A: if you never tap, the only loss is x2 and a guard instead of a parry: correct for idle, but the slice does not PROVE that a parry changes a fight's
  outcome. A's lesson ("fire on the !") is taught by a small label; a first-time kid may just mash, and mashing still gives a plain super (acceptable).
  The hero can in theory die in the duel loop; the slice has no defeat screen.
- B: before the boss there is nothing to press (only a deck that fills). That is the family ("light, rare"), but it fails "one obvious thing to tap on the
  first screen". The RISK card's coin is small and the gamble is decided by a hidden roll: it needs the fishing wheel's honesty (odds on the button: done; the roll SEEN: weak).
  Three shows were built once each; none has variations, and "pick one of three" needs dozens of cards to last 100 hours.
- Rarity colours: the super and the fruit card use the item's rarity colour on purpose (blue = Rare, purple = Epic). Hero life is teal and enemy life orange-red,
  danger marks ember orange: none is a rarity colour, but the orange is near Legendary gold and should be checked by the art judge.
- Pixel-size exceptions (each is deliberate, each is short): the eyes band is drawn at x3, the impact frame zooms x2 for 0.2 s, the card icons at x3.
- The dark dim during the super hides the nice sky; the boss cut-in name sits on a busy background; the end card is plain text.
- Stage pusher pacing (hundreds of fights) was not simulated: the slices run one scripted fight at watching speed. A x3 speed and a "skip known shows" rule are still to design.

## Invented here (the real game has none of this)
A super gauge filled by hits; the COUNTER x2 window; GUARD / PARRY on a boss wind-up; the deck charged by kills; the three cards and all their numbers; a crew
member acting inside a fight; a fruit changing the hero's look and attacks mid-fight; the bounty counter flying coins in the fight; running between enemies;
the move names "Tide Cutter", "Cross Cut", "Fire Pillar"; "The Ronin" as the look of the crew Swordsman; every number in the two KNOB objects.
Kept from the real game: one against one, the enemy's next move is known, bosses with a big attack, Captain Ironaxe as boss 1, the deck as a stage, AUTO.
A rework towards this throws away: the four-band skill cards and SKIP TURN as the main input, and the turn log as the thing the player reads. The engine can stay:
the show is a staging of rounds it already resolves, plus two new inputs (super timing flag, boss answer) and one new event (the card).

## The Roblox plan
- Scene: 4 or 5 ImageLabel layers per arc at one pixel size (sky, far, mid, floor, near posts), slid by script for parallax; flames, glints and lantern as 4 to 8 frame sprite sheets. Dark "boss mood" = a second set of the sky layers cross-faded + one dark Frame over the floor.
- Figures: sprite sheets per body layer (see below), frames stepped by one clock. ALL motion reads one clock number, so hit-stop = the number stands still, slow motion = it runs at 0.3 to 0.45.
- White hit frame and impact-frame silhouettes: a second, pre-baked white sheet of the same frames (ImageColor3 cannot whiten a coloured sprite); black version = the white sheet with ImageColor3 black.
- Impact frame: one full-screen Frame (black or white) + the white sheets + ONE "spikes" ImageLabel in 2 to 3 variants, 3 to 5 frames; the x2 punch-in = the scene Frame scaled x2 about the hit (UIScale).
- Cut-in: a Frame with ClipsDescendants, a 60x14 face-strip ImageLabel shown at x3, six streak ImageLabels looping, a TextLabel in the game font; band colour = rarity (BackgroundColor3).
- Ghost trail: 1 to 3 clones of the current frame with ImageTransparency 0.4 / 0.6 / 0.8. Smear line: a Frame. Crescent slash, spark, dust: 4-frame sprite sheets. Chips and embers: the kit's particle pictures.
- Shake: offset the root Frame by whole pixels from trauma squared; the scene art is 8 px larger than the screen on each side. Letterbox: two black Frames; the HUD slides out with them.
- Numbers: TextLabels in the game font with UIStroke, tweened on an arc; one centre text at a time (a queue of one).
- Cards: three Frames with 9-slice borders in rarity colour, a small sprite scene each, tween in with a back ease; the cold freeze = one blue Frame at 0.55 transparency.
- No recipe needed that Roblox lacks: no blur, no blend modes, no masks, no shaders. The only "saturation" trick I wanted (grey world during the freeze) was replaced by the blue overlay.
- Server: the fight stays resolved by `CombatResolver`; the client sends `SuperNow` (the server checks the enemy's pending move for the counter), `Answer` (with the time left) and `PickCard`.

## What the avatar builder must provide for this family
- SIZE: hero drawn at 48 to 56 art px high on the 4 px grid (25 to 31% of the screen), boss 72 to 96, all facing right, feet on a common baseline, origin at the feet centre. One pixel size for figures and scenery.
- LAYERS (each a sheet with identical frames, so gear swaps without redrawing): back arm, back cloth (cape / scarf: 4 joints that lag), legs + boots, torso (top), head + hair, hat, weapon, front arm, and an "aura" layer in front and behind for the fruit. The weapon and the hat must be separate so the equipped item is SEEN. A fruit gives a full palette swap + the aura layer + its own slash colour.
- ANIMATIONS (frames): idle 4; run 6; anticipation (step back, weapon up) 2; dash smear 1 (stretched); slash 3 + recover 2; hit 2; guard 1; parry 1; SUPER pose 2; back-turned "after the cut" 1; knocked flying 2 (or one frame turned in quarter steps); down 1; victory 2. About 30 frames a figure.
- NORMAL ENEMIES: the same skeleton and frame list minus super/parry, so one animation set dresses 90 stages; 3 body sizes.
- BOSSES: idle 4, walk 4, WIND-UP 2 (weapon up, a glow frame behind the weapon), strike 2, stagger 2, landing 1, plus a 60x14 "eyes" close-up strip for the cut-in and a full black silhouette.
- CLOSE-UPS: an eyes strip (60x14 at least, drawn to be shown at x3) for the avatar that follows hat, hair, skin and fruit; one per crew member and boss.
- WHITE SHEETS: every frame also as a flat white shape (generated, not drawn).
- CREW: each member needs entrance-dash 1, guard 1, slash 2, exit 1 and the eyes strip, for the card shows.

## Files
`fx.js` (engine: font, dolls, stages, juice; every effect has an "RBX:" note), `common.js` (hit, HUD, kill), `a/` and `b/` (`index.html` + `slice.js`, hooks on `window.SLICE`:
`S` state, `G.advance(ms)` with `?manual=1` for frozen-time film, `?seed=n`), `concepts.html?c=3..6` (the four drawn stills; 1 and 2 are frames of the slices),
`concepts_sheet.html`, `check.js` (robot), `seq.js` / `strip.js` / `sheet.py` / `shot.js` (how the pictures were made), `shots/` (working sheets).
Repeat: `node check.js`; `node strip.js a "()=>SLICE.S.ready&&SLICE.G.figs.some(f=>f.warn&&f.kind==='brute')" 1080 640 "0,200,450,800,1150,1420,1500,1870,1950,2050,2150,2500" shots/fa`.
