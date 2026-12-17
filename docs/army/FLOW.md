# THE FLOW MOCKUPS (owner entry 186): from the real game screen to REWARD! to the chest, the whole thing, to the end, and back
Written 2026-12-16 18:57 UTC by Opus 5.5. Read docs/army/README.md first (his words, refs, fixed rules); then this file; then the round-2 pieces your flow uses (docs/army/LEARNINGS-R1.md + LEARNINGS-R2.md have my judged verdict on each, with times).

## His words (186, verbatim)
"Keep running without be, see the potential in everything, make some mockups of how it goes from the boss is defeated to like REWARD! To which chest, the whole thing, to the end. Perhaps how it goes from the regular game to this with all the buttons and stuff 1:1 of the real game. They should dissapear during cinematic tho as your probably understand. Go creative, liie you have been doing"

## What a flow is
ONE continuous film (and page) that starts IN THE REAL GAME and ends back IN THE REAL GAME:
1. THE FIGHT, 1:1 as the real game looks: the real fight page with ALL its HUD (top: portrait + LV, PAUSE, AUTO, the stage bar THE HARBOUR WARDEN with skulls, 1x, SETTINGS, gold; MODES, DMG/S; bottom: crew status, captain HP, the four skill cards WEAPON / STYLE / FRUIT / ULTIMATE, the nav bar HOME / FIGHT / FISHING / REROLLS / TRAIN / MORE). 2-4 s of the boss's last moments.
2. THE BOSS FALLS -> the HUD LEAVES (each piece exits with intent: slides off its nearest edge, or folds, or is pulled into the event; never a lazy global fade) -> BOSS DEFEATED -> REWARD! -> WHICH CHEST (the chest type's arrival, docs/army b15).
3. THE CLIMB AND THE SET PIECES of your path (assigned below), at their real pace (shots >= 1.2 s, never rushed: "INSANELY fast I cant even process" was his rejection, 169).
4. THE WEAPON: silhouette -> ignite -> the captain holds it up -> THE TEMPER F -> S -> the end card (POWER, "+N% vs yours", "1 in N" rolling up, EQUIP NOW / COLLECT, no timer).
5. BACK TO THE GAME: the player taps EQUIP NOW (simulate the tap), the HUD comes BACK (each piece returns), the WEAPON skill card now shows the new weapon, the captain on the deck now holds it, the next stage starts (STAGE II). The return is part of the reward: the player sees what changed.

## The real game (read-only; never edit it)
- The real fight page: http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html (?boss=1 starts at the boss; ?loot=1&boss=1 is the current plunder/defeat version). Source: docs/redesign/v3/fxkit/pages/fight/lab/slice2/ (read NOTES.md, NOTES-hud.md, NOTES-defeat.md). The world and the HUD are SEPARATE canvases: #fight (the world) and #hud (the UI), so you can capture each layer on its own with Playwright (toDataURL per frame) and animate the HUD pieces in your own canvas. Cut each HUD piece by its bounding box from the #hud capture.
- Copy whatever you need INTO YOUR OWN FOLDER (captured PNG frames, sprites). Never modify slice2 or any other folder.

## Rules (on top of README)
- All the army rules hold: flat 2D pixel art, one pixel size per shot (STAGE.shot(k) / present), the rarity colours, CALAMITY colours only at CALAMITY, no odds or NEXT text, the ratchet (honest suspense), at most 3 big brightness flips per second, the chest at least 240 of 720 px at every climax, no sound.
- Steal freely from every round-1/round-2 piece (code included: copy into your folder) and credit it in NOTES.md. Fix the weaknesses my verdicts name when you reuse a piece.
- The weapon art: use army/w1 or army/w2 weapons if they exist when you get there (they are being drawn now), else b13's sword; say which.

## Deliver (your folder: docs/redesign/v3/fxkit/pages/fight/lab/army/<your id>/)
- index.html + piece.js (+ your files): the flow, playable.
- film.mp4, watch.png, strip.png (army/_template/film.js), and STORYBOARD.png: 12-16 key frames in order with a one-line caption each (what the player sees and feels), made for the owner to read at a glance.
- NOTES.md (beat sheet with times; which pieces you used and how you fixed them; how each HUD piece leaves and returns) and LEARNINGS.md (what worked, what failed, 3 do's, 3 don'ts).
- Report under 150 words: your flow in one line, strongest and weakest moment with times, total length, the HUD exit/return in one line, file paths.
