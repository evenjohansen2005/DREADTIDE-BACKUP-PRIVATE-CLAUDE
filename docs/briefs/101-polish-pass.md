# Brief 101: ONE POLISH PASS over every judged module (thunder, kraken, calamity, finale2, chain2): the small faults from my verdicts, so the chest show can ship.
Written 2026-12-15 22:34 UTC by Opus 5.5 (my verdicts on 097, 098, 099a, 099b in /tmp/claude-0/s/856526756403/scratchpad/judge/verdicts.md). Helper: Opus 5.5, medium effort. Launch AFTER 098 reports (it owns chain2.* until then). Another helper (100) works on boards.* only.
GOAL (one sentence, what he will SEE differently): the whole chest show, in the game's own pixel style, with every known small fault fixed: no question-mark beak, no rainbow, no specks, no growth that only happens in the light.

## His words (verbatim)
- "Reminder to do tons of variations, learn, be strict, be creative, have some taste, do as much as you can!" (158)
- "Im not sure about that chest you have right now at all, does it even match how our game currently looks?" (160)
- "I want HIGH QUALITY, LOW COST, GOOD SPEED." (159)

## Read first (only these)
1. docs/briefs/HIS-TASTE.md and docs/briefs/ART-DIRECTION.md (pasted in your prompt; RULE 0 and RULE 3 with the hex codes).
2. My verdicts: /tmp/claude-0/s/856526756403/scratchpad/judge/verdicts.md sections 097, 099a, 099b (and 098 once added).
3. Each module's NOTES-*.md before you touch it.

## Files you own (and ONLY these; back each up to /tmp/claude-0/s/856526756403/scratchpad/pre101/ first)
- chest/thunder.js, chest/kraken.js, chest/calamity.js, chest/finale2.js, chest/chain2.js (+ their .html, NOTES and PNGs). Never change an existing function signature. Not boards.*, not chest.js, not chests.js.

## What to change (numbers are the spec)
1. THUNDER: the chest GROWS in whole-pixel steps during the storm: fight size (2 px per art px) -> 3 px at strike 3 -> 4 px at the last strike, each step punched in (anticipation squash, 1.15x hit, settle); the burst pieces are real PLANKS and BANDS (4-8 art px long, spinning, falling to the deck and fading after 600 ms), not specks; the Lightning chest's trapped bolt is FAT (at least 2 art px wide, white-blue core, violet glow) and readable at fight size.
2. KRAKEN: the lock no longer reads as a question mark: a side-view hooked BEAK (upper mandible curving down over a lower one, glossy black with one highlight) or a tentacle-curl clasp; water drips at least 2 art px wide (no 1-2 screen px lines); the 0.6 s set-down shrinks in whole steps (6 -> 4 -> 3 -> 2 px per art px on beats), never a smooth non-whole scale.
3. CALAMITY: the molten sky is REJECTED by him (161: "why is that on the sea?"). Do NOT polish 'sky'. Recolour any CALAMITY light, word and ring you touch to the sea palette (abyss navy #0B1026, bioluminescent teal #19D3C5, white foam #E8FFF9). The new sea-born CALAMITY (a maelstrom) comes from brief 102's storyboards; leave the concept switch in chain2 as it is.
4. FINALE2: rays and splash per rarity in ONE colour from ART-DIRECTION rule 3; CALAMITY only navy + teal + foam (no rainbow, no orange); once the card is up the rays drop to 30% opacity; the captain's card pose = holding the weapon UP (a 'raise it' pose) at 2x (4 px per art px); "EQUIPPED" 60 px; the THUNDERSTRUCK prelude bolt at least the full band height.
5. CHAIN2: the faults I add to verdicts.md under "098" (read them; if that section is missing when you start, ask nothing: do 1-4 and report).
6. Everything you touch passes tools/pixelgrid.py where it is an OBJECT (chest, beak, planks, captain): print the numbers.

## Do NOT
No sound, no phone, no image generators or paid tools, no thin lines, no new systems, no staging/HUD design (parked), no edits outside the owned files, no publish.

## Check (desk 1280x720; own server port 8779)
- 0 page / console / failed requests on thunder.html, kraken.html, calamity.html, finale2.html, chain2.html.
- Strips to /tmp/claude-0/s/856526756403/scratchpad/b101/: thunder hosted (Gold, 6 strikes), kraken cradle hosted, calamity sky hosted (Ruby), finale2 HERO CALAMITY S and LEGENDARY A, chain2 one full run (Kraken's -> CALAMITY). A side-by-side PNG: the captain | the Kraken's chest | the Lightning chest | the big captain from finale2, at their real sizes.
- LOOK at each, enlarged where in doubt.

## Report (under 150 words, weakest first)
What is still weak, the pixel-grid numbers, files changed, what you did NOT check. No praise. One round, then stop.
