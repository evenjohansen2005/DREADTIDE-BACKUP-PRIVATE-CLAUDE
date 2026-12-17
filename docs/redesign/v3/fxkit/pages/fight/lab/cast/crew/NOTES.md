# THE CREW FIGHTS IN A ROW (brief 029, staging "crew", toy-maker, 2026-12-14 19:58 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/crew/index.html. Files: `index.html`, `toy.js` (all knobs in `KN` at the top), `check.js` (proof), `strips/`.
Repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/cast/crew/check.js [run] [clicks] [strips] [phone]` from the repo root (about 4 minutes for all).

## What it is
One 422 x 195 art buffer (the phone at 2x; 1280 x 720 shows it at 3x). Opens fighting (1.4 s already simulated), no menu, no text.
- The hero and Sorrel, Oro, Brakka stand in two columns on the left, each with their own lane; foes run in from the rival ship on the right. Basic attacks travel down the lane (crescent, hex bolt, powder ball, steam puff), so four kills can pop at once.
- Each mate's bar under his feet fills; his one move fires by itself: HEX (the foe becomes a frog and hops off), POWDER PALM (dash, palm, foe over the rail), BOILER DROP (from the sky, foe squashed flat). Tapping a mate charges it faster.
- Hero skills, bottom right: GALE RUSH (his lane), TIDE CUT (two lanes, marks on the deck), MAGMA ERUPTION (the rolled fruit: all four lanes, amber), TIDE BREAKER (cut-in, the sea floods the deck, a wave through every lane, 9999). A ready icon blinks gold 0.9 s for a tap, then fires itself.
- THE KILL IS THE CAST: every kill pays coins to the counter; every 8 to 13 s a kill drops: a beam in the rarity colour stands up from the foe, a bead flies into the chest top right. The chest bulges and leaks the best colour from its seam. At 30 kills it bursts: the beads land in a row, each gets its beam (colour first), then the thing, then the second luck (held breath, then golden / shiny / giant, or a neutral breath that does not break).
- 0:45 the mythical: the screen stops in paper and ink with one pink beam; at its chest the screen goes black and the crown owns the middle.
- 0:40 the roll: an iron chest with four locks falls; locks burst blue, purple, gold; the skull holds; the magma fruit flies into the locked fourth icon and fires at once.
- 1:00 the boss: power bar first (1180 against 1000), the ultimate waits until it can finish him.
- 1:20 SEA KING (clock top left from the first frame): the sky goes red, the Leviathan rises over all lanes, five other players' heroes drop in with their crews stacked behind them (still silhouettes), one shared bar, everyone's taps chain x1..x5, x5 = five panels + everyone leaps = 7000. A chest for all.
- Book corner bottom left: 6 rarity pips, 3 enemy-variant pips (violet).

## Numbers (check.js, 2026-12-14)
- 90 s untouched, real time: 101 kills; 1.75 kills/s in the first 40 s (1.10 over 90 s, the boss and raid have no kills); 9 drops [common..mythical 1,3,2,1,1,1], 4 second lucks; roll done (0:40), boss won (1:09), raid fired (1:20), raid won at 1:33 (game clock); 5 chests; 17 crew moves; 19 hero skills; most words on screen 6; longest stretch with nothing new 4.05 s; page errors 0.
- fps: median 61, but 26-46 for four seconds at 0:11-0:14 (sprites for the boss and Sea King being drawn ahead).
- 58 real mouse clicks on every control: 0 dead. A ready skill clicked starts in about 0.5 s (round trip through the page).
- Phone 844 x 390: smallest text 20 units, skill icons 44 x 44 units.

## Weakest first
1. The foes' side is a mob: four foes plus deaths and coins in x 200-300 overlap; one lane's kill is hard to follow in a still.
2. Frame drop at 0:11-0:14 (warming the halved boss in slices still costs about 30 ms a job).
3. The raid's other crews are dark silhouettes half off the left edge; "five crews" reads as "a crowd".
4. The paper-and-ink freeze also inks shouts and the HUD (two words can show in it).
5. Drop gap stretches to 23 s across the boss (0:47 to 1:10).
6. Sound: chosen files at 0.3 volume, never heard (headless).

## Hard to port to Roblox
Paper-and-ink (per-pixel threshold of the frame: needs pre-made ink copies or a palette frame), the invert flash (same), the shatter (blocks from a sprite: pre-cut sheet), alpha dims and tints (fine as frames), the water flood. About 10 animated figures at the raid (4 + 5 + King), 8 in farm; the 15 crew silhouettes are still images.
