> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Brainstorm 4: the Fishing page, thought through BEFORE anything is modelled

Told to the owner in chat on 2026-12-13 (late night), after he stopped the cartoon fish (owner log entry 21: "I did not tell you to go CARTOON. I said go
creative ... think about how you angle the fish ... whether you animate them ... how you want the fish page to look like, and what to be on the fish page,
before you model blindly. I want a deep brainstorm."). STATUS: PROPOSAL, WAITING FOR HIS PICKS. Nothing is modelled or built until he answers.

Read before writing it: `docs/NOW.md`, brainstorm 3, `docs/DOPAMINE.md` (whole), `docs/game/08-income.md` 8.3, `docs/game/01-overview.md`, the gear catalog
(source Fishing), the upgrades list, the recipe book's ViewportFrame section, `fishing/logic.js` catch table. Looked at: the pier painting, the current
Fishing page (screenshot), the old 160 px catch pictures, my own two rounds of test renders.
Pictures made for it (sketches, not art): `2026-12-13-brainstorm-4-sketch-screen.png`, `2026-12-13-brainstorm-4-sketch-sea.png` (script beside them:
`2026-12-13-brainstorm-4-sketch.py` + `shapes.py`; run `python3 2026-12-13-brainstorm-4-sketch.py` in this folder).

## What I got wrong (mine)
1. He gave freedom ("get creative"); I heard a style ("cartoon") and built it. No guideline was given, so the right move was to design and show options.
2. I modelled before I knew what the page needs from a fish (where it is seen, how big, from which side, moving or still).
3. The angle: I applied the figure rule "looks at the viewer" to animals and rendered nearly head-on. Head-on, every fish is an oval with two eyes: body,
   tail, fins and pattern (what makes it THAT fish) are hidden. The old pictures he called weak have the same fault and the same googly eyes.

## The core idea: the sea is the stage
Today: a painting of a pier with a HUD on it. Everything happens at a small float in one corner; the catch is on screen for about one second; nothing lives.
Proposal: a CUT-THROUGH view. Top third: the sunset sky we already have (a crop of the pier painting, sun on the right). Below the waterline: the sea itself,
with the pier's posts on the left where you stand, your rod reaching in from the left, the line going down. Fish are SEEN swimming, side-on, as dark shapes.
The sea has five depths, and DEPTH = RARITY, in the game's rarity colours: SHALLOWS, REEF, OPEN BLUE, TWILIGHT, ABYSS (a wreck on the seabed).
Why: (a) the play area becomes most of the screen; (b) the page moves from the first frame; (c) the fish, the thing collected, are on show all the time;
(d) side-on is the angle where a fish is readable; (e) it gives fishing its own "light climbing rarity by rarity", told as a hook sinking.

## One cast (same rules as today; the server still rolls the catch at the cast)
1. CAST: the float lands, the hook sinks with a bubble trail.
2. THE SINK (the wait, where the heart is): at every zone border the hook hesitates. Either something from this zone comes for it, or it keeps sinking.
   Passing a border ALWAYS means a better catch (never faked). From the real catch table at luck 0 (weights 120/380/180/90/25/6/3/3 = 807):
   15% stop at the surface (junk); of the rest 45% pass the Shallows; then 41% pass the Reef; then 29% pass the Open Blue; then 32% pass the Twilight
   into the Abyss (crate 50%, chest 25%, fruit 25%). Each border: a rising note (the same scale as the roll climb), darker water, the camera follows down.
   Commons bite in under a second with no camera move; the Abyss takes about 3.5 s. Size of show = size of event.
3. THE BITE: the catch comes in from the dark as a shape the player has learned (the shape is the honest cue), strikes; the line snaps tight, the rod bends.
4. THE HOOK: the one skill input stays (the timed tap, PERFECT window).
5. THE HAUL: the camera rushes up with the fish, bubbles streak past, it breaks the surface.
6. THE TROPHY: one held beat against the sun (the sun is the spotlight), three-quarter view, body curved, tail thrashing, the name slams in, size and
   "NEW" / "RECORD" if they apply.
7. THE PAYOUT flies to where it is counted: Beli to the counter, a roll to the REROLLS tab, the species to the LOG button.
Auto Fish and veterans get a fast version (no camera travel).

## What a fish looks like in this world
Not lifelike, not cute. A pirate world's sea life, drawn COOL: creature designs in the same glossy collectible-figure material as the swordsman.
Rules: (1) SILHOUETTE FIRST: each catch must be tellable as a black shape at 100 px, because that is how it first appears (shape, tail, one signature
feature, and its own way of moving). (2) RARITY READS BY SIZE, DETAIL AND LIGHT: commons small and plain; the top ones big, ornate, lit from within in
their rarity colour. (3) ATTITUDE BY POSTURE and a sharp small anime eye; no googly eyes. (4) ONE IDEA PER CREATURE, tied to pirates: fish built from a
ship's gear and weapons. (A second family for later seas: land-beast hybrids.)

The eight slots stay exactly as they are (odds, Beli, rolls). Each slot becomes a small family, picked at random for show:
| Slot today | Chance | Depth | What comes up |
|---|---|---|---|
| Old Boot | 15% | Surface | junk: a boot with a furious crab in it; a rusty anchor (the rod bends double for nothing); a soaked wanted poster with the PLAYER's own name, face and bounty |
| Small Fish | 47% | Shallows | Deckhand Sardine (striped like a sailor's shirt, arrives as a shoal); Rope Eel (patterned like twisted rope, snakes) |
| Reef Fish | 22% | Reef | Cutlass Fish (its bill is a curved blade with a hand-guard); Cannon Puffer (black, round, a fuse on top: puffs up and goes off in a bang of water); Parrot Wrasse (a pirate's parrot as a fish) |
| Big Fish | 11% | Open Blue | Ironhead Shark (a riveted helmet for a head); Blackflag Ray (skull mark on its back, tail ends in an anchor) |
| Golden Fish | 3% | Twilight | Doubloon Koi: scales are gold coins, it lights the dark water; landed, it shakes and the coins pour off: those coins ARE the Beli flying to the counter |
| Supply Crate | 0.7% | Abyss | a navy crate in a net of kelp, breaks open in the air |
| Treasure Chest | 0.4% | Abyss | the chest, with a small octopus on the lid that has to let go before it opens (the wait before the light) |
| Devil Fruit | 0.4% | Abyss | the fruit in a giant clam, violet light from below, time stops |
Eight fish and six props to model. Later seas (one per story arc: cloud sea, ice hole, ghost fog) = a new backdrop and a few new creatures each.

## Angle and animation
- IN THE WATER: pure side view, 256 px, a swim loop of 8 to 12 pictures. Drawn dark (a tint) so it is a shape; a tint is free in Roblox.
- CAUGHT: three-quarter view, 512 to 768 px, body in a curve, head toward the player: a thrash loop of about 8 pictures, or one still moved by code.
- Both views come from the same model. Movement is ONE formula (a wave down the spine): no skeleton, no keyframes. Each creature gets its own way of
  moving from the wave's numbers (sardine darts, eel snakes, shark only its tail, ray beats its wings, puffer bobs).
- Gold versions of any fish = a material swap and a re-render.

## The drops (what is new needs his yes; the game's data stays untouched until then)
Today's table has three "fish with a Beli number" that differ only in the number, a boot that punishes (0 Beli, streak -3), and nothing is kept.
- THE LOG (new save data): every kind caught is stamped, with its odds and the player's record. Replaces the eight odds tiles. "5 of 14".
- SIZE (new roll, average pay unchanged): every fish rolls a size; its picture scales; "NEW RECORD 42.7 kg". A second surprise on every cast.
- JUNK THAT IS NOT DEAD: the game has seven gear pieces with source Fishing, but only four can drop (5% from a chest). Sailor's Hat, Diver's Boots and
  Fisherman's Coat cannot be reached: let the junk slot rarely be one of them (the boot that turns out to be real boots).
- THE SEA KING (new, rarer than a Devil Fruit, not a fight): the hook goes past the wreck, an eye opens. It cannot be landed: it rises behind the horizon,
  the whole server sees it, it spits the hook back with a haul. The game already has "Sea King Scale Armor" as fishing gear: this is where it comes from.
- NO for now: rods, bait and enchantments as a new economy (a second game; this round is the page). Instead the rod on screen changes look with the
  existing upgrade Fisherman's Eye, and the two fishing upgrades (Lucky Hook, Fisherman's Eye) can be bought on the page itself.

## How they get made
- He is right: a fish is one tube and six flat fins. No skeleton, clothes, hands or face. Measured tonight: about 8 seconds per 512 px picture on this
  machine, framing included. A new kind = a new set of numbers in the fish maker plus one signature part. The cost is design, not rendering.
- Order: (1) a design sheet: all catches as black shapes plus colour keys, shown to him ONCE for a yes; (2) model to the swordsman's material standard;
  (3) both views and the loops; (4) props.
- Light enough to run LIVE in Roblox (the real 3D fish in the Log, spun with a finger). Flat lighting there; untested; for the Studio evening.
- Image-to-3D (Higgsfield) costs credits and needs a concept picture per creature. Because a fish moves by a wave, a generated lump could still be
  animated. One test on the most ornate creature is the cheapest place to answer his open question from brainstorm 2. Only on his yes, cost quoted first.

## Also on the page
One big CAST / HOOK button; streak; depth gauge; LOG; ROD (luck, the two upgrades); AUTO; top bar; a banner when someone in the server lands a Devil
Fruit or wakes the Sea King. Idle life: shoals, light shafts, bubbles, swaying kelp, now and then a huge plain shadow far below.

## What is uncertain or costs something
- Nothing here is tested in Roblox. It needs only moving flat pictures, tints, 2D particles and a line: all on the "yes" list of the recipe book.
- Every picture is an upload HE must make and Roblox must moderate. 14 catches at about 20 pictures each is about 280 small images.
- The underwater backdrop does not exist. I render it myself first (free). Risk: it looks rendered beside the painted sky. If it does not hold, one
  generated painting (credits, his yes).
- Rarer catches take longer to arrive (by design). To be felt in the prototype.
- Log, size, Sea King and junk gear change saved data and server rules: simulated in the web page, built into the game only when he says.

## Questions asked (PENDING)
1. The page: the cut-through sea with depth as rarity (my pick), or keep the view along the pier?
2. The creatures: pirate-gear fish, cool not cute (my pick), or another direction of his own?
3. Which additions: the Log, size and records, the Sea King, junk that can be real gear? (My pick: all four, simulated first.)
4. One image-to-3D test on one creature (credits)? (My pick: no; the maker is free and the fish are simple.)
Default if he says only "go": 1 cut-through, 2 pirate-gear, 3 all four simulated in the web page, 4 no.
