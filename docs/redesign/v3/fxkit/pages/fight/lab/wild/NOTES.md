> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# NOTES: fight concepts, family WILD CARDS (not a side-view duel). Helper "wild", 2026-12-14

Folder: `docs/redesign/v3/fxkit/pages/fight/lab/wild/`. Nothing outside it was touched (shared/state.js not edited).
Open: `http://127.0.0.1:8765/fxkit/pages/fight/lab/wild/a/index.html` (BOUNTY CLASH) and `.../b/index.html` (CREW VOLLEY).
Tap the big button or press Space. `?mute=1` silences, `?frozen=1` stops time for a robot (`W.step(ms)`).

## The six concepts (stills: `concepts.png`, full size in `stills/`)
1. **BROADSIDE AND BOARD.** Both ships are cut open like doll's houses; the crew mans the guns deck by deck, the hulls trade broadsides, then the
   swordsman swings across and the fight moves onto the enemy deck. (Seen before in spirit: ship-management games.)
2. **BOUNTY CLASH** (playable A). Two wanted posters hang over the dock; the fighters tear out of their own posters, their power bars crash in
   one exchange, the loser is thrown back THROUGH his poster and his bounty flies into yours. (Not seen elsewhere by me.)
3. **THE SEA KING IS THE STAGE.** The boss is the whole screen: you stand on its back, its eye, horn and fins are the targets, each crew member
   takes one part. (Giant-climbing bosses exist; a crew splitting over the parts in an idle game I have not seen.)
4. **CREW VOLLEY** (playable B). The enemy is the ball: Cook kicks him up, Sniper shoots him higher, Swordsman cuts him across the sky, Captain
   spikes him back into his own ship. Every crew member who joins adds one touch. (Not seen elsewhere by me.)
5. **INK CHART.** A drawn sea map seen from above; your ship token sails the route, and each fight bursts out of the paper as a comic panel for
   one second, then the ink dries into an X on the route. (The map is common; the fight as a panel torn out of the map is new to me.)
6. **POWDER REELS.** Three powder kegs are reels showing your fruit, style and weapon; the pull loads the cannon and the mix is the shot.
   (Slot battlers exist; reels that are your own three items is a small twist only.)
New to me: 2, 4, 5 (and 3 in part). Whole crew fighting together: 1, 3, 4.

