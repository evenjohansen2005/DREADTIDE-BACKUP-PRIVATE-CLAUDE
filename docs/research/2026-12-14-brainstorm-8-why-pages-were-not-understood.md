# Brainstorm 8: why Upgrades and Daily were not understood, and what changes (2026-12-14 09:47 UTC)

Trigger: owner entry 61 (verbatim in OWNER-LOG.md). He opened the two first new pages and could not tell what was happening. No bottom navigation.
What I looked at: the two published bundles at 1280x720 (pages/upgrades/out, pages/daily/out), first screen and after one click. Repeat: scratchpad shots.js, or open both index.html.

## What a stranger sees (my own look, honest)
UPGRADES: a ship covered by about fifteen pale ghost shapes of equal weight. None has a name on it. One bar at the bottom names ONE item ("DECK GUNS, LOCKED: DAMAGE, BEAT 6 BOSSES") with arrows. Nothing says which to buy first, what each gives in plain words, what I own, or where the thing I just built went (it turns from ghost to wood and disappears into a wooden ship). Three animal portraits top left with "HIRE A MASTER": no idea what they do. No way to leave the page.
DAILY: rocks with two green flames, a turtle with a flag, a clam, an hourglass, shells on a log, a far island with "2/30". Six metaphors, one label ("TAP THE CLAM"). Which is the streak, which is today, what is 2/30, what do I get tomorrow: unanswered. No way to leave the page.

## Root causes (mine, not the helpers')
1. MY BRIEF said "a place, not a menu; no text walls". Helpers obeyed by deleting names and numbers. I traded understanding for immersion. Fishing works because its verb is one huge button and he corrected it fifty times; the new pages got neither.
2. NO HIERARCHY: every unbuilt thing drawn the same. Fifteen equal targets = no target. No "next".
3. NO OWNED STATE: built things merge with the scenery. Scenery and things you can press look alike.
4. EFFECTS NOT SAID: "LOCKED: DAMAGE" is not a sentence a child reads as "your hits get 10% stronger".
5. STACKED METAPHORS without labels (Daily). A metaphor that needs explaining and is not explained is noise.
6. I SKIPPED THE SHELL. pages/ORDER.md already said the shell (bottom dock: HOME FIGHT JOBS REROLLS TRAIN MORE, top pills) comes before the pages. I let pages be built as loose scenes. That is why he says I do not understand the game: a page is a room in HIS game, reached from the bar.
7. NO CRITIC FOR UNDERSTANDING. I had judges for art, for bugs, for fun. Nobody was asked "you have never seen this: what is it, what do you press, what did you get". I published v1 without playing it as a stranger myself.
8. Published on the helper's own check (errors []) which proves no crash, nothing about meaning.

## What was GOOD and must not be lost (his words: theme is good; do not lock out what was good)
The sea/pirate places (dry dock, dawn cove), the ship that visibly grows, the camera push-in on a build, the clam opening, sounds, the idea that a page is a place. Keep all of it. The fix is to ADD understanding on top, not to go back to lists.

## The idea that solves both: SCENE + LEDGER
Every scene page gets a plain twin: a slim LEDGER panel (name, level pips, one plain effect sentence, price, state). Row and object are linked both ways: tap a row and the camera shows the object with a bright outline; tap the object and the row lights. The scene gives the delight, the ledger gives the understanding. On a first visit the ledger is open.

## UNDERSTANDING TESTS (tests to pass, not style bans; how to pass them is free)
U1 FIVE SECONDS: a stranger shown one still names (a) what page this is, (b) the one thing to press now, (c) what it gives. Tested by a fresh helper who gets ONLY the still, no brief.
U2 ONE NEXT: exactly one recommended action is marked at any time (one gold pulsing outline + the word NEXT), chosen by a rule (cheapest useful thing you can afford; if nothing, the nearest goal with how far). Never two.
U3 NAMES AND PLAIN EFFECTS: everything that can be pressed has an outline and a name; its effect is a sentence a ten-year-old understands ("+10% damage in fights"), with before -> after numbers.
U4 FOUR STATES THAT LOOK DIFFERENT: OWNED (solid, coloured, level pips on the object), CAN BUY (bright outline, price in green), TOO DEAR (dim outline, price in red, how much is missing), LOCKED (a padlock and the reason). Scenery is muted and never outlined.
U5 WHERE DID IT GO: after a purchase the camera shows the thing, it keeps an owned mark, and the ledger row updates. One can always find what one owns.
U6 THE SHELL IS THERE FROM TAKE ONE: bottom navigation and the same counters on every page. A page is built inside it and tested with it.
U7 ONE METAPHOR PER MEANING, each labelled; every number says what it counts ("DAY 2 OF 30").
U8 FIRST VISIT: a hand points at the first press; at most three steps; never again after.
U9 TOMORROW IS VISIBLE: any timed page shows what comes next and when.
U10 CLEAR SHAPES ("clearance"): fewer, bigger things; pressable things saturated against muted scenery; a thing is recognisable as a silhouette at phone size.
U11 I PLAY IT AS A STRANGER enlarged before publishing, and a fresh-eyes helper does U1. errors [] is not a release reason.
SAFETY VALVE: if a test would remove something he liked (a scene, an effect, the theme), keep the thing and find another way to pass; say so in NOTES. Tests are judged on understanding, never on amount of text.

## Hero (entry 61)
ONE basic hero body for everyone. Players differ by customisation (hair shape and colour, skin, eyes/face, scarf/outfit colours) plus the gear they wear; the hall shows it. No per-player bodies, no cast of starter heroes.

## Wary list for this stage
- A ledger can become the text wall he disliked in the bait store: keep rows to name + pips + one sentence + price; icons drawn from the object.
- The NEXT marker must never point at something that costs Robux.
- The shell's bar must not cover the page's own main button; pages get a fixed safe area.
- Labels on fifteen objects pile up (the fishing art judge's complaint): labels show for NEXT and on hover/tap; the ledger carries the rest.
- Customisation multiplies export images: colour by palette swap, not by new sheets.
- Fresh-eyes helpers can be too kind: give them the still only, ask for wrong guesses, count them.
