# DAILY page "THE DAWN COVE": notes (2026-12-14 09:10 UTC)

Open: http://127.0.0.1:8765/fxkit/pages/daily/index.html   (server root docs/redesign/v3). Address switches: ?day=1..7 ?streak=n ?total=n ?claimed=1
?missed=1|2 ?grade=0..4 ?near=0|1 ?mystery=0..3 ?seed=n ?mute=1 ?auto=ms. Examples: `?day=7` the whale, `?day=2&total=29` the island,
`?day=4&missed=1` the turtle kept your place, `?day=5&missed=2` welcome back, `?day=6&grade=4` cannon + legendary.

## What was built
- `daily.js` (one file, no dependencies, 103 KB): `window.PAGE_DAILY = { open(host, api), close(), test }`. One 320 x 180 canvas shown at 4x (every
  picture and every particle is on the 4 px grid, one pixel size), a second canvas over the HUD for bars, flying rewards and water over the frame, and
  a few DOM words in Jersey 25.
- The place: dawn sky in flat bands, a sun that stands higher each day of the week, drifting clouds, the far island, sea with moving glints and the
  sun's road, six rocks with lanterns + the island's lantern, the dotted route, the courier turtle, the tide line that breathes, beach, a crab, two
  gulls, a palm in front that sways. Pointer parallax in whole art pixels on five layers.
- Six things the tide brings (bottle, barrel, clam, crate, sea chest, cannon), each with closed / opening / open frames and its own opening effect
  (cork pops, staves burst, bubbles and a pearl, the lid flies, the padlock drops, the cannon fires). It arrives on a wave when the page opens,
  rattles and leaks light while it waits, and opens itself after 9 s (KNOB.autoOpenMs).
- The claim show: wind-up, open, a light column that climbs the rarity colours step by step, a near miss 40% of the time (the light strains toward the
  next colour and falls back), the result slammed in that colour, the lit lanterns turn that colour, the ladder extras, rewards fly to the counters.
- The decision: three shells (Beli / rolls / the dark one). The other two open afterwards ("IT HELD 5 PEARLS"). Takes itself after 6 s (the plain Beli).
- The journey: the turtle swims to the next rock, the lantern flares, the sign says DAY n DONE, tomorrow's thing surfaces offshore as a silhouette
  with a tag ("TOMORROW  THE CANNON · 6 ROLLS", "DAY 7: SOMETHING BIG", "THE ISLAND WAKES"), a NEXT TIDE timer.
- Day 7: the whale (13 poses drawn pixel by pixel from one design, so it turns through the breach). Day 30: the island rises, dives, and the giant's
  face comes up in the bay. Both skippable (any tap during a show runs it at 4x).
- Missed day, kindly: once = lanterns burn low, the turtle sleeps on its rock, "YOU WERE AWAY. THE TURTLE KEPT YOUR PLACE. NOTHING IS LOST.", the
  lanterns re-light in a chain at the claim. Twice = lanterns out (smoke), a new route from day 1, the first haul is at least UNCOMMON, and the
  road to 30 (total) is not reset.
- Today's five challenges = five shells on a driftwood log (dull = not done, bright and hopping = tap to claim, open = taken); a tap on an undone
  one shows the task and GO (api.go(page)). Playtime = an hourglass (tap to claim a reached tier, else it says when the next one is).
- A surprise nobody announced: the crab has a coin once a day.
- The result is decided and PAID at the tap; the show only tells it. close() mid-show loses nothing (an untaken shell pays its plain Beli).

## Test hooks (PAGE_DAILY.test)
state(), set({ day, streak, total, claimed, missed, playMin, tasksDone }) = jump to any day and any streak, force({ grade, near, mystery, seed, mute }),
skipDays(n) (time passes, same path as a player waiting), claim(), pick(i), freeze(on), speed(n), seek(ms) (async: steps game time for film strips),
rects() (centres of everything tappable, for real clicks), look({ sky, flame }) (the variation sheets), art(), KNOB.