## The judging (0-5 each; hostile art director, an 11-year-old, an idle designer who needs 100 hours)
| Concept | First-screen wow | Decision / skill | Idle-friendly | Gear and skills show | Boss potential | Roblox cost (5 = cheap) | Sum |
|---|---|---|---|---|---|---|---|
| 1 Broadside | 3 | 3 | 3 | 2 | 3 | 2 | 16 |
| 2 Bounty Clash | 4 | 4 | 5 | 4 | 4 | 4 | 25 |
| 3 Sea King stage | 5 | 3 | 2 | 3 | 5 | 1 | 19 |
| 4 Crew Volley | 5 | 3 | 4 | 5 | 4 | 3 | 24 |
| 5 Ink Chart | 2 | 2 | 5 | 1 | 2 | 5 | 17 |
| 6 Powder Reels | 3 | 2 | 4 | 3 | 2 | 4 | 18 |
- Art director: 1 has ten tiny people and no star (the reference game's "pile" problem again); 5 is a menu with a nice skin; 6 is a casino,
  the avatar becomes a bystander. 3 is the best single picture but needs one hand-made monster per boss: 18 bosses is a year of art.
- The 11-year-old: wants a big guy who is HIM, hits that fly across the screen, and to see who wins without reading. 2 and 4 give that in two
  seconds; 4 made me grin while testing (the body crossing the whole screen). 5 loses him at once. 6 he likes for a minute.
- The idle designer: 2 is the only one built for hundreds of fights an hour (one exchange is 1.1 s, a whole fight 2.5 to 4 s) and its reward IS
  the game's real stat (Bounty). 4 grows for 100 hours on its own: ten crew members means the chain visibly gets longer for the whole story.
  3 cannot be a normal fight, only a boss.

## Why 2 and 4 won, and how they fit together
They are not rivals. BOUNTY CLASH is the everyday fight (fast, one fighter, posters as HP and reward); CREW VOLLEY is what a full crew looks like
and what bosses and ship fights could use. Concept 3 should be kept as a ONE-TIME set piece for a sea-beast boss, not as the format.

## How each beats the reference fight screen at a glance (a kid holding two screenshots)
1. Broadside: their four heroes are a pile; here every crew member stands at his own gun and you can count them. (Loses on figure size.)
2. Bounty Clash: their fighter is 12% of the screen and stands still; ours is 28%, has left a torn hole in his own poster, and the enemy's
   poster is ripped in two with BEATEN stamped on it. Winner readable from the two posters alone.
3. Sea King: their boss is a bigger sprite on the same floor; ours IS the floor.
4. Crew Volley: their team overlaps in one clump; ours is four separate people at four heights and the enemy is upside down in the air between them.
5. Ink Chart: their backdrop is a flat picture; ours is the route itself, with the fights you won inked on it. (Loses on action.)
6. Powder Reels: their ultimate is a line of small yellow text; ours is three big pictures and a flame leaving a cannon. (Loses on "who am I".)
Kept from that screen in both slices: fight running within 1 second of load, team left / enemy right, HP bars, "BOSS IN 2", AUTO at the top.
NOT done from it: HP numbers inside the bars, PAUSE and speed buttons, a WAVE CLEARED band, the seven page buttons.

## The two slices, as built
**A, BOUNTY CLASH** (`a/clash.js`, 21.6 s played live). Grunt (2 exchanges) -> Iron Mace (he wins the first exchange, your poster tears) -> a fruit
drops: the captain changes hat, coat and gets a flame hand, his poster portrait changes too -> sky darkens, letterbox, gulls flee, a giant poster
unrolls, eyes blink in it, the boss tears out, title card -> one exchange -> the boss wind-up with the closing ring -> PERFECT / GOOD counter or the
hit -> a burst with the cut-in band -> "TO BE CONTINUED" (replays itself after 6 s).
- The press: BURST. Won exchanges bank up to 3 pips; a tap spends them on the next exchange (x2.2 / x3.6 / x6), so the decision is "now or save
  for the boss". Against a boss wind-up the same button is the COUNTER, graded by the ring. Auto bursts at 3 pips and never counters, and says so.
**B, CREW VOLLEY** (`b/volley.js`, 18.4 s played live). Grunt: the full 4-touch chain into the enemy ship (one of its 3 hull lights goes out) ->
Iron Mace with a chest: blocks the cook, the swordsman breaks his guard, 3-touch chain, the ring on the captain decides PERFECT / GOOD / plain spike
-> fruit from the chest, new look, flame spike -> the enemy ship rams, the boss lands and cracks the deck, title card -> the cook's kick: TOO HEAVY ->
DECK SPLITTER: wind-up, a wave runs down the deck, cook and swordsman hop it, the captain parries on the ring -> the wave goes back, launches the
boss, full chain, he goes through his own sail.
- The press: only on treasure carriers and boss waves (so not every fight). Auto takes the plain spike and no parry, and says so.
Juice in both: both-sides hit-stop, squared-trauma shake, white hit flash, 2-4 frame inverted impact frame on big beats, sparks with trails, a
shock ring, camera push on the clash and the boss, slow motion on the KO throw, numbers sized by damage, letterbox for the boss.

## Checks (`node check.js`, last run printed `errors []` for both and `ALL OK`)
Per slice: 3 fresh loads left alone (idle reaches the boss with no input), one live run with real mouse clicks on the button timed on the ring,
replay by click, then 200 random real clicks plus Space presses (AUTO toggled many times) and a check that time still runs.
- Chrome at rest: stage label + AUTO + one button = about 5% of the screen (computed from the three rectangles, not pixel-counted). HP bars are painted on the posters / the mast, not floating panels.
- Smallest text 22 px (the name on a small poster); everything else 28 px or more.
- First hit lands about 1.9 s (A) and 1.0 s (B) after load (added up from the scripted step lengths, not timed). One exchange 1.1 s; one normal fight 2.5-4 s (A), 3 s (B).
- Film strips: `strip_a.png` (second exchange and the throw through the poster), `strip_b.png` (the whole first chain), 12 frames each at 640x360.

## What is weak (blunt)
- THE FIGURES ARE STAND-INS and far below the reference game's sprites in detail: 23 art pixels tall, shown doubled. That doubling means figure
  pixels are 8 px and scenery pixels 4 px: this BREAKS "one pixel size" and must go when real avatars arrive (they should be 48-64 art pixels at 4 px).
  Limbs are 2 px bones: fine for reading a pose, sloppy enlarged. Not judged as character art; do not show them to the owner as figures.
- Backdrops are flat bands with one cloud layer: no real parallax, no weather. A hostile art director fails both scenes as "tidy".
- Slices run 18-22 s, not 30.
- A: the camera push scales the picture by 1.12-1.5 for a moment, so pixels are uneven during it. The power-bar numbers are invented.
  With a full fight every 3 s the BURST button could still become a chore; I did not test 10 minutes of it.
- B: at idle speed the chain is the same four moves every time; it needs variants per crew member and per fruit or it wears out in an hour.
  The sniper overlaps the mast. The enemy ship is a third of a ship. The parry ring sits far from the wave it belongs to.
- Sound: reused pop / zap / thunder / perfect from the fishing page, never heard by me. Not checked: a phone, a real graphics card, feel in the hand.
- Motion was judged from film strips, not by a person watching (playbook rule 9).
- Neither slice has a lose state, a speed button, or the real skill list.

## Invented (the real game has none of this)
Power bars with rolled numbers; BURST pips; counter / parry / spike grading; bounty paid by flying out of the loser's poster; treasure carriers;
the enemy ship's three hull lights; crew members as bodies with a job in the fight (today they are passive numbers); a fruit dropping mid-stage and
changing the look; "BOSS IN n"; all numbers (`KNOB` at the top of each file). The boss kit (Deck Splitter) is invented; the real Ironaxe loops six moves.
How the real rules could map: an exchange = one engine round; who wins the push = who dealt more that round; BURST = the player's chosen
burst / finisher move (cooldown = pips); crew touches = each equipped member's passive shown as a hit; boss wind-up = `NextEnemyMove` (already sent).

## Roblox plan
- All of it is 2D ImageLabels in one clipped Frame scaled by UIScale (the camera push and shake move that Frame).
- Figures: sprite sheets (ImageRectOffset stepping), one sheet per body layer, same frame grid. Hit flash = a white copy of the frame
  (pre-made silhouette sheet, or ImageColor3 on a white-mask layer) shown for 2 frames.
- Hit-stop: the fight is a client-side timeline; stopping is not advancing it for 0.06-0.2 s (the server already sent the result).
- Impact frame: a full-screen white Frame for 1-2 frames, plus pre-made dark-on-white versions of the two fighters. TRUE colour inversion has
  NO Roblox answer; the web slices use it, Roblox would use the white frame + silhouettes.
- Posters: ImageLabels; the unroll is a clipped Frame growing; the tear is two pre-cut halves tweened apart (the web version cuts per row; Roblox
  needs 3-4 pre-cut tear shapes). The hole is a second poster image.
- Sparks, paper scraps, splinters, flame: ImageLabel particles from a pool (about 60 live at most), or a flipbook for the shock ring.
- The ring: 8-10 pre-made ring sizes in a flipbook (no smooth vector ring), or a UIStroke on a round Frame if a pixel look is not needed there.
- Text slams: TextLabel with UIScale tween; the cut-in band is a Frame with the avatar's head sheet scaled x7.
- Cost: A is cheap (2 fighters, 2 posters). B needs 5 bodies animated at once with about 10 poses each: more sheets, same technique.

## What the avatar builder must provide for these two concepts
- Size: 48-64 art pixels tall on the 4 px grid (so 190-250 screen px, 26-35% of the height); bosses 1.6-2x that on the SAME grid. Feet pivot.
- Layers, all on one frame grid so gear swaps without redrawing: body, legs, top, hat/hair, weapon (in hand, with its own pivot), fruit aura.
  Each layer also as a white silhouette for the hit flash.
- Poses / animations (frames): idle 2-4, ready 1, run 4, wind-up 2, strike 2 (+1 smear), hurt 1, tumble 4 (thrown body, any enemy), jump 2,
  overhead smash 2, cheer 2, KO 1. Crew add their job: kick-up (Cook), aim-and-fire (Sniper), rising cross slash (Swordsman).
  Boss adds: arms crossed idle, weapon raised (the readable wind-up, held), slam, stagger.
- A bust or head at x7 for the cut-in, and a standing portrait for the wanted poster (the same sprite works: the slices reuse it).
- Enemies need only: idle, ready, strike, hurt, tumble. That is what makes hundreds of enemy types affordable.

## Files
`lib.js` (engine: 320x180 buffer at x4, fixed 60 Hz steps, stop / shake / flash / particles / text), `people.js` (stand-in figures),
`scene.js` (backdrops), `a/`, `b/`, `stills/` (`index.html?c=1|3|5|6&frozen=1` and the six PNGs), `concepts.png`, `strip_a.png`, `strip_b.png`,
`check.js`, `tools/` (film.js, sheet.py, shot.js, the figure sheet), `RESEARCH.md`.
