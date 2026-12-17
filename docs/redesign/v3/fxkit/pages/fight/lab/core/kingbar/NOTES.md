# KING BAR toy (brief 032, toy-maker, 2026-12-14)
Belief: the raid feels like the SERVER, and the NAME matters.
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core/kingbar/index.html (`?v=1|2|3` picks how the name is shown, `?seed=N` changes the simulated players).
Server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`.
Files: `index.html`, `toy.js` (all numbers in `KN` at the top), `check.js` (numbers), `strip.js` (strips), `shot.js` (dev screenshots), `strips/`.
Copied from `../../cast/deck/` (farm, skills, hits, sprites, Sea King head, sounds) and changed. The deck's roll, boss, drops and book were removed.

## What it does
- The deck farm (about 1.2 to 1.5 kills a second, auto skills; tapping a skill fires it).
- THE SERVER: seven simulated players (PLAYER 2 to PLAYER 8, no real-looking names) are ships on the horizon, each with its own sail colour. Every kill in the server (yours and theirs) sends a pip into ONE bar at the top. The bar is split into everyone's share (yours gold). Names are shown one at a time at the start, and when a ship fires a rarity-coloured flare (someone else's rare drop). Over 80 %: a huge shadow passes under the sea and the bar pulses.
- FULL (about 64 s with the default seed) or the HORN (bottom left, rainbow rim = Robux in the game; free here): the camera PULLS BACK (1.3 s). The deck frame shrinks into your ship on a wide storm sea; every player's ship is on that sea; the King rises out of the water, a dark backlit silhouette with a glowing eye, three to four ships tall (owner's addition, mid-build).
- THE NAME, three concepts on a switch (bottom left, 1 2 3): 1 SKY: "PLAYER 6'S SEA KING" / "YOUR SEA KING" on a band across the sky, then it shrinks into the bar's label. 2 SHIP: his ship sails up 3x size with the name on a banner (yours: a banner from your own ship). 3 FACE: his face fills the sky like a moon, then flies into the bar.
- One shared health bar with the summoner's face and crown and his name under it. Every ship fires in its colour; you swing from your ship; taps anywhere strike harder. Five strong hits in a row (pips in the hitter's colour) = CREW STRIKE: eight face panels, every ship fires at once.
- He sinks; treasure bursts where he stood; coins stream to every ship (+300 over each), you get +300 to your counter, the summoner +600 and keeps a crown flag (on his ship, or your mast) until the next King. The camera comes back to the deck; the bar starts empty.

## Numbers
(2026-12-14, repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/core/kingbar/check.js [cold] [clicks] [big]`)
- Cold, untouched, 180 s real time at 844 x 390: 216 kills (1.52/s in the first minute), bar full at 62.8 s and 143.9 s (both tipped by PLAYER 5), 2 raids, 4 crew strikes, Kings down at 76.2 s and 157.3 s, paid 300 each and 600 to the summoner, 16 flares. fps 56 to 60. Page errors 0, engine errors 0. Most words in one frame 8 ("PLAYER 4", "PLAYER 3", "PLAYER 5'S SEA KING"). Smallest text 16.8 CSS px (the names over ships). Tap targets: skills and horn 70 CSS px, switches 46.
- Clicks: 0 dead of 49 real mouse clicks (4 skills, 3 switches x2, horn, horn during the raid = deny, 19 strikes on the King, 2 skills during the raid, the treasure). Horn to King named 1.0 s, raid won 9.8 s after the horn.
- 1600 x 900 with a raid: 58 fps, smallest text 38.8 CSS px, 8 words.

## Weakest first
1. The King is a reused, darkened copy of the deck's code-drawn head plus two coils; it reads as a dark shape with a glowing eye, not yet as truly terrifying. At 1280 x 720 its head is cut by the top edge. Real art is being made elsewhere (fight/lab/art/seaking/).
2. The name concepts overlap other things: the SKY band covers the King while he rises; the names over ships stack at the start of a raid.
3. The wide view on a phone: seven 34 px ships in one band are small and similar; the "you" ship is only told apart by its gold sail and a 5 px captain.
4. Payout numbers over seven ships are crowded (staggered in two rows).
5. Who tips the bar is whoever's pip lands last, so it depends on timing: in strips (stepped time, seed 6) PLAYER 6 then YOU; in the real-time cold run PLAYER 5 both times. An untouched player may never see "YOUR SEA KING" without the horn.
6. The horn is free and has no price or try; it only proves the summon moment, not the sale.

## Hard to port to Roblox
The pull-back scales the whole deck frame (a ViewportFrame or a rendered copy would be needed; a cheaper port: fade the deck out while the wide scene scales in from 3x to 1x in whole steps). The darkened King, the rim light and the dithered glows are per-pixel here (make them pre-made images). Pips, ships, flares, the bar, panels and coins are plain image moves.

## Not checked
Sound by ear. A real phone. Real servers (players are a seeded simulation). Whether 60 s is the right fill time. Whether the three name concepts are far enough apart (I do not rank them).
