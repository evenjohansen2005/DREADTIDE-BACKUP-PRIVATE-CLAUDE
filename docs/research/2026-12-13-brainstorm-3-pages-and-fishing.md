# Brainstorm 3: what the pages are FOR, what the kit is for, and Fishing as the first real page on it

Told to the owner in chat on 2026-12-13 (night), after he stopped the coin-tapping test scene (owner log entries 17 and 18: "really think what you're
doing, why, what the pages are for, etc. Then get to work."). Read before it: `docs/game/01-overview.md` (whole), `docs/game/08-income.md` 8.3 (fishing),
NOTES "FISHING IS LIVE (2026-12-10)", `fishing/logic.js` (whole), the head of `rolls5/engine.js` and `fishing/engine.js`.

## What went wrong (mine)
I built a kit test scene on the Fishing pier painting with a coin that gives a fruit: wrong place, wrong mechanic. Cause: I did not re-read the game's
write-up before building. CORRECTION of an earlier claim: "the Rerolls roll cannot run in Roblox" was overstated. Its 3D fruit can ship (ViewportFrame mesh
or Blender frames, as its own code comment says); what cannot: the shader bloom, the shockwave that bends the picture, the colour split, the shader room.

## The game and the loop
"A fighting game where you sail an adventure, build your fighter, and idle systems make you stronger." Everything hangs on the boss ladder. Loop: fight a
boss, get stuck, earn Beli (Jobs idle, Fishing by hand), turn it into power (Upgrades, Training), roll for a better build, win, more opens; Rebirth resets.

## What each page is for (job / feeling / its one movie moment)
- FIGHT: the adventure (18 arcs, 93 stages) / tension then triumph / the finishing blow: freeze, the boss falls.
- REROLLS: the build, the money page / hope then jackpot / the light climbing rarity by rarity.
- JOBS: Beli every 10 s, a job per boss / "it works while I'm away" / payday, a new job unlocking.
- FISHING: the only income earned by hand, a small gamble every 5 s / calm, jolt, reveal / the catch breaking the water.
- TRAINING: power that grows by itself / patience paying off / a Haki breakthrough.
- UPGRADES: where Beli becomes power / a spending spree / the damage number slamming up.
- CREW: members from bosses, missions on timers / someone coming home with loot / the return and the haul.
- REBIRTH: the long reset / sacrifice for something bigger / the eruption.
- DAILY, PASS: reasons to return / a gift waiting / day 7 opening.
- PREMIUM: the Robux shop / wanting / not designed (he rejected the current one).
- RANKINGS: other players, status / pride and envy / passing someone.
- HOME: where am I, what is next / orientation / the next island lighting up.

## What the kit is for
How every page pays out. (1) Rewards FLY TO WHERE THEY ARE COUNTED: Beli to the Beli counter, a won roll to the REROLLS tab, gear to MORE, a fish into the
bucket: teaches the loop without text. (2) ONE ladder of celebration for all pages. (3) ONE clock (freeze, slow motion). (4) Big text, big buttons.

## Decision: Fishing is the first real page on the kit (replaces "Rerolls first" in ROADMAP version 2)
Why: he asked for Fishing as a spectacle (timing, luck, upgrades); it is the active page; its rhythm fits the dopamine rules (cue, wait, bite, timed hook,
reveal); the page already has the right rules so no gameplay is invented; its living water is a shader and needs a Roblox-possible rebuild anyway; Rerolls
is his favourite page and the riskiest to touch.

## Fishing as a spectacle (design)
THE MOVIE MOMENT (named before building): the float goes under, the line snaps tight and the rod bends double; you hook, the sea bursts, the catch flies up
out of the spray and hangs against the sun for one held beat while its name slams in; it drops into the bucket and its Beli flies to the counter.
- YOU are fishing: a rod in the foreground and a line to the float, both reacting (Roblox: Path2D).
- THE LADDER over the game's eight catches: Old Boot (a joke, thrown back, streak -3); Small Fish and Reef Fish (quick, light); Big Fish (heavy: rod bends
  hard, short freeze, big splash); Golden Fish (the sun's path turns gold BEFORE the bite, slow motion at the top, rays, coin fountain); Supply Crate (breaks
  open in the air, the roll flies to the REROLLS tab); Treasure Chest (light from the lid, opens, coins erupt, the roll flies to REROLLS); Devil Fruit (the
  top: the sea darkens, violet light from below, the fruit rises by itself, time stops, the fruit roll flies to REROLLS, the server is told).
- HONEST CUES: the shadow's size and glow say what is coming and never lie.
- ODDS behind one big ODDS button instead of eight small tiles.
- Rules kept from the game: the catch table, weights and luck, Beli x2 per boss, streak +5% a catch up to x2, boot -3, cast every 5 s, Auto Fish pass.

## Questions asked (none block the work; all PENDING)
1. Keep my unapproved rule (a PERFECT hook builds the streak twice as fast, a boot cannot break it, auto-fish never hooks perfect)?
2. New fishing content to buy and collect (rods, bait, spots)? The game has two fishing upgrades today (Fisherman's Eye, Lucky Fisher).
3. A catch rarer than a Devil Fruit (a Sea King that the whole server sees)?
4. Should the sea change with the story arc?
5. Should a friend in your server be visible fishing on the same pier?
