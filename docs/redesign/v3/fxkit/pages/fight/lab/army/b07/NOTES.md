# b07 THE BREAK v2: SWALLOW (army round 2)
Soldier b07, Opus 5.5. Written 2026-12-16 18:40 UTC. Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b07/index.html (17.0 s, loops). `?outcome=myth` plays the same film with MYTHICAL staying (the honesty check).

## The idea in one line
The chest eats the MYTHICAL world through its lock gem. Black, with a heartbeat. The first teal pixel lights where the gem died. The maelstrom comes back OUT along the exact paths the world went in, then one continuous fall takes us through the eye. Below it is a new place, the abyss: the maelstrom's funnel hangs from the surface and lowers the CALAMITY chest down its own light onto the sea floor.

## One screen point, one pixel size
- ONE POINT: lock gem = keyhole = last red pixel = first teal pixel = the maelstrom's eye = the landed CALAMITY chest's gem. All of them sit at art (160, 92), which is screen (640, 368).
- ONE PIXEL SIZE FOR THE WHOLE FILM: every shot is drawn into `STAGE.shot(4)` (320x180) and presented once at 4x. Nothing is ever scaled. The fall is a true zoom because the maelstrom is computed per pixel, so the pixel size cannot change.

## Timeline (ms; TL in piece.js)
| ms | beat |
|---|---|
| 0-2200 | MYTHICAL at its peak (a stand-in; b03/b05 own MYTHICAL). The kraken's red eye stares from the sea wall right behind the chest. The red moon is top-right, the green LUCK x311,040 counter burns top-left, MYTHICAL is written on the deck, rays pulse 5/s, rain falls, and lightning hits at 520 and 1520 (the counter pops on each strike). The chest is r2d rung 6: 80x68 art px = 320x272 screen px. |
| 2200 | **THE RESOLVE.** The pulse stops dead and the world FREEZES (a01): the rain hangs, the rays die over 200 ms. Before this frame both outcomes are pixel-identical. |
| 2560-2760 | The kraken SHUTS its eye (frames 5, 1, 0). This is its exit (182: "why is the tentacle there at all times"). |
| 2500-3700 | THE PULL. The hanging drops are sucked into the keyhole, nearest first. The world's tiles lean in and crack along the pixel grid. A red cross grows on the lock gem. |
| 2800-3250 | The counter is eaten digit by digit, last digit first; the chest gulps (a 2 px squash) on each one. The number never changes. |
| 3150-3700 | The word MYTHICAL is eaten letter by letter: CALAMITY eats MYTHICAL's symbol (ROUND2 lesson 5). |
| 3250-5150 | **THE SWALLOW** (a04's engine): 3,600 tiles of 4 art px, nearest first, each on an inward spiral (1.9 rad turn). The two spiral arms peak at 4400-4800. |
| 4700-5220 | The moon is the last big piece of the old world. It is pulled in whole, shrinking, and goes in through the lock over the chest. The chest gulps (3 px). |
| 5150-5600 | The chest, alone in the void, eats itself in 2 px tiles. |
| 5600-5950 | The gem is the LAST red light: 3 px, then 1 px, then out. |
| 5950-7200 | **BLACK, 1.25 s.** One sign of life: a heartbeat. Two navy rings (lub at 6400, dub at 6580) pulse out from the point. They are navy, not teal, so the pixel is still the first teal of the film. |
| 7200-7550 | **The first teal pixel**, exactly where the gem died (a03). It beats on the same rhythm: 1 px, 3 px, 1 px, 3 px. |
| 7550-9150 | **THE EXHALE: the same paths, backwards.** Every maelstrom tile flies out along the exact path its world tile took in, time-reversed (last in, first out, at 0.72x the time). Each tile in flight carries a teal or foam spark. The S-shaped arms of the swallow come back as their teal mirror (7700-8000). |
| 9150-9700 | Overhead hold: our ship is a speck (native 32 px sprite) on the rim. |
| 9700-11700 | **THE FALL: ONE continuous camera move.** z = exp(ln27 * (0.35k + 0.65k^2)). The maelstrom is a log spiral computed per pixel from log r and the angle, so the zoom has no steps and no cuts. Foam flecks stream outward as radial streaks whose length follows the fall speed. The ship is carried outward off the frame. The eye grows until its rim passes the lens. Inside, the eye is a dim spiral THROAT, not a black hole, so there is never a second black. |
| 11700 | The only cut after the black: from the throat to the arrival. |
| 11700-12450 | **THE ARRIVAL (my own): the abyss under the maelstrom.** The camera tilts down 120 px (whole px) along the hanging funnel to its tip. A teal light shaft pours from the tip onto a sand dune on the sea floor. A sunken giant anchor stands in the far dark (a World Anchor clue), kelp sways, and four surface beams sway. |
| 12350-12600 | The CALAMITY chest (r2d rung 7) drops down the shaft, delivered by the maelstrom. |
| 12600 | **LANDING:** a 2-frame two-tone (navy/teal) impact, a 360 ms shake, a foam ring and spray. The gem lands on THE point. The chest is 80x71 art px = **320x284 screen px**. |
| 12950-13800 | CALAMITY rises out of the deep: every letter pixel is a bubble streaming UP from below the frame, left to right. Then a 2-frame navy dim and a back-ease drop. Foam current lines run inside the letters (pattern above colour). |
| 14100-14800 | The counter comes back OUT of the gem, teal, the same real x311,040, then pops. |
| 14800-17000 | Hold. The funnel spins, the shaft breathes in two hard steps, the chest floats 1 px in the current and breathes bubbles from its seams, glints wander over it, kelp sways, bubbles rise. |

## His words it serves
- "I want like perhaps a black screen, with some CRAZY cinematic when it goes from like mythical and calamity" (182). The black is CAUSED (the chest eats the world) and bracketed by two mirrored spirals. It is 1.25 s and has a heartbeat.
- "i dont get why the kraken tentacle is there at all times" (182). The kraken's eye is the witness, shuts on screen, and is swallowed. CALAMITY's guest is the sea.
- "the chest look tiny" (164). 272 px tall at MYTHICAL, 284 px at CALAMITY.
- "INSANELY fast I cant even process" (169). Every beat is held at least 350 ms. The swallow is 1.9 s and the fall 2.0 s.
- "the red molten calamity thing ... why is that on the sea?" (161). CALAMITY here is made only of the sea: navy, teal, foam, the deep.
- "Every higher tier is a NEW KIND of event" (182). The camera leaves the deck and the sky and goes DOWN. The abyss is CALAMITY's own place (ROUND2 lesson 6).

## What I took from round 1 (credited)
- a04: the swallow engine (tile release ∝ sqrt(distance), polar spiral paths, the lean before release, the counter eaten digit by digit, the chest eating itself, hard-pixel `bakeText`, the two-tone bake). The code is adapted from a04/piece.js.
- a03: the gem -> pixel link (the first teal pixel where the gem died); letters fed from below.
- a01: the freeze at the resolve; the guest's on-screen exit (eye frames 5-1-0).
- Shared art used: blood_sky, blood_wall (frame 2), kraken_eye, maelstrom_ship, deck-deck/us, r2d rungs 6/7. The maelstrom, the throat, the funnel, the abyss, the moon and the heartbeat are my own (procedural). I did NOT use art B's maelstrom (round 1's warning: it pulled every break to the same ending).

## What I changed vs the brief, and why
- "The maelstrom spirals back OUT along the same path": I made it LITERAL. Each tile's exhale path is its own swallow path run backwards (`xs = exA + (drainB - end) * 0.72`). a04 used a different, centre-first order. Exact reversal makes the swallow's S-arms come back as their teal twin, which is the clearest mirror I could find.
- "ONE continuous camera move": instead of zooming art (which breaks the pixel rule) or cutting between art stages (round 1's slide steps), the maelstrom is a function of (log r - log z, angle). A log spiral is self-similar, so the zoom is infinite and seamless at one pixel size. The scale cues are the growing eye, the receding outer edge, the streaking flecks and the ship leaving.
- Not ending on the chest-in-a-hole: the eye is a throat we pass through. The arrival is a SIDE view in the abyss with the funnel hanging ABOVE the chest. No hole, no top-down whirlpool behind the chest.
- The moon gets its own exit (eaten last, whole), following a04's "let the swallow eat more story".
