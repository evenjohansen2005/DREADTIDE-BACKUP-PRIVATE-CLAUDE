# RESEARCH: fight formats that are not a side-view duel (helper "wild", 2026-12-14)

How it was done: three neutral web searches (no project name, no people, no keys), the owner's reference write-up
`docs/research/2026-12-14-anime-pixel-legends-art.md` (section 2 and fight lessons 11-20) with its screenshot
`apl-art/rd-teams-clover-action.png`, and the game's own files (`docs/game/06-combat.md`, `03`, `05`, `10`). The search hits were mostly
practitioner blogs: their numbers are rules of thumb, not findings. Where I lean on what I remember of a genre and did not fetch a source, it says
"from memory".

## What decides a fight in the real game today (read, not changed)
One fighter against one enemy, turn by turn (`CombatResolver.processTurn`). Auto picks the ready move with the highest damage. Speed decides who goes
first every round. Bosses loop a pattern of named moves, shift phases at HP thresholds, and get a hidden escalation from round 15. The crew never
appears in a fight: each of the ten members is a passive number (Swordsman +10% damage, Doctor heals 2% a round, Shipwright speeds cooldowns ...).
Gear only counts through two multipliers. So today the player watches numbers; nothing shows the crew, the gear or the place.

## Hit feel ("juice")
- Hit-stop: freeze BOTH attacker and target; 40-60 ms for a small hit, 4-8 frames (65-130 ms) for a big one, scaled with damage.
  Taken: 60-100 ms on touches, 150-220 ms on the spike, the counter and the boss landing.
- Screen shake: a "trauma" value, squared, so small hits barely move the camera; keep it for hits that matter. Taken as written (`W.shake`).
- A white flash on the target for about 2 frames, contact particles, a short fading trail on fast swings, layered sound. Taken: white silhouette
  flash, a 2-3 frame inverted "impact frame" on the big beats only, the smear line behind the spiked body.
- An academic paper on impact feel names hit-stop, sound that matches, and camera control as the strongest levers. We have the first and the
  third; sound was reused from the fishing page and NOT tuned by ear.
Sources: [juice that matters](https://molbv.github.io/blog/2025-06-24-juice-polish.html),
[2D combat juice tricks](https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks),
[trauma shake and real-time hit-stop](https://forum.godotengine.org/t/game-feel-effects-that-stack-without-fighting-your-code-trauma-shake-real-time-hit-stop-and-apply-the-difference/146379),
[hit-stop and shake in one script](https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh),
[developer juice guide](https://megacatstudios.com/blogs/game-development/mega-cat-developer-juice-guide-v1-0-08-23-17),
[impact feel paper](https://faculty.washington.edu/zkwen/articles/lin22features.pdf).

## Idle and auto battlers
- The standing complaint: if Auto is the way to win, strategy is gone. The praised ones leave about two real decisions at a time, and the skill
  sits in the build, not the battle. Taken: one press per fight at most, never required, and Auto is labelled as weaker ("AUTO: NO COUNTER").
- "People want to get through the fighting": a normal fight must be seconds, the show is kept for firsts and bosses (our playbook rule 15).
- The reference game: a fight running on the first screen, WAVE band, "BOSS IN 3", AUTO and speed. Its weak points are ours to beat: nothing
  animates, four heroes in a pile, fighters at 12% of screen height, no cut-in, numbers that collide, no press that matters.
Sources: [auto-battling critique](https://medium.com/ggdigest/auto-battling-your-way-to-victory-is-not-a-good-design-109937a1f236),
[idle auto-battle hands-on](https://www.pocketgamer.com/idle-horizons-dawn-of-heroes/hands-on/),
[gratification in an idle action RPG](https://gamedeveloper.com/design/kill-em-with-charm---luring-players-with-gratification),
[combat devlog](https://adantede.itch.io/lordsworn/devlog/870992/designing-combat-i-how-bazaar).
Not found: anything solid on slot or dice battlers; that concept (6) rests on memory of the genre only.

## Ship against ship, crew at stations
- Ship games make the crew the power source: an unmanned station does nothing; boarding pulls crew off their stations, which is the trade-off.
- A crew loss should hurt but not end a role: others pick up the slack.
Taken for concepts 1 and 4: every crew member has a visible job in the fight, and a member being knocked down shortens the chain instead of ending it.
Sources: [sea adventure preview](https://www.pcgamer.com/ftl-like-sea-adventure-abandon-ship-shows-great-potential),
[its how-to-play](https://abandonship.fandom.com/wiki/How_to_Play_Guide_for_Abandon_Ship?oldid=1137),
[crew stations board game](https://boardgaming.com/games/board-games/battlestations).
Not found: sources on "the boss is the level"; concept 3 rests on memory of giant-climbing boss games.

## From memory, not fetched (treat as opinion)
Anime arena fighters sell supers with a cut-in portrait, a darkened backdrop and a freeze; juggle combos in fighting games feel good because
the body stays in play between hits; volleyball's set-then-spike is a rhythm everyone reads at once. Concept 4 joins those three.

## What I take, in one list
1. One exchange is the unit, 1 to 4 seconds, readable with the sound off.
2. Big beats only get the impact frame; small beats get stop + flash.
3. One ring is the only timing language (spike, counter, parry): learnt once.
4. The fight shows the build: the crew are bodies with jobs, a fruit changes the captain and his finisher on the spot.
5. The loser's fate is the reward animation (his bounty flies into yours; his body damages his own ship).
