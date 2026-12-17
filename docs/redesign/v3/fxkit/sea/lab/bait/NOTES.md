# BAIT: design notes (helper work, 2026-12-14)

Owner: "Bait is a good idea, deeper, luckier or more bubbles paid for by pearls, great way get the economy going for the future for the fishing page."
Then: "Get more creative on the bait, its part of the currency loop, so more variations, like bad ones that might give like 15% chance to go 1 zone deeper".

Files: `../../bait.js` (the module), here: `real.html` (harness, fake api; `?s=new`, `?s=rich`), `shot_real.js`, `variants.html?v=A..H` + `variants.js` + `shot_variants.js`,
`icons.html` + `styles.js` + `shot_icons.js`. Pictures: `variants.png` (8 layouts, each 1280 x 720; single ones `v_A.png` ..), `icons.png`, `real.png`, `real_new.png`,
`real_rich.png`, `real_select.png`, `real_poor.png`, `real_buy_strip.png`. Repeat: `node shot_variants.js && node shot_icons.js && node shot_real.js` (server on 8765).

## 1. The ideas (36), and what was kept
Kept (16) are marked K. Every number is a placeholder against 2 to 6 pearls a cast.
Cheap and weak: K bread crust (15% one zone deeper) · K worm (+2 bubbles) · fish head (half the junk) · chewed gum (wheel a little slower) · old sock (junk only, x3 Beli for junk)
· K rusty magnet (3x chests, 3x junk).
Solid: K shrimp (+1 luck roll) · K glow worm (+3 bubbles, more gold) · K lead sinker (+1 zone for sure) · K oyster (bubbles pay double) · sticky toffee (wheel x1.4 slower)
· fat grub (x1.5 weight) · squid ring (+10% dive hold, cheap) · sugar cube (+25% gold bubbles only).
Strong: K kraken jerky (dive holds 90%) · K chili (x2 Beli, faster wheel) · K dynamite (+2 zones, 25% snap) · K gold flake (3x finish) · whale snack (x2 weight, x2 junk)
· anchor (+3 zones, no bubbles at all) · mirror shard (finish x5, Beli x0.5) · butter (wheel x2 slower, weight x0.5).
Strange: K mystery tin (a random other bait) · K ship's biscuit (only in The Wreck: 5x chests) · K lucky star (30% one rarity higher) · vent pepper (only in The Vents: +2 luck)
· grave candle (only in The Graveyard: tier up 50%) · void candy (only in The Void: x5 Beli) · coin on a string (x3 Beli, catch is always junk-or-chest) · loaded die
(50%: +3 luck rolls, 50%: the line snaps).
Not for sale: K golden grub (chests: +2 luck rolls, x2 weight) · K siren's tear (quests: +2 zones and the dive never snaps) · message in a bottle (boss drop: chest for sure)
· moon pearl (streak prize: every bubble gold) · captain's own (daily gift: +1 of everything) · crew's leftovers (free, one a day: a random scrap).
Why these 16: one bait per KEY the wirer gave (every key is used at least once, so every hook gets tested), three price steps that a player can feel
(1 to 3, 4 to 6, 8 to 14 pearls), one of each strange kind the brief named (gamble = dynamite, mystery = tin, good-and-bad = magnet and chili, one zone only = biscuit,
not buyable = grub and tear). Cut for overlap or because the line needed two sentences.

## 2. Icons: three treatments + a stamp, judged at 48 px (`icons.png`)
- A outline, flat colour with hand-placed highlights. PICK. Reads at 48, chunky (16 x 16 art, x3), no token to fight the tier frame.
- B no outline, on a round tier token: the token eats a third of the pixels and dark baits (jerky, sinker) sink into it. Fail: not recognisable at 48.
- C outline + automatic lit rim: more volume at 96 but it washes the light baits (crust, biscuit, tin) at 48. Fail by a little; worth a second look if icons are ever shown large.
- D one-colour stamp in the tier colour: every bait becomes the same blob. Fail. (Useful only as the "???" shadow, which is what `unknownIcon` does.)
Honest limit: B, C and D are treatments of the same drawings, not separately drawn sets.
Weak icons: the worm is small, the oyster reads as "a shell thing" more than an oyster, the golden grub can be read as a bee, the shrimp is the best.

