# Brief 140: THE CHEST REVEAL, built on the five-loop blueprint, by three directors (D1 THE BLUEPRINT, D2 THE BOLD, D3 THE HAND). Written 2026-12-16 17:31 UTC by Opus 5.5 (owner entries 153-183).

## 0. How to read this brief
- The owner asked for exactly this: "send out a few opus agents to try build full cinematic buildups, prompt them as deep and well as your fable one, perhaps even better" (182). You are one of three. Each builds the WHOLE reveal, with different staging choices (section 5), so he gets a real choice and the best parts can be merged.
- THE SPEC is his words (section 2). THE BLUEPRINT is five brainstorm loops written for him and sent to him (section 4): you MUST read all five in full before you design anything: docs/atlas/brainstorms/BS-182-1.md, BS-182-2.md, BS-182-3.md, BS-182-4.md, BS-182-5.md (about 22,000 words; they are the plan, the reasons and the tests). Where you can do better than the blueprint, do it and write down why; where you deviate without a reason, you have failed the brief.
- Many other files in docs/ are OLD. Section 9 says which files are current. When in doubt: his words, then the five loops, then your own eyes.
- Paths are relative to /home/user/Ny mappe unless they start with /.

## 1. The situation
A 2D pixel-art, UI-only pirate game for Roblox, prototyped as a web page (HTML canvas, desk 1280x720). After a boss falls, a CHEST is the reward; opening it must be the best moment in the game. Over two days many versions were rejected (too fast, upgrades with no reason, choppy, chests that did not feel like treasure, tiers that looked the same). The owner then demanded five deep brainstorm loops before anything new is built ("WE CANNOT RUSH THIS. It has to be done so well.", 182). Those loops are done. You build the result. What you make becomes "such a backbone for cinematic, anemetic and dopamine for the future" (182): your code is a reusable toolkit, not a one-off film.

## 2. His words, verbatim (the spec; full messages in docs/OWNER-LOG.md by entry number; my "Reading" lines there are interpretations)
- "if you learn from games like snipe for animals, the egg reveal that like goes up and up and up, its like really dopamine." (153) "the calamity one was absolutely DOG SHIT, like you tried to do somethign cool, but it was unreadable, not cool." (153)
- "If you look at how many eggs per hour at like that roblox game snipe for animals or whatever, they open A LOT per hour, we need to think what kind of dopamine the players want, it might be good that we have 36 per hour or more." (154)
- "stuff that people remember like OMG i want to get that kraken chest, that rolled a MYTHICAL on A rating. Like it just kept FEEDING their dopamine even higher and higher and higher. And once they get higher stuff like the best chest, the rest of the thing should slow down a bit just to get that reaction feeling, like if they roll a calamity, the F-S should feel like I REALLY HOPE I GET SOMETHING GOOD!" (155)
- "perhaps the chest goes bigger and bigger by each like common-calamity? Every reveral, even the chest-type, weapon rarity, and weapon grade must have PEAK animations, peak dopamine, peak feelings, and then the weapon reveal at the end must feel rewarding, and cool to look at. Perhaps "Equip now", with "Collect" to the side" (156)
- "make a kraken / underwater chest look really cool and unique, like if that chest being dropped up by the kraken the chest should look cool, the kraken animation coming up should look really cool, it should feel like a gift is coming, LIKE WHEN YOU GET REALLY GOOD STUFF, IT SHOULD FEEL REALLY GOOD. Perhaps like even a THUNDERSTRIKEN chest, where lighting keeps striking the chest like starting slow, then coming more, more, the chest gradually being more insane, then it like turns to a lightning chest or something that looks really cool." (157)
- "the red molten calamity thing, i just dont get it at all, why is that on the sea?" (161) "the reveals should be dopamine inducing to the ABSOLUTE (FLIPPING, not swearing, but like its the craziest word I found), MAXIMUUUUUM! It should be clear tho, the numbers might go up like 12345, then a jump to like 12, then it goes even higher and higher." (161)
- "Its so INSANELY too fast, you cant even process whats happening" (162) "The F-S animation or look is HORRENDOUS, looks like its just a bunch of words slapped on the page made in a few seconds." (162)
- "the chest look tiny, if they are bigger they can get way better designs and so much more." (164)
- "It needs to get cooler and more cinematic the LONGER / RARER you get of each type, and it must be something players want to watch happen." (165)
- "Its not really that cinematic, its INSANELY fast I cant even process like okay gold, okay F or S or what did I get? The ending dance animaton is nice like holding our weapon so they can see it what they got, but also they dont get to see how strong their weapon is all that long, like it should be on the dance screen at the end or something where they can choose equip or collect, but the way it opened the chest INSTANTLY on epic, then STRAIGHT to legendary, like why did it upgrade, it felt nothing like upgrading?" (169) "The animation from opening the chest was choppy, bad, not planned out, nothing cinematic, cool" (169)
- "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171) "you cannot rush F-S you need to make the grade feel important, because it is important for the weapon, its the reason for the weapons strength" (171) "Its a luck meter, have you not seen luck in any roblox game like snipe for animals or all those egg games?" (171)
- "the chest etc going from your weapon common - mythical or the level beyond is the most important part of the entire cinematic moment, the grade is not the HEADLINE moment, you must really think." (172)
- "what you have going on just doesnt feel like a treasure chest / chest / reward chest." (173) "your newest one feels like a chest, but its not really 2D is it?" (174)
- "if it had really good upgrades like we could really see it going up from a common to a calamity, see how much better the chest is than a regular one, if it could go EVEN BIGGER on animaton, special effects, really, and even more cinematic, it could be good I can feel it." (175)
- "I like the luck from this photo , I don't like the "next : calamity 50%" at all, why should it tell? For the weapon grading I like the bottom one the v5, I feel like photo 3 has potential for upgrades, however legendary and mythical feels somewhat the same, if the higher tiers can get even crazier animation like calamity seems like it has some crazy anymation and scene." (182) "i dont get why the kraken tentacle is there at all times, it does feel like it causes a big scene change which is cool tho." (182) "I want like the luck shaking and popping upwards whenever something happens, I want like perhaps a black screen, with some CRAZY cinematic when it goes from like mythical and calamity, I want the most cinematic, anametic crazyness ever, it has to be super creative." (182)

