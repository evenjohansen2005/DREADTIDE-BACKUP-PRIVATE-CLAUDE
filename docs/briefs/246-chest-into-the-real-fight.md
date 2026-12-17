# Brief 246: PUT OUR CHEST REVEAL INTO THE REAL FIGHT (owner 245-246, 2026-12-17 ~00:15 UTC, written by Opus 5.5)

## His words (verbatim)
- 245: "You have in the video that the chest drops, but its not the same chest from the period we spent SO MUCH TIME making good chests and good chest animations etc."
- 246: "Are you able to wire it in, and did you ever figure out which ones to use? Pick very smart."

## THE PICK (mine, made from his verdicts; do not re-open it)
THE CHASSIS IS `docs/redesign/v3/fxkit/pages/fight/lab/reveal4v2/` (the Fable reveal, version 2). Why:
- reveal4 won 12 of 12 judges (docs/army/JUDGES-193.md); v2 added everything he asked for after: the big luck scale (his 190/191/193),
  the stage bonus "STAGE 15 > LUCK x1.15" (191), the Snipe-style LUCK counter he liked (182), THE TEMPER grade he picked (182, "v5"),
  "1 in N" as the trophy on the end card (184), no next-step odds on screen (182), the chest FLAT 2D FRONT VIEW and big (DECISIONS 16:26, his 173/174),
  the six chest types and a climb where a better chest makes the low steps certain (175), crazier set pieces for each higher tier (182: LEGENDARY sunburst,
  MYTHICAL black sun, the black + teal break + dive + frozen throne for CALAMITY).
- Its KRAKEN'S -> CALAMITY film is the "26 million luck" TikTok he liked ("i do like the luck thing", 209).
- Everyday budgets already met: REGULAR -> COMMON 9.5 s, GOLD -> RARE 15.3 s from the kill to the end card (the budget: <= 12 s / <= 18 s).
Read `reveal4v2/NOTES.md` completely first (how it works, the API, the films, its own honest weak points).

## WHAT TO BUILD
The real fight page is `docs/redesign/v3/fxkit/pages/fight/lab/slice2/index.html` (+ `slice.js`, `hud.js`, ...). Its current loot is the PLUNDER slice
(`plunder.js` + `plunder.css`, loaded only with `?loot=1`): a placeholder chest drop. Replace what the player SEES when the boss falls with OUR reveal.
Behind a NEW flag `?chest=2` (without the flag the page must behave exactly as today; `?loot=1` alone stays as it is).

THE FLOW (from the flow mockups f1-f4, docs/army/PLAN-AFTER-FLOWS.md "FOR THE REAL BUILD", and his verdicts):
1. THE KILL AND THE BREATH (his 189: "I didn't really have time to process okay I killed a boss, okay I get a reward"): the real fight's OWN boss death and
   victory play first (the boss falls, BOSS DEFEATED, the wave/sea cleared plate). The HUD stays: it is still the game. 2-2.5 s of breath.
2. REWARD: the chest (rolled HONESTLY with reveal4v2's model.js and the run's REAL stage for the stage bonus) arrives on the real deck, the stage plate
   announces it (f4: the plate is the announcer), and the FIGHT/stage button becomes CLAIM (f4). Tap CLAIM, or it opens by itself after ~5 s
   (DECISIONS 2026-12-14: "chests opened by tapping, auto-open after about 5 s").
3. THE REVEAL: on CLAIM the HUD leaves (f1) and reveal4v2's climb plays on the same dusk deck in the same pixel scale: the LUCK counter climbing from the
   player's stage bonus, the rarity steps, the set pieces, THE TEMPER, the end card with LUCK + "1 in N chests". The big LUCK number always stands ABOVE the
   chest, never over it (f4 fault). Remove the words "BEYOND MYTHICAL" (his 209 asked why it says that; it only confuses).
4. THE RETURN: EQUIP NOW (or KEEP) -> the HUD comes back, the end card shrinks INTO the WEAPON card slot (f2), the WEAPON card shows NEW, and the captain
   fights the next wave holding the new weapon (slice.js already has setWeapon via the plug-in api, see plunder.js `api.setWeapon` and slice.js line ~102-107).
   Map reveal4v2's seven reward weapons (weapons/ in reveal4v2) to weapons the fight can hold (the m4 weapons via M4ART, or add the seven to it): the weapon
   the reveal shows must be the weapon the captain then holds.
5. NEVER A DEAD FRAME: the world keeps living during the reveal (sea, crew idle), no frozen holds.

## RULES
- Never edit `slice2/defeat.js` or `slice2/defeat.css` (lane J's unreviewed files; they are never shipped). Never edit `src/`, the LIVE demo, the fishing page.
- Never change `reveal4v2/` itself (it is the reference): copy what you need into `slice2/chest2/` (or a similar new folder) and adapt there.
- One canvas, real code, live (mockups cannot ship: PLAN-AFTER-FLOWS point 12). No new sounds. Desk 1280x720 only (no phone work).
- Honesty: odds are the real tables of model.js / tools/luck-scale.py; the numbers on screen are the real ones of the roll.
- Code-drawn pixel art only; everything at the game's pixel scale; dusk deck for the whole reveal (no bright noon deck: f4 fault).
- The machine is shared (4 cores, video renders running): run one browser/film at a time; never kill processes by name.
- A local server for the pages: port 8765 serves `docs/redesign/v3` (`http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?chest=2`); if it does not
  answer, start it: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`.

## CHECKS (required, by you, before you report)
- 0 page errors with and without `?chest=2`; the page without the flag behaves as before (play a wave and a boss).
- Film the whole flow at desk size (1280x720, 30 fps) for: REGULAR -> COMMON, GOLD -> RARE, KRAKEN'S -> MYTHICAL (force the roll with a test hook, the way
  reveal4v2 has `?type=&rarity=&grade=`), from 2 s before the boss's death to 3 s after the captain swings the new weapon. Make a watch sheet (a frame every
  250 ms) of each and LOOK at every sheet: is the chest our chest, is the luck readable and above the chest, does the HUD leave and come back, does the
  captain hold the new weapon after?
- Kill -> end card time for each (budgets: REGULAR -> COMMON <= 12 s, GOLD -> RARE <= 18 s, MYTHICAL about 35 s).
- Write NOTES-chest2.md in slice2/: how it works, the flag, the files, the films, the times, honest weak points.
Do NOT publish anything: the lead reviews and ships it.

## REPORT (short)
What works, the three films + sheets (paths), the times, the weak points you could not fix.
