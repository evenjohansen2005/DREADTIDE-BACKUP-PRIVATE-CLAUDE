# DUNGEON TOY: notes (brief 021, seat toy-maker, 2026-12-14 19:29 UTC)

Open: http://127.0.0.1:8765/fxkit/pages/dungeon/lab/toy/index.html (`?c=1|2|3&pick=A|B|C&pace=P1|P2&seed=n`)
A 256 x 144 pixel world at 5x (1280 x 720), dock band at the bottom (y 129+). It plays itself; taps make it bigger, never required.
`window.TOY = { variant(A|B|C) = boon picker, concept(0|1|2), pace(P1|P2), pick(n), tap(slot 0-3), state(), speed(x), pause(on), words(), targets(), fps(), test:{ floor(n), boon(), end(fill), bossNow(), setBoon(id, lv), scene(xs), fire(skill), advance(ms), freeze(on) } }`
Switch top right: `1 2 3` = concept, `A B C` = boon picker, `P1 P2` = pace. Keys 1-4 tap the skills too.

## Three concepts of the core feel (COMMON 19). Not ranked: each says what it is trying to prove.
| | concept | the tap is | what it tries to prove | its window | its dive between floors | default picker |
|---|---|---|---|---|---|---|
| 1 | THE STAIR: side view, a brawl on sunken floors | a BEAT | that timing on the foe himself (a gold ring closing on him, tap when it lands) makes a lane fight feel played | closing ring, 0.66 s open every 2.3 s | he runs off the edge, the camera drops a whole screen to the next floor | A cards |
| 2 | THE MAELSTROM: look down into the whirlpool, the hero in the eye, foes riding the current round him | AIM | that a moving world (the whole floor turns) gives the tap a "now!" without any timer UI | a gold arc on the ring in front; tap while a foe sweeps through it (about 0.75 s) | the swirl spins up, he tumbles into the eye, the deeper floor opens from the centre | C orbs |
| 3 | THE PLUNGE: free fall down a water shaft, foes rise to meet you | a CATCH | that falling (speed lines, walls rushing up) is the "deeper" feeling itself | a gold band at his level; tap while a foe crosses it (about 1 s) | the ledge drops away, the next floor's water wipes up from below; floor 3 lands on the abyss floor with the boss | B chests |
Shared by all three: four skill icons (fruit, style, weapon, ultimate) that fire on a tap and by themselves after 3 s ready (the slow fallback; a small grey bar under the icon shows it coming); a tap inside the window = PERFECT: x3 damage, ink freeze (2 inverted frames), red burst plate under a big number, gold ring, shatter death, +2 drops. Drops pop, glint (epic+ first show their rarity beam), and fly to a growing cloth sack bottom left. Three floors (shallows, wrecks, abyss: darker, stranger, richer: kelp and light rays, ship ribs and jellies, gold heaps and a giant eye that opens in the dark), floor 3 ends with a small boss (Sea King, red outline, red bar, the closing ring on him in every concept). Boons after floors 1 and 2 (pictures + one word): SPLIT (the fireball bursts in two halfway; level 2 three), BURN (the weapon dash leaves a burning trail that ticks; level 2 blue-hot, longer), CHAIN (light hits jump a bolt to the next foe; level 2 two jumps). The next floor fires the changed skill at once (showcase). End: the floor spirals away, he bursts out of the whirlpool onto the deck, the sack lands, wobbles, bursts, every item kind slams into a tally, the rarest last (its colour climbs blue > purple > gold > pink and STOPS at the true tier, held only for epic+), then the total.

## Numbers (strip.js, 2026-12-14 19:20-19:29 UTC)
- Page errors: **0** in every run (played, hands-off, boons, changed, end). PEOPLE errors: 0.
- FPS (rAF in headless Chromium, 1280 x 720): **59.8-60** average in every concept (lowest 4 s sample 59.8).
- Real mouse clicks (page.mouse.click on the canvas): played runs 14 / 12 / 33 clicks (concepts 1 / 2 / 3), all seen by the page; plus one real hover + click per picker strip.
- Words on screen in play: max **3** (the three boon plates during a pick); none during fighting. Dev switch outside play: 1 2 3 A B C P1 P2, DIVE at the end.
- Seconds per floor, hands-off P1: 21.2 / 21.1 / 16.4 (1), 19.2 / 20.8 / 16.4 (2), 20.9 / 21.0 / 16.7 (3); whole run 91-93 s. P2: 11.6-13.3 s per floor, 67-70 s run. Played P1: 22.1 / 20.6 / 19.2, 20.8 / 20.4 / 14.0, 23.1 / 23.4 / 17.0.
- Hit size, played runs: tapped PERFECT averages **295 / 328 / 373** damage, digits 100 screen px tall on a red burst plate; untapped auto skill hits **90 / 84 / 140**, digits 25-75 px tall (average about 60); so a well-timed tap is 3.3-3.9x the auto hit. Perfect taps: 5 of 12 (1), 6 of 10 (2), 15 of 31 (3).
- Drops kept vs dropped: played 74 = 74, 69 = 69, 89 = 89; hands-off 69 = 69, 59 = 59, 61 = 61; P2 42 = 42, 34 = 34, 37 = 37; end strip 57 = 57. Every drop is counted on arrival; anything still in the air is flushed into the sack before the tally.
- Hands-off: every concept finishes at P1 and P2 with zero input (2 auto boon picks each).

