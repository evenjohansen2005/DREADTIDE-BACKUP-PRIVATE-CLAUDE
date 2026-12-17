# w2 LEARNINGS (weapon artist w2, Opus 5.5, 2026-12-16 ~19:10 UTC). Honest, concrete, for the next artist.

## What I made
Seven weapons from seven worlds (a boathook, a sea-glass machete, a narwhal rapier, a cannon maul with floating cannonballs, a winged sun blade, a living kraken arm, a frozen breaking wave), each with a TEMPER mask, swapped into b13's piece and filmed (MYTHICAL + CALAMITY). 20 drawn versions in total: 7 kept, 13 thrown away (weapons/alt, alts.png).

## My verdict per weapon (judged at 6x, on the deck, in black, and in the captain's hand)
- STRONGEST: CALAMITY, THE GREAT WAVE. The only shape in the set nobody has seen on a sword: a crest that curls over with a HOLE under it, on a spiral disc. It reads in black at a glance, and on the bright noon sky its navy/teal is the strongest contrast of the seven. Second: LEGENDARY (the winged sun reads "heaven" instantly) and EPIC (the floating cannonballs).
- WEAKEST: RARE, THE NARWHAL RAPIER. Thin by nature; the scallop cup is only 13 px wide and at a glance it is "a blue rapier", not "the sea". The tusk spiral helps; the shell barely reads. Next weakest: MYTHICAL at the TEMPER: its skin is already dark night-purple, so "darkened" vs "lit" differs mostly in the suckers; on the noon sky it reads, in a dark scene it would be dark on dark.
- COMMON is plain on purpose (a tool); on the brown deck its wood pole nearly vanishes (only the iron reads).

## What WORKED and why
1. THE BLACK SILHOUETTE TEST killed 9 of my 13 throwaways. Colour lies: the anchor looked like an anchor in purple and like a trident / slingshot / Y in black. Do the black row FIRST.
2. One idea per tier that is an OBJECT from that world beats one that is a material on a sword. The cannon maul (a cannon + three cannonballs) reads; "a sword of storm iron" would not.
3. A HOLE in a silhouette is a read on its own (the Great Wave's barrel under the curl; the hook of the boathook).
4. A feature that is the tier's own tell, placed at the GUARD, is the focal point in the pose: the kraken's eye, the sun disc, the maelstrom's eye. In the hero pose the guard sits just above his fist, the centre of the picture.
5. Drawing the weapon IN FRONT of the captain (clipped below the fist) instead of behind him: with b13's order my guards vanished into his hair; now they are the centre of the pose.
6. A mask with fill ORDER + an emissive flag is enough for THE TEMPER and keeps the rule "darken, never tint": the true pixels appear behind the front.
7. Generating from code primitives (polygon, disc, arc, auto-outline) + hand-placed detail pixels let me make 20 versions in ~70 minutes and change a whole silhouette with one number.

## What FAILED and why
1. The ANCHOR (4 versions). An anchor's read lives in its ring + stock on TOP and its arms at the BOTTOM. Held tip-up as a weapon, every arrangement became a fork. Lesson: an icon that depends on its orientation cannot be a held-up weapon.
2. Crests as straight spurs (CALAMITY v1): straight bits off a blade read as twigs/coral. A wave crest must CURL (a C with foam on the lip) and there must be FEW of them (one big curl beat five small ones).
3. Pattern instead of shape (CALAMITY v1 spiral bands, MYTHICAL v2 night sky inside a blade, CALAMITY v2 abyss window): all pretty in colour, all a plain sword in black. Patterns are for the second look.
4. Bumps on an edge (LEGENDARY v2 ray notches): in black they are warts.
5. Darkening a DARK sprite shows little (MYTHICAL, CALAMITY spine): the temper reads best on weapons with a bright body (LEGENDARY, UNCOMMON, RARE tusk).
6. Two outlines: re-outlining an already-outlined sprite doubled its outline (EPIC v4); strip the ink first.

## Surprises
- The brief's example for EPIC did not exist; the world came from b10 (EPIC = gravity, "a cannonball shows gravity better than particles"). Reading the other soldiers' learnings gave the best idea of the set.
- At 6x, 1 px details (bubbles, rivets, single sucker pixels) are 6x6 squares: they read clearly. 2x2 clusters are already "big". The detail budget at pose size is much larger than it feels when drawing at 1x.
- The bright noon stage (b13) favours dark weapons (MYTHICAL, CALAMITY pop) and hurts bright ones (LEGENDARY gold against the pale-blue rays is close).

## 3 DO's for the next artist
1. DO the black-silhouette row before any colour; reject any shape you would mistake for something else (trident, fork, branch, pickle, mushroom).
2. DO put the tier's emblem at the GUARD (eye, sun, whirlpool): in the hero pose it is the middle of the picture, right above the fist. And draw the weapon in front of the captain.
3. DO give each weapon a mask with order + emissive, and make the BODY of high tiers brighter than their outline-dark so the temper's darken/reveal is visible (lift MYTHICAL's skin one step, add more lit suckers).

## 3 DON'Ts
1. DON'T use an orientation-dependent icon (anchor, key, hook-down) for a weapon that is held tip-up.
2. DON'T try to say the tier with a texture or a scene painted INSIDE a plain blade; it vanishes in black and at a glance.
3. DON'T tint the sprite for the temper or recolour it per heat state; darken the unfilled part toward ink and let the true colours appear (b13's red + v5 bands = brown).

## For round 3 (what I'd do next)
- RARE: a bigger idea (a whale-bone cutlass with a blue scallop shell guard 19 px wide? a swordfish bill blade?) or keep the narwhal but give it a wave-shaped knuckle bow that reads in black.
- MYTHICAL v3: the same kraken arm with a brighter rim (one step lighter skin) and 2-px suckers; test against a NIGHT stage, since MYTHICAL's world is night (b13's noon stage is not).
- Animate the emissive layer in the pose (suckers pulsing in a wave from guard to tip, the violet lightning crawling, the deep's lights drifting); the G channel is already there.
