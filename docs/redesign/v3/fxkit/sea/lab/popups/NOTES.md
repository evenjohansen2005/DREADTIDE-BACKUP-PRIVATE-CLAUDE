# THE POP-UPS OF THE FISHING PAGE (helper work, 2026-12-14)

Owner: "I want you to do some upgrades on the fish page, especially the upgrade pop up on the rods, etc and everything there." Earlier: "upgrade the
bait store so its not just a bunch of text ... Same with pearl upgrades." And: "theres no recommended upgrade, outlines, its really confusing".
The main screen is APPROVED and FROZEN: nothing on it was changed (see "What was NOT touched"). NOTHING WAS PUBLISHED.

## 1. What changed (all inside the pop-ups)
| Door on the main screen | Before | Now | File |
|---|---|---|---|
| ROD button | navy sheet "RODS": 7 rows, two upgrade rows, five pearl rows under the fold, ran under the dock | ROD RACK | `rodrack.js` (new) |
| pearl counter | the same sheet, scrolled to "BUBBLE UPGRADES" | BUBBLE WORKS | `pearlshop.js` (built by the shops helper, wired and changed here) |
| BAIT button | navy "BAIT BOX", 16 tiles of text | TACKLE BOX | `tackle.js` (same) |
| weather chip | navy sheet, four rows | CHANGE THE SKY, four painted windows | `skyshop.js` (new: `SKYSHOP`) |
| AUTO button (no pass yet) | small navy sheet | AUTO FISH board, the fisher asleep on the pier | `skyshop.js` (`AUTOPASS`) |
LOG, BAG and QUESTS were already their own modules and are not upgrade lists: untouched.

Glue in `sea.js` (5 places, all in `openPanel` and one button line): the module table got `bait: TACKLE || BAIT, pearl: PEARLSHOP, rod: RODRACK,
sky: SKYSHOP, auto: AUTOPASS`; four new `else if (which === ... && MOD)` branches that hand each module an api of callbacks with THE SAME rules and
prices as the old rows; the pearl counter opens `'pearl'`. The old plain sheets were left in place as the fallback when a module is missing.
`openPanel` / `closePanel` were not restructured. `index.html`: four script tags. `build.py`: four file names.

### THE ROD RACK (the one that matters most)
- A window: the shed wall with a rack, every rod standing in it with the colours, tip ornament and aura the pier draws (same data: `c`, `wrap`,
  `th`, `tipS`, `aura`, `prism`). On the right the hero (the shared `PEOPLE` hero) sits on the pier with the ship's cat and HOLDS the chosen rod:
  tap any rod and you see how it will look before paying ("HOW IT WILL LOOK" / "IN YOUR HANDS NOW").
