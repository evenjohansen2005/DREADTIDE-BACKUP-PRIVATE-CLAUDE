# Brief 120 (DRAFT, not launched): THE LOOP SLICE, the reveal inside the fight and a weapon that stays. Drafted 2026-12-16 15:24 UTC by Opus 5.5 (backlog B2; owner 159: staging after the reveals are finished -> launch only after the Kraken film ships AND his word on staging).
GOAL: the smallest honest loop in the real fight: the boss falls -> his chest (THE HAUL if adopted, else the plain chest) -> reveal v3 plays over the fight stage -> a better weapon goes into the captain's hand -> the next sea's fight shows its own move on the WEAPON card -> and it is still there after a reload.

## Scope (to finalise)
1. Reveal v3 as a module the fight can call (REVEAL3.play(result, opts) on the fight canvas; size-agnostic; tap to skip after 1 s; the fight pauses under it; ART-DIRECTION 12).
2. ONE odds table for the whole game (tools/chain-sim.py's, through one shared module): the fight's plunder.js, chain2, hero.js and reveal3 all read it.
3. PLUNDER's CALAMITY becomes navy/teal/foam (his 153 rejected the ink look).
4. Persistence (localStorage, one key, versioned): the held weapon + its rarity/grade, the bag, best wave, seas reached. A "new voyage" reset button only in ?test=1.
5. The WEAPON card shows the held weapon and fires its own move (wpn.js already does this for ?wpn=).
6. The default FIGHT tab stays as is; the loop lives in a new tab LOOP until he says otherwise.

## Measures (to finalise)
beatcheck on the reveal inside the fight; a 10-minute AUTO run: number of chests, share of chests that change the held weapon (target: about 1 in 4 early, falling later), 0 errors; reload test: the weapon is still in hand.
