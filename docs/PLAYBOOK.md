# THE PLAYBOOK: everything learnt on the fishing page, as rules (read before ANY new page, and add to it after every page)

Written 2026-12-14 (owner entry 53: "go over EVERYTHING we learnt when going to a new page"). Each rule has where it came from. If a rule and the
owner's newest words disagree, his words win and the rule is rewritten.

## Making something new
1. MANY VARIATIONS, THEN A STRICT PICK (entries 46, 47). Never one design. At least six real pictures at game size on one sheet, judged against
   named faults (too big, colours, does it hide the thing that matters, does its size say what it means), the winner picked with the reason
   written down. It gave us the dial, the Log, the creatures, the set pieces.
2. FAIL FAST (entry 47, "work faster"). A variant sheet in 20 minutes beats a polished single try in two hours.
3. INVENT, do not copy life (entry 49). The paper-boat minnow and the empty coat beat any real fish. One thing per page nobody expects.
4. THE DEEPER, THE COOLER (entries 40, 45). Progress must be SEEN: the far end of any ladder is the wildest art on the page.

## Judging it
5. MEASURE THE FRAME'S SHARE OF THE SCREEN (entry 50: the bar took 29% and I never saw it). Chrome at most 18% of the picture. Judge in FULLSCREEN.
6. A ROBOT PLAYER WITH NUMBERS (LOOP v1): seconds per phase, dead seconds, taps per loop, share of loops with a surprise. "Better" is a number.
7. A SEPARATE CRITIC (round 9). An agent who did not build it plays it as a new player. It found "doing nothing still catches the fish".
8. COLOUR MEANS RARITY EVERYWHERE (entry 50: the red LATE wedge read as Mythical). Never use a rarity colour for anything else.
9. STILLS ARE NOT MOTION. A thing judged only from pictures is logged as "not judged as motion". Film strips at least.
10. Say what was NOT checked, every time (sound by ear, a real graphics card, a phone, feel).

## The loop of a page
11. ONE REAL DECISION PER LOOP, with the odds on the button (the dive). Doing nothing must never be the best move.
12. SHOW LUCK WORKING (entry 44). A multiplier nobody sees does not exist: the loser is chased off by the winner.
13. A SECOND CURRENCY EARNED BY SKILL (entry 50: pearls) makes an idle page active, also during Auto. Give it sinks at once (upgrades, bait).
14. "???" TURNS A LIST INTO A MAP (entry 50). Unknown things are named only when found, with a small prize.
15. KNOWN THINGS ARE SKIPPABLE, FIRST TIMES GET THE FULL SHOW (round 9).
16. NOTHING BLOCKS: every panel opens in every state, Auto included (entry 50). Anything that waits for a tap opens itself after about 5 s (entry 53).
17. DO NOT ADD CHORES (entry 53: hold-to-charge). A thing done every loop must be one tap or none.
18. THE PAGE IS ALREADY IMMERSIVE ENOUGH IS A VALID VERDICT (entry 52). Not every good idea is built: ask "is it needed", not "is it cool".
19. COLLECTION WITH PRIZES AND LADDERS (entry 50): finish a set, get a prize, then the same set again in gold, diamond ...
20. EVERYTHING IS A PLACEHOLDER NUMBER (entry 39). Do not tune the economy; do build the hooks for it (currencies, sinks, prices as knobs).

## Building it
21. Pixel art is the look for the whole game (entry 32 onward). Canvases at a whole-number size; moving things move in single pixels.
22. One file per helper's work (deepsets.js, logpage.js): agents never edit the main file; I wire their work in.
23. Inside a one-line statement only `/* */` comments (a `//` swallowed a line and every cast crashed).
24. After every build run the loop check first, then all checks. A check that forces a state must use the same path a player uses.
25. Test hooks on `window` for every page (state, force, open, close), so robots and critics can play it.
26. Build for Roblox in mind: every effect needs a Roblox answer (ImageLabel sprites, UIGradient, tweens, particles); list the ones that have none.

## Working with him
27. His words verbatim in OWNER-LOG before anything; NOW.md rewritten at every step; a zip after every round.
28. He never opens files: everything he must know is in chat, short, with pictures.
29. Never ask. Stop only to question myself, and tell him the questions and what they changed.
30. Nothing costs money without his yes. The live demo and src/ are not touched.