- The two upgrades that stay when the rod changes (FISHERMAN'S EYE, LUCKY HOOK) hang as charms from a beam over the hero: grey until bought, then
  the eye looks about and blinks, the hook is gold with a coin.
- A plank under each thing, five looks: IN HAND (gold plank, gold frame on the wall), OWNED (tick), CAN BUY (green price), TOO DEAR (red "NEED
  1.40M"), LOCKED (dark shape, "?", padlock; the counter says "BUY THE STORM ROD TO SEE IT").
- ONE gold NEXT note. Rule (`pickNext`): the cheapest not-yet-owned useful thing you can pay for (a rod better than your best, or a charm level);
  if nothing, the cheapest one, and the chip says NEXT GOAL and the button "NEED 7,000 MORE". Never the Robux rod, never a locked shape. The NEXT
  thing is already chosen when the rack opens, so open > BUY is one tap.
- The paper counter: name, chip, and up to three picture-lines with before > after ("LUCK 12 > 13: BETTER FISH MORE OFTEN", "THE HOOK CAN REACH
  THE ABYSS > THE TRENCH", the rod's own trick). One button: BUY / USE THIS ROD / NEED X MORE / GET IT R$ 299; "IN YOUR HANDS" is a stamp.
- Buying: the slot flashes, sparks, the window jolts, a word floats ("LUCK +2!"), the hero stands and cheers with the new rod, the plank turns gold.
  The pop-up STAYS OPEN after a purchase (before, it closed and the show happened on the main screen): the state change is visible where it was bought.
  Sounds are the old ones: `unlock` .7 for a new rod, `unlock` .6 for an upgrade, `ui_tap` for USE.
- LOCKED is only a look: a rod is a dark shape while it is more than one step past your best rod AND you cannot pay for it. Nothing that could be
  bought before is refused now.

### THE TOP RODS ARE SHOWPIECES (owner's art rule, same day: "people like COOL stuff, we dont want to be ALL bland for really good stuff")
Read docs/research/2026-12-14-brainstorm-13-...md PART 1. Done for the rods only, by the rarity ladder: BAMBOO, BRASS, CORAL stay plain on purpose
(a stick, wraps, a small ornament). STORM keeps its bolt and sparks. The top three (`aura` 'glow', 'gold', 'prism'; keyed on the aura kind, never on
a name) each got: a HEAD of its own shape that moves (DEEP SEA: an angler's arm bends over and a lamp swings and flickers, fins on the shaft, bubbles
rise; SEA KING: a wide trident with a blinking gem, a red and gold serpent that coils up the shaft and never stops, the rod is taller than the
others; PRISM: a big crystal whose facets change colour and bobs, crystals growing from the shaft, shards in orbit, a rainbow fishing line); LIGHT of
its own colour on the wall, wider than its slot, so it spills on the neighbours; the same head in the hero's hands; ONE LINE OF STORY on a plaque
under the rack when it is chosen (`STORY` in rodrack.js: invented). A locked rod is the exact dark shape of all that: the serpent and the lamp are
readable as shapes, which is the tease. Enlarged beside the common rod: `top3.png` and the first tile of `states.png`.
"Would a kid screenshot this?" (mine, from the enlarged still): SEA KING yes, DEEP SEA probably, PRISM maybe (it is still mostly a rainbow stick).
At real size they are 12 to 15 art pixels wide: special, not yet spectacular. No sound of its own, no reaction of the world (the cat does not
hide, the sea does not darken): rungs 5 and 6 of the ladder are not built.
NOT done for baits and pearl upgrades: the tackle box's top baits (LUCKY STAR, SIREN'S TEAR) and Bubble Works' top levels look as the shops helper
left them (Bubble Works already has gold rain, a pennant and a FINISHED stamp on a maxed part; the baits have 4-frame loops but no ladder).

### The four layouts tried (`rod_variants.png`, full size)
A a tray of seven compartments (the tackle box again): the clearest rods, but the pier is a stamp in the counter and the charms have no home.
B the shed wall and the pier in one window: PICKED. It is the only one where the rod is seen in the hero's hands at size, the charms live with the
  hero, and it is a place (Bubble Works' grammar: window, planks, counter).
C a ladder of rungs with the pier on the left: readable, but it is the old list with a picture beside it: what he complained about.
D one rod at a time, huge: the most wantable single rod, but nothing can be compared and the ladder shrinks to a strip.
Honest: A, C and D are rough stills from `variants.html`; B was built first and the others were drawn to challenge it, not the other way round.
Taken from D: nothing yet (a big close-up of the chosen rod would be the next thing to try). A first version of B had two paper tabs (RODS /
CHARMS); it was dropped because by the NEXT rule the pick is nearly always a charm, so the rod page had no NEXT on it.

### BUBBLE WORKS and TACKLE BOX (built by the shops helper; changed here)
- Both boards were 680 px tall and ended under the 76 px dock: now 632, ending at y 640. Tackle: the lid, tray and counter moved up, the tray 16 px
  lower. Bubble Works: the top 44 px of the window (open water) is cropped; planks and counter moved up.
- "TRY THIS" is now "NEXT" (one word for the same idea in every pop-up). Bubble Works had no note: the cheapest part you can pay for now carries
  NEXT; with too few pearls the cheapest part carries it and the chip says NEXT GOAL.
- Prices: green when you can pay, red when you cannot (they were pale blue / grey). The button of a thing you cannot pay for says "NEED 9 MORE" at
  once (before: only after tapping it).
- Bubble Works' sentence is now before > after from the level: "MORE BUBBLES ON EVERY CAST: +1 > +2", "BUBBLES STAY 40% > 60% LONGER", "GOLD
  BUBBLES (LUCK x2): +0% > +6%", "PEARLS FROM A BUBBLE: 1 > 2", "AUTO POPS 0% > 25% OF THE BUBBLES FOR YOU". The steps (1, 20%, 6%, 1, 25%) are
  written in `PART[...].now` in pearlshop.js and repeat what sea.js does: if a number changes in sea.js it must change there too.
- All four boards used to fall in from above the screen (0.2 s). `qa/stuck.js` caught the X of a falling board off-screen. They now settle 24 px.

### CHANGE THE SKY and AUTO FISH
Four cards, each a 64 x 50 picture of that sky painted by the page's own weather art, the name, four picture-lines, a green R$ button; a flag "IN
THE SKY NOW" on the running one. Buying does what it did (the sheet shuts, the weather arrives). Auto: the pier with the hero, two lines, the honest
note, TRY FREE (gold) and GET IT (green), ids `#tryB` / `#getB` kept. No NEXT in either: a recommendation never points at Robux.

## 2. What was NOT touched
The main screen's layout, buttons, labels, timing, sounds, hero, the dock. `bait.js` (still the data and the HUD icon), `inventory.js`, `quests.js`,
`logpage.js`. No number of the economy. No new sound, no volume change (the modules call `snd` with the names and volumes the old rows used, plus
the taps and the `coins` / `plop` the shops helper had already chosen for the tackle box and bubble works).

## 3. Checks (run from the sea folder; all on the built `out/`)
- `node qa/stuck.js 1`, `node qa/stuck.js 2` (Auto on, random real clicks, leave by the visible X): `errs []`. Its `bad` list is NOT empty and this
  is the thing to read: with the first build it listed the Bubble Works X three times (the board was still falling in; fixed, see above). After the
  fix it lists no new pop-up, but still 1 or 2 cases per run on THE BAG and THE QUEST BOARD (`.iv-x`, `.qb-x`: X visible, clicked, panel still
  open 250 ms later). The OLD build (before/ sources, same seed) also listed a quest-board case. I did not find the cause and did not touch those
  two modules. `lab/popups/xcheck.js` (every pop-up opened by its button and shut by its X, 3 rounds, Auto on): all 21 close in under 40 ms.
- FINAL BUILD, every last line in `qa_final.txt`: stuck seed 1 `bad` 3 (bag x2, quest board x1), seed 3 `bad` 3 (quest board x2, log x1), errs [] and
  still casting in both. In the quest cases the X is at y -220 to -510: the quest board is caught while it FALLS IN, far longer than its 0.2 s
  (my guess, not checked: its fall runs on the game clock, which stands still during a catch's freeze). That is a lead for whoever owns quests.js.
  The main screen was not compared pixel by pixel with the approved one (it moves); no line of its markup or CSS was changed.
- `node qa/bait.js`, `node qa/auto.js qa/auto`, `node qa/shop.js qa/shop`, `node qa/bag.js qa/bag`, `node qa/loop.js qa/loop`: see the report for the
  last lines. THE SELECTORS in bait.js, auto.js, shop.js and stuck.js were updated to the new pop-ups (`.tk-`, `.rr-`, `.sk-`, `.ps-`); the old
  versions are in `before/`. A check whose selectors were changed by the person it checks is weaker than an untouched one: read them.
- `node lab/popups/sheets.js` prints the smallest text of each pop-up and where each board ends (must be 640 or less; the dock starts at 644).
- Stills: `node lab/popups/rodstates.js rs`, `node lab/popups/variants.js`, `node lab/popups/sheets.js` (makes `before_after.png`, `states.png`).

## 4. The five-second test (mine, from `rs_new.png` and `after_rod.png` only; no fresh eyes were asked)
What is this: a rack of fishing rods, a boy fishing: yes. What do I own: BAMBOO, gold "IN HAND": yes. What should I buy: the gold NEXT note and
the big button agree: yes, BUT it points at the little hook over the boy's head, not at a rod, and a stranger may not see that the two things on
the beam are for sale at all. What does it give: "EVERY FISH PAYS +0% > +10% BELI": yes. I count one likely wrong guess (the charms read as
decoration). It is my own reading of my own work: U11 asks for a helper who gets only the still.

## 5. WEAK, said plainly
0. The owner's art rule was applied to the RODS only. Baits and pearl upgrades did not get a top tier that looks special.
1. NEXT is almost always a charm. "Cheapest useful thing you can afford" means an Eye or Hook level (7,000 Beli and up) beats every rod (250K and
   up) for a long time, so the rod pop-up's recommendation is rarely a rod. The rule was given; the result is honest but anticlimactic. A rule like
   "a rod if you can afford one, else the cheapest charm" would feel better; it is a decision for the owner, not built.
2. The charms are small (two 13 px art objects in the hero's corner) beside seven tall rods, and have no level pips on the object: the level is
   only a word on the plank ("EYE LV 3").
3. Nine things on one screen (7 rods + 2 charms), not six. Three are usually dark shapes, so it reads lighter, but late in the game it is nine.
4. The rods are drawn by code from the page's data (thin, 2 to 5 art px wide): they read as different rods, but none is a showpiece. They did not
   get four drawn variations each. BAMBOO and BRASS are close in colour.
5. The rod in the hero's hands is this module's own drawing in the same colours and tip, not the main screen's rod code (that lives inside sea.js
   and draws on the sea canvas): a promise of the look, not a copy.
6. The celebration is small (flash, 12 sparks, a word, a cheer). No coins fly from the purse as in the other two shops.
7. CHANGE THE SKY is four cards with a price each: tidier, in the family, but still a price list of Robux things. AUTO likewise.
8. The tackle box's and bubble works' own weak points (their NOTES, section 6) stand: nobody keeps the tackle box, SLOW BUBBLES level 1 is easy to
   miss. Bubble Works lost 44 px of open water at the top to fit over the dock.
9. Sound was not heard (headless). Not tried on a phone. Nothing tested in Roblox Studio.
10. The bag / quest-board cases in qa/stuck.js are unexplained (section 3).

## 6. Invented here (not in the real game, not in sea.js before)
The names ROD RACK and "CHARMS" (the word is only in comments; planks say EYE / HOOK); the LOCKED look and its rule; the NEXT rule for rods and
charms; the plain lines ("BETTER FISH MORE OFTEN", "THE HOOK CAN REACH ..."); staying open after a purchase; the hero trying a rod before buying;
the cat in the pop-up; the four picture-lines of a sky.

## 7. Learned (for the next helper)
- A board that animates in must keep its X where it will be tapped from the first frame. `qa/stuck.js` clicks within 40 ms.
- Every board of this family must end at y 640: the shell's dock covers 644 to 720 and sits ABOVE the pop-ups. The shops helper's harness had no
  dock, so both of his boards were 56 px too tall.
- Decide where the recommended thing can be BEFORE splitting a pop-up into tabs: a NEXT on a hidden page is no NEXT.
- The old qa scripts find things by class name. A new pop-up needs its X class added to the list in `qa/stuck.js` or it is reported as stuck.
- Do not rebuild `out/` while a qa script is running: it reads the files mid-run.
- `RODRACK.art` exports the wood, paper, plank, frame, icons, the pier and the hero: `skyshop.js` is built from it. A fifth pop-up should be too.

## 8. Roblox
As the other two shops: wood, planks, papers and buttons are 9-slice ImageLabels; each rod is one sprite (plus a 2 to 4 frame aura sheet); the dark
shape is the same sprite with ImageColor3 black; the hero is the shared hero's sit / cheer flipbook with the rod sprite parented to the hand; the
flash is a white Frame, the sparks a 12-particle burst, the floating word a tween. The sky cards are four pictures.
