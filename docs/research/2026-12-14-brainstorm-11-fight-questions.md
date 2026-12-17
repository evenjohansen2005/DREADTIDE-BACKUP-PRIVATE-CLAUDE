# Brainstorm 11: the fight core loop, STAGE 0 questions (2026-12-14 13:33 UTC, owner entry 67)

What exists: fight round two (pages/fight): an idle duel, 3.4 s per kill on Auto, one rule "tap when it is white" (parry), Auto earns 75% of a perfect player, boss 33 s, bounty posters. It was built from a judge's spec that I never questioned. He now asks me to question it.

## What must be true for him (and a ten-year-old) to love the fight
1. It is watched for hours: something new happens often enough, and progress is visible while idle.
2. The player's BUILD is on screen: fruit, style, weapon, skills, crew, gear. Today none of it is.
3. There is a reason to come back tomorrow and a reason to stay ten more minutes.
4. A stranger understands it in five seconds (it passes that today, by my one look).
5. Big moments feel like a movie; ordinary moments are calm.

## What I do not know (each gets an owner)
- Q1 Is active input (parry) a strength or a chore? A perfect player taps 24 times a minute; the reference game has no such input and holds huge numbers. -> research + playing critic.
- Q2 Why does the reference game hold players: the fight itself, or the collection, team, gacha, raids, servers showing other players? -> research.
- Q3 One hero or a TEAM? The real game has a crew system. Do crew stand on deck and fight (auto-battler), assist with timed moves, or stay off-screen? -> three competing designs.
- Q4 What does the player DECIDE in or around a fight (target, skill timing, loadout, which island, when to push the boss)? -> designs.
- Q5 Co-op: can another player join a boss? In a UI-only Roblox game a live shared fight needs server state for both; an ASYNC world boss (everyone hits the same big health pool during an event, rewards by contribution) is far cheaper and never blocks a solo player. Which, and is it now or later? -> research + designs; build nothing live now, but the fight must not make it impossible (keep fight state small and server-resolvable).
- Q6 Animation: what poses does the loop need (walk/run in, attack variants per weapon, skill casts, hit, block/parry, crew entrance, boss phases, death) and how are they produced cheaply by people.js? -> critic + designs -> ONE request list to the builder.
- Q7 The real game resolves fights on the server (CombatResolver.lua). The prototype's rules must be expressible there: anything timing-based must be a bonus the client reports, never something the server must trust for progress. -> designs must say how.
- Q8 Pacing: seconds per kill, stage length, boss length, how often a reward that surprises. -> research numbers + simulation.

## My own guesses, labelled as guesses (to be attacked, not built)
- G1 Parry as the ONLY verb is thin. It probably stays as an optional spice on elites and bosses, not on every 3-second enemy.
- G2 The build should fire by itself as visible SKILLS (cooldowns filling, the player may tap a ready skill early or let Auto do it): that shows the fruit and style, gives a meter to watch, and is how the real game's data is shaped.
- G3 Crew: two or three mates on deck who act by themselves on their own timers, each with one signature move; collecting and levelling them is the long game; a crew move is the frequent surprise.
- G4 Co-op boss: async event boss later; today only leave room.
- G5 The "one more" hook between fights is the stage map: islands, a visible next boss with its bounty, a streak.

## What would make me redo it (the traps)
- Building round three before Q1 to Q4 are answered by evidence.
- A design that needs twenty new animations per character.
- A fight the server cannot resolve.
- Making input required (kills idle) or worthless (kills play).
