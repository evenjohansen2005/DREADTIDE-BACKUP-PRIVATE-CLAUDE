# Brief 307-A: the fight shows YOUR crew and YOUR fruit (HANDOFF 9 item 2, fight side)
GOAL (what he will SEE): the two mates standing behind the captain are the two he put on deck on the CREW page (a KUROSHIO he rolled stands there and fights); card 2 says CREW (the front mate's move) instead of STYLE; card 3 FRUIT is the fruit he rolled on the ROLLS page.

Written 2026-12-17 by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123 (wherever an old doc says "/home/user/Ny mappe/X", read the repo root + X). Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (running; if it is down, start it yourself: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git (I commit after checking). Do NOT publish anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "Keep going, an extra for you aswell is that if you feel any page feels off like the art isnt the best it could be, improve that too." (307)
- "When I get a weapon its all cool looking, i go to armory and its swapped to some sloppy low quality, different item but same weapon / rarity, but then I go back to fight, and it kept the same sloppy weird thing" (294) -> the rule: ONE item = ONE identity everywhere. The same holds for a crew mate and a fruit.
- "really get creative on the crew : why will people want them?" (276)
- "the fruits can be rollable on like a roll page or something?" (269)

## Decided (do not re-open)
- Card slots are WEAPON / FRUIT / CREW / ULTIMATE (DECISIONS 2026-12-17 02:44, Q8). STYLE goes.
- The WEAPON card stays exactly as today (the held weapon's own card). Do not touch weapons, chest2/, the forge.
- Crew mates are our 10 originals: wren, sorrel (today's two) + knox, vesper, nettle, fathom, kuroshio, marrow, barnaby, biscuit (crew/art/rigs.js = window.C276_RIGS, engine recipes; their moves and numbers: crew/lab/c276/crew.js lines 7-14 and skills/skills.js lines 48-62, skill ids 'c-<mate>').
- Fruits: gulls, salt, undertow, lantern, moonfall (rolls/rolls.js lines 19-24).

## THE DATA CONTRACT you READ (brief 307-B writes it in parallel; read it with defaults, never crash on a missing field)
- `PLAYER.crew = { owned: { <mateId>: { stars, copies } }, deck: [frontId, behindId] }`. Missing (old save, lab page, ?noshell) -> deck = ['wren', 'sorrel'].
- `PLAYER.fruit = { id, stars } | null`. null = the player has no fruit yet (a NEW GAME starts with none; the first roll on ROLLS is free).
- `PLAYER.loadout = { weapon, fruit, crew, ultimate }` (exists; you keep reading weapon/ultimate as today).

## Read first (only these)
1. docs/briefs/COMMON.md, docs/briefs/HIS-TASTE.md, docs/DISLIKES.md (sections 1-2 and the 266-299 table).
2. docs/HANDOVER-TECH.md sections 2.5 (CREW drawing), 3.8 (cards through SPLIT), 5 (EXT), 9 (cookbook: a new skill card). Line numbers there are stale: search by function name.
3. docs/redesign/v3/fxkit/pages/fight/lab/slice2/: slice.js (S.crew, drawCrew, crewUpdate, crewShot, healTick, CARD, mkCard, cards, setCard, fire, state()), shellbridge.js (loadout()), hud.js + hud-extra.js (the card face, the crew plates), crewsig.js (header only), index.html (script order).
4. docs/redesign/v3/fxkit/pages/crew/art/rigs.js and crew/art/mates.js line 50 (how the page pushes the rigs into RIG.CREW); crew/lab/c276/busts.js (the faces, for card pictures and plates).

## Files you own (and ONLY these)
- docs/redesign/v3/fxkit/pages/fight/lab/slice2/: slice.js, shellbridge.js, hud.js, hud-extra.js, hud.css, hud-extra.css, index.html, crewsig.js. You may ADD new files in slice2/ (e.g. crewdeck.js) if that keeps slice.js smaller.
- Do NOT edit: chest2/*, warden.js, defeat.js/defeat.css (lane J: never), world.js, deaths.js, cast2.js, wpn.js, anything outside slice2/ (crew/, rolls/, skills/, shared/ belong to brief 307-B; fight/lab/crewfruit/ belongs to brief 307-C).
- PRE-MORTEM: slice.js already holds my change of today (block `PROG`, the saved level/wave: keep it working, it is tested by the save check below). defeat.js in the source is lane J's unreviewed file: never touch it.

## What to change (numbers are the spec)
1. CREW ON DECK. Load crew/art/rigs.js before slice.js and push C276_RIGS into RIG.CREW once (as crew/art/mates.js does) so `E.mateH(id)` works for all 10 ids. Build `S.crew` from PLAYER.crew.deck (2 mates, same spots KN.crewX / crewY as today: deck[0] = front = today's wren spot). Every mate keeps today's crew machinery: HP pool (KN.crewHp), bars, down/up, guard, the plates in the HUD (name + bust face + job line), the defeat summary. ROLE by mate: healers = sorrel, nettle (today's heal tick: +55 every 8 s); everyone else = a shooter using today's crew shot (GUN), except knox and kuroshio = MELEE dash-cut (re-use the captain's dash/slash timings KN.dashMs/slashHit at 0.6x damage; if that is more than a small change, keep GUN and say so). Wren and Sorrel must look and act EXACTLY as today when they are on deck.
2. CARD 2 = CREW. The slot label is CREW (hud). Its skill = the FRONT mate's move: name (ANCHOR UPPERCUT, CHECKMATE, STING OPERATION, ECHO, ONE STROKE, UNSEAL, STILL GOT IT, SNACK TIME; wren FULL BROADSIDE, sorrel LAST BOTTLE), word, recharge sec and reach from skills.js 'c-<mate>' rows, power scaled into the fight's table (a RARE move ~ keel's power, EPIC ~ moon's, LEGENDARY ~ 1.5x moon, MYTHICAL ~ sky's; write the table in a comment). The card picture = the mate's bust face (busts.js), drawn on the card at a whole pixel scale (no smooth scaling: his 286 "does it have the right pixel count, it feels like choppy just looking at it").
3. CARD 3 = FRUIT from PLAYER.fruit (gulls / salt / undertow / lantern / moonfall). Picture = the fruit's own drawing from rolls.js (whole pixel scale). PLAYER.fruit null -> the card shows an empty socket with the word ROLL, never charges, never fires (no new button: it is the existing card in a locked look; the card only says where a fruit comes from).
4. ONE CLIP TABLE. At the top of your module: `CLIPMAP = { '<moveOrFruitId>': '<clip key>' }`. Brief 307-C is making the real clips right now with keys `cf/<id>` (cf/gulls, cf/salt, cf/undertow, cf/lantern, cf/moonfall, cf/knox, cf/vesper, cf/nettle, cf/fathom, cf/kuroshio, cf/marrow, cf/barnaby, cf/biscuit) in the folder fight/lab/crewfruit/ (file crewfruit.js, registering DJ clips). Load `../crewfruit/crewfruit.js` with onerror="void 0" BEFORE slice.js; when `DJ.DEFS['cf/<id>']` exists use it, else a STAND-IN from today's 8 card clips chosen by reach (ONE/FRONT -> keel, ROW/PIERCE -> wire, ALL/EVERYTHING -> moon, a heal -> the existing heal + band only). Wren's and Sorrel's moves: keep today's behaviour (crewsig/crewlife if wired, else a stand-in). state().cards says per card whether it plays its own clip or a stand-in (`own: true|false`).
5. The ULTIMATE card and the WEAPON card are unchanged. Nothing else on the HUD moves.

## Do NOT
No phone, no sound, no new systems or buttons, no signs or arrows, no white-fill hit flashes, nothing outside owned files, no publish, no git.

## Check (desk 1280x720)
- `node docs/redesign/v3/fxkit/game/p3-robot.js` and `node docs/redesign/v3/fxkit/game/p3-weapon.js` from the repo root: 0 fails, 0 errors (afterwards restore their json with `git checkout -- docs/redesign/v3/fxkit/game/p3-robot.json docs/redesign/v3/fxkit/game/p3-weapon.json` and delete the game/p3 and game/weapon picture folders: they are run output). Exception: you may run git ONLY for that checkout.
- The save check: `node /tmp/claude-0/s/221222728680/scratchpad/play/save.js` must still print SAME lv true ... errors 0.
- Your own robot (new file slice2/crew-robot.js): for 4 deck pairs (wren+sorrel default; kuroshio+biscuit; knox+nettle; marrow+barnaby) and 3 fruit states (null, gulls, moonfall) set PLAYER via the page (localStorage save or a test hook), open the fight with ?chest=2&game=1, screenshot at 4 s, fire the CREW card and the FRUIT card (SLICE.tap), log 'card' events; print per case: deck ids drawn (from state()), card names, own/stand-in, page errors. Make a contact sheet of the 4 deck screenshots (crew-sheet.png) and a 16-frame strip at 50 ms of ONE STROKE firing (crew-strip.png). LOOK at both enlarged before reporting.

## Report (under 150 words, weakest first)
Numbers, files changed, what is a stand-in, what still looks wrong (e.g. a mate whose sprite clips or floats on deck), what you did NOT check. No praise. One round, then stop.
