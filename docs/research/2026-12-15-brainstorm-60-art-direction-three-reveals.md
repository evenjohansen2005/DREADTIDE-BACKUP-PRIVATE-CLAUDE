# Brainstorm 60: ART DIRECTION FOR THE THREE REVEALS (chest TYPE, RARITY, GRADE F-S) in the REAL GAME: sizing, placement, timings, many variations, strict taste (Opus 5.5, 2026-12-15 22:19 UTC; entry 158)

His words (copied from OWNER-LOG, entry 158):
- "The reveals for what type of chest, what type of rarity, and then whether its F - S has to be great and dopamine."
- "Think sizing, placement, timings, how it looks like on the real game and all that."
- "You have to unlock your own inner creativity and art direction, think whats best for the game."

## 1. STRICT: what I saw on the REAL fight page (I shot it myself: the PLUNDER slice, boss killed by the test hook; picture research/pictures-2026-12-15-real-game-reveal-1600ms.png)
- The real HUD eats the screen: top bar y 0-110 (level, PAUSE, AUTO, stage/wave, speed, settings, gold, MODES), skill cards y ~511-640, nav y ~645-720. THE PLAY BAND is y 110-510: 400 px tall. The deck line is at y ~500. The captain is ~116 px tall.
- At 1.6 s after the kill the NEXT WAVE has already started ("WAVE 9, BOSS IN 1"), the crew fights on, the boss corpse lies to the right, and the chest (live SLAM version, ~110 px with its light) sits at the deck line with its BASE HIDDEN BEHIND THE SKILL CARDS. At 4.2 s it is over: a new weapon is equipped and the next boss is up.
- VERDICT (strict): every lab reveal I built tonight is FULL SCREEN with no HUD: in the real game none of it fits as made. A 7-19 s Kraken or CALAMITY show cannot play in a 400 px band while the crew fights. And the live chest is half hidden. This is the biggest gap, and it is not an animation problem: it is a STAGING problem.

