# COMMON BRIEF for every helper who builds a new page (written 2026-12-14 after owner entry 55). Read all of it, then the files it names.

## What this is
"Pirate Incremental": a 2D, UI-only, One Piece-inspired idle/incremental game for Roblox. There is no world and no avatar walking around, so each page must
amaze by itself. We prototype every page as a web page (1280x720 stage, pixel art) before it is built in Roblox. The fishing page is the finished example of
the bar: open http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1 (server root = docs/redesign/v3; if down:
`cd "/home/user/Ny mappe/docs/redesign/v3" && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &)`), play it with Playwright
(`require('/opt/node-tools/node_modules/playwright')`, chromium headless), take screenshots, LOOK at them.

## Read first (in this order)
1. `/home/user/Ny mappe/docs/NORTH-STAR.md` (the bar and the WOW gate).
2. `/home/user/Ny mappe/docs/PLAYBOOK.md` (36 rules learnt the hard way; every one applies to you).
3. `/home/user/Ny mappe/docs/pages/ORDER.md`: section 0 and the section about YOUR page.
4. `/home/user/Ny mappe/docs/reviews/2026-12-14-fishing-exit-gate.md` (what two strict reviewers failed on the fishing page: do not repeat those faults).
5. The real game for your page: `/home/user/Ny mappe/src/StarterPlayer/StarterPlayerScripts/Client/Pages/Page<Name>.lua`, its data in
   `/home/user/Ny mappe/src/ReplicatedStorage/Data/`, and `/home/user/Ny mappe/docs/game/` (15-pages-now.md and the chapter for your system). READ ONLY.
   Never edit anything in `src/`.
6. One finished module as a code example: `docs/redesign/v3/fxkit/sea/quests.js` (the quest board: judged "a place", the best panel) and how its lab page
   `sea/lab/quests/` tests it.

## Where you work
ONLY in `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/<yourpage>/` (make it). You may READ and load by script tag: `../../kit.js`, `../../kit.css`,
`../../sea/pix.js`, `../../sea/ui.js`, `../shared/state.js` (the one demo player; add fields you need at the bottom of that file, nothing else),
`../shared/people.js` when it exists (the avatar and enemies; do not draw your own people if it exists; if it does not exist yet, draw simple stand-ins and
say so). Never edit files outside your folder (except adding fields to shared/state.js). Web fonts: the game uses the pixel font "Jersey 25" (see how
sea/index.html loads it).

## The contract of a page
- One file `<page>.js` exposing `window.PAGE_<NAME> = { open(host, api), close(), test: {...} }` plus `index.html` that opens it full-stage at 1280x720.
  `test` holds hooks so a robot can play it (state, force, seek for frozen-time film strips).
- Pixel art only: hard edges, a 4 px art grid for the scene, no blur, no smooth vector rings, no CSS gradients on art (flat bands are fine), one pixel size
  per kind of thing. Canvases at whole-number sizes. Colour means rarity everywhere (grey common, green uncommon, blue rare, purple epic, gold legendary,
  red-pink mythical, white secret): never use those colours for something that is not rarity.
- NO text under 20 px; important text 28 px or more; never text on text; one queue for pop-ups. Chrome (frames, bars, lists) at most 18% of the screen
  when the page is at rest: the page is a PLACE with a scene (like the quest board on a wooden wall), never a dashboard of navy boxes and never a list of
  rows.
- The first screen has something ALIVE and one obvious thing to tap; the first tap pays off within 3 seconds.
- Every action has a real decision or a skill in it (an idle page still needs one choice that matters). Rewards follow surprise and anticipation
  (`docs/DOPAMINE.md`): variable results, near misses, a ladder where each step up ADDS a named new thing to the show.
- Numbers are placeholders (the owner: "Economy isnt being added yet"). Keep them in one KNOB object. List in your NOTES everything you invented that the
  real game does not have.
- Every effect must have a Roblox answer (ImageLabel sprite sheets, tweens, UIGradient, particles). Note any that has none.
- Sounds: you may reuse files in `docs/redesign/v3/fxkit/sea/sfx2/` and `docs/redesign/v3/sfx/`; do not generate new ones; nothing that costs money; no
  web requests that send project names, people's names or any key. Web research is allowed with neutral search words.

## Method (this is how the fishing page got good; skipping it is how it got bad)
1. ENTRY: write `BRIEF.md` in your folder: what the real page does today, what is weak, what the player's one decision is, what similar hit games do
   (research), your five different CONCEPTS (each one sentence + a rough still picture rendered in the browser, `concepts.png`).
2. Judge the five as a hostile art director and as an 11-year-old Roblox player. Pick one (or merge two). Say why the others lost.
3. Build it. For every part the eye rests on, make at least four variations side by side (`lab/*.png`) and pick strictly. Characters and showpieces are
   judged ENLARGED frame by frame (close-up sheets), never from small strips.
4. Test like a player with real mouse clicks: every button after every other button (sequences, not single presses), 3 fresh loads, a random-click fuzz
   of at least 150 actions; no console errors; nothing can get stuck; closing mid-animation loses nothing.
5. Measure: chrome share at rest, smallest text, time from first tap to first reward, length of the core loop.
6. Three polish passes: each time, screenshot every state, write down the ugliest thing, fix it.

## Deliver (and report in under 350 words)
`index.html`, `<page>.js`, `BRIEF.md`, `NOTES.md` (what was built, what was invented, what is weak, how to repeat the checks, Roblox notes), `concepts.png`,
`final.png` (the page at rest), `sheet.png` (a contact sheet of 8 to 12 key moments), `check.js` (the robot test, must print errors []). Be blunt about
what is still weak: a report that hides a weakness is worse than a weak page.


## ADDED 2026-12-14 after owner entry 61 (READ: this overrides anything above that reads as "avoid text")
The owner could not understand the first two pages. Read docs/research/2026-12-14-brainstorm-8-why-pages-were-not-understood.md in full. Every page must pass the understanding tests U1 to U11 there, lives inside the shell (pages/shared/shell.js; bottom 76 px and top 60 px of the 1280x720 stage belong to the shell, the page draws no currency pills of its own), and pairs its scene with a linked LEDGER. Keep the scene, the theme and the spectacle: add understanding on top.
