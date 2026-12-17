# THE ARMY: one set piece each, real creative freedom, learn in detail, then the next army. Written 2026-12-16 17:42 UTC by Opus 5.5 (owner entry 185).
This is the ONE entry point. Everything you need is in this folder or named here. Many other files in docs/ are OLD: do not use them unless this page names them.

## Why you exist (his words)
"Do we want to unleash an ARMY, to get tons of variations, with all having somewhat creative freedom, whether its some freedom on the cinematic feels, or they all get 1 thing they get creative with? So that we can learn from each and every one of them in DETAIL, and then unleash a new army of new ones? And so on? That is my thought, but I need you to be sure they have everything they need." (185)
You are one soldier of ARMY ROUND 1. You own ONE piece of the chest reveal and one creative focus (your prompt names both). You have real creative freedom: the blueprint describes one way; if you believe another way is BETTER for his words, do it, and explain why. What we learn from you, in detail, shapes round 2.

## Read and look at these FIRST (in this order; do not skip)
1. HIS-WORDS.md (this folder): every message he wrote about the reveal, VERBATIM. This is THE SPEC. Pay special attention to entries 169, 171, 172, 173, 175, 182, 184.
2. REFS-INDEX.png (this folder), then open every picture in refs/ that relates to your piece. Their file names say what he LOVED or REJECTED. The five pictures he sent back in entry 182 are refs/01-05: 01 he LOVED (the luck counter), 02 he LOVED the bottom row (THE TEMPER grade), 03 has potential but LEGENDARY and MYTHICAL look the same, 04 has dopamine ideas he does not know how to use, 05 has a cool scene change but the tentacle is "there at all times".
3. The BLUEPRINT, five brainstorm loops sent to him: docs/atlas/brainstorms/BS-182-1.md ... BS-182-5.md (all five; at minimum loops 2, 3, 4 and the sections of loop 5 about your piece).
4. The research for your piece: docs/research/cinema/C1.md (anime and film), C2.md (jackpot grammars; read its ETHICS filter, section 0), C3.md (top-tier summons).

## The rules that are NOT up for creative freedom
- Flat 2D pixel art (no 3/4 perspective, no modelled 3D light), hard pixels, one pixel size per frame (whole-step zooms only under a flash), dark outlines, hue-shifted ramps.
- Rarity colours, fixed: COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY = navy #0B1026 + teal #19D3C5 + foam #E8FFF9 (never used below CALAMITY; never orange, never a rainbow).
- No odds or "NEXT" text during the climb (182). "1 in N" only on the END screen (EPIC+), rolling up to its value (184).
- THE RATCHET (honesty): every hint is a true promise; suspense looks identical whether or not the next step comes; celebrations match results. No fake near-misses.
- Every higher tier is a NEW KIND of event, never the same thing in a new colour (182).
- Nothing on screen without a reason; things enter when they act and leave after (182).
- No solid white fills, no full-screen white, at most 3 big brightness flips per second.
- MOTION FIRST and GOOD LOOKING ("THE MOST IMPORTANT IS GOOD LOOKING", 171); never rushed ("INSANELY fast I cant even process", 169).
- No sound (a standing rule). Mythic, not horror (young audience).