## 2. THE SCREEN BUDGET: three staging modes (my art direction) [PARKED by his entry 159: decided only after the reveals are finished and story/endless are designed; see PARKED.md]
| mode | when | what the game does | chest size / place | time |
|---|---|---|---|---|
| IN-BAND | Regular chest, COMMON-RARE (~80% of chests) | the fight continues; the reveal lives in the band | chest ~70 px wide at x 640, base on the deck line y 500 MINUS 20 px (never behind the cards); words at y 150-200 | 0.6-1.5 s |
| HOLD | Gold, Diamond, Ruby chests, or EPIC-LEGENDARY | the next wave WAITS ("the sea holds its breath"); the HUD dims to 40%; the crew turn to look | chest grows to 140-180 px, centred x 640, y 280-480; names 70-90 px at y 160 | 2.5-5 s |
| CINEMA | Deep-Sea, Kraken's, a STORM, MYTHICAL, CALAMITY (~1-2% of chests) | the HUD SLIDES OFF (top bar up 110 px, cards and nav down 210 px in 250 ms), black letterbox bars 40 px grow in, the camera pushes in 1.15x; everything returns in 300 ms at the end | full 1280x720 is ours; chest 220-300 px | 5-12 s, tap to skip after 1 s |
Why: the size of the SCREEN TAKEOVER is itself the dopamine signal: when the HUD leaves, the player knows something huge is coming before anything is shown (a tell, like a gacha's gold star). It also answers "how it looks like on the real game": common chests never interrupt the fight; rare ones own the screen.

## 3. ART DIRECTION RULES (for every helper from now on)
1. ONE FOCAL POINT per moment, and it is the CHEST (then the weapon). Everything else is darker, smaller or blurred. Measure it: the focal object is the brightest AND the most saturated thing.
2. THE RARITY COLOUR LANGUAGE is fixed and used everywhere (light, words, rings, sky tint): COMMON grey-white, UNCOMMON green, RARE blue, EPIC violet, LEGENDARY gold, MYTHICAL crimson-pink, CALAMITY = a SHIFTING two-colour (molten orange + abyss teal), the only tier that is two colours: it is "beyond the scale".
3. MOTION GRAMMAR for every beat: ANTICIPATION (a squash, a held breath, 100-400 ms) -> HIT (fast, 60-120 ms, a punch-scale 1.15x and back) -> HOLD (the result stays still long enough to read: 300 ms + 100 ms per tier) -> RELEASE (settle, particles drift). No beat without a hold: unread results are wasted dopamine.
4. TYPE: words are SHORT and BIG: tier and rarity names 60-90 px, outlined 4 px dark, slight slant or punch-in; max 2 words; never a sentence during a reveal. The "1 in N" is the only small text (28-36 px).
5. NO THIN LINES anywhere (his 153). Lightning, cracks, rays: filled shapes at least 6 px wide at 1280x720.
6. SCALE IS A REWARD: the chest grows with each rarity rung (1.0 -> 2.2x); the screen takeover grows with the stage (IN-BAND -> HOLD -> CINEMA).
7. NEAR-MISS IS ALLOWED, LYING IS NOT: a climb may slow and wobble near the next rung, but never show a rung it will not reach (our honesty rule, entry 155 and DOPAMINE.md).
8. FLASH SAFETY: max 3 full-screen flashes per second; flashes are coloured, never white.

## 4. CHEST TYPE reveal: 7 variations (how the player LEARNS which chest it is)
- T1 SILHOUETTE FLOOD: a dark unknown chest falls; on landing its MATERIAL floods in from the base up (wood -> gold leaf -> crystal -> ruby -> barnacles), each material a rung; it stops at its tier. One object, a climb, readable at any size. (strong)
- T2 THE DECK TELLS FIRST: before the chest is seen, the DECK reacts: gold glints run along the planks (Gold), frost crawls (Diamond), red light floods (Ruby), water pours over the rail (Deep-Sea), the sea goes still (Kraken's). The player reads the tier from the world a beat early: anticipation. (strong, cheap: tints and particles)
- T3 THE LOOKOUT CALLS IT: a crew member in the crow's nest points and a big speech shout pops ("GOLD!!", "IS THAT... RUBY?!"). Uses our crew, adds personality, works IN-BAND. (good; it is a label, so it must come WITH a visual, never instead)
- T4 MID-AIR UPGRADES (091's A): the chest flashes up tiers while falling. (fine; already built)
- T5 SKIN CRACKS (091's B): lands plain, cracks glow with the next material, the skin bursts off. (good, it pairs with THUNDERSTRUCK's plank burst: one visual idea for "it became better")
- T6 THE BOSS DROPS IT: the beaten boss's body releases the chest: the bigger the boss's death, the better the chest (a heavier thud, a bigger crater). Ties loot to the fight. (good for Regular/Gold IN-BAND)
- T7 TAP TO PRY: the player taps the lid 1-3 times; light leaks from the crack in the tier's colour; the lid bursts. (agency; Clash Royale's tap-up; good for HOLD)
PICK TO BUILD: T1, T2, T5 (+ T3 as an overlay test). T4 and T7 exist in 091 already.

## 5. RARITY reveal: 7 variations (the climb COMMON -> CALAMITY)
- R1 LIGHT FROM THE LID (091 A): built.
- R2 BANDS GLOW (091 B): built.
- R3 THE MAST OF LANTERNS (new, my favourite): the ship's MAST, already in the background of every fight, carries 7 lanterns from deck to crow's nest (grey, green, blue, violet, gold, crimson, and a dark two-colour lantern at the very top). A FLARE shoots up from the chest and climbs the mast, lighting each lantern; it slows near the top; it can stall and wobble just under the next lantern (near-miss); at CALAMITY the top lantern explodes into the two-colour sky. HEIGHT = RARITY: anyone reads it in one glance, it uses the real game's own ship, and it works IN-BAND (the mast is in the band) and in CINEMA. (strongest)
- R4 SKY RUNGS: each rung re-tints the sky (dusk -> green aurora -> blue night -> violet -> gold sunset -> blood red -> torn two-colour). The whole world says the rarity. (strong for HOLD/CINEMA; too big IN-BAND)
- R5 SHOCKWAVE RINGS: each rung sends a coloured ring across the deck from the chest, each ring bigger; the crew stagger more at each. (good, cheap, readable IN-BAND)
- R6 THE CHEST BREATHES: each rung the chest inhales (squash), exhales light in the new colour, grows a size; the gaps between breaths lengthen (the slow-down). (good, it is the 091 growth made organic)
- R7 COIN FOUNTAIN COLOUR: coins spray from the chest and change colour per rung. (weak: coins read as gold = LEGENDARY; confusing)
PICK TO BUILD: R3 MAST OF LANTERNS, R4 SKY RUNGS, R5 SHOCKWAVE RINGS, R6 THE CHEST BREATHES (side by side with R1/R2 from 091).

## 6. GRADE F-S reveal: 8 variations
- G1 STAMP (091 A): built. G2 SLOT REEL (091 B): built, a dark box (weak).
- G3 THE COMPASS (new, strongest): a big brass COMPASS rose appears over the weapon; its dial is lettered F E D C B A S around the rim (S at north, in gold); the needle spins, slows, swings past S, wobbles between A and S (near-miss), settles. Pirate, instantly readable, the slow wobble IS "I REALLY HOPE". The settled letter slams up out of the dial.
- G4 THE FORGE: the weapon on an anvil, hammer blows: each blow raises the letter one step (F -> E -> D...) with sparks; the last blow is held (raised hammer, 600 ms), then the strike. Rhythm = dopamine; it shows the weapon being MADE better.
- G5 THE WAX SEAL: the weapon card is sealed with wax; the seal cracks, light leaks in the grade's colour, the letter is pressed into the wax. (good, but small)
- G6 FLAGS UP THE MAST: the grade's flag is hoisted up a line, flags F..S on the way. (pairs with R3, but two mast climbs in a row is repetitive: reject unless R3 is not chosen)
- G7 THE APPRAISER: a crew member with a loupe looks at the weapon; her face changes by grade (bored at F, jaw drop at S). (fun; a crew character; overlay)
- G8 CARD FLIP: the weapon card flips like a playing card, the grade in the corner. (weak: small, generic)
PICK TO BUILD: G3 COMPASS, G4 FORGE, G5 WAX SEAL, + G7 APPRAISER as an overlay test (vs G1 STAMP).

## 7. TIMING TABLE (FULL pace; FAST = 50%; any beat skippable after 1 s) [PARKED with section 2 (entry 159); the per-beat timing INSIDE a reveal stays (ART-DIRECTION.md rule 4)]
| stage | IN-BAND | HOLD | CINEMA |
|---|---|---|---|
| chest arrives + type | 0.4-0.6 s | 1.2-1.8 s | 3-7 s (Deep-Sea, Kraken) |
| storm (1 in 15) | n/a (a storm always forces CINEMA) | | 4-7 s |
| rarity climb | 0.3 s per rung | 0.4-0.7 s per rung, held breath 400 ms | 0.8-1.2 s per rung near the top, held 900 ms |
| grade | 0.4 s | 1.2-2 s | 2-3 s |
| weapon reveal | 0.8 s toss | 2.5-3.5 s | 4.5-5.5 s |
Totals: a Regular COMMON ~1.5 s (the fight goes on); a Gold LEGENDARY ~8 s; a Kraken's CALAMITY ~20 s (about once in 9 days of play: worth every second).

## 8. QUESTIONS HE HAS NOT ASKED (my answers) [PARKED with section 2 (entry 159)]
1. Does the fight pause during a reveal? (IN-BAND no, HOLD the next wave waits, CINEMA the game pauses. Ask him.)
2. What if two bosses die back to back on AUTO? (chests queue; a stack icon "x2" on the bag; the next one plays when the first ends)
3. Does the boss corpse stay during the reveal? (it fades in 400 ms at HOLD/CINEMA so the chest owns the stage)
4. Where does the chest stand? (centre x 640 in HOLD/CINEMA; in-band between the crew and the boss's spot)

## 9. Built from this (REVISED after entry 159: STORYBOARDS FIRST, staging parked; 102 drops the staging part)
- 100 RARITY VARIATIONS LAB: R3 mast of lanterns, R4 sky rungs, R5 shockwave rings, R6 the chest breathes; each in all three staging modes on a real-HUD frame.
- 101 GRADE VARIATIONS LAB: G3 compass, G4 forge, G5 wax seal, G7 appraiser overlay.
- 102 CHEST TYPE VARIATIONS LAB + THE STAGING MODES: T1 silhouette flood, T2 the deck tells, T5 skin cracks, T3 lookout overlay; and IN-BAND / HOLD / CINEMA on a frame of the real fight page (HUD drawn from a screenshot).
