# b14 THE OMENS v2: learnings for the next army
Soldier b14, 2026-12-16 18:40 UTC. Times are ms in film.mp4; sizes are art px (x4 on screen unless noted).

## What I tried (3 filmed versions + the final)
1. **v1 (20.9 s).** All three omen shots, with a deck consequence for each, a crew shot only after MYTHICAL and CALAMITY, and tier holds of 2.2 s.
   - SKY and DEEP worked on the first film. The eyes (48x20) read but felt small next to the back.
   - The panic in EMPTY was weak: the fish were already moving at the cut, with no calm before.
   - The holds after LEGENDARY and MYTHICAL were dead (2.2 s of a still chest).
   - The LEGENDARY consequence was barely visible: the tint went to .18 and the fish shadows were 2 px tall.
2. **v2 (19.2 s).**
   - The holds were cut to about 1.2 s, and a gold crew shot was added after the sky.
   - The eyes went to 60x24, and the pupils now LOOK AT THE SHOAL first, then SNAP to us.
   - A broken rim of surface light was added on the back (barely visible; it helps a little).
   - A 236 px giant now passes the lens, and the last fish went to 54x27.
   - Result: the snap at 8.4 s became the best beat of the piece. The panic still had no "before".
3. **v3.**
   - The panic got a before: calm milling for 240 ms (the fullest frame of the film), a dead stop for 80 ms, then the bolt, accelerating, with growing streaks. Only then do the giants pass the lens.
   - The sky's giant moved to the END of the shot so that the cut happens while it covers the sun, and the deck shot opens with its shadow still moving the same way. This was meant as a match-cut.
4. **final.**
   - The fish lands at 340 ms instead of 520.
   - The heave doubled: -5 art px = 20 screen px.
   - The exhale variants keep the word and the props, so a stop path does not lose things.

