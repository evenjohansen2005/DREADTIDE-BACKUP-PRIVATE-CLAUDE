# REROLL TOY: the lottery ceremony (brief 003, toy-maker, 2026-12-14 18:20 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/rerolls/lab/toy/index.html (server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`).
Files: `index.html`, `toy.js` (everything; all knobs at the top), `strip.js` (proof), `strips/`.

## The idea in one line
A chest wrapped in FOUR LOCKS is hauled out of the night sea. Each lock that bursts is one step up the ladder (blue, purple, gold, then the skull lock for pink).
Before every lock the chest RATTLES, and the rattle looks the same whether the lock breaks or holds: that is the "might be more" tell, and it is never a lie (a rarity colour only ever shows once it is earned). The fourth lock is a bone skull; when it holds, a legendary was one step from mythical.

## Weakest first (what is not good yet)
1. FINISHES ON SMALL ITEMS: on a common at 1x in the hand, STORMCALLED and STARLIT are both "dark blue" and hard to tell apart; their live effects (sparks, stars) carry the difference. The catalogue sheet (`strips/all.png`) shows the static re-skin only, without the live effects.
2. The weapon is drawn BEHIND the hero (his fist covers the grip). In the victory pose a long weapon passes behind his head; it reads, but a real hold pose for big weapons would be better (needs the PEOPLE engine, not this toy).
3. Burst flashes tint the whole screen for 90 ms; strip frames caught at a burst look washed. In motion it reads as a flash. Lower `flash` in render() if it bothers.
4. SOUND not heard by me (headless). Existing files from `game/assets/` at volume 0.3; loudness against the rest of the game NOT checked.
5. FRUIT and STYLE tabs are stubs (dim, little lock, they wiggle). Only WEAPON has content.
6. Collection icons are the sprites shrunk by an integer divisor: silhouettes read, details do not.
7. Commons are honestly small (14 px in the hand); maybe too small to enjoy. Size is a knob per weapon (`N` and the lengths in its draw()).

## The ceremony beat by beat (normal speed; fast = x0.42). Measured in real time by strip.js.
| beat | ms | what happens |
|---|---|---|
| haul | 300 | ROLL: the chest is yanked up out of the sea, splash |
| rattle lock 1 | 320 | chest shakes, lock heats; neutral, no colour (common: 90% of it, then...) |
| clunk (if it holds) | 100 | dull thud, dust: the climb stops here |
| burst 1 RARE | 260 | lock flies off, blue ring, blue light leaks from the seam and cracks |
| rattle 2 / burst 2 EPIC | 480 / 300 | purple; an aurora appears in the sky |
| rattle 3 / burst 3 LEGENDARY | 640 / 340 | gold; sky goes to storm, gold lightning, the chest lifts off the water |
| rattle 4 (the SKULL lock) | 820 | longest rattle, the skull's eyes flicker; for a legendary it holds (near miss) |
| black (mythical only) | 520 | the whole world goes black; only pink cracks and the skull's pink eyes |
| burst 4 MYTHICAL | 320 | skull bursts |
| rise | 950 | the sea turns crimson, tentacles rise all round, THE MOON OPENS: it is an eye |
| open | 320 | lid blasts off, a beam of the rarity colour, the item rises out |
| REVEAL | 0 | flash, ring, rays (none for common, full-screen gold for legendary, pink/black + colour inversion + shockwave for mythical); the weapon is in the hero's hand at once (victory pose, ring at the hand); its collection slot pops |
| show | 650 to 1600 | rarity word, name; the chest sinks away |
| spin (second luck) | 1300 | six orbs circle the item: five finishes and one empty, slowing to a stop |
| skin / noskin | 700 / 300 | a diagonal wipe re-skins the item AND the weapon in his hand; the finish name appears |
| stamp (legendary, mythical) | 1050 | a plate slams down: "#312 IN THE WORLD" (fake counter), dust ring, shake |
| rest | 400 | ROLL is live again |
Measured press to reveal: common 1020, rare 1741, epic 2659, legendary 3808, mythical 5572 ms. Press to ready again: 3670 / 4941 / 6009 / 8556 / 10622 ms.
FAST: reveal 437 / 743 / 1126 / 1608 / 2353 ms. Tapping ROLL during a roll skips to the reveal, a second tap to the end (veterans skip).
Words on screen: 2 tokens idle (ROLL, ?); at most 10 (ROLL, MYTHICAL, THE OPEN EYE, STARLIT, #15, IN THE WORLD). The odds page appears only on "?".

## Content
Weapons (12, drawn by rule on a diagonal pixel grid, bigger and stranger the rarer): COMMON Bilge Hook, Plank Club, Rope Dirk; RARE Gull Cutlass, Brine Harpoon, Barrel Blunderbuss;
EPIC Eelwhip Saber (the blade slithers), Anchorfall; LEGENDARY Lantern Glaive (a lantern hangs from it, wisps rise), Tidecleaver (its edge is a moving wave);
MYTHICAL Kraken Spine (swaying vertebrae, a tentacle tip), The Open Eye (a coral staff grown round a living eye that looks around and drips).
Finishes (five, each a re-skin plus one live effect): DROWNED (sea-green, barnacles, drips), STORMCALLED (storm blue, crackling yellow arcs), GHOSTLIGHT (pale, see-through, afterimages), EMBERFORGED (black iron, glowing cracks, embers), STARLIT (night-sky metal with twinkling stars).
Odds (generous, toy only): 40 / 27 / 18 / 10 / 5 %, finish 45 %. All in `ODDS`, `FINISH_CHANCE`, `T` (timings), `FAST`, `SERIAL0` at the top of toy.js.
Rarity colours are PEOPLE.RARITY's (`rig.js RARCOL`), so the cue is the same as everywhere else.

## How to repeat
`cd "/home/user/Ny mappe" && NODE_PATH=/opt/node-tools/node_modules node docs/redesign/v3/fxkit/pages/rerolls/lab/toy/strip.js`
writes strips/common.png (12 frames), legendary.png (14), mythical.png (14), all.png (12 weapons x plain + 5 finishes, one scale), prints page errors (last run: none), the durations above and the word count.
Hooks: `TOY.test.roll('mythical', 'STARLIT'[, 'openeye'])`, `TOY.auto(true)`, `TOY.fast(true)`, `TOY.test.pause(true)` + `TOY.test.seek(ms)` (every frame is a pure function of the plan and ms), `TOY.test.plan()`, `TOY.words()`, `TOY.errors`.
NOT checked: sound loudness, a real browser on a real PC (only headless Chromium), how it feels after 50 rolls.
