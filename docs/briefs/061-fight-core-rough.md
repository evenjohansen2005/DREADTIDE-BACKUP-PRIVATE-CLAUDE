# Brief 061: THE FIGHT PAGE, rough, one round (two builders, variant A or B as told)
Read first, in this order: `docs/briefs/COMMON.md` (all rules), `docs/research/2026-12-15-brainstorm-29-fight-page-lock-in.md` (THE SPEC), `docs/research/apl/owner-shots/READ.md` and LOOK at its pictures 02, 05, 09 (the game we learn from), `docs/OUR-PAGES.md`, `docs/seats/toy-maker.md`, OWNER-LOG entries 81, 86, 90, 91.
Code to reuse, do not edit: `fxkit/pages/fight/lab/dojo/engine.js` + clips, the swarm lanes `fxkit/pages/fight/lab/swarm/*` (skills s1-s6, enemies m1, bosses m2, crew m5, rewards m6; each lane's NOTES.md says how to play an item), `fxkit/pages/shared/people.js`, and `fxkit/pages/fight/lab/v4/toy.js` ONLY as an example of running a live fight with clips (v4's design is rejected: no rooms, no buying, no swap screen).

## What to build: a playable 90-second fight that hooks in 5 seconds
Folder: `fxkit/pages/fight/lab/core2/<a|b>/` (index.html, js, NOTES.md). Stage 1280x720, whole screen is the fight (no dock, no shell strip). Must also read at 844x390.
THE ONLY THINGS ON SCREEN: the fight; a top-centre plate "SEA 1  WAVE n  BOSS IN n"; a coin counter; AUTO/MANUAL and 2x buttons; four skill cards at the bottom centre (WEAPON, STYLE, FRUIT, ULTIMATE; picture, one word, charge bar; "TAP" when full in manual). Nothing else. No text walls.
Script of the minute (follow the brainstorm's "first 5 seconds" exactly): opens mid-swing; waves of 2-4 swarm enemies, 5-8 s per wave, basic attacks automatic; cards charge and fire (AUTO is ON at start and fires a full card after 1.5 s; a tap fires it at once; MANUAL waits for the tap); use judged TOP skills on the cards (Keel Breaker or Lantern Snuff; Smoke Fan; Moonwell or an element TOP; Skyfire Salute or an ultimates-lane TOP); rewards fly to the counter; wave 5 = a swarm boss (Old Beacon, The Hoard or Baron Hourglass) with ONE clearly telegraphed big attack and real damage to the hero's HP bar; boss dies -> one m6 reward moment -> a NEW skill lands on a card by itself (no choice screen) -> SEA 2 tint, waves go on, endless. Hero cannot lose in this rough.
Feel targets: something dies every 2 seconds; a big skill at least every 8 seconds; rule 32 for every card skill; numbers big; never a dead tap (rule 31).
SIZE SWITCH (the owner asked about the size of the people): keys 1 / 2 / 3 and a small on-screen "SIZE" button cycle three camera sizes while it plays; say in NOTES the hero's height in % of the screen for each.
- VARIANT A "LANE": widest view. Captain plus three crew fight IN LINE on the left like a team (crew do small basic attacks by themselves, no cards), up to four enemies right. Sizes: hero about 17% / 22% / 27% of screen height.
- VARIANT B "CLOSE DECK": the captain is the star: default camera close (hero about 30% of height), crew small at the rail behind him throwing/shooting now and then, camera pulls out smoothly for the boss and for wide skills and pushes back in after. Sizes: about 24% / 30% / 36% at rest.
Robots: `window.CORE2 = { ready, state(), tap(cardIndex), auto(bool), speed(n), size(n) }`.

## Done means (ONE round, then stop; no polish rounds)
- A scripted 150 s run at 1280x720 AND 844x390 with pageerror + console-error + failed-request listeners: 0 of each; every card fired at least twice; boss died; reward landed; all three sizes used. Paste the numbers in NOTES.md.
- Pictures in your folder: `first5.png` (12 frames of seconds 0-5), `sizes.png` (the same moment at the three sizes), `boss.png`, `phone.png`.
- NOTES.md: how it is built, how to repeat the run, what is rough, the three things you would fix first.
- Do NOT touch lab.js, the bundle or any other page. Do not publish. Report in under 200 words, plain, numbers not adjectives.