## Weakest first
1. **Bodies overlap in the fight (concept 1 worst).** The hero stops 34 px from a foe; with 45-60 px wide sprites he still stands inside the foe for most light hits, and the back foe overlaps the front one. Reads as a scrum in stills (run_1.png 5-20 s). Needs a reach per foe from its sprite width, and the back slot further away.
2. **Concept 3's window is too generous.** 15 of 31 taps were perfect and only 1 auto hit landed: the band holds a foe for about a second and the robot rarely missed. It proves "tapping matters" but makes the perfect common; the band (KN.band) or the hover time should shrink.
3. **The end tally is small for a finale.** The slots are 30 x 40 art px in a row at the top; the rare reveal is a beam + rays + the item at 6x for half a second, then it settles. It reads, but it is not the "takes over the screen" moment the ladder wants for a mythical; no sound in the filmed strips (sounds play live at volume 0.3 or less).
4. **Picker B (chests) is the busiest frame:** chests, pictures, beams and three plates at once, and the hero walks over the chest he kicks. Picker C's orbs are good in motion but the back orb hides behind the hero for a moment. Picker A is the cleanest still.
5. **Numbers pile up at the top on perfects** (a 4-size number on a red burst plus the next hit's number), and the ultimate's three small numbers still touch the big one.
6. **Floor 3 is dark.** Lifted once; still the darkest third of every strip (it is meant to be the abyss; the gold heaps and the eye carry it).
7. **Concept 2's back-of-ring foes stand high** (their heads near the top edge) and the hero leaps far across the pool to hit them.
8. The dive of concept 2 (hero turns into a cyan ghost while tumbling into the eye) is the weakest of the three dives in stills.

## Hard to port to Roblox (COMMON 12)
- The whirlpool is drawn per pixel every frame (concept 2 floors, the deck whirlpool, the intro and outro wipes). Port: a pre-rendered spiral sprite sheet (or one spiral image rotated, plus a darker copy per floor).
- Elliptical clip wipes (concept 2 dive, the intro arrival) and the rectangle clip of concept 3's dive: masks. Port: an iris made of image frames, or a full-screen frame sequence.
- Runtime tints of sprites: white/ink hit flashes, the burn tint, the dark tint for back-of-ring foes, the dithered "ghost" after-images, the red/gold outlines. Each needs pre-made copies of the frames used (keep them to the few planned frames).
- The ink freeze (2 inverted frames) needs ink silhouettes of every pose that can be on screen.
- The shatter turns a sprite into hundreds of 2x2 blocks: far over the ~10 animated figures; port as a pre-made shatter sheet per foe.
- Flame trails, bolts and ring/spark effects are many small rects: port as tiled flame frames, three pre-drawn bolt frames stretched and rotated, ring sprites scaled by whole numbers.
- Easy: icons, sack (a few sizes), cards, chests, orbs, plates, digits, the depth gauge, floor backgrounds as layered images that scroll.

## Not checked
- Sound by ear (the files play at volume <= 0.3 through `sfx()`; the strips were filmed muted). Nothing louder than the existing files.
- A human playing it; the robot clicked whenever the window was open, which is better timing than a player.
- Phones or other screen sizes; only 1280 x 720 in headless Chromium (software rendering).
- Long sessions (several runs in a row); `restart()` after 9 s on the deck was seen once.
- The P2 played run (P2 only hands-off).
- Mythical reveal filmed only inside a played run (run_3.png end), not in end.png (legendary).

## How to repeat
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &)
cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/dungeon/lab/toy/strip.js            # all: about 10 minutes
# or parts: ... strip.js run | hands | boons | changed | end
```
Writes strips/run_1.png, run_2.png, run_3.png (a frame every 5 s of a played run per concept) and run.png (the three stacked), boons_A.png / boons_B.png / boons_C.png, changed.png, end.png, numbers.json. Every number above is a knob in `KN` at the top of toy.js.