## Added 2026-12-14 (entry 54: "the cat's mouth ... looked sloppy")
31. Character art (a face, a mouth, hands) is judged ENLARGED, one frame at a time, before it is accepted: a film strip of small frames hides sloppy shapes. Every helper who draws a character delivers a close-up sheet of the key frames.
32. Generated shapes (teeth on an arc, a tongue as an ellipse) read as sloppy. The parts the eye rests on are placed by hand or designed as a set that stays the same every frame.
33. For a showpiece (the thing he asked for in capitals) give three artists three DIFFERENT directions at once and pick from their close-ups, instead of one helper with one take.
34. A helper stopped by a usage limit is CONTINUED (same id, its work is saved), never restarted.
35. The reviewers of the exit gate are started BEFORE I tell him a round is done, and the mark "approved" is only written when their reports are in.
36. A bug check tries SEQUENCES of presses (every pop-up after every other, random fuzz with real clicks), not one press per state: the stuck pop-up of entry 55 needed two presses.
37. At every new stage (a new page, a new system, a swarm of helpers) write a "what must I be wary of" list first, tell him in chat, and turn each risk into a guard in a brief (owner entry 57: "I love you being wary of stuff! Keep that up").
38. A bug that blocks play is published as a hotfix the moment it is fixed and checked; it does not wait for the round.
39. When he names a reference game, its ART is studied from real pictures (not only its numbers), and the lessons go to the helpers who are drawing, the same hour.
40. A foundation (the avatar builder) is never given to one helper with one take: competing designs, a strict pick, a second round, before anything depends on it.
41. After every message to him: one line in the loop ledger of what that message taught (what he had to correct, what I missed), so the next brief carries it.
42. One input language per kind of moment across the whole game (the judge found five in three fight prototypes). A press is never required and never punished; Auto earns a stated share (70 to 80%) and a robot proves it.
43. Every action page needs its IDLE FARM form built and timed first (seconds per repeat on Auto), before any showpiece.
44. Stand-in characters drift toward the show that inspired the game. Every brief that draws people must say "original cast" AND a critic must check for look-alikes before anything is shown outside.
45. My own synthesis of several helpers' work is a guess: a judge who PLAYED the things attacks it before it becomes the plan.


## Rules from owner entry 61 (2026-12-14): pages must be UNDERSTOOD (full reasoning: research/2026-12-14-brainstorm-8-why-pages-were-not-understood.md)
46. THE SHELL FIRST. Every page is built and tested inside the game's shell (bottom navigation HOME FIGHT JOBS REROLLS TRAIN MORE, shared counters) from the first take. A loose scene is not a page. (Mistake: Upgrades and Daily published without it; pages/ORDER.md had said so.)
47. "A place, not a menu" never means "no names and numbers". SCENE + LEDGER: the scene for delight, a slim linked list for understanding (name, pips, one plain effect sentence, price, state).
48. The eleven UNDERSTANDING TESTS U1 to U11 (five-second test by a fresh helper who gets only a still; exactly one NEXT; names and plain effects; four states that look different; where did it go; shell; one metaphor per meaning; first-visit hand; tomorrow visible; clear shapes; I play it as a stranger enlarged). They are tests, not style bans.
49. SAFETY VALVE (his words: do not be so strict that we are locked out of what was good): a rule that would delete something he liked loses; keep the thing, pass the test another way, write it in NOTES.
50. A helper's "errors []" proves no crash. It is never a reason to publish.
51. ONE basic hero body; players differ by customisation and gear. No cast of starter heroes.
52. When a brief bans something (text walls), say what must survive the ban (names, effects, next step). Helpers obey bans literally.
53. [SOUND IS STOPPED, owner entry 121, 15 Dec: no sound work until he says; this rule is for that later day] SOUND LEVELS ARE SET BY ROLE, NEVER BY FILE (research/2026-12-14-brainstorm-9-volume.md): loudness follows rarity (the most frequent sound is the quietest), music is a bed 6 to 8 dB under ordinary effects and only dips under peaks, every new sound gets a role in pages/bundle/build_bundle.sh, every page loads audiofix.js first. I cannot hear: I measure (LUFS) and he corrects the role table.
54. ONE GAME ARTIFACT: every page is published inside the game bundle (pages/bundle/build_bundle.sh), same full-window stage; he wants one link, not one per page.

## Rules from owner entry 66 (2026-12-14): the first game bundle broke size, the approved fishing page and the sound (research/2026-12-14-brainstorm-10-why-the-game-bundle-broke.md)
55. AN APPROVED PAGE IS FROZEN: only what he asks for changes on it. A helper's rework of an approved page goes to him as before/after pictures first.
56. One kind of change per release to an approved thing.
57. MEASURE THE OUTPUT, NOT THE PLAN: "same size", "balanced", "1:1" need a number or picture made after the build; otherwise say "not checked".
58. What his ear or eye approved is the reference; never re-tune it by a rule. Sound: only down or unchanged without his ear. (ffmpeg alimiter re-normalises unless level=disabled; the browser's DynamicsCompressor adds make-up gain.)
59. The shell/host owns size and navigation; no page has its own fit rule or bar. Run the bundle size test (sz2.js) before every publish of the game artifact.
60. A "not done" item touching what he just complained about blocks the release.
(Rule 53 is narrowed: the role table is for NEW sounds only. Rule 54 stands.)
61. LOOP v3 (docs/LOOP.md): questions -> knowledge (research + a critic who plays + data) -> three competing designs with a small proof each -> a judge's spec -> ONE build -> gate -> tell him -> lessons. Think first; no polish before the core is judged right.
62. Token rules: helpers return a file + 200 words; never print lists/logs into my own context; patch-publish; slow checks in the background.
63. COOL AT THE TOP (owner entry 69: "people like COOL stuff, we dont want to be ALL bland for really good stuff"): legendary and above, bosses, finishers and big reveals must pass the "would a kid screenshot this?" test from an enlarged still beside the common version: own silhouette, moves, breaks a rule of the page, a one-line story, a reaction from the world. The rarity ladder in art is in research/2026-12-14-brainstorm-13. Commons stay honestly plain so the top lands. Top tiers are hand-designed, never rule-made.