## 3. What he LOVED and REJECTED (open every picture)
LOVED:
- the Snipe-style LUCK counter at a huge value: docs/redesign/v3/fxkit/pages/fight/lab/luck/luck-size-v1.png (code: luck/luck.js, variant 1).
- grade v5 THE TEMPER (the blade itself fills F -> S): fight/lab/grade/grade-FvsS.png (bottom row) and grade/grade.js (v5).
- the Kraken storyboard: fight/lab/chest/animatic-kraken.png (shots in chest/animatic.js).
- the hero pose holding the weapon: chest/finale2-hero-leg.png (chest/finale2.js).
- his stock reference chest: docs/research/references/chests/owner-ref-173.png.
- the Lantern Maw (the quality bar for monsters): docs/research/apl/owner-shots/19-lantern-maw-he-loves.png.
- "potential" and "cool scene change": kfilm/k3/film-ladder.png and kfilm/k4/film-ladder.png; Starr Drops' ideas: docs/research/references/climbs/board_brawlstars_starr_drops.png.
REJECTED: "NEXT: CALAMITY 50%" (no odds during the climb); LEGENDARY and MYTHICAL looking alike (kfilm/k3 frames); the always-present tentacle (kfilm/k4); reveal v3 (chest/reveal3.html: a fast slideshow, no causes, choppy); in-world luck meters; molten CALAMITY; flat front-on chests without reward signals; 3/4-perspective lit chests ("not really 2D").

