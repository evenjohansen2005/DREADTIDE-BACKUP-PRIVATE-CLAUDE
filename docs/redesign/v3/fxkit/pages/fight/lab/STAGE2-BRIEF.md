# FIGHT CORE LOOP, STAGE 2: three competing designs (common brief)

You are one of THREE designers competing to define the fight's core loop for a 2D pixel-art pirate idle/incremental Roblox game (UI-only, original cast, players aged about 9 to 16, most play half-idle). A judge will PLAY your proof and compare. The owner's order (verbatim, part): "Make sure fight logic is GOOD, that its a good core-loop, whether you really want parry or what you want. Learn from the previous game ... fight logic, what happens in a fight, whether we bring out crew members to fight along us, or if we can invite another player to take on a boss with us perhaps like an event boss in the future or something, how animations during fight works ... genuinely think before making something so you dont have to re-work the same thing 20 times."

## Read first (all short; they are the evidence)
1. `/home/user/Ny mappe/docs/research/2026-12-14-fight-loop-research.md` (why the reference game holds players: clocks, lottery tails, bosses carry the design, co-op never blocks solo).
2. `/home/user/Ny mappe/docs/reviews/2026-12-14-fight-round2-loop-critic.md` (a critic PLAYED our current fight: "a very good 90-second demo with no core loop": build invisible, zero decisions, parry worthless in farm but decides bosses, nothing is rare).
3. `/home/user/Ny mappe/docs/research/2026-12-14-brainstorm-11-fight-questions.md` (the questions Q1-Q8 and the traps).
4. The current build: `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/` (`fight.js`, `NOTES.md`, `shots/`); characters: `pages/shared/PEOPLE-NOTES.md` (+ `builder/CAST.md`: hero, eight crew mates, 40 enemies, bosses); shell: `pages/shared/SHELL-NOTES.md`.
5. The REAL game's data the fight must express (read only): `/home/user/Ny mappe/src/ServerStorage/CombatResolver.lua`, `/home/user/Ny mappe/src/ReplicatedStorage/Data/` (Skills, Crew, StoryArcs, Progression). Fights resolve on the SERVER: anything timing-based may only add a bonus the client reports within server-checked bounds; progress must never depend on trusted client timing.
6. `/home/user/Ny mappe/docs/research/2026-12-14-brainstorm-8-why-pages-were-not-understood.md` (understanding tests; a stranger must get it in five seconds).

## What every design must answer (same headings, so the judge can compare)
1. THE MINUTE: what happens in one ordinary minute on Auto, second by second; what is frequent, what is rare; events per minute; the longest stretch with nothing new (must be under 20 s).
2. DECISIONS: every real decision the player makes, before and during fights; what a careless kid gets vs a thinking player (target: Auto 70 to 85% of an attentive player in farm; bosses beatable on Auto when strong enough, never gated on presence).
3. INPUT: parry / skill taps / none / something else; taps per minute for a perfect player (target at most about 8); why it stays good at tap 500.
4. THE BUILD ON SCREEN: how fruit, fighting style, weapon, skills, gear show and matter.
5. CREW: do mates fight beside us; how many; what each does; how they are chosen; the surprise moments.
6. RARITY AND RETURN: what drops, what is a lottery tail (a rare thing per kill), the clocks (hourly, daily), why come back tomorrow, why stay ten more minutes.
7. BOSSES: structure, length, the gauge or mechanic, losing softly with ONE honest next step.
8. CO-OP: how another player can join a boss later (asynchronous assist, world/event boss with shared life and personal reward tiers, live rally); what must be true NOW so it is not blocked; nothing live is built now.
9. ANIMATION: the exact list of poses/transitions needed per figure type (hero, crew, enemy, boss), kept as small as possible, and how they are sequenced (state machine with timings); mark which exist in people.js today.
10. SERVER: how the server resolves it and what the client may report.
11. NUMBERS: a simulation script (node, no browser) of 30 minutes at three player types (Auto, attentive, kid): kills, Beli per minute, boss results, taps per minute, drops; print a table.
12. RISKS and what you cut.

## Deliver (in YOUR folder only; edit nothing else)
- `DESIGN.md` with the twelve headings (under 1,500 words, numbers first).
- `sim.js` + its printed table in `sim.txt`.
- ONE small playable proof of the RISKIEST part of your design (not a whole page): `proof/index.html` (+ js), 1280x720 stage, using `../../../../shared/state.js`, `people.js` (real hero, crew, enemies) and optionally `shell.js`; rough art is fine, but it must be PLAYABLE and show the minute. Server: http://127.0.0.1:8765 serves `/home/user/Ny mappe/docs/redesign/v3`; playwright via `require('playwright')` run from inside `/home/user/Ny mappe`.
- `proof.png` (one still a stranger would understand) and `minute.png` (a strip of six frames across one minute).
- Report under 200 words: your loop in three sentences, your measured numbers, your weakest point.
Be honest about weak points: the judge plays everything.
