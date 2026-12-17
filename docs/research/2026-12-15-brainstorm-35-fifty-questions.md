# Fifty questions to myself (owner entry 105), and the plan that waits for EXECUTE

Written 2026-12-15 after his first verdict on THE SLICE (round 3): too close, too big, boss ugly and choppy, no ROLL here,
no phone, more hit/death variation, smoother, more feedback (heal, dodge). Short lessons: `docs/LESSONS.md`.

## A. What I just made
1. Why were enemies too close after he said it twice? I asked for "1.5 body widths" while also asking for the biggest captain (38%). Big figures and distance cannot both fit in 1280 px. I chose size because 36 judges said "tiny". His eye says distance. His eye wins.
2. Were the judges wrong? No: they saw a thin strip under an empty sky. The fix was to crop the sky and enrich the background, not to blow up the figures.
3. What size then? His reference: fighters 17-20% of screen height (about 125-145 px at 720). Ours was 275 px. Roughly half.
4. Where do the groups stand? Ours: left 15-38% of the width. Enemies: 62-88%. About 300 px of empty deck between the front men.
5. Why did the boss look ugly? He is one swarm sprite drawn 1.8x with colour tints for stages. Scaling a small sprite makes fat pixels next to thin ones.
6. Why choppy? (a) The world is drawn at 432x244 and scaled up, so every move jumps 3-5 screen pixels. (b) Moves have 2-4 poses. (c) No easing: constant speed, hard stops.
7. Can I fix (a) cheaply? Yes: place sprites on the 1280x720 canvas at fractional positions. Art stays crisp, motion gets smooth. This helps every figure at once.
8. Can code-made pixel art give a good boss? Uncertain. Best odds: a boss built of separate parts (head, body, two arms, weapon, coat, legs) moved with easing, drawn at his real size, with a silhouette test before detail. One sample first.
9. Should I reuse the SWARM lane bosses (lighthouse, hoard)? He liked the lighthouse. They are scenery-bosses, good for "things that hit the deck". Use one as the second boss candidate, shown side by side with the new man-boss.
10. Why was ROLL on the fight page? My slice spec wanted "one more thing to want" inside the minute. Wrong place: it copies their SUMMON button without the page behind it. Remove; the boss reward becomes a chest (coins, level).
11. What fills ROLL's corner? Nothing new. The cards get the room. A locked tab in the bottom bar is enough of a promise.
12. Why did I check phone? Habit from earlier pages plus my own brief template. He never asked. Removed from CLAUDE.md, the check scripts' default and every brief.
13. Is there healing or dodging at all? No. Only damage. So nothing good ever happens TO the captain: no green numbers, no "DODGE", no shield flash.
14. Do I have these already built? Yes, in the combat parts nobody has looked at: p1 numbers (22), p4 defence (21: bubble shield, crew takes the hit, shadow step), p10 states, p3 enemy attacks (19), p5 finishers (20), p7 enemy kinds. About 200 small fights. He asked for "tons of variations to pick from" and they exist.
15. Why has he not seen them? I held them for "my own look first". That is the slow habit he keeps naming. Put the hit and death items in the LAB as pick sheets.
16. Are they good enough to show? Unknown; they share the same low-res stepping. Show them rough, say so.
17. What is "dopamine to fry our brain" in concrete terms? Per second: number pops with size by damage, crits in gold with a word, coins flying to the counter, heal ticks in green, DODGE/BLOCK words, combo counter, screen shake by damage, hit-stop on big blows, kill streak, the bar ghost trail. Per 6-10 s: a card payoff. Per boss: stage break, death.
18. What is too much? Overlapping numbers and whole-screen flashes (the white-out). One number per target, flashes local.
19. Are waves too safe a problem now? Yes but second. First looks and motion, then danger numbers.
20. What did the slice get right? Skills play on the live enemies; the frame reads as a page; 0 dead taps; fight starts inside a second; it was built and live in about three hours.