## 4. The blueprint in one page (read the five loops for everything; this is the binding core)
- EACH TIER UNLOCKS A NEW DIMENSION and keeps those below (loop 2): COMMON = the object; UNCOMMON = colour on the object; RARE = light in the space (ring wave, first shake); EPIC = gravity and the camera (float, first punch-in with speed lines); LEGENDARY = the whole frame and the people (white-gold sunburst, coin rain, a comic page of crew faces, light from ABOVE); MYTHICAL = nature (gold drains, red moon, storm, the sea rises, lightning DOWN, the ship tilts, faces in terror lit red from above, the kraken's red eye witnesses); CALAMITY = the screen itself (the counter shatters, the bars slam shut, ~1.25 s of black with input frozen, one teal pixel, a line, the EYELID opens onto the maelstrom seen from above; the word BUILT from frozen waves; navy/teal/foam used nowhere below).
- THE RATCHET (loop 4): every signal is a TRUE promise (omens only when the step is certain); suspense is SYMMETRIC (a charge looks identical whether or not the step comes); every celebration matches the result. No fake near-misses. No odds text during the climb.
- SEALS (loops 2-5): the chest arrives bound with seals (REGULAR 3, GOLD 4, DIAMOND 4, RUBY 5, DEEP-SEA 5, KRAKEN'S 6); each seal = one chance (tap, auto after 1.2 s); a snap either EXHALES (no climb) or SURGES (a tier set piece); a rare DOUBLE! jumps two tiers (flash the skipped colour 3 frames). Exact per-seal chances that reproduce the game's odds: run python3 tools/seal-sim.py (fitted u = +1 and d = +2 chances per tier per chest type).
- THE LUCK COUNTER (loops 2-4): Snipe style; it POPS on every luck change (squash, leap 24-64 px, shake, digits roll like reels, sparks, land); it levels up visually by magnitude; it shrinks to the top-left during the seals and sends a LUCK STREAM into the chest at every charge (the visible cause); it catches FIRE at MYTHICAL; it strains, rolls backwards, CRACKS and SHATTERS just before the black (it causes the black); it returns transformed after CALAMITY.
- OMENS (loop 4): a GOLD fish shoal crosses the sea before a certain LEGENDARY; a RED shoal with the kraken's giant SHADOW before MYTHICAL; before CALAMITY the fish FLEE and the sea goes empty.
- THE FALSE ENDING (loops 4-5): from EPIC up, the chest may settle then jolt back, ONLY between two real climbs; the true end always looks different (the LID OPENS).
- FACES (loop 4): from LEGENDARY up, reaction FIRST (the face lit by the coming tier's light before we see the chest).
- THE WEAPON (loops 3-4): silhouette first, then it ignites; tip-first for the biggest; it slams into the captain's hand.
- THE TEMPER (his pick, v5): the blade fills F -> S, slowing near the top; after MYTHICAL/CALAMITY slower and grander.
- THE END (loops 3, 5): the hero pose, the card (name, rarity word, grade seal, POWER the biggest number, "+N% vs yours"), EQUIP NOW / COLLECT, NOTHING on a timer; then the AFTERGLOW (the world stays changed a while).
- PATHS AND BUDGETS (loop 5 section B): seven beat sheets, from REGULAR/COMMON (about 4 s) to KRAKEN'S/first CALAMITY (about 45 s). Build ALL seven.
- ACCEPTANCE TESTS (loop 5 section E): each of his quotes as a pass/fail test. Run them all.
- OPEN QUESTION to him: "1 in N" small on the END screen as a trophy (EPIC+), or nothing. Build it switchable (?trophy=1/0), default ON.

## 5. YOUR VARIANT (your prompt names it; this is where the three of you differ)
- D1 THE BLUEPRINT: build the plan as written: the EYELID black screen, the BLOOD NIGHT MYTHICAL in our own style, tap seals, the honest settle, the omens. The reference version: precise, readable, beautiful.
- D2 THE BOLD: push every high tier further: the SHATTER black screen (the frame freezes, goes grey, cracks, falls away in shards), the WOODBLOCK MYTHICAL (the picture becomes a 3-colour black/blood-red/bone print with claw waves), FRAME-RATE ESCALATION (sparse drawings low, dense high, a held painting at CALAMITY), the 6-frame BLACK FLASH impact sequence at MYTHICAL, and PREMIUM variants (whales, the kraken's wink, LEGENDARY at dawn, the skull maelstrom).
- D3 THE HAND: built around the player's hands and the crew's faces: seals with the most satisfying tap physicality (the strain you feel, the snap, chains whipping), reaction-first faces at every big step, the false ending at its best, the omens, the afterglow, and a first-chest TUTORIAL path; the most game-feel.
All three: every rule in section 4, all seven paths, the same toolkit shape (section 8).

## 6. The ART you will receive (and what to do until it lands)
Two artists are drawing shared art NOW (brief docs/briefs/138-art-common.md): docs/redesign/v3/fxkit/pages/fight/lab/revealkit-art/busts/ (crew busts with 5 expressions + lighting variants + comic panel frames), seals/ (chains and wax seals, 4 qualities, crack/snap frames, DOUBLE!), creatures/ (fish shoals normal/gold/red + whales, the kraken's red eye in a wave, framing arms, the shadow), world/ (golden hour, blood night with red moon, storm and the tilted ship, the maelstrom from above with fall-in stages, the woodblock variant). Each folder gets a manifest.json (names, frames, anchors) and preview.png. Build with SIMPLE PLACEHOLDERS behind one loader function per art group, check those folders every time you finish a block of work, and swap the real art in as it lands (by manifest name). Do not draw your own versions of these (except as placeholders). Chests: use the round 2 chests and their 7-rung ladders (docs/redesign/v3/fxkit/pages/fight/lab/chestswarm/r2a/ r2b/ r2c/ r2d/: c1/c2 closed+open, ladder-1..7, ladder-open-7; r2d is the KRAKEN'S chest); decide which chest is which chest TYPE and say why; the Fable director's chest family (fight/lab/reveal4/chestlab.html, chest.js) is in progress and may also be borrowed if it is ready and better.

## 7. Raw material to reuse or learn from (my verdict on each)
- fight/lab/luck/ (the counter, 5 variants; he loves V1; known issues: the outline vanishes on the dusk sky, so it got a green outer rim).
- fight/lab/grade/ (5 grade variants; he picked v5 THE TEMPER).
- fight/lab/kfilm/k1..k4/ (four Kraken films: K3's ladder escalates best up to its CALAMITY maelstrom; K4's MYTHICAL world event (red moon, eye) is the strongest; K2's arm-pulse cause and one-take camera; K1's continuous climb; all use weak stand-in chests and are too long).
- fight/lab/climb/ (the climb prototype: one chest bake, 0% still; its "NEXT: X" odds line is now REJECTED).
- fight/lab/chestevents/ (8 events with auras and stacking: keep the ideas, the rendering is weak).
- fight/lab/upgrade/ (5 upgrade causes in continuous motion: the motion craft is right; avoid its solid white fills).
- fight/lab/chest/kraken.js (KRAKENGIFT: the kraken delivery: eye, arm, the gift) and chest/finale2.js (the hero pose and EQUIP NOW / COLLECT).
- docs/redesign/v3/fxkit/pages/shared/people.js (the captain and crew), docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/ (36 weapons), chest/deck-*.png (deck layers), shared/jersey25.woff2 (the font 'Jersey 25').
- RESEARCH: docs/research/cinema/C1.md (anime and film), C2.md (jackpot grammars, with the ethics filter), C3.md (top-tier summons), with boards; docs/research/references/ (snipe, eggs, rng, grades, climbs, chests).

## 8. The toolkit shape (REVEALKIT; the same shape in all three builds, so parts can move between them)
One JS file per module under your folder's kit/: CAM (zoom steps under flashes, parallax rig, Dutch tilt swap, directional shake with size = meaning, letterbox thin/thick/closed), IMPACT (two-tone frames per tier, hit-stop, black flash, white outlines, a FLASH GUARD: no more than 2-3 big brightness flips per second, no saturated full-screen red flicker), ZONE (palette worlds in 3 hard steps), WORDS (tier stamps, the evolving word, rollups, stickers), COUNTER (the luck counter character), CUTIN (panels with busts and light), FX (pooled particles, motes on curved paths converging, coins, lightning, foam), ACTORS (shoal, kraken, gulls: enter / act / exit only), SEALS, TRANSITIONS (blackout, eyelid, shatter, deep), TIMELINE (beat sheets as DATA: [{t, module, action, params}], with the ratchet and symmetric-suspense rules, skip-to-result that holds the final state, input freeze windows, seek(ms)), AFTERGLOW. Write kit/README.md with each module's API.

## 9. Which files are current and which are stale
CURRENT: docs/OWNER-LOG.md, docs/atlas/brainstorms/BS-182-1..5 (THE BLUEPRINT), docs/research/cinema/C1-3.md, docs/research/references/*, docs/DECISIONS.md (the newest entries at the bottom: flat 2D front-view chests; no next-step odds; temper; cuts at shot pace never mid-upgrade; every chest starts at COMMON), docs/briefs/138-art-common.md, tools/*.py.
MIXED (background, partly superseded, never binding): docs/atlas/CLIMB.md (its odds line is rejected), docs/REVEAL-BIBLE.md, docs/briefs/ART-DIRECTION.md (rule 3, the rarity colours, IS binding), docs/briefs/PACK-CHEST.md.
STALE: docs/NORTH-STAR.md (partly), docs/DOPAMINE.md, docs/briefs/COMMON.md, TEMPLATE.md, every brief below 127, CLAUDE.md's text about src/ and Blender.

## 10. Technical
- Your folder (you own ONLY this): docs/redesign/v3/fxkit/pages/fight/lab/reveal5/<d1|d2|d3>/: reveal.html, reveal.js, kit/*.js, kit/README.md, NOTES.md, MIDPOINT.md, outputs reveal5-*.png, dumps in dump/ (delete big dumps when done; keep the scripts). Copy code or art from other folders into yours rather than editing them; read the shared revealkit-art/ folders but never write to them.
- A static server on 127.0.0.1:8765 serves /home/user/Ny mappe/docs/redesign/v3 (your page: http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/<id>/reveal.html). If it does not answer, start your own on 8820 + your number (python3 -m http.server 882N --bind 127.0.0.1 from that root, in the background).
- Playwright and Chromium are pre-installed (require('playwright'), chromium.launch() with no options). Viewport 1280x720.
- The page: plays a showcase on load; on-screen buttons for chest TYPE (REGULAR .. KRAKEN'S), forced outcome (rarity per seal or final rarity, grade), path presets 1-7, variant switches, replay, skip; nothing needs a URL to be typed. window.REVEAL = { ready, play(opts), seek(ms), t(), dur(), state(), beats() }.
- Performance: smooth in Chrome on an ordinary PC: pre-bake sprites; never ctx.filter or getImageData per frame; pool canvases; check with node tools/wb/gpucost.js <url> 30 (PASS).

## 11. Method (adapt it, but keep the order)
1. Read sections 2-4 here and ALL FIVE loops; open every picture in section 3; skim the three research catalogues. Write your own checklist of his asks and the loop-5 tests in NOTES.md.
2. TIMELINE + CAM + COUNTER + SEALS first; path 1 running end to end in simple shapes.
3. All seven paths in BLOCKING with the right timing. Then write MIDPOINT.md (what runs, lengths per path, your doubts) and reveal5-watch-path<N>.png for each path (one frame every 250 ms, labelled). The lead will look at it and may message you.
4. The set pieces in detail from the TOP down: CALAMITY and the black screen, MYTHICAL, LEGENDARY, then EPIC and below, then the arrivals, the open, the weapon, the temper, the end.
5. Swap in the artists' art as it lands; judge it in context.
6. Film, judge on CONSECUTIVE frames, fix, repeat. Polish. Say plainly what is LOW QUALITY and fix it.

## 12. Checks before you report (numbers in NOTES.md)
- 0 page errors / console errors / failed requests on every path.
- 30 fps dumps of all seven paths (via seek); python3 tools/motionlint.py on each: still stretches only at named holds; hard cuts only at planned shot cuts, never during an upgrade.
- The black screen: at least 1.0 s where every pixel is near black (measure it).
- Symmetric suspense: the charge frames of a seal that climbs and one that does not are identical until the resolve frame (measure: pixel difference 0 until resolve).
- Flash guard: count big brightness flips per second (max 3).
- Salience (python3 tools/salience.py) on every tier's hit frame: the chest is the hottest region.
- reveal5-ladder.png (one frame per tier at its peak, same chest), reveal5-LvsM.png (LEGENDARY vs MYTHICAL peaks side by side), reveal5-gap.png (REGULAR vs KRAKEN'S at matching moments), reveal5-black.png (the 12 frames around the black screen), reveal5-end.png (the end screen), reveal5-watch-path1..7.png.
- gpucost PASS; pixelgrid (python3 tools/pixelgrid.py) on a chest and a bust in a reveal frame.
- Your checklist of his asks and the loop-5 tests, each MET / PARTLY / NOT with frame times.

## 13. Never
No sound. No phone layout. No publishing (the lead ships after checking). No edits outside your folder. Never read env files, keys or secrets. Nothing that costs money; no image-generation AI. No odds or "next" text during the climb. No solid white fills; no full-screen white. No actor on screen without a job. Do not research or raise the licensing of anime characters. Times only from date -u. Reference images are for study only.

## 14. Report (under 250 words)
Your variant; what you built (paths and their lengths); your three strongest moments and three weakest (call LOW QUALITY what is); the acceptance tests MET / PARTLY / NOT; which art you used from the artists and what is still placeholder; what you did NOT check.