## How to build (the shared starter: use it, so all pieces are comparable)
- Your folder: docs/redesign/v3/fxkit/pages/fight/lab/army/<your id>/ (create it; you own ONLY it). Copy army/_template/index.html into it and write your piece.js: window.PIECE = { dur: ms, init(S) optional, draw(ctx, t, S) }. The STAGE (army/_template/stage.js) gives you: S.drawDeck(ctx, {zoom, cx, cy, dx, dy, tint, tintA}), S.chest('r2a'..'r2d', rung 1..7 | 'open7' | 'c1-open' ...) = the round-2 chests (r2d = the KRAKEN'S chest), S.sprite(ctx, img, x, yBottom, scale), S.letterbox(ctx, 0..1), S.text(ctx, s, x, y, px, fill, outline), S.R (rarity colours), S.ease, S.seg(t, a, b). Read stage.js (short). You may add your own files (more .js, .png) in your folder. Example: army/example/.
- A server on 127.0.0.1:8765 serves docs/redesign/v3 (your page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/<id>/index.html). If it does not answer, start one: cd "/home/user/Ny mappe/docs/redesign/v3" and python3 -m http.server 8765 --bind 127.0.0.1 (in the background).
- FILM IT (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/_template/film.js <your id> 30 <ms of your key moment> -> dump/ frames, film.mp4, watch.png (every 250 ms), strip.png (36 consecutive frames at the key moment). LOOK at watch.png and strip.png (the PNGs; you cannot watch the mp4): judge MOTION on consecutive frames. Also run python3 tools/motionlint.py <your folder>/dump.
- Shared art EXISTS (finished in round 1) in docs/redesign/v3/fxkit/pages/fight/lab/revealkit-art/ (busts = crew faces with expressions, seals, creatures = fish shoals and the kraken's eye, world = golden hour, blood night, the maelstrom from above): use it when you need it (see each folder's manifest.json and preview.png; WARNING from round 1: art B's maelstrom pulled all four breaks to the SAME ending picture, so use it as a tool, not as your idea); otherwise draw your own (that is part of your exploration).
- Performance: no ctx.filter or getImageData per frame; pre-bake; pool.

- (added 18:13 UTC for round 2) ONE pixel size per shot: draw the shot into `STAGE.shot(k)` (k=4 -> 320x180 art canvas, k=6 -> 214x120), then `STAGE.present(ctx, k)` once. Tested in example/ (3 art px -> 12 screen px at k=4). The old stage.js is kept as `_template/stage.js.bak-r1`.

## What you deliver (in your folder)
- index.html + piece.js (+ any files): the piece, looping, about the length your piece needs.
- film.mp4, watch.png, strip.png (from film.js), and dump/ (delete dump/ at the end to save space, keep the rest).
- NOTES.md: what you made, its timings, which of his words it serves (quote them), which blueprint ideas you used, changed or dropped and WHY.
- LEARNINGS.md (the most important file for the next army; be specific and honest): what you tried (including the versions you threw away), what WORKED and why, what FAILED and why, what surprised you, the 3 things the next army should try for this piece, and the 3 things it should never do. Concrete: frame counts, colours, sizes, timings.

## Never
Never read env files or keys. Nothing that costs money. No image-generation AI. No publishing. Never edit outside your folder. Do not research the licensing of anime characters. Times from date -u. Reference pictures are for study, never copied into the game.

## Report (under 150 words)
Your piece and focus, the strongest moment (with its time in film.mp4), the weakest (honestly), the top lesson for the next army, and your file paths.

---
# ROUND 1 ROSTER (your prompt names your id; each focus is a direction, not a cage)
- a01 THE BREAK: EYELID. MYTHICAL's peak -> the luck counter shatters -> the bars slam shut -> ~1.25 s black -> one teal pixel -> a line -> the eyelid opens onto the maelstrom seen from above -> the camera falls in -> CALAMITY built from frozen waves. (loop 3 G, loop 4 A11)
- a02 THE BREAK: SHATTER. The same moment, but the MYTHICAL frame freezes, goes grey, cracks and falls away in hard-edged shards into the black.
- a03 THE BREAK: THE DEEP. The sea wall crashes over the ship; we sink into the deep until it is black; a teal light far below; we dive into the maelstrom from inside.
- a04 THE BREAK: FREE. Invent a better MYTHICAL -> CALAMITY break than a01-a03. It must still be the biggest moment of the game and honest.
- a05 MYTHICAL: BLOOD NIGHT. The full MYTHICAL set piece in our own style: gold drains, the wind turns, red moon, storm, the sea rises, lightning down, the ship tilts, terror faces lit red from above, the counter catches fire, the kraken's red eye witnesses. (loop 3 F)
- a06 MYTHICAL: WOODBLOCK. The same moment, but the picture itself changes medium: a 3-colour (black, blood red, bone) print with hard lines and claw-shaped waves. (loop 4 A4, C1.md technique 17)
- a07 MYTHICAL: FREE. Your own MYTHICAL, as different from LEGENDARY as it can be.
- a08 LEGENDARY: SUNBURST AND COMIC PAGE. Reaction-first (the captain's face lit gold from below), the white-gold sunburst over the whole frame, coin rain, the 3-panel comic page of crew faces, the word slams in with a shine, the chest gains its crown. (loop 3 E)
- a09 LEGENDARY: FREE. Your own LEGENDARY: heavenly triumph, a new kind of event above EPIC.
- a10 THE LUCK COUNTER. The Snipe-style counter he loved (refs/01, code in fight/lab/luck/luck.js variant 1): the pop (squash, leap, shake, digits rolling like reels, sparks, land) on every cause, its visual levels by magnitude, the luck STREAM into the chest, catching fire at MYTHICAL, the strain, backwards roll, crack and SHATTER before the black, the transformed return. "I want like the luck shaking and popping upwards whenever something happens" (182).
- a11 THE SEALS AND THE LOW LADDER. Chains and wax seals on the chest; the tap; the strain; the SNAP that exhales vs the SNAP that SURGES; the DOUBLE!; and the rhythm of UNCOMMON -> RARE -> EPIC (colour, then light in the space, then gravity and the first camera punch). Make breaking seals the most satisfying thing in the game. (loops 2-3)
- a12 THE OMENS. The fish shoal: GOLD before a certain LEGENDARY, RED with the kraken's giant SHADOW before MYTHICAL, fleeing fish and an empty sea before CALAMITY; plus the look-ahead hints at the end of a boss fight (gulls flee, a fin). (loop 4 A3, A14; C2.md technique 5)
- a13 THE WEAPON AND THE END. The lid opens by tier; the weapon rises as a black SILHOUETTE, holds, IGNITES (tip-first for the biggest), slams into the captain's hand; then THE TEMPER (his pick: the blade fills F -> S, refs/02 bottom row; code in fight/lab/grade/grade.js v5); then the hero pose and the end card: name, rarity word, "1 in N" ROLLING UP (184), the grade seal, POWER the biggest number, "+N% vs yours", EQUIP NOW / COLLECT, nothing on a timer.
- a14 THE ARRIVALS. Each chest TYPE has its own verb: REGULAR dropped (thud), GOLD streaked, DIAMOND born from ice, RUBY descended through a crown of light, DEEP-SEA given by a waterspout, KRAKEN'S given by the kraken (the storyboard he loved, refs/07). The bigger the verb, the bigger the feeling. (loop 3 A)