## B. The other game's picture
21. What exactly do I take? Spacing and size; two facing groups in stance; a bar and number over every head; a party-card row with HP bars at the bottom; a banner band for the boss announcement; a warm detailed background; dark outlines.
22. What do I not take? Their drawings, characters and names. We draw our own; the layout and rhythm are what win there, and those are free to learn from.
23. Is our "captain + two tiny crew" weaker than their four equal heroes? Visually yes: their side is a team, ours is one man and two dolls. PROPOSAL for the layout round: crew at the same size as the captain, standing behind him. Counter-argument: three full figures per side need the smaller size anyway (which we now have).
24. Should the bottom cards become crew cards with HP like theirs? Proposal: the four skill cards stay (our game is skills, not heroes), but captain and crew get small portrait plates with HP at the left of the row. One mock, his pick.
25. Background? Ours is a brown deck and a flat sky. Needs depth: far ship, lanterns, sails, sea glints, a second layer moving slowly.

## C. Things from the night and before
26. Why did SWARM: BEST OF work and little else? It was one clear task (make a spectacular kill), many tries, judged, the best kept. Same method now for hit/death reactions and boss.
27. Why did the 12 fight pages not pass? Twelve builders each re-made the whole page; none made one thing well. Variation belongs on one part at a time.
28. What cost the most for the least? Brainstorm files 29-34, judge panels on things he had not seen, and the phone runs.
29. Did the hourly wake-up help? Overnight yes; in the day it only adds noise. Keep it, its prompt already says Opus medium.
30. Where did compaction hurt? I forgot existing pages once and rebuilt. Now: CLAUDE.md rules (always loaded), `LESSONS.md`, `NOW.md`, `OUR-PAGES.md`.
31. How do I force memory? Rules that must survive go into CLAUDE.md itself, because that file is loaded every time without my choosing. Done for phone, helpers, ROLL, wait-for-EXECUTE.
32. What else must be in CLAUDE.md? The stage numbers once he accepts them (size, spacing), so no builder drifts.
33. Do I log too much? The logs are right; my chat messages are too long. Shorter messages, one picture, one link.
34. Do I over-promise? I said "boss animated far above the regulars" before seeing a frame. Never describe quality before he sees it.

## D. Helpers on Opus medium
35. What changes with weaker helpers? They follow numbers well and adjectives badly. Every brief gets pixel sizes, positions, milliseconds, frame counts, and named files.
36. How big may a task be? One part, one round, 30-45 minutes. The boss round failed because it asked for moves, stages, weather, crew and death at once.
37. How many at once? Three at most, each owning different files.
38. Who integrates? One helper owns `slice.js` at a time. Others build parts as separate modules with a tiny API (`REACT.hit(kind, target)`), which the owner of `slice.js` wires in.
39. How do I check motion? A frame strip: 12 frames 50 ms apart of each move, enlarged. Stills hid the choppiness this time.
40. How do I stop self-praise in reports? Report = numbers, file list, "what I could not make right". No adjectives.
41. What do they read first? `docs/LESSONS.md`, the brief, the one or two files named. Not the whole history.
42. What if a helper drifts? One fix round, then I take the part away and re-brief smaller.
43. Should helpers write the art? For reactions and effects yes. For the boss, one sample first, judged by him before more.

## E. Order and risk
44. What does he see first after EXECUTE? The same page with new sizes, distance and smooth movement, no ROLL: one round, about an hour.
45. What runs beside it? The pick sheets for hit and death reactions from the parts (a LAB tile), since no new art is needed.
46. When does the boss come? After the layout is accepted, because his size and reach depend on it. But the one-boss sample can be drawn in parallel as a still plus three moves on a blank deck.
47. Biggest risk? The boss art. If the sample fails twice, the honest options are: a scenery-boss (ship, lighthouse) that needs no body animation, or paid art (only with his yes).
48. Second risk? Smoothness needs the drawing path changed; the skill clips (SPLIT) are tied to the low-res engine. Sprites and movement can go smooth first; clips stay stepped for now. Say so.
49. What do I stop doing? Phone, judge panels before his look, new brainstorm files, forks of myself, more than one unseen round.
50. What is the test that I learned? He opens the next version and the first thing he says is not "too close".