## Checks and how to repeat them
`node check.js` (last output in lab/check_last.txt): 3 fresh loads played with real clicks; all 7 days + day 30 twice + both missed kinds + streak 23;
64 ordered pairs of tappable things (each then played to the end); auto-open and auto-pick; close mid-show and reopen; next day / kept / restart by
skipping days; a 240-action random-click fuzz with day skips and close/open; measures. Result: fails [] errors [].
Measured: chrome at rest 6.2% (ready), 8.4% (claimed), 11.7% (with the "kept" sentence up); smallest text 24 px (most 26 to 44); no text on text at
rest or at the shells; tap to first coin in the counter 1.5 s (common), 2.6 s (rare with a near miss), 2.9 s (legendary); the whole loop 8 to 9.5 s
with an instant shell pick (day 7 about 14 s, day 30 about 24 s of game time, both skippable); 1920 x 1080 = scale 1.5 = 6 screen px per art pixel.
`node lab/sheet.js` remakes final.png and sheet.png; `node lab/variants.js` the sky and lantern sheets; lab/sprites.html?only=cont|whale|small the
enlarged close-ups (lab/closeup_*.png).
Variation picks: SKY A (indigo to peach) of four: B's cream band washes out the sun, C reads pink like Mythical, D loses the palm. LANTERN A
(sea-glass aqua) of four: cream vanishes on the sun's road, pale blue is Rare, coral is Mythical. Redrawn after close-ups: the whale (first take was a
pencil with two balls), the rocks (tombstones), the clam (a brain), the island's head, the shells.

## INVENTED (the real game has none of this; list for the server work)
The haul's rarity and its Beli multiplier (x1 to x5) and gems for Epic / Legendary; the near miss; the three shells and the dark shell's table
(5 pearls / 3 gems / 5 rolls / x10 Beli); the 30-day ladder (`total`, never reset), its legendary haul, 30 gems and the title "ISLAND FRIEND";
day 7 at least Rare; the welcome-back minimum; the crab's coin; week flags on the island. Pass XP of the real claim is NOT shown. "Rolls" is shown as
one number (the real game has four kinds; all four get the same amount). beliBase stands in for "best job's pay". All in KNOB.

## Blunt: what is still weak
1. NOT JUDGED AS MOTION by anyone but me through film strips; sound was never heard (files are wired, names logged); no phone, no real GPU.
2. No separate critic played it; I judged my own work.
3. Variations are thinner than the method asks: four skies, four lantern lights, and redraws; the six containers and the HUD plates got ONE design each.
4. The shell choice is a guess, not a skill. It is a decision, but a light one.
5. The near miss flashes the next rarity's colour for a result that is lower: DOPAMINE law 3 says a rarity cue must never be faked. It was asked for;
   the owner should decide. KNOB.nearMiss = 0 turns it off.
6. Day 30, first half: the far island on its shell with the small head reads like a snake for a second. The giant's face reads a bit like a frog.
7. The open barrel frame and "tomorrow's" dark silhouette are the weakest drawings; the beach is still plain on the left.
8. Challenges and playtime are thin: no reveal show, no "CLAIM ALL" chain, the hourglass does not explain itself until tapped.
9. A legendary and an Epic both darken the sky; the ladder's top two steps look alike for half a second.
10. The page sits in a 16:9 stage; nothing was done for narrow phones. Jersey 25 comes from Google Fonts (one neutral web request).

## Roblox notes
- Sprites: every drawing is a small canvas; export as sheets (containers 3 frames, flame 3, turtle 3, crab 2, gull 2, whale 13 poses, giant 9 states).
- The whale and the giant are computed per pixel here; in Roblox they are just those pre-rendered frames.
- Sea glints and the sun's road: a few tiling ImageLabels scrolled at different speeds (not hundreds of 1 px Frames). The breathing tide line is drawn
  per column here; in Roblox use a wavy foam strip (2 or 3 frames) moved up and down over a sand Frame: the wobble will be simpler.
- Night: ImageColor3 on the sky, sea and sand images in four steps (it multiplies, which is what is needed). Sea lights: a 4-frame sprite.
- Light column: a Frame + two inner Frames, colour and width stepped. Flash: one Frame, transparency in three steps. Bars: two Frames; the HUD slides out.
- Slow motion and hit-stop: the page has ONE clock (step(dt)); in Roblox every motion reads the same clock value. No TweenService for the shows.
- Gold rain uses up to 80 coin images and the whale splash 110 particles: pool about 120 ImageLabels in the overlay ScreenGui, or cut the counts.
- Nothing uses blur, masks or blend modes. Flat alpha is used only for the flash and the dimmed unpicked shells.
