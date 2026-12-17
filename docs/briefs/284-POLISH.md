# Brief 284b: POLISH RUNS: SKILLS v2, BATTLE PASS final, DAILY final (try different things, then pick)
Written 2026-12-17 03:40 UTC by Opus 5.5 (main session).

## His words (verbatim, OWNER-LOG)
- "but also run a few runs of polishing, trying different stuff when making pages etc, i want multiple work to happen at once, we are progressing FAST within our game right now" (284)
- "Leaderboards is basically perfect, so easy to understand and I love how you made it I could even click the people to view them." (280)
- "Do as you want, after you have ran SEVERAL RUNS." (284)

## Shared rules
- THE BAR: pages/ranks/ (LEADERBOARDS). Understood in one second, real in-game figures, everything can be tapped, one pixel size (tools/pixelgrid.py).
- The shell now has the new dock: FIGHT · ARMORY · SKILLS · ROLLS · FISHING · MORE (the integrator's shell v2). Mount the shell as before; don't edit shared/.
- His decisions in docs/DECISIONS.md (the last eight sections) are binding:
  - card slots WEAPON · FRUIT · CREW · ULTIMATE;
  - battle pass premium carries POWER, including Ghost Fleet;
  - rerolls can go worse;
  - gems/money rules.
- Read docs/briefs/BUY-BUTTONS.md for any buy or claim button. The ?dev=1 flag hides test buttons (SHELL.dev).
- "Trying different stuff": build your page, then ONE alternative take on its main screen (a different layout or idea). Give me both stills side by side, and say which you'd ship and why.
- Look at every still at full size. Run banned.py on NOTES. check.js: 0 errors, real clicks. Nothing published. Edit only your page's folder.

## SKILLS v2 (pages/skills/)
- The 4 slots WEAPON · FRUIT · CREW · ULTIMATE (STYLE goes; its skills move: SMOKE FAN and FORGE FLOOR become CREW moves, LIGHTS OUT a fruit, ECHOES an ultimate).
- FRUIT shows the dreadfruits from pages/rolls/ (same art). CREW shows the crew mates' moves from pages/crew/.
- Add the 12 new skills from fight/lab/skills2/ (films in skills2/films/; convert what you need to webm inside skills/).
- 100+ skills ready:
  - a small-tile grid per slot;
  - order: in your hand → NEW → nearly awakened → owned by rarity → locked, folded into one "N MORE TO FIND" tile grouped by where they come from;
  - filters (owned, favourites, rarity) and a sort.
- Awakening = the same tile grows (stars), never a second tile.
- A TRY IT button that is clearly a placeholder for the training room.

## BATTLE PASS final (pages/pass/)
- Base it on the concept RAISE THE FLEET (pages/pass/lab/c274/raise/: the sunk flagship lights up tier by tier). My pick after the three concepts.
- Take the best of the other two where it helps: CHASE's sea chart for the whole-season view, WALL's candy claim cards.
- Update to his Q3: PREMIUM carries power (extra chests, rerolls, luck potions, and the GHOST FLEET skill at the top of the premium track). The free track gets real chests and a strong rare skill.
- A QUESTS tab (quests give pass XP; quests are not a separate page).
- Honest premium offer per BUY-BUTTONS.
- Write the final into pages/pass/ itself. Back up the current one to pages/pass/lab/round266/ first.

## DAILY final (pages/daily/)
- Base it on THE DEEP HAUL (pages/daily/lab/c274/haul/: winch the prize up from the deep). My pick: the one only we would make.
- Fix its weak points:
  - each prize tier gets its OWN haul moment, so a Kraken's chest day must feel like an event;
  - day 7 must not cover tomorrow;
  - no two pixel sizes.
- Write the final into pages/daily/ itself. Back up the current one to pages/daily/lab/round4/ first (the round-4 page).

## Report (under 150 words each)
Stills paths (final + the alternative take, side by side), what changed, the pixelgrid result, weak points first.
