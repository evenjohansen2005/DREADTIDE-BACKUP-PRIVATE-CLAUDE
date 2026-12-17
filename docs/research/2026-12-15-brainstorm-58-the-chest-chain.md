# Brainstorm 58: THE CHEST CHAIN: chest tier -> rarity -> grade, faster at the bottom, slower the higher you climb (Opus 5.5, 2026-12-15; entries 153-155)
His design (155): "BOSS DEFEATED, REWARD : CHEST" with tiers (Regular, Gold, Diamond, Ruby, Deep-Sea, Kraken's), the item rolled common to calamity, the weapon "rolled like F-S? That gives such a bigger range of gambling" (153); "OMG i want to get that kraken chest, that rolled a MYTHICAL on A rating" (155); and the higher it got, the slower the rest: "like if they roll a calamity, the F-S should feel like I REALLY HOPE I GET SOMETHING GOOD" (155). On pace: "it might be good that we have 36 per hour or more" (154). His verdict on my CALAMITY: "the calamity one was absolutely DOG SHIT, like you tried to do somethign cool, but it was unreadable, not cool" (153).
Research (docs/research_notes/Chest reveal pacing and climbs/): Snipe For Animals (Roblox, 14 Nov 2026, ~159K online on one tracker): every hit rolls dice that MULTIPLY a "Luck x1" counter (x6, x36, x216...), then a NICE / AMAZING / INSANE LUCK tag, a cutscene for the rarest (RUBY EMPEROR!), the egg cracks, a card with "1 in N" and a full-width banner for rare catches; CLICK TO SKIP; a high multiplier does not guarantee a good catch (two separate gambles). Pet Simulator 99: ~240 hatches/h by hand, ~3,600/h automated (one source); Gargantuans get their own animation; rare hatches light up global chat. Brawl Stars Starr Drops: start at Rare, up to 4 tap-upgrades. Opening volume is a PROGRESSION STAT in egg games (hatch speed, multi-hatch, auto).
Tools: tools/chain-sim.py (the numbers below), tools/loot-sim.js.

## 1. What I got wrong and what he got right
- I said 36 chests an hour is too many for a long reveal. He is right that it is GOOD: egg games run at 240-3,600 opens an hour. The real rule: the reveal's LENGTH is decided by what is inside. A Regular chest with a common item is over in ~0.5 s; the climb only goes on while the truth is still higher. Many cheap lottery tickets (the stream) + rare interruptions (the events).
- My CALAMITY (white lines on black) was unreadable: the top tier must be the COOLEST and the CLEAREST at once (now in DISLIKES).

## 2. The chain (his design, made exact; odds are PROPOSALS, tools/chain-sim.py at 36 chests/hour)
| stage | what rolls | the ladder | how it shows |
|---|---|---|---|
| 1 CHEST | the chest tier | REGULAR 62% (every 3 min) / GOLD 25% (7 min) / DIAMOND 9% (19 min) / RUBY 3% (~1 h) / DEEP-SEA 0.9% (3 h) / KRAKEN'S 0.1% (~28 h of play) | "BOSS DEFEATED" -> the chest falls; its look IS the tier; a better chest can UPGRADE on the way down (a gold glint, then a diamond flash...), like the Starr Drop |
| 2 RARITY | common .. calamity; a better chest has a better table | overall: LEGENDARY ~1/h, MYTHICAL ~every 5 h, CALAMITY ~every 9 days of play (a 30-player server sees one every ~7 h) | the light through the lid climbs the colours and STOPS at the truth |
| 3 GRADE | F, E, D, C, B, A, S (independent of the chest; honest and simple) | A ~every 22 min, S ~every hour | a letter stamp that ticks up F -> E -> D ... and stops |
Stories people will tell (one player / a 30-player server): a LEGENDARY on S every ~40 h / 1.3 h; a MYTHICAL on A or S ~47 h / 1.6 h; a KRAKEN'S chest with a MYTHICAL on A or S ~26 days / ~21 h; a CALAMITY on S ~1 year / 12 days.

## 3. THE SLOW-DOWN RULE (his "I REALLY HOPE")
Each stage's step time grows with how high the chain already is: step = base x (1 + height), height = 0 for a Regular chest + common, up to ~4 for a Kraken's chest + calamity. Concretely (MINE, to feel and tune):
- Regular + common + any grade: whole thing <= 0.6 s (a flick; the stream).
- A Gold/Diamond chest adds a beat (0.4-0.8 s) for the chest itself.
- From EPIC up the grade climb starts to tick visibly (0.15 s per letter); from LEGENDARY each letter waits longer (0.3 s, then 0.5 s), with a held breath before the last possible step; at CALAMITY the grade crawls (0.8-1.2 s per letter) and the final letter has a 1.5 s hold. Worst case ~12 s for a Kraken's CALAMITY S: once in a year, worth every second.
- Skip: tap to skip the CHEST and RARITY stages after you have seen that tier once; the GRADE of a MYTHICAL+ is never skipped (that is the moment). AFK: everything below EPIC opens itself.

## 4. Variants of the chain to BUILD and feel (he picks; all honest: a climb never shows a step it will not reach)
- V1 THE CHAIN (his, literal): chest falls -> chest tier shown -> rarity light climbs -> grade letter climbs; one scene, one rhythm.
- V2 THE LUCK CLIMB (a pirate cousin of the dice climb, our own): the crew fires the deck cannons once per boss blow-out: each shot multiplies a big LUCK counter (x2, x6, x18...) shown on a sail; the luck then feeds the chest tier roll; tags NICE / AMAZING / INSANE LUCK. Fit: the number you can read grows geometrically (the research's best "up and up"); risk: it adds a step to every chest: only from GOLD up.
- V3 THE TAP UPGRADE: the chest lands; the player may tap it up to 3 times; each tap MAY upgrade it (Regular -> Gold -> ...), the odds per tap shown; AFK auto-taps. Fit: agency (research: control makes the climb exciting); risk: slower stream.
- Pace variants for each: FAST (stream first) / FULL (the slow-down rule as above).

## 5. The six chests (designs; one drawing each, palette + parts; pixel art in code)
- REGULAR: a worn wooden sea chest, rope handles. The everyday one; opens with a snap.
- GOLD: gilded corners and lock, coins spill from the seam as it lands.
- DIAMOND: crystal-studded bands, a cold blue light from the keyhole, a frosty ring on the deck.
- RUBY: deep red lacquer, a ruby eye on the lid that opens before the lid does (a hint of the Maw: one focal glow).
- DEEP-SEA: barnacled, dripping, seaweed; bioluminescent cyan veins pulse; it comes up from the sea, not from the sky (the deck tilts as the water lets go).
- KRAKEN'S: no one carries this one: a colossal tentacle rises past the rail (sculpt-kit tentacle, the Maw's lighting) and lays it down; the chest is clamped in a beak-shaped lock; the screen holds its breath.
Fit check: fits (all are things that make sense at sea; "why from a stone?" answered); looks good if each tier has ONE strong silhouette/colour at fight size; players remember chests by look (research: show-off is visual and named).

## 6. A READABLE CALAMITY (three concepts; full colour, the chest the brightest thing on screen; the Maw rule: scale, one story light, one focal glow)
- C1 THE SEA OPENS: the sea splits in two walls of water around the ship; a pillar of water lifts the chest into a shaft of gold light; the sky goes deep red-violet; everything stays in colour and big shapes.
- C2 THE SKY BREAKS: the dusk sky cracks like glass behind the ship; through the crack a giant eye looks down and its light falls on the chest (one focal glow); shards fall as coins.
- C3 THE KRAKEN'S GIFT: the Kraken's-chest scene at full size: the whole monster rises behind the ship (sculpt kit, the Maw's light), and its eye sets the scene's colour; the chest is laid on deck by the tentacle.
Rule for all three: big readable silhouettes, high contrast, no thin line art; the rarity name in big letters for 1 s; then the grade crawl.

## 7. FIT CHECK of the whole chain (MINE)
- Fits the game: yes: the boss is the gate, the chest is the payoff, the weapon changes the next wave (the plunder slice).
- Looks good: only if the six chests are strong drawings and the CALAMITY is readable (brief 091).
- Makes sense: three gambles that read in order (box, colour, letter); each is explained by a picture, never text.
- Players like it: the research's strongest patterns (geometric climbs, "1 in N", named tags, rare interrupts, server announcements) are all in it. Risk: too much ceremony at 36+/hour: the slow-down rule keeps the low end a flick.

## 8. QUESTIONS HE HAS NOT ASKED
1. Should POWER raise chests per hour (a stronger captain kills bosses faster = more chests, as egg games make hatch speed a progression stat)? (lean: yes, the cleanest link between getting stronger and more dopamine)
2. Should the grade (F-S) change the weapon's stats a little or a lot? (lean: a clear but not huge step, F 80% .. S 120% of base, so an S common never beats a mythical F; the rarity stays king)
3. Do we show "1 in N" on every result card, like Snipe For Animals? (lean: yes, for EPIC up)
4. Should the server see Kraken's chests and CALAMITY results live (a banner for everyone)? (lean: yes: Ruby+ chests in the server feed, CALAMITY to every server)
5. Are luck boosts sold (a luck potion that shifts the chest-tier odds, shown in numbers per Roblox's rules)? (lean: yes, it is the cleanest money; the chests stay earned)
6. Can a chest be SAVED and opened later (a stack of 20 chests opened in one go, a "chest storm")? (lean: yes for AFK players: auto-open low tiers, keep Ruby+ for the player to open by hand)

## 9. Added from the climbs-and-grades research (research_notes/Chest reveal pacing and climbs/climbs_and_grades.md)
- SHOW THE COLOUR FIRST, THE ITEM LAST (Hearthstone's glow before the flip; Star Rail's door colour).
- ONE NEW ELEMENT PER TIER (Sol's RNG): each rarer tier adds exactly one new thing to the scene, so the top is the biggest AND still readable. This is the cure for my unreadable CALAMITY: COMMON = a snap; UNCOMMON + colour; RARE + light rays; EPIC + a hold; LEGENDARY + the scene recolours; MYTHICAL + the sea/sky reacts; CALAMITY + ONE colossal thing (C1/C2/C3), never "everything at once".
- THE SHOWN TIER IS A FLOOR: a climb never goes back down (honest).
- TAP UPGRADES with printed odds work: Clash Royale's Lucky Drops used 3 taps at 20/25/30% per tap; its Lucky Chests (1-5 stars) mostly end at 2 stars (~45%): a typical opening climbs ONCE; Supercell raised the 5-star chance 0.3% -> 1% in Dec 2025 (secondary sources).
- GRADES: other games run F ~40% down to SSS 0.05% (Sailor Piece) or a BELL CURVE with C most common (Anime Expeditions) so few rolls feel cursed. Mine (F 15, E 20, D 22, C 20, B 13, A 7.5, S 2.5) is already bell-shaped around D/C: keep it.
- Our own tags instead of copying theirs (MINE): FAIR WINDS (good), STORM LUCK (great), KRAKEN'S LUCK (insane).
