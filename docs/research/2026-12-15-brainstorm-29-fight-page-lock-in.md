# Brainstorm 29: lock in on the fight page (owner entry 91, 2026-12-15 05:53 UTC). PROPOSALS until his verdict.
His words: "WE NEED TO LOCK IN ON THE FIGHT PAGE, THE CORE LOOP ... A PLAYER WANTS TO KEEP PLAYING AFTER 5 SECONDS, AND THEN THEY CAN DISCOVER THE OTHER PAGES AFTER, LIKE A TUTORIAL". "think of the size of the people, where they're gonna be located (IN OUR GAME)". "perhaps we dont need a dungeon page."

## Facts to build on
- Theirs (owner-shots/READ.md, apl/systems.md): one side-view lane; 4 heroes left, enemies right; figure about 15-18% of screen height; fight band = middle ~45% of the height; plate WAVE / BEST / BOSS IN n; AUTO / MANUAL / 2x; 4 cards bottom, tap = ult; fight keeps running behind menus; idle pay from best wave; dodge/crit/lifesteal are stats.
- Ours: every skill is a scripted CLIP on a 256x144 stage (x5 = 1280x720), hero at x 92, foe at x 136, ground y 126 (dojo engine.js). So the hero's place in a skill is fixed at 36% across and the ground at 87% down, unless the camera moves. SIZE in our game is therefore a CAMERA question (zoom and crop), not a redraw.
- His verdicts: swarm stage = best fighting screen; v4 rooms = filler; r3 = too much text, crew unclear, slow, punishing; SAIL: people on tiny boats fail; his own idea (entry 81): the deck, zooming out when a sea monster comes.

## The first 5 seconds (the hook)
0.0 s the page opens INSIDE a fight: captain mid-swing, an enemy already flying. No title, no text.
1.5 s first enemy dies, coins jump to the counter, plate ticks WAVE 1.
2.5 s the first skill card finishes charging and pulses; a hand points; in auto it fires itself at 4 s if not tapped.
4-5 s the first big skill takes the screen (rule 32), three enemies burst, big number, WAVE 2. The player has now seen: I fight, I get paid, the cards are my power, there is a next wave.
By 30 s: BOSS IN 1. By 45-60 s: first boss down, a reward moment gives a NEW SKILL that lands on a card. That is the loop in one minute.

## Size and place: options
S1 "their size": figures ~17% of height, whole lane visible, 4 v 4. Lively, small; our pixel hero loses his face.
S2 "our clip size": camera = the clip stage as drawn (hero ~1/5-1/4 of height). What the swarm stage shows today.
S3 "close deck": camera 1.3-1.5x on the captain between skills, pulls out to 1.0 for a boss or a wide skill (his entry-81 idea). Biggest hero, most cinema; fewer bodies visible.
His hands decide: each rough build gets a zoom switch (three sizes) so he can flip while it plays.
Where: captain left-centre (clip x), crew BEHIND him toward the left rail (never between him and the foe), enemies enter from the right, boss right at 1.6-2.5x a man, standing on something real (deck, pier, his own ship), never tiny boats.
HUD: top-centre plate (SEA n, WAVE n, BOSS IN n); coins top-right; AUTO and 2x small beside the plate; four cards bottom-centre over the lowest ground band; NOTHING on the left/right middle. No dock in the first session: page buttons arrive one by one as unlocks ("NEW: UPGRADES" after the first boss).

## The loop (placeholders, no economy)
waves of 2-4 enemies, 5-8 s each -> boss every 5th -> reward moment (new skill / fruit / weapon) -> next sea (new backdrop) every 2-3 bosses. Losing: no punishment in the first minutes; later "pushed back one wave, keep everything". Away: paid by best wave (their rule, proven).
Modes on ONE fight page: STORY (seas and named bosses) and ENDLESS (how far can you go; sets idle pay). The old dungeon = endless, so NO separate dungeon page (his leaning; proposal).

## Cards
Four cards = the captain's rolled build: WEAPON, STYLE, FRUIT, ULTIMATE, each with a charge bar. AUTO fires them when full; MANUAL: tap when you want. Crew: bodies with basic attacks and a passive, no cards (C from the last answer). Counter: people sell better than skills (their whole summon screen).

## Round plan (lesson of entry 86: his eyes after ONE round)
Two rough builds, same content, different staging: A "LANE" (crew fight in line, widest view) and B "CLOSE DECK" (captain big, crew at the rail, camera breathes). Gate = 0 page errors on a scripted run, then straight to him. No blind-player polish before his look.
