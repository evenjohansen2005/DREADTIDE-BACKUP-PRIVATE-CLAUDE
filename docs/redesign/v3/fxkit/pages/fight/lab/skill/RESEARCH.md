# RESEARCH: the fight as a game of hands (helper "skill", 2026-12-14)

How it was done (repeat it the same way): five web searches with neutral words (game feel / hit-stop; timed hits in RPGs; one-button duel and parry
games; active play in idle games; quick-time events and button mashing), results read as search summaries only, no page opened. Plus our own files:
`docs/game/06-combat.md`, `05-skills.md`, `StoryArcs.lua` (the first three arcs), `docs/research/2026-12-14-anime-pixel-legends-art.md` (section 2 and
the fight lessons) and its screenshot `apl-art/rd-teams-clover-action.png`. NOT done: playing any of the games named, reading developer talks in full.
Strength of the claims: medium at best; most sources are developer blogs.

## What the game is today (from our own files)
- One fighter against one enemy, turn-based. The player picks one of 3 to 6 moves per turn or lets the engine pick the strongest ready move. Roles
  already exist: BASIC, SETUP (PRESSURE), PAYOFF (BURST), DEFENSE (UTILITY), FINISHER.
- Enemy moves come from a fixed pattern in the stage data, and the data already marks some as `Type="Heavy"` (Captain Ironaxe: "Iron Edge Crash" x1.5,
  "Command Strike" x1.7). The client is already told `NextEnemyMove`. So "read the enemy's big move" needs no new data: Heavy moves are the parry moments.
- Nothing in a fight today depends on timing or hands. Bosses differ by mechanic fields (miss chance, regeneration, a timer), not by what you do.

## What the best timing fights do, and what I take
1. Timed hits in turn-based RPGs (the 1996 plumber RPG and its paper sequels). The press is optional: the hit lands anyway, a good press adds damage or
   blocks. Later versions made the window easier and offered a badge that makes it easier still for less reward. TAKE: the press is a bonus on top of a
   fight that resolves by itself; ease is a setting, never a wall.
2. One-button duel and parry games. One verb is enough if the enemy's wind-up is readable; whiffing must cost something or spamming wins; windows in
   liked games are generous (one roguelike allows about half a second). A two-button samurai game removes cancelling so you must predict, not react.
   TAKE: one tap, a visible wind-up, first tap counts, a wrong tap is worse than no tap.
3. Game feel ("juice"). A university study found hit-stop, sound that matches, and camera are what players feel as impact. Developer advice: freeze
   attacker AND target for 4 to 8 frames; scale the shake to the hit (shaking on every hit dulls it); stack flash, knock-back, particles, anticipation;
   smear the weapon for two frames. TAKE: three sizes of hit (2, 6, 12 frozen frames; shake 1.5, 5, 9), a black-on-cream impact frame only on the
   biggest, the camera pushes in only on heavy hits.
4. Quick-time events and mashing. The complaints: mashing tests stamina, hurts hands, is a barrier for some players, and feels like padding; critics
   say tie the press to the enemy's animation instead of a floating prompt. TAKE: no mash anywhere (my "clash" idea was dropped for this), no prompt
   glyphs; the thing you tap is in the scene (a ring on the target, the number itself).
5. Idle games. Sources agree on short optional sessions and flexibility; one studio reports retention rose when it added combat where choices matter.
   I found no measured comparison of "active bonus" against "pure auto". TAKE (my inference, not a sourced fact): hands give about 2x speed, never
   something Auto cannot reach at all, so an idle player loses time, not content.
6. The reference the owner admires (Anime Pixel Legends). Works: fight on the first screen, HP numbers in bars, a full-width band on a kill, "BOSS IN 3",
   AUTO. Weak: nothing animates, fighters are 12% of screen height, tiny colliding numbers, ultimates are a line of text, no press that matters.
   TAKE the five things that work; beat the weak ones (see NOTES, "against the reference").

## Sources (search results, read 2026-12-14)
- Hit-stop / juice: faculty.washington.edu/zkwen/articles/lin22features.pdf ; dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh ;
  forum.godotengine.org/t/game-feel-effects-that-stack-without-fighting-your-code-trauma-shake-real-time-hit-stop-and-apply-the-difference/146379 ;
  megacatstudios.com/blogs/game-development/mega-cat-developer-juice-guide-v1-0-08-23-17 ; itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects
- Timed hits: mariowiki.com/Action_Command ; comicbook.com/gaming/feature/the-30-year-old-rpg-mechanic-that-still-defines-the-best-games-today/ ;
  nintendolife.com/guides/super-mario-rpg-how-to-time-attacks-and-blocks-all-special-abilities ; dampfkraft.com/by-id/80029b7f
- Parry / one button: automaton-media.com/en/column/why-are-more-games-adopting-parrying-a-game-designer-explores-the-mechanics-appeal-and-historical-origins/ ;
  techspot.com/article/3188-history-video-game-parry/ ; romeosdaydream.itch.io/one-button-samurai ;
  dev.to/asaleg/building-bushido-designing-tension-with-only-two-buttons-7-games-in-7-weeks-week-3-1727 ; gamesense15.substack.com/p/defensive-mechanics
- QTE criticism: cgmagonline.com/articles/features/bad-quick-time-events/ ; cheatcc.com/articles/why-next-gen-button-mashing-still-sucks/ ;
  kotaku.com/qtes-dont-have-to-suck-1666301726 ; wayline.io/blog/qtes-must-die-evolve-game-interaction
- Idle retention: gameanalytics.com/blog/how-to-keep-players-engaged-and-coming-back-to-your-idle-game ;
  gamedeveloper.com/design/flexible-time-session-design-in-afk-arena ; pocketgamer.biz/the-ins-and-outs-of-retention-in-an-idle-game-with-merge-and-puzzle-elements
