# Brief 281: DREADTIDE as ONE GAME: a new artifact where every page is reached through the game's own menus, fishing included
Written 2026-12-17 03:14 UTC by Opus 5.5 (main session). This is the plan AND the brief for the integrator.

## His words (verbatim, OWNER-LOG)
- "Do you want to make a new artifact page with all the stuff, so its not filled up with old stuff like "reveal common", also like a page where its all ONE game, where its all in the "more button" stuff aswell? it would have to be made properly, also make sure fishing is tied in too, so it doesnt like go weird when i swap to fishing, youd have to prob update the fishing page somewhat." (281)
- "Remember "JOBS", is where fishing is gonna be, and jobs is removed" (281)
- "I dont think we have train anymore either, or rebirth," (281)
- "REALLY BRAINSTORM HOW YOU'RE GOING TO DO THIS FLAWLESSLY." (281)

## What I found (FACT, 03:12 UTC, looked at in the browser)
- There are TWO different bottom bars today:
  - The FIGHT page (slice2) draws its own dock: HOME, FIGHT, FISHING, REROLLS (locked), TRAIN (locked), MORE. It does not mount the shell.
  - FISHING (sea/out) and the new pages mount the shared shell (shared/shell.js), whose dock is HOME, FIGHT, JOBS, REROLLS, TRAIN, MORE.
  - Switching between them changes the bar under your finger. That's the "goes weird" he feels.
- Wallets: the fight shows its own coin counter; fishing has its own top plates; the shell shows Beli, gems and pearls from PLAYER (shared/state.js). PLAYER only moves between pages with SHELL.mount({persist:true}).
- The workbench artifact is a LAB: tabs in an iframe wrapper, test buttons. It stays as the lab; the game gets its own artifact.

## The design (decided; he can swap anything with one word)
1. ONE DOCK on every page, the shell's, with 6 slots: FIGHT · ARMORY · SKILLS · ROLLS · FISHING · MORE.
   - FISHING takes JOBS' place (his 281).
   - HOME, JOBS, TRAIN and REBIRTH are gone: no home page exists, because the fight IS home.
   - STORE is reached from the "+" on the gem counter in the top strip (the standard Roblox place) and from MORE.
2. MORE holds only REAL pages: CREW, DAILY, BATTLE PASS, STORE, LEADERBOARDS, GUILD, plus SETTINGS (a pop-up). No grey "coming" tiles. Red badges where something waits (a daily claim, a pass tier).
3. ONE TOP STRIP everywhere: name + level, Beli, gems (+ = STORE), pearls. Pages never draw their own counters (shell rule 3).
4. ONE WALLET and ONE SAVE:
   - PLAYER (shared/state.js) is the only wallet. Fight coins, fish sales, daily coins and store gems all write to PLAYER and call PLAYER.changed().
   - Every page mounts with persist:true, and the save also goes to localStorage, so a reload keeps it.
   - "New game" lives in SETTINGS.
5. THE FIGHT keeps its layout. Its own dock is REPLACED by the shell's dock (same height, same place). Its coin counter becomes the shell's top strip, or reads PLAYER.beli. Nothing else in the fight moves.
6. FISHING is updated only where it touches the rest:
   - its own dock and top plates are removed in favour of the shell's (it already mounts the shell);
   - "EXIT FULLSCREEN" is hidden in the game;
   - fish sell into PLAYER.beli.
   Its play, art and feel stay exactly as approved. This opens the freeze ONLY for integration, by his 281.
7. NO LAB IN THE GAME:
   - test buttons ("+1 TIER (TEST)", "HIT HIM (TEST)", "EARN PASS XP", demo notes) only show with ?dev=1;
   - the old REVEAL/CHEST/HERO tabs are not in the game.
   - DAILY and BATTLE PASS use the current pages until he picks a concept (A/B/C).
8. THE CHEST IN THE FIGHT is ON by default in the game (the chest2 flow): kill the boss, the chest lands, then EQUIP or KEEP. The weapon goes to PLAYER and shows in the ARMORY.
9. The same transition (the shell's wipe) between every two pages, and the same font and scale-to-window.

## Phases (each one checked by me before the next)
- P0 AUDIT: for every page, its files, whether it mounts the shell, its own counters/docks/test buttons, what it reads from and writes to PLAYER. Output: game/AUDIT.md.
- P1 SHELL v2:
  - the new tab set and MORE list;
  - the gem "+" goes to STORE;
  - routes for every page;
  - ?dev=1 for test buttons;
  - persist + localStorage.
  - It stays backward compatible: same API; pages built today must still work.
- P2 FIGHT + FISHING ON THE SHELL: the fight's dock replaced, the fight wallet goes to PLAYER, fishing's dock and plates removed, fish sell into PLAYER.
- P3 DATA LINKS (the minimum that makes it ONE game):
  - boss chest weapon → PLAYER.weapons → ARMORY;
  - ARMORY equip → the fight's WEAPON card;
  - SKILLS loadout → the fight's cards;
  - DAILY chests → PLAYER.chests (opened in the fight later; say so honestly);
  - coins earned anywhere → the top strip everywhere.
- P4 THE ARTIFACT:
  - a bundler (a copy of tools/wb/ship.py → tools/game/ship.py with its own build dir and manifest) crawls EVERY page and every lazy file (skill films, chest art, fishing art);
  - a new artifact "DREADTIDE" whose index.html opens straight into the FIGHT.
- P5 THE ROBOT (tools/game/robot.js), on the local bundle served exactly as the artifact will be:
  - from a fresh save, open the game, then tap every dock tab and every MORE tile from every page;
  - on each arrival assert: the right page; the lit tab; 0 page errors; 0 console errors; 0 failed requests (no 404); the wallet unchanged by navigation; the top strip values equal PLAYER.
  - money flows: earn coins in the fight → the store's top strip shows them; sell a fish → Beli goes up; claim the daily → a chest is added.
  - reload → the save is kept.
  - a contact sheet of every page at 1280x720 for me to look at; tools/pixelgrid.py on every page; tools/wb/gpucost.js per page.
- Only then: the link to him, with what works and what doesn't yet.

## Rules for the integrator
- Back up every shared file before the first edit (file.bak-281).
- Never break a page another helper is building right now: armory/, rolls/, crew/, treasury/ and guild/ are being built or polished. Use the shell API only, and change no page's own files except the fight (slice2: only its dock and counter) and fishing (sea/out: only its dock, plates and wallet).
- defeat.js and defeat.css (lane J) stay untouched. src/ and the LIVE demo are untouched.
- No new sounds, no image AI, no phone layout.
- Run `python3 tools/briefs/banned.py` on your notes.
- Report at the end of EACH phase (P0, P1, P2, P3) to me and wait for my go before the next. Weak points first, every claim backed by a test or a picture.
