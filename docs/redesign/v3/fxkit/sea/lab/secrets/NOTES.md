# SECRETS lab: one hidden thing per zone (2026-12-14)

Owner: "One hidden secret, I like it, make it secret but cool like visible."
Result: `../../secrets.js` (`window.SECRETS = { draw, tap, list }`). This folder is the harness and the evidence.

## How to repeat
Server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`. All scripts are run from this folder.
- `node capbg.js` : real screenshots of the built page (`out/index.html`), stage only, 1280x720, one per zone camera, into `bg/c<cam>.png`.
  They are the backgrounds of every sheet (the page's own secrets are switched off for these pictures).
- `node shot.js 'z=3' z3.png` : the variant sheet of a zone (`va.js` zones 0-3, `vb.js` 4-6, `vc.js` 7-9). Per variant: whole screen at half size | quiet | the tell | found.
- `node shot.js 'final=1' final.png` : secrets.js itself, ten pairs (not found at its tell | found), 1:1.
- `node shot.js 'film=2' x.png` : one wake-up show in ten frames. `film.png` = zones 0, 2 and 8.
- `index.html?live=5` : secrets.js running on a zone's screen; tap it.
- `node check.js` : taps (hit / miss / on the line / twice), every rectangle on the 4 px grid, nothing drawn off screen, rectangles per secret, ms per draw.
- `node inpage.js` : the CURRENT secrets.js inside the REAL wired page (it replaces `out/secrets.js` on the fly, nothing on disk changes): camera on each zone,
  a real pointer click on the secret, picture before and 2.6 s after -> `inpage.png`.

## The ten picked, and why (three real pictures per zone: z0.png ... z9.png)
Named faults used: HIDDEN (too hidden to ever find), BUTTON (too obvious, reads as a thing to press), SMALL (not cool at game size), NO TELL (the tell does not read),
COPY (seen before, nobody is surprised), TWICE (the same object as another zone), RISK (may not work in the real page).

| zone | picked | the other two | why |
|---|---|---|---|
| 0 Shallows | SOMEBODY LIVES IN THE LAMP (A and B merged) | A lamp under the pier: COPY (it is the owner's own example, plain). B bottle with a tenant: funniest tell, but TWICE (zone 4 is a bottle). C the duck that looks down: RISK (half of it is above the water line, which the page paints itself) | the lamp's found state is a warm light on the idle screen for ever; the tenant's eyes in the dark glass are the tell |
| 1 Reef | THE CLAM WITH A ROOM INSIDE | B balloon fish: found state SMALL. C teapot that walks: fine, less of a surprise | the crack of warm light with an eye in it reads at half size; the room is the best found state of the ten |
| 2 Open Blue | THE MINE THAT WANTS A PARTY | A the school that asks: FIRST PICK, THEN DROPPED after the real page: small pale fish, drawn under the page's big fish shadows = HIDDEN (see below). C paper plane: SMALL | big, dark, a face; the fuse is a fear, the party is the surprise |
| 3 Twilight | THE JELLYFISH WITH A SWITCH | B cuckoo clock: SMALL, NO TELL (a pendulum always moves). C the moon that fell in: good, second place; BUTTON-ish (it glows before it is found) | it hides among the real jellyfish; only the cord with the brass knob and a stutter of light give it away |
| 4 Wreck | THE STORM IN A BOTTLE | B the chest that bites: COPY (a mimic). C the painting that watches: flat, SMALL | lightning inside glass in dark water is the strongest tell of all; found: the sun is out |
| 5 Abyss | THE DRINKS MACHINE | B the phone that rings: good, second place. C the head that listens: SMALL tell | a drinks machine at this depth is the "what?" of rule 3; it hangs just above the giant stone fingers, as if they reach for it |
| 6 Trench | THE ANGLER WHO READS | B the sign that says OPEN: BUTTON (a sign is interface). C the cat in a helmet: SMALL (a black cat on black) | a tiny bookworm next to the colossal anglerfish; the page turning is a quiet tell |
| 7 Vents | THE HOT BATH | B the marshmallow: the creature is SMALL and dark. C the kettle: COPY | a skeleton in a lava bath with a towel and a parasol drink; reads in a glance |
| 8 Graveyard | THE FISHERMAN WHO FISHES UP | B the coffin that knocks: good, second place. C the ghost that knits: SMALL, messy | he is the player, upside down: his line goes UP; he sits on the tip of a real rib |
| 9 Void | THE COW AT THE END OF THE SEA | B the way out (a door with an EXIT sign, the sunset of the first screen behind it): beautiful, but BUTTON (EXIT is an interface word; a child may fear it leaves the game). C the fish with its own water: mild | rule 4: the strangest thing is the deepest. She says MOO. |

## What the real page changed (inpage.js, after the lead wired it in)
The page calls `SECRETS.draw` BEFORE `deepArt`, the ledges, the plants and the passing fish. So scenery covers a secret, never the other way round.
1. The clam at (204, 660) sat inside the ledge picture: invisible. Moved to (316, 648): on top of the lowest rock, open water behind it. Works in both orders.
2. The drinks machine at (404, 3372) was half behind the ledge's underside. Moved to (468, 3424).
3. The school of zone 2 (46 two-pixel fish) lay under the page's big fish shadows: it could not be seen. Replaced by the mine (second place on the sheet).
The variant sheets z1.png and z5.png still show the first positions (drawn on top of a screenshot, where the fault could not show).

## Numbers (check.js, last run)
Taps: 10 of 10 hit at 42 px off centre, 0 false hits 200 px away or on the line, 0 second hits. Off the 4 px grid: 0 rectangles (camera on a multiple of 4).
Rectangles per frame, the worst case: lamp 55, clam 113, mine 194, jellyfish 218, bottle 160, machine 163, angler 112, bath 435, fisherman 421, cow 222. Off screen: 0.
One draw: about 0.23 ms in headless Chromium. In the real page: 10 of 10 found by a real click, pearls paid, no page error.

## Weak, and not checked
- Motion was judged from stills and film strips only, never watched running. Sound: none is mine.
- The page's passing fish shadows and its own jellyfish are drawn in front of the secrets; at a bad moment one covers a secret for a second or two.
- Zones 4, 5 and 6 are 960 px tall: the secret is on screen for about half of the depths the hook can rest at (machine: the upper half; bottle and angler: the middle).
- The hot bath and the fisherman are small on the whole screen (about 80 px of figure). The cow's MOO and the angler's SHH are 3x5 pixel letters.
- A secret follows the camera pixel by pixel but its own parts move in 4 px steps; with the page's `?buf=2` nothing was tried.
- Not tried: a phone, a real graphics card, Roblox. Roblox recipe: each secret = one small flipbook (quiet, tell, show, found) as an ImageButton, the glow = one additive ImageLabel.
