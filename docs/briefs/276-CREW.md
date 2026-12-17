# Brief 276: THE CREW: why people will WANT them (8 original crew mates, card art + on deck + their moves)
Written 2026-12-17 02:45 UTC by Opus 5.5 (main session). GOAL: he sees 8 crew mates he would want to roll for, each with a face you remember, a move that's a real card in the fight, and a reason to chase duplicates.

## His words (verbatim, OWNER-LOG)
- "Perhaps new crew aswell, really get creative on the crew : why will people want them?" (276)
- "Its allowed, even the 1m game is FULLY focused on anime, it has literally every anime ever perhaps why people play it." (276)
- "Crew is good for a page." (275)
- "I want you to get really creative, and make it look good." (271)

## The line I hold (MINE, told to him)
- He asked for a pixel mockup of a famous anime swordsman as a reference. We do NOT draw existing characters or look-alikes; that's someone else's character.
- We make OUR OWN crew with the same pull: the ANIME ARCHETYPES players love, each made ours with a sea twist.
- If a design starts to resemble one famous character (a hair colour + weapon count + outfit that names him), change two of the three.

## Read first (only these)
1. docs/briefs/COMMON.md (hard rule at the top), docs/briefs/HIS-TASTE.md, docs/DISLIKES.md, docs/briefs/ART-DIRECTION.md (2-px grid, rarity colours, outline), docs/army/WHY-IT-WORKED.md (why the invented content hooked people).
2. docs/DECISIONS.md, the last two sections:
   - the page list (275);
   - the money + core answers (276): the CREW card is one of the four slots, WEAPON · FRUIT · CREW · ULTIMATE.
3. The crew that exist: WREN (gunner) and SORREL (healer) in the fight (fight/lab/slice2/); the shelf's m5 crew lane (fight/lab/swarm/m5-*: RAIL WAVE, POWDER BREAK, SINGING TEMPO); the fight's anime busts (fight/lab/slice2/chest2/busts_captain.png) and the skill cards' style (pages/skills/shots/main.png).
4. Tools:
   - the pirate-art-toolchain skill (.claude/skills/pirate-art-toolchain/SKILL.md);
   - the avatar maker (pages/shared/people.js + PEOPLE-NOTES.md) for on-deck bodies at fight size;
   - code-drawn busts for the cards.
   - No image-generation AI.

## WHY people want a crew mate (design every one of the 8 against this list)
1. A face and silhouette you know in one second, plus one signature object (a weapon, a pet, a scar, an instrument).
2. A MOVE that is a real card in the fight (the CREW slot): one idea you get in a second, big, with a payoff number. Weak crew are boring; every one must be fun to watch.
3. Personality: one line they shout when their card fires, one idle habit, one funny reaction.
4. The fall: our rule is "the crew fall first". Each mate has an AVENGE version: when they drop, the captain does their move bigger. Each mate has a BOND counter, "HITS TAKEN FOR YOU".
5. Duplicates are wanted: 1★ to 5★. At 3★ something you can SEE changes (an outfit piece or an aura). At 5★ the move gains a new beat.
6. Rarity and show-off: RARE, EPIC, LEGENDARY and MYTHICAL crew look different at a glance (an aura from EPIC, a unique idle from LEGENDARY, a world effect from MYTHICAL). Others see your crew on your deck and on your ship on the server's horizon.
7. Synergy: each mate makes ONE kind of build better (burn, stacks, crits, wide hits, a fruit type), so choosing two mates is a decision.
8. The anime pull: use the archetypes anime players love, made ours at sea, for example:
   - the silent swordsman rival;
   - the hot-blooded brawler;
   - the cold genius strategist;
   - the cursed one with something sealed inside;
   - the cheerful healer with a scary side;
   - the masked stranger;
   - the tiny mascot creature that is secretly terrifying;
   - the old legend who still has it.
   Pick 8 different ones.

## Deliverables (folder docs/redesign/v3/fxkit/pages/crew/lab/c276/)
- 8 crew mates: 1 RARE, 3 EPIC, 3 LEGENDARY, 1 MYTHICAL. For each:
  - name;
  - archetype;
  - rarity;
  - a one-line hook ("why you want her");
  - the CREW card move (what you SEE, 2 lines, in the fight's units: power, recharge, reach);
  - AVENGE;
  - the 3★ and 5★ changes;
  - their synergy;
  - their shout line.
  Write all of this in NOTES.md.
- Art per mate:
  - a CARD PORTRAIT: a big pixel bust, anime-styled like the fight's busts, in the rarity frame, with the name;
  - an ON-DECK SPRITE at fight size (crew are about 63 art px) next to the captain, WREN and SORREL on the real deck background.
- One CONTACT SHEET: crew/lab/c276/sheet.png, all 8 cards, plus a row of the 8 on the deck.
- Two mockup stills:
  - a CREW ROLL reveal moment (a LEGENDARY landing on the ROLLS page, CREW tab);
  - the CREW page itself: your mates, who stands in front, their stars and bond.
- LOOK at every picture at full size. Then run `python3 tools/briefs/banned.py` on NOTES.md: it must pass.

## Rules
Desk 1280x720 only, no sound, nothing published, no edits outside crew/lab/c276/. Original characters only. Mock data marked mock.

## Report (under 200 words)
The 8 in one line each (name, archetype, rarity, hook), the sheet path, weak points first.