## What WORKED and why
- **The eye snap (8.3-8.5 s).** First the eyes watch the shoal (the pupils sit 12 px to the right). Then the pupils jump to centre, widen for 1 frame and narrow, the iris flares for 100 ms, and the shoal flinches outward. A monster LOOKING AT YOU is the payoff, more than its size. It costs one variable (`look`).
- **Fear before the monster, kept from a12.** The shoal is already a tight ball when we cut in. For 200 ms the viewer asks "afraid of what?", and then the back answers from below.
- **Size by never seeing the edges.** The back is 400 art px wide in a 320 px frame. It rises to fill 2/3 of the height, and its outline never closes.
- **Silhouettes against the sun.** Black flying fish with a 1 px pale-gold rim over a 104 px cream disc read at any size, even in the 240 px thumbnails of watch.png. Four depth layers (22 / 38 / 64 / 116 px long) give the sky real depth for free.
- **Full, then stop, then empty (v3).** The calm full sea for 240 ms is what makes the emptiness read as "everything fled" instead of "the video froze" (a12's grey screen problem).
- **One frozen fish with rime.** It stops mid-stroke with its bubble hanging; then 2 single crystals; then a foam rim. It turns "empty" into "something froze the sea", a true promise of CALAMITY's frozen world.
- **The crew seen from the water.** It is one new camera reused three times (wonder / terror / grey stillness), and the rhyme makes the three tiers comparable at a glance (watch.png rows 3, 6, 8).
- **Hard light steps everywhere** (gold onto the deck in 3 steps; red, half, grey under water; the deck's colour in 2 steps). As a07/a12 found, a fade does not read in a still and a step does.
- **The honesty check was trivial** because the strain is one function and the stop variants branch only at the resolve time: 45/45, 210/210 and 378/378 frames md5-identical.

## What FAILED or is weak (honestly)
- **The LEGENDARY deck consequence (3.3-4.15 s) is the weakest beat.**
  - The flopping fish is 26x14 (a12's sprite) next to a 65 px chest: it reads as a prop, not an event.
  - The warm tint on dusk colours looks brownish, not golden.
  - The "match-cut" giant does not cover the whole lens (116 px in a 320 px frame), so the cut reads as a plain cut.
- **The back is still a black hill until the eyes open** (7.0-8.0 s). It has no arms, no texture you can see at desk size, and the rim is too faint. A few arm tips curling at the sides, or suckers catching the surface light, would make it a creature a second earlier.
- **The eye flare frame is pale pink (#ffd0dc)**, close to white for 3 frames. It is within the rules but it is the brightest thing in the film.
- **The busts are front-facing.** The crew look at the CAMERA, not down at the water. "Looking over the rail" needs a looking-down pose (eyes down, the head tilted forward) that does not exist yet.
- **motionlint: 27% still.** That counts the EPIC hold (0-800), the LEGENDARY hold (5.2-6.3), the empty sea (13.9-14.6, deliberate), the black (deliberate) and the CALAMITY stub. The holds are where the tier set pieces of other soldiers will go.
- **The CALAMITY stub** (a full teal impact frame, a navy tint) is crude. It is not my job and not worth judging.

## Surprises
- Making the eyes LOOK somewhere before looking at us mattered more than making them bigger: v1 to v2 grew them 25%, but the snap is what people will remember.
- The sun shot reads so strongly that the fish need almost no art: a polygon silhouette from PIL with a rim pass was enough.
- The md5 comparison is a 30-line script (`seek` + screenshot + hash) and runs in about 1 minute. Every piece with an outcome should run it.

## 3 things the next army should try
1. **Give the back arm tips and texture.** Two arm tips curl in at the frame edges as it rises (300 ms before the eyes), and suckers catch the surface light. Keep the eyes as the payoff, and keep the exit (the eyes close, it sinks).
2. **A real match-cut out of each omen:** the sky's giant fish covers the WHOLE lens (a 400+ px wide silhouette for 2 frames) and the deck shot opens out of its black; the eyes close into a line, and the line becomes the deck's horizon; the frozen fish's rime becomes the frozen rain.
3. **New busts: the crew LOOKING DOWN over the rail** (heads forward, eyes down, hair falling), plus one beat where the captain points. A reaction that has a direction connects the omen to the ship.

## 3 things the next army should never do
1. **Never play an omen in front of a step that does not come**, and never let the strain differ by outcome. Branch only at the resolve time and prove it with the md5 script.
2. **Never cut into an emptiness without showing the fullness first** (240 ms of calm, full water). Otherwise the empty frame reads as a stalled video.
3. **Never let the big creature idle or show its whole outline.** It enters, looks, closes its eyes and sinks, all in 2.1 s, and its edges never fit in the frame.

## Numbers worth reusing
- The shots are STAGE.shot(4) (320x180); the crew shot is STAGE.shot(3) (427x240). The deck is a 1:1 crop of the deck art at offset (-120, -110), with the chest's bottom centre at (160, 172).
- Sun centre (176, 84), r 52, horizon y 132; halo discs r 76/66/58 (dithered/plain), core #fff0b8.
- Sky fish: 16 far (22 px, start 120 + 40i ms, 0.9-1.2 s), 10 mid (38 px, 330 + 62i), 4 near (64 px, 620 + 120i), the giant (116 px, 1520 ms, 420 ms). Wings cycle every 55 ms and glide from k = .30 to .68.
- Deep: the back rises 128 px over 200-1000 ms (cubic in-out). Eyes: openness .1 / .45 / .8 / 1 at 1000 / 1060 / 1130 / 1200 ms. They look at the shoal until 1380, snap and flare 1380-1480, then the pupil half-width goes 4 -> 2 -> 1. They close 1860-2000; the back sinks 1850-2100.
- Panic: calm to 240 ms, stop 240-320, then x -= v·1.5·t + 0.0016·t² (t from 320 ms); streaks grow to 60 px. The giants run at 1.2-2.0 px/ms. The light steps at 840 and 920 ms; the last fish freezes at 820; rime appears at 1250; the teal pixel shows from 1500.
- Heave: dy = -1, -3, -5, -5, -3, 0, 2, 3, 1, 0 art px every 80 ms. The CALAMITY sink is 0-4 px in 70 ms steps after the rain stops.
