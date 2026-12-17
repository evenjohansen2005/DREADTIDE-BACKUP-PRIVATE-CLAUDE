# BRIEF: FIGHT PAGE CONCEPTS. Owner entries 55/56: "IF YOU EVER MANAGE TO GET TO THE FIGHT PAGE, TRY TONS AND TONS OF VARIATIONS, REMEMBER TO MODEL A FEW
# ENEMIES, AND BOSS AND A LOOK FOR OURSELVES." and "The fight concept ... has to be CRAZY GOOD ... Extensive research, TONS of variations, tons of
# creativity."

Read `/home/user/Ny mappe/docs/pages/BRIEF-COMMON.md` first (bar, pixel rules, method, what failed before). This is a CONCEPT round, not the final page:
you explore ONE family of fight formats in your own folder `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/<yourname>/`; touch nothing else.
Other helpers explore other families at the same time; a strict judge compares all of them.

## The game facts (read only; read them properly, the fight is the heart of the game)
`/home/user/Ny mappe/docs/game/06-combat.md`, `03-story-bosses.md`, `05-skills.md`, `04-rolls.md`, `07-power-progression.md`, `09-gear-dungeons.md`,
`10-crew.md`, `15-pages-now.md` (the Fight and Story parts), `src/StarterPlayer/StarterPlayerScripts/Client/Pages/PageFight.lua`, `PageStory.lua`,
`src/ServerStorage/CombatResolver.lua`, and the data in `src/ReplicatedStorage/Data/` (Skills, StoryArcs). Know: what decides a fight today, what the
player does during it (probably nothing: it is an idle game), how long it lasts, what skills/fruits/crew/gear exist. The game is a UI-only idle/incremental
for Roblox, One Piece-INSPIRED (original characters only, nothing copied from any show or game). Reference the owner admires: a 2D pixel game with "a fight
on the first screen, big clear text, a collection" (`docs/research/2026-12-13-anime-pixel-legends.md`). The fishing page (open it) shows what worked for us:
a timing wheel with graded results, a camera that dives, a reward ladder, things to tap while waiting, Auto that is honest about being weaker.

## Hard needs of any fight concept
- Works as IDLE (fights resolve without the player, fast, hundreds of times) AND rewards ATTENTION (a skill or decision that makes it clearly better,
  never a chore: the owner rejected "hold to charge" because "they have to do it ALOT").
- The first screen shows a fight already happening. Hits must FEEL: anticipation, impact frame, hit-stop, screen shake, damage numbers that read, a
  camera that moves. A boss must be an EVENT (entrance, phases, a wind-up the player can read, a finisher).
- Gear and skills must be SEEN: the player's figure wears what is equipped; a new fruit/skill changes the show, not just a number.
- The stage is a PLACE that changes by story arc (a deck, a marine base, a burning town, the back of a sea beast).
- Chrome at most 18%; no text under 20 px; a kid understands who is winning without reading.
- Each concept needs a Roblox answer (2D ImageLabels, sprite sheets, tweens, particles; no 3D world).

## Method
1. RESEARCH (web, neutral search words; never this project's name, people's names or keys): what do the best 2D/idle/auto-battler/gacha fights do
   (think of the genres: idle RPG stage pushers, auto-chess, one-button duel games, rhythm and timing fighters, card battlers, anime arena fighters'
   cinematic supers, classic JRPG ATB, tower/wave idle, Roblox anime simulators)? What makes hits feel good ("juice": hit-stop, smears, impact frames,
   camera)? Write `RESEARCH.md` with sources and what you take.
2. Inside YOUR family make at least SIX clearly different concepts, each as one sentence + a real rendered still at 1280x720 in pixel art with stand-in
   figures you draw (hand-placed pixels, not ellipses) (`concepts.png`, each still also saved full size). Wild ideas welcome: at least two of the six must
   be things you have not seen in another game.
3. Judge them as a hostile art director, as an 11-year-old Roblox player, and as a designer of an idle game that must hold for 100 hours. Score each on:
   first-screen wow, the decision/skill, idle-friendliness, how gear/skills show, boss potential, Roblox cost. Table in `NOTES.md`.
4. Build the best TWO as PLAYABLE 30-second slices (`a/index.html`, `b/index.html`): player versus two normal enemies then a boss entrance and one boss
   attack, with the full juice. Film strips of the best 3 seconds of each, enlarged (`strip_a.png`, `strip_b.png`). Test with real clicks; no errors.
5. Deliver: `RESEARCH.md`, `NOTES.md` (the six, the table, why two won, what is weak, the Roblox plan, what the avatar builder must provide for this
   concept: sizes, animations, layers), `concepts.png`, the two slices, the strips. Report in under 350 words.
