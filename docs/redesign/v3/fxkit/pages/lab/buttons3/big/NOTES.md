# BUTTONS 3 / BIG: "the big button and the big moment" (brief 025, seat toy-maker, 2026-12-14 19:02 UTC)
Sells AUTO FISH (the rod fishes by itself, also while away), placeholder R$ 149 Robux one time. A toy: no money, no Roblox calls.
Open: http://127.0.0.1:8765/fxkit/pages/lab/buttons3/big/index.html (or `#3` for take 3). Switch on top (keys 1..7, R reset, H hides it).
Code: `big.js` (all knobs in `K` at the top: price, word, catch pace, try length, hours asleep). Own mock of the fishing scene (sunset, sea, dock,
fisher from `shared/people.js` read-only, small size at k 2, catch counter, dock bar with a gold CAST). One 640 x 360 art buffer shown at 2x.

## The seven takes (not ranked: the conductor's judges answer yes/no)
| # | idea | size and place | what it tries to prove |
|---|---|---|---|
| 1 | FAT CORNER: chunky rainbow button; the golden auto reel bursts out of a crack in its top, a fish dangles, a fish pops out every 2 s. Near: the shine sweeps faster. Hover: lifts, fish fountain, stars orbit, a plate "fishes by itself, all night" | 120 x 104 art px in the bottom-right corner (+ the prize above) | can a SMALL always-there button pull if the prize is alive on it? |
| 2 | MEGA BUTTON: a huge slab button, AUTO FISH in 44 px, the price chip on it; the big reel bursts from a hole in its top with a nonstop fish fountain; it breathes (grows 2 px). Hover: wider, rays behind, fountain x4 | 340 x 104, middle of the sea, about half the width | does sheer size + a spraying prize = "I want to press it" (Roblox's big shop button)? |
| 3 | HERO THIRD: a panel a third of the screen; in its own little sea the golden reel turns on a rock under rainbow rays, yanks a fish out every 1.5 s onto a growing pile; the button at its foot. Hover: everything x2 speed | 212 x 312, right third | does seeing the prize big and WORKING sell better than any frame? |
| 4 | BITES WAITING (moment of need): you looked away; 3 fish bite and WAIT in bubbles on your line (nothing is lost: COMMON 5); a speech-bubble card grows out of the bobber: "3 FISH ARE WAITING / AUTO catches them for you". Hover: golden lines reach from the card's reel to the 3 waiting fish | 236 x 156, attached to the bobber | does the offer at the moment it would have helped beat the same offer anytime? |
| 5 | FISH WHILE YOU SLEEP (about to leave): after the player presses AFK (bed on the dock bar): a night sheet; your fisher asleep, the golden rod fishing beside him, a pile growing, the moon crossing, "8 hours asleep: N fish by morning" counting up; an equal-size GOOD NIGHT to leave without buying. Hover: dawn comes | 420 x 306, more than half the screen | does "your gain by morning" (a number that is yours) sell the idle player? |
| 6 | WHOLE-SCREEN MOMENT: opened from an AUTO chip (never on first load): the screen darkens, rainbow rays turn, the giant reel rises from the sea on a waterspout, 10 fish circle it, AUTO FISH slams in, a 280 px rainbow button and a gold TRY FREE. X top-right from the first frame | everything above the dock, 640 x 322 | does a movie moment make it feel like a prize, not an ad? |
| 7 | SHOP WINDOW: a striped booth on the water; the golden reel is a toy under glass, turning on a velvet stand between two spotlights, a glint crossing the glass, a paper price tag swinging. Hover: the glass lifts, the toy rises and spins fast | booth 240 x 290 (case 172 x 140), right | does "a toy in a window" make a kid want it like a real toy? |
Press (all): squash, white flash on 2 frames, shake, 7 rainbow rings, fish burst and 6 fish fly into the counter, THANK YOU! / AUTO FISH IS ON (2.3 s),
then the button becomes a calm green AUTO ON plate and a golden reel on the dock fishes by itself (same pace as by hand: K.catchMs).

## Honesty
Price "R$ 149" and the word "Robux" are on every take before the press. No timers, no "sale", no scarcity. TRY FREE (take 6) runs AUTO for K.tryMs
with an honest bar, never charges. The sleep number is computed from the same pace as playing by hand (auto does not fish faster). Bites WAIT on the
line, they are not missed (COMMON 5). Calm words ("AUTO FISH", price, "GOOD NIGHT"), no "GET IT NOW". The toy buys on one press: in the game Roblox's own
purchase prompt is the confirmation.

## My warnings ("same old card"?)
- 1 and 2 are the same IDEA (a rainbow button with the prize bursting out) at two sizes; the brief asked for both. 1 is the closest to the rejected card.
- 4 is a card in a speech bubble: its pull is the moment, the card itself is plain.
- The prize is one invented object (golden reel + rod + rainbow gem) in every take; if he does not want THAT object, all seven fail together.
- Rainbow everywhere: each screen has one shimmering button, but 3 (rays) and 6 (rays) also use rainbow light on the prize. Gold is only CAST and TRY FREE.

## Hard to port to Roblox (COMMON 12)
Rainbow: a pre-made diagonal rainbow sheet moved inside a clipped frame (ClipsDescendants or UIGradient with offset: fine). The shine sweep: one white
band image moving (fine). The turning reel in 7 is an X-scale tween (fine). Rounded pixel clip paths, dimming with alpha, and the scale-in of the bubble
(take 4, not whole-number) are browser shortcuts. Fish fountains are many small images: keep under about 10 live at once (take 2 on hover goes above that).

## Proof (strips/, run from "/home/user/Ny mappe")
- `node .../big/strips/strip.js` -> before.png (7 rows: idle, 1 s, 2 s, real-mouse hover) and buy.png (real click: press, thank-you, after). Cells are the art buffer 1:1.
- `node .../big/strips/check.js` -> live page, real clicks at 1600x900 and 1100x700: every take hover, buy, thank-you, AUTO ON; 4 X, 5 GOOD NIGHT, 6 X, chip, TRY FREE.
  Result 2026-12-14 19:02 UTC: fps 61 on all seven, errors [], fails 0. Smallest text 13 art px = 31 px at 1600x900 (22 px at 1100x700).
- `node .../big/strips/quick.js [hover]` -> a whole-page screenshot per take in the scratchpad.
Not checked: sound (none used), a real phone, an hour of watching (no CALM switch this round), how it sits on the real fishing page.
