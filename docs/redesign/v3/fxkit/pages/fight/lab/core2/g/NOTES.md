# CORE2 G "BOARDING" (brief 062 + addendum entry 93 + "seen in the peek"), one round, 2026-12-15

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/g/index.html . Keys 1/2/3 or the SIZE button = camera size. AUTO/MANUAL, 2x beside the plate.
Repeat the run: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/g/run.js 150` (both sizes in parallel, writes run.json, first5.png, sizes.png, boss.png, phone.png).

## The idea
The wave is a SHIP. An enemy ship slides in on the right and throws two grapple hooks onto our rail. Its crew (m1 Tarbacks) wait on its rail cap, then SWING across on a rope from its yard arm or JUMP the gap onto our deck. When the last one is thrown overboard (low arc, splash in the gap) the hooks snap and the ship tilts and SINKS: that is the wave's end beat (WAVE n+1 ticks at the sink). Every 5th wave a BIGGER ship (red sails, skull flag) brings two boarders, then the boss (m2 swarm boss drawn into our scene: THE HOARD, then BARON HOURGLASS, then OLD BEACON) plus fodder escorts every 4.5 s. Boss dead -> the big ship sinks -> m6 SKY TEAR -> a new skill flies onto a card (LANTERN SNUFF on WEAPON, then LIGHTHOUSE on FRUIT) -> next sea tint (gold, crimson, violet night).

## How it is built
- `index.html` (HUD in DOM: plate, boss bar, AUTO, 2x, SIZE, coins, HP bar left of the cards, four cards), `fight.js` (everything; numbers in `KN` and `SK` at the top), `run.js` (the gate).
- Live fight: my own 512x288 world (backdrop, our deck, their ship as pre-made images; figures via the dojo engine's cached sprite `DJ.fig`), shown through a camera at 2.5 / 3 / 4 screen px per art px.
- Cards: the dojo engine plays the swarm clip full screen on its own canvas over the live one, then hands back. Damage lands when the clip returns.
- Boss: the m2 boss's own layer functions (back/deck/front/fx) are drawn into a 320x180 transparent canvas and composited onto our deck; I drive its time: entrance, an idle loop while it is fought, TELL (slowed to about 1.1 s) -> TRICK (the hero takes 300), and BREAK on death. HP is mine, not the m2 script's.
- Two-way fight (addendum): enemy HP bars over heads, hero bar over his head and big left of the cards, boss named bar under the plate. Front two enemies wind up (crouch + flashing red "!", 0.55 s) and hit for 35-55. Fodder 16 HP (1-2 hits), normal 34 (3-4), heavy 56, elite 100. Hero heals 12% per sunk ship. SECOND WIND at 15% is built but never fired in a run (lowest was never near).
- Finishers: an enemy at 35% or less shows a flashing bar and FINISH; a card on him (or a card whose damage kills) plays the FULL clip, he dies, coins x3. Otherwise only the clip's HIT PART plays and he survives hurt; others on deck take splash.

## Hero size (55 art px tall)
SIZE 1 = 19% of screen height, SIZE 2 (default) = 23%, SIZE 3 = 31%. During a card clip the hero is 40% (the clip stage drawn as made): every card is a punch-in.

## Numbers, final 150 s run (game seconds, from run.json; 1280x720 / 844x390)
- Page errors / console errors / failed requests: 0 / 0 / 0 at both sizes. Ready (fight drawing with figures) 0.7 s / 2.1 s after navigation (the backdrop is painted at DOMContentLoaded, before people.js is ready; 2.1 s was with other builders' browsers loading the machine).
- First kill 1.40 / 1.35 s. First card 4.58 / 4.03 s. First boss in 39.3 / 38.2 s, dead 62.7 / 59.4 s (target was 45-60: late). Second boss dead 119.5 / 129.1 s.
- Kills 42 / 43 = 2.8 / 2.9 per 10 s. Longest gap with no kill 15.9 / 16.2 s (the 2nd boss fight + reward); others 12.7 s (Sky Tear reward), 11.1 s (boss 1 entrance). Longest gap with no card 14.2 / 14.0 s (the reward stretch: cards do not charge while rewardBusy).
- Cards fired: KEEL 5, SMOKE 9, MOON 6, SKYFIRE 5, SNUFF 7, LIGHT 2 (every card at least twice on desktop; LIGHT only once on the phone, it arrived at 137 s).
- Special 68 / 68: swing 20 / 23, grapple 11, sink 11, finisher 22 / 19, bigship 2, sea change 2. Hurts 15 (1430 HP taken in total).
- Sizes used: 1 at 40 s, 3 at 80 s, 2 at 120 s, plus sizes.png. An earlier run (before the escort fix) had boss 1 dead at 47.8 s but a 25.5 s no-kill gap.

## Which swarm clips split into HIT + KILL (wanted list)
Split method for all: the hit part = the clip played to the end of its FIRST hit-stop + 320 ms, then cut back to the deck (no hand-made split).
- Read acceptably as a hit part: KEEL BREAKER S (the slam lands, cut before the plank catapult), SMOKE FAN S (smoke + first shot), LANTERN SNUFF S (the dark cut, cut before the line opens), ROLLING DECK S, LIGHTHOUSE S.
- Weak as a hit part: MOONWELL S (the first hit stop is the stab into the puddle; the cut comes before the moon crescent, so the "hit" shows almost nothing).
- SKYFIRE SALUTE: short form used as the hit, FULL form (with its cut-in) only as the finisher.
- In every clip the foe is the clip's own enemy, not the boarder who was on deck; the cut back shows my boarder hurt or dead. Not seen by a stranger yet.
- m6 SKY TEAR is played whole as the reward; its own text says "MYTHICAL! DAWNSPLITTER" and shows its own coin counter, which does not match the skill that lands (LANTERN SNUFF).

## WHAT WORKS
- The wave end is a picture, not a number: hooks snap, the ship tilts and goes down, the next one slides in 0.55 s later; 11 sinks in 150 s, a ship every 8-13 s.
- Boarders arrive along a visible path (rope swing from the yard, or a jump over the gap): every enemy has an entrance, and a waiting enemy stands on their rail where you can see who is next.
- The boss on the bigger ship reads as the climax of the same idea; The Hoard composited on our deck looks native (boss.png).
- Thrown-overboard deaths with a splash in the gap are clear and cheap.
- Finishers happen naturally in AUTO (22 in 150 s) because basic hits bring enemies into the FINISH band before a card fills.

## WHAT DOES NOT
- Pace 2.8 kills per 10 s, under the "one every 2 s" target: each ship's arrival + sink costs about 2 s with nothing to kill, and clips stop the deck.
- Boss 1 dies late (about 60 s) since escorts and a 2 s TELL/TRICK were added; the reward (Sky Tear 6 s + the card flight) adds 7 s with no kill and no card.
- Every card cuts to another world (night deck, gold deck, recruit in a white vest) at 40% hero size: the boarding scene and the enemies vanish for 1-4 s. Against the idea of "being on the deck".
- Enemies hit back rarely (15 hits in 150 s): they die before their second swing. The hero was never in danger; SECOND WIND never fired.
- The first card (4.0-4.6 s) is a finisher only by luck; in this run it hit a fresh fodder, so the 5-second hook is weaker than scripted.
- Their ship is a plain dark hull; the sinking ship hides behind a flat sea band.

## What I would carry into the next generation
1. Ships as waves and sinking as the wave's end beat (a clear, countable goal on the screen itself).
2. The visible queue on the enemy rail and the rope-swing entrance.
3. Bosses arriving on a bigger ship, composited into the same scene (m2 layers work in any scene).
4. Make card skills play IN the deck scene (draw the clip's effects over the live world) instead of cutting away; until then, cut clips at the first hit for all non-finishers.
5. Overlap the next ship with the sink (boarders already swinging while the wreck goes down) to remove the 2 s dead time.

## Hard to port to Roblox
Ship tilt while sinking = one rotated ImageLabel (smoothed in Roblox); rope and hook lines drawn per pixel (use stretched 1 px labels); the m2 boss painter is per pixel (pre-made part sprites needed); hit tint per sprite frame (pre-made copies); clips as in the dojo notes.

## Not checked
Sound (none). A real phone (844x390 viewport at DPR 1 only). MANUAL mode and real taps on the cards (only AUTO was run; CORE2.tap exists but was not exercised). Fresh judges. The third boss (Old Beacon) in a run (it arrives about 160 s). Seat notebook not updated (told to touch only this folder).
