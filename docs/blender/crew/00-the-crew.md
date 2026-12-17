# The crew: eight, in story order (owner, 2026-12-13)

The game's data still lists ten (`src/ReplicatedStorage/Data/Crew.lua`); the Marine Captain and the Surgeon are NOT crew and are not modelled or shown
("get rid of him"). The data files are left alone until the numbers are planned. The cabin shows only who the player has plus the next one.

| # | Role | Modelled on | Joins after boss | Body | Status |
|---|---|---|---|---|---|
| 1 | Swordsman | Zoro | 1 | man, base body | DONE: accepted as the pattern. `figures/swordsman/` |
| 2 | Navigator | Nami | 2 | woman, base body, long hair | DONE: accepted 2026-12-13 after a rebuild and the skirt fix. `figures/navigator/` |
| 3 | Sniper | Usopp | 3 | lanky man, long nose, curly hair under a hat, goggles, a big slingshot | BUILT and shown 2026-12-14, verdict pending. `figures/sniper/` |
| 4 | Cook | Sanji | 4 | slim man in a suit, hair over one eye, a curled brow; NO cigarette (Roblox) unless checked | |
| 5 | Doctor | Chopper | 7 | a small reindeer under a big hat: no base body fits. The first NON-HUMAN: plan it on its own | |
| 6 | Archaeologist | Robin | 8 | tall woman, straight black hair | |
| 7 | Shipwright | Franky | 10 | cyborg: huge forearms and shoulders, tiny waist and legs | |
| 8 | Knight of the Sea | Jinbe | 17 | huge round fish-man in a kimono | |

## What each figure must teach the pipeline (so the hard ones come when the tools are ready)
2 a female body, a second face, long hair on bones, a grip. 3 a hat, curls, a strap bag, a weapon held in both hands. 4 a suit (jacket over shirt, tie), a kick pose.
5 a body built without the base mesh. 6 a second woman who must not look like the first. 7 extreme proportions. 8 a huge, round body.

## For every figure
Identity sheet first (`crew/<role>.md`), 8+ references looked at, then the stages s1..s7 of `figures/` with the clipping check on every pose and the Roblox
pre-flight and comparison at the end. A new figure = a copy of the last figure's folder with its numbers changed, and `kit/game.py stage()` for stage 7.
