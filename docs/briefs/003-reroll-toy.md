# Brief 003 (seat: toy-maker, second helper): REROLL TOY, the lottery ceremony
Read docs/briefs/COMMON.md, docs/seats/toy-maker.md, then docs/research/2026-12-14-brainstorm-15-the-whole-game.md sections 2 and 6, docs/research/2026-12-14-brainstorm-12-show-off-items.md (numbered weapons), and docs/DOPAMINE.md. Look at how the approved fishing page reveals a catch (open http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1 with Playwright and watch one cast to the catch card; read nothing in sea/ beyond that and change nothing there): the reroll must reach that level of anticipation and reveal.
WORK ONLY IN /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/rerolls/lab/toy/ (index.html, toy.js, strips/, NOTES.md).
This toy is FEEL only: one verb, ROLL. No economy (rolls are free here), about ten words on screen, 1280x720 canvas, pixel look, the hero drawn with the PEOPLE engine (see pages/shared/PEOPLE-NOTES.md; load it as pages/fight/lab/animlab/index.html does).
THE CEREMONY (design it; this is the brief's core; make it yours and make it COOL):
1. One big ROLL button and three small tabs as pictures: FRUIT, STYLE, WEAPON (only WEAPON needs full content: about 12 invented pirate weapons across five rarities: common, rare, epic, legendary, mythical; original names; drawn as pixel art, bigger and stranger the rarer).
2. ANTICIPATION that scales with rarity and can ESCALATE mid-roll (the player sees it climb: a tell that says "this might be more", then another), so the wait itself is the fun. A common roll resolves in about 1 s; a mythical takes 5 to 6 s with the whole scene changing. A fast-roll toggle for repeat rolls.
3. REVEAL: the item, its rarity colour, its name; legendary and mythical get a scene-wide moment.
4. SECOND LUCK: after the reveal a short second beat can upgrade the item with a FINISH (invent five: not only gold / diamond / rainbow), visibly re-skinning it.
5. SERIAL: legendary and mythical get a stamped serial ("#312 IN THE WORLD"; fake counter here) with its own stamp moment.
6. IT GOES ON YOUR HERO: the hero stands at the side and the new weapon appears in his hand at once (use what the engine can draw; a drawn overlay is fine).
7. A small COLLECTION strip (12 silhouettes that fill in) and the printed odds on a tap of a small "?" only.
Odds in this toy are generous so everything is seen quickly; `window.TOY.test.roll('mythical', 'finishName')` forces outcomes; `TOY.auto(true)` rolls by itself forever.
PROVE: strip.js (Playwright) makes strips/common.png, legendary.png, mythical.png (10 to 14 frames each at the key moments), strips/all.png, and prints page errors, the duration of each rarity's ceremony, and the word count on screen. Look at every strip enlarged; the mythical strip must make a stranger say "what is THAT". NOTES.md: the ceremony beat by beat with ms, weakest first, how to repeat. Update your seat notebook.
REPORT under 180 words, weakest first.
