# Brief 280: the next pages, built to the LEADERBOARDS bar (ARMORY, ROLLS, CREW) + polish of STORE and GUILD
Written 2026-12-17 03:08 UTC by Opus 5.5 (main session).

## His words (verbatim, OWNER-LOG)
- "Leaderboards is basically perfect, so easy to understand and I love how you made it I could even click the people to view them." (280)
- "Store is still not polished at all, like it needs polishing on the coloring (like on some models too like showing a chest or ships, etc, im sure you'll find way more to polish if you go on it than me." (280)
- "Guild page has the same issue with polishing. Like the flag, i feel you have to check your pixel count, same with the chest etc." (280)
- "Armory as a sub-page is nice." (275) "Whetstone can be something on the armory page no, when you look at a weapon?" (275) "Dread Tree, to roll a fruit, sure but call it rolls page or something? Idk" (275) "Crew is good for a page." (275)
- "I want you to get really creative, and make it look good." (271)

## THE BAR = pages/ranks/ (LEADERBOARDS)
Open it before anything else: http://127.0.0.1:8765/fxkit/pages/ranks/index.html, plus ranks/NOTES.md and ranks/shots/. What makes it work:
- you understand it in one second;
- real in-game figures (people.js captains holding real weapons);
- everything you see can be TAPPED and answers;
- one pixel size;
- calm colours with one hero area.
Every page below must reach that.

## Read first (only these)
1. docs/briefs/COMMON.md (hard rules at the top), docs/briefs/HIS-TASTE.md, docs/DISLIKES.md, docs/briefs/ART-DIRECTION.md (the 2-px grid: ONE pixel size per picture), docs/briefs/BUY-BUTTONS.md (any buy button).
2. docs/DECISIONS.md, the last four sections, for the rules that shape these pages:
   - rerolls REPLACE the grade and can go worse; a LOCK charm keeps your grade;
   - a new fruit REPLACES the old; storage slots;
   - the card slots are WEAPON · FRUIT · CREW · ULTIMATE.
3. The art to reuse (never redraw what exists):
   - our chests: fight/lab/reveal4v2/chest.js (CHEST4);
   - weapons: the m4 weapon drawings (fight/lab/swarm/m4-weapons/, sheet.png) and the chest2 weapon cards (fight/lab/slice2/chest2/weapons/);
   - figures: shared/people.js;
   - the grade reveal: fight/lab/temper-fable/tide.js (TIDE.play: the chosen F-S grade, "THE TIDE");
   - the crew: crew/lab/c276/ (8 mates: cards/ and NOTES.md).
4. The pixel check: tools/pixelgrid.py. Run it on your stills; every sprite must sit on one grid (no 2-px art next to 4-px art inside one picture).

## Rules
- Desk 1280x720, inside the real shell (shared/SHELL-NOTES.md). No new sounds (existing sfx only). No image AI. Nothing published. Mock data marked mock in NOTES.
- Plain words on buttons.
- Before reporting, `python3 tools/briefs/banned.py` must pass on your NOTES.md.
- Look at every still at full size. A check.js: 0 page/console errors, real clicks.
- Edit ONLY your own folder(s).

## JOB 1 (resume of the page builder): POLISH STORE (pages/treasury/) and GUILD (pages/guild/)
- Fix every mixed pixel size: the guild flag, the chests, the ship skins and previews. Use the REAL chests (CHEST4) and real ship and figure art instead of quick drawings. Run pixelgrid.py, and look.
- Colour: fewer competing colours, one hero per screen, text never smooth-scaled over pixel art.
- The store's CONTENT will be replaced from the deep dive (docs/atlas/STORE-CATALOGUE.md, being written now). Polish the look first; when that file exists, rebuild the product list from it.
- Guild: the boss stays a bar for now. Write in NOTES that a real fight against him is on the roadmap (his 280); no wiring.

## JOB 2 (new): ARMORY (pages/armory/)
- Your weapons on a rack: tap one to see it big, held by the captain, with its rarity, its F-S GRADE as large as the weapon (the grade is the weapon's strength), POWER and a compare with the equipped one. EQUIP.
- REROLL GRADE lives here: a button on the selected weapon. It plays THE TIDE (tide.js). The new grade REPLACES the old one and can go worse. A LOCK charm (owned count shown) keeps the old grade if the new one is worse. The odds of each grade sit next to the button (GODDS in reveal4v2/model.js).
- A collection view: every weapon in the game as silhouettes until found, with a prize for each finished row.
- Hat, coat and charm slots shown as locked ("later").

## JOB 3 (new): ROLLS (pages/rolls/)
- Tabs: FRUITS and CREW.
- FRUITS: roll a DREADFRUIT. It ripens through the rarity colours while LUCK climbs (the same language as the chest and THE TIDE). A new fruit REPLACES yours unless you put the old one in STORAGE (1 free slot, more locked "for Robux"). Five fruits, each with a picture and one line: LANTERN, UNDERTOW, SALT STATUES, GULLS, MOONFALL (see docs/atlas/brainstorms/BS-267-3-identity.md section 9b). Show the odds.
- CREW: roll a crew mate (the 8 from crew/lab/c276/). One BANNER shows a featured mate ("rate-up for 24 h after you beat him": mock).
- Buttons: 1x and 10x rolls, gem prices (mock), the BUY-BUTTONS rules.

## JOB 4 (new): CREW (pages/crew/)
- Your mates: who stands on deck (2 slots + a 3rd "unlocks at sea 5" + a 4th "game pass", all mock), who stands IN FRONT, each mate's card, stars (1-5), bond ("HITS TAKEN FOR YOU"), their CREW card move and AVENGE as text with a picture. Tap a mate to see them big.
- Use the 8 from crew/lab/c276/ (cards/ and NOTES.md) plus Wren and Sorrel.

## Report (under 200 words each)
Pages done, stills paths, pixelgrid result, weak points first.
