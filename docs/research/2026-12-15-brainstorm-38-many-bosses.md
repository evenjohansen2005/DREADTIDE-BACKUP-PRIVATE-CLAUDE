# Brainstorm 38: how to get MANY bosses without paying a Warden each time (Opus 5.5, 2026-12-15, learning loop round 49). PROPOSAL for the day he asks; nothing built.
His words: "Reminder that we will have tons of bosses in the future and different enemies, so its okay" (113); the boss "must feel like its dangerous, GOOD animations ...
not just 3 yellow bars ... stages ... they're going to defeat TONS of bosses, so not like TOO crazy" (103); "you are not to make boss art" by image tools (113).

## What exists
- THE WARDEN (slice2/warden.js, 709 lines): a RIG of painted parts on a skeleton (hip, torso, two arms of two bones, legs, head, hat, coat flaps, beard, braid,
  an anchor on a chain), moves as key lists (swing, throw, reach, slam, stage, enter, kneel, two deaths), secondary motion that lags the body 100-210 ms, every
  frame a pure function of time. slice.js talks to it through ~20 API calls (HANDOVER-TECH 4.5-4.6).
- THE M2 SHELF (swarm/m2-bosses, 10 designs, judged 14 Dec: Old Beacon, The Hoard, Baron Hourglass picked by all three judges): each is a scripted SCENE with a
  place and an entrance ("wades in the sea, grips OUR rail", "pours out of YOUR coin counter", "OUR OWN SAIL tears free"). Clip scenes, not rigs; the bible says a boss
  needs a rig or 8+ frames per move (LESSONS "Technical truths").

## The idea: a BOSS KIT, three body plans instead of ten rigs
1. HUMANOID plan = the Warden's skeleton with new parts, palette and weapon: Major Mortar (a cannonball man), Stewpot Granny (a cauldron on legs: legs + a pot torso),
   Baron Hourglass (a tall humanoid), the Bowsprit Owl (biped bird). Cost per boss: parts + 4 move key lists + 2 deaths; the skeleton, the API and the slice side stay.
2. GIANT-AT-THE-RAIL plan = a body seen only from the waist up, gripping our rail from the sea: Old Beacon (the lighthouse he named in entry 102: "the coolest bosses, like the lighthouse one"), Mother Nacre (an oyster),
   the Lantern Maw (9/9/8 with judges, 14 Dec). One rig: a torso that rises, two reaching limbs (or a beam / a lure), a head with one weak spot. Cost: one new plan, then parts.
3. THE PLACE IS THE BOSS plan = no body, the scene attacks: Grandfather Atoll (the island), Mister Murk (the fog), The Hoard (coins), Lady Tattersail (our sail).
   One plan: a "field" that moves across the deck plus a core that can be hit. Cost: one new plan; the strangest and most memorable, so used rarely.
- Moves are shared by INTENT (swing, throw, reach, slam, field, summon) so slice.js's boss code, the intent row and the danger table work for every boss.
- Every boss keeps what he asked for: stages that get more dangerous, weather per boss, a death that falls apart (rotating), a timer to his next move.

## Strongest arguments against
- Three plans is still three engines' worth of work before the first new boss appears; the Warden alone took several rounds.
- Shared skeletons can make bosses feel samey: the humanoid plan needs very different silhouettes (pot, cannonball, hourglass) to avoid "the Warden in a new coat".
- He has not planned how many bosses or seas the game has; this is a cost answer for when he does, not a reason to start.

## My pick (if asked)
Humanoid plan first (cheapest, reuses everything): one new boss in about one round to prove the kit, picked BY HIM from the m2 sheet. The giant-at-the-rail plan
second, because Old Beacon (his entry 102) and the Lantern Maw (judges 9/9/8) are the two strongest boss ideas we hold.