## 3. The bait box: eight layouts on one sheet (`variants.png`), judged against named faults
Faults: (1) is the one line readable for EVERY bait without a tap? (2) does cheap look cheap and rare desirable? (3) 16 baits without a wall of blocks?
(4) quick to re-buy? (5) smallest text 20 px? (6) does it hide the sea?
- A CARD WALL: (1) yes (3) FAIL: 16 equal cards and 30 buy buttons, the eye has nowhere to start (4) one tap, but the buttons are 36 px high (2) weak: only a trim colour.
- B LEDGER: (1) best of all, one line each (4) one tap (3) FAIL: a spreadsheet; NORTH-STAR says no dashboards (2) FAIL: a 10 px stripe is the whole tier look.
- C TACKLE BOX: (2) best: the big picture makes a bait wanted (3) good (1) FAIL: you must tap 16 times to read 16 lines (4) two taps.
- D SHELVES + HOOK STRIP: (1) yes (2) good: a ladder from a plain wooden top shelf down to the shimmering bottom shelf (3) passes: four shelves, no buttons on tiles
  (4) one tap for the bait on the hook, two for another. PICK.
- E HOOK + TILES: like D with the hook as a tall panel; the tiles get narrow, every line wraps to two or three rows, tiers are only a trim. Loses to D on (1) and (2).
- F WHEEL: (2) good (3) FAIL the other way: 16 baits one at a time is a chore; (1) FAIL.
- G DRAWER: (6) the only one that keeps the sea in view, (4) one tap; (1) FAIL: icons only, a price or a count under each, the line only for one. Kept as an idea:
  a small re-buy chip beside CAST on the main page (needs the wirer, see the report).
- H HOOK + SHELVES: D and E mixed. The shelves lose 270 px to the hook panel and the strange shelf (5 tiles) wraps names. Loses to D.
The pick is D. Changes made to it when it was built for real: the strip shows the CHOSEN bait (gold only when it is on the hook), tiles have no buttons and a tap puts
on / takes off, the scraps shelf has no trim at all and is lower, the strange shelf is taller and a band of light walks across it, "ON" is a flag in the corner,
the tackle tier went from copper (too near Legendary orange) to rope-and-sand.
Tier look (never a rarity colour): SCRAPS driftwood brown, no trim, 1 pip · TACKLE sand, 2 pips · PRIME sea-glass teal, 3 pips · STRANGE mother-of-pearl pink-white
with a moving sheen, 4 pips. Risk: the pearl trim is light and Secret is white; they never sit side by side in this box, but say so if it bothers.

## 4. How it behaves (all tested by the robot in `shot_real.js`)
- Tap a tile: it is chosen (the strip shows it). If you own some it goes on the hook; a tap on the bait that is on takes it off.
- +1 / +10 in the strip: pearls fly from the purse to the bait, the bait thuds, the count pops, "+10" floats, coin and pop sounds that rise in pitch on fast repeat buys.
- Buying with an empty hook puts the bait on at once (no second tap). Cannot afford: the button shakes, says "NEED 163 MORE", the purse flashes, a low ding.
- Not-buyable and never owned: "???", a shadow of the bait, "FOUND IN QUESTS"; a tap wiggles it.
- The box re-reads pearls / owned / equipped every 450 ms, so it is right while Auto keeps fishing behind it.
Roblox answers: frames = 9-slice ImageLabels, sheen = UIGradient offset tween, pearls = ImageLabels tweened along a curve, pop / thud = UIScale tweens. Nothing has none.

## 5. Weak, and not checked
- The pop-up covers 93% of the screen, like the Log. The sea is hidden while buying.
- The buy pop is a small celebration on purpose (ladder step 1); whether it FEELS good is not judged: stills and one film strip only, no sound by ear, no phone, no touch.
- `real_buy_strip.png` shows the top bar and the strip; the pearls' flight across the shelves between them is not in the strip.
- Not wired into sea.js, so nothing here was tested in a real cast; the fx numbers have never met the game.
