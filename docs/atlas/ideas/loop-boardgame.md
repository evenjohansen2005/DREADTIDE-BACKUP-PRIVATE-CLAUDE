# Loop ideas through a BOARD-GAME DESIGNER's lens (brief 114)

Written 2026-12-16 by an idea-maker helper (Opus 5.5) for brief 114. Lens: tabletop board-game design (engine building, push-your-luck, legacy, set collection, drafting, the combo turn). Read only: GAME-REFERENCE.md (1, 4, 5, 6, 9, 10), briefs/HIS-TASTE.md, REVEAL-BIBLE.md section 10. Everything below is MINE (proposals), not decided.

The question: after a boss falls, what does the player GET, how does it VISIBLY change the NEXT fight, and how does what they DID (card timing and so on) shape it?

The board-game answer: in a good board game the board itself remembers your last turn. You never get a reward that sits in a menu. It goes ON THE TABLE, where it changes what your next turn can do. The ship's deck is our table.

---

## Step 1. First list (6 concepts, before the check)

1. **Relic Rail**: boss relics slot under the four skill cards; they trigger each other (engine building).
2. **Combo Grade**: cards fired in the boss's kneel window raise the chest's GRADE letter (the combo turn).
3. **Storm Stakes**: before the next boss you may take on hazard tokens for a bigger chest (push-your-luck).
4. **Wreck Stays**: the beaten boss's wreck stays in the next sea forever, shaped by the finishing card (legacy).
5. **Pennant Sets**: each card fired in a break window strings a coloured pennant on the mast; sets of pennants pay out (set collection).
6. **Rival Draft**: you pick a weapon from the spoils; the next boss takes one of the leftovers and fights with it (hate-drafting).

## Step 2. The mechanism check, and the rewrite

- **2 (Combo Grade) and 5 (Pennant Sets) share a mechanism**: both pay you for firing a card inside the kneel window. Pennant Sets is the stronger one because the result stays on the deck and builds over several bosses, which is a set and not a one-off bonus. **Combo Grade is replaced** by something with a different input and a different payout: **Crew Stations** (worker placement: the crew members who are still STANDING at the boss's fall are your workers for the next sea).
- **1 (Relic Rail) and 5 (Pennant Sets)** both put things on the ship, but the mechanisms differ: the Rail is a CHAIN (A triggers B), and the Pennants are a COUNT (have 4 different colours, get X). To keep them apart, the Rail's input is the order the cards fire in, and the Pennants' input is which card lands in the break window. Kept.
- **3 (Storm Stakes) and 6 (Rival Draft)** both make the next fight harder. Stakes is a choice the player makes about risk. The Draft is a choice about what to deny. Kept, but Stakes may never take anything away from the player (see its RISK).
- **4 (Wreck Stays)** is the only one that changes the WORLD and not the deck. Kept.

### Final list (no two share a mechanism)
| # | Name | Mechanism | Input from the fight | Where it shows |
|---|---|---|---|---|
| 1 | Relic Rail | engine / chained triggers | the ORDER the four cards fire in | under the skill cards |
| 2 | Pennant Sets | set collection | WHICH card lands in each break window | the mast rigging |
| 3 | Storm Stakes | push-your-luck | a choice made after the boss falls | the sky and the sea |
| 4 | Wreck Stays | legacy (permanent board change) | WHICH card dealt the finishing blow | the background, for good |
| 5 | Rival Draft | hate-drafting | HOW MANY break windows you hit (number of picks) | the next boss's hands |
| 6 | Crew Stations | worker placement | WHO was still standing at the fall | stations on the deck |

---

## 1. RELIC RAIL

**One sentence:** each boss drops a small sea relic that bolts onto the rail under one of your four skill cards, and the relics fire each other in a chain, so after a few bosses one well-timed card sets off a whole combo turn.

**What the player sees**
- *In the fight:* the four cards as now. Under them is a wooden rail with four empty brass sockets. When you fire cards, a thin glowing rope runs from each card to the next card you fire, so the ORDER you fire them in is drawn on screen (WEAPON -> FRUIT, say).
- *At the boss's fall (in the reveal, after the chest):* the rope you drew most often in this fight (your most-used pair) glows. A relic (a barnacled bell, a coral gear, a drowned compass, a lantern from the Maw's mouth) drops onto the rail and bolts into the socket at the START of that rope. A pictured link appears: a little copper chain from that socket to the socket at the rope's end.
- *In the next fight:* fire the first card and its relic sparks, runs down the chain, and the linked card gets a visible boost (glows brighter, charges a little, or fires a free echo of its move). After 3-4 bosses the rail is a little machine: WEAPON sparks FRUIT, FRUIT sparks ULTIMATE. One press makes a three-step chain reaction across the bottom of the screen.

**What the player did:** the order of their card presses decided where the relic goes and which cards it links. **AUTO** fires cards in its own fixed order, so it builds a valid but plain chain (always the same pair). A player who times cards on purpose can design their own chain.

**How the next fight visibly changes:** physical brass parts and chains on the card rail; spark trails between the cards; at full engine, the combo turn: one tap, three cards going off one after another.

**Why a 10-year-old wants one more boss:** "one more relic and my chain goes all the way round."

**RISK:** UI clutter under the cards (keep the rail thin and pictorial, no numbers). Balance: chains can snowball, so cap them at 4 links, with each link adding a smaller boost. A relic needs an icon set (about 8 relic drawings, small). Build cost: **medium** (a rail widget, order tracking, trigger logic, 8 pixel icons).

**Trick borrowed:** ENGINE BUILDING (the tableau rows of a bird-and-habitat engine game, where playing one card activates everything already in its row). The satisfaction is watching a machine YOU built go off.

---

## 2. PENNANT SETS

**One sentence:** every time a skill card hits the boss while he is kneeling (the 2 s break window), a pennant in that card's colour runs up the mast, and sets of pennants (four different, or three the same) turn into permanent rigging powers you can see.

**What the player sees**
- *In the fight:* the boss kneels; you fire FRUIT into the window. A small pennant in the FRUIT colour zips up the mast rope at the back of the deck (on the fight screen, but as a part of the ship, not a UI box).
- *At the boss's fall:* the pennants of this fight join the string the ship already flies. When a set completes, the pennants flash and fuse. FOUR DIFFERENT colours become a full rainbow string ("the Fleet Colours"). THREE THE SAME become one big flag in that colour ("a Banner").
- *In the next fight:* the rainbow string makes the crew's portraits glow and they act faster. A FRUIT Banner makes the sea glow in fruit colours, and FRUIT charges faster. The ship slowly fills with flags: after ten bosses it looks like a flagship.

**What the player did:** which card they landed in each kneel window (the boss has 2 per fight, after stage I and stage II). Choosing "I need a WEAPON pennant to finish my set" turns card timing into a plan. **AUTO** fires when cards are ready, so it sometimes catches a window by luck and collects slowly and at random. Timing by hand collects on purpose.

**How the next fight visibly changes:** more flags, a different ship silhouette, sea glow and crew glow tied to the sets.

**Why a 10-year-old wants one more boss:** "I'm ONE pennant from a full rainbow."

**RISK:** with only 2 windows per boss, sets come slowly. Fix: hits in the post-blow "open window" give half-pennants (a ribbon). The colours must be readable on the dusk sky (four very distinct hues plus a shape per card: anchor, crossed swords, fruit, star). Build cost: **small-medium** (mast pennant sprites, a window-hit check, 3-4 set effects).

**Trick borrowed:** SET COLLECTION (collecting train-card colours for a route, or ingredients for a recipe): "I need just one more of THAT" turns every chance into a small hope with a clear target.

---

## 3. STORM STAKES

**One sentence:** after the chest, the next boss's ship appears on the horizon, and you may add storm tokens to his fight (fog, a wind that tilts the deck, an extra boarder wave). Each token you take visibly upgrades the chest that sits on HIS deck.

**What the player sees**
- *At the boss's fall (after the reveal):* a view of the horizon. The next boss's ship, with a chest lashed to its bow, as a clear picture of its TYPE (say, a Gold chest). Beside it are three storm clouds you can drag onto his ship (or tap). With each cloud, the sky darkens and the chest on his bow visibly GROWS one step up the chest ladder: Gold -> Diamond -> Ruby. You can see what you are playing for and what it costs. One button sails on.
- *In the next fight:* the tokens are visible in play. Fog hides the boarders until they are close, wind makes the deck lean and the crew stagger, a third rope brings more boarders. The upgraded chest sits on the boss's ship in the background the whole fight, so you can keep looking at it.
- *If you win:* the bigger chest drops. *If you fall:* you keep everything you had before. The bonus step is lost and the chest drops one step lower, at the TYPE it was before the storm (never below). Nothing you own is ever taken.

**What the player did:** the choice itself is the input. The last fight feeds it: the more HP the captain had left at the fall, the more clouds are offered (1-3), so a clean fight earns the right to gamble more. **AUTO** (and the default, if you do nothing) takes zero clouds. The safe path is always the default.

**How the next fight visibly changes:** weather: fog, tilt, an extra rope wave, a darker sky, and the prize visible on the enemy ship.

**Why a 10-year-old wants one more boss:** "I can SEE the Ruby chest on his ship, and I'm going to take it off him."

**RISK:** this is the one concept that touches the gambling line, so the rules are strict. The risk is SKILL (a harder fight), never chance. Nothing is ever bought. Losing never destroys an item. There is no near-miss staging (REVEAL-BIBLE 10): the chest step is fixed by the tokens and fully known BEFORE the fight. It must never become a "one more!" prompt. Failure: kids who always max the clouds and lose can feel punished. The default of 0 and a "keep the old chest" floor soften that. Build cost: **medium** (a horizon scene, 3 hazards, a chest-step display; the hazards also add variety to the fight).

**Trick borrowed:** PUSH-YOUR-LUCK (bag-building potion games, and dice games where you decide to stop or roll again), made honest: the odds are replaced by a visible, skill-based difficulty, so "pushing" means being brave, not gambling.

---

## 4. WRECK STAYS

**One sentence:** a boss you beat does not vanish. His broken ship stays in the sea behind you, shaped by the card that finished him, and becomes a permanent part of the next seas: the world map of YOUR voyage fills with your victories.

**What the player sees**
- *In the fight:* the finishing blow is shown in a held frame (as now, the boss falls). The card that landed it is the "signature".
- *At the boss's fall:* his ship breaks. HOW it breaks depends on the signature card. WEAPON: cut clean in two. FRUIT: overgrown with glowing coral. STYLE: rolled onto its side, masts snapped. ULTIMATE: a crater-ring of water and a sunk hull with only the crow's nest above the waves. A short sail-away shot leaves it behind.
- *In the next fight:* the wreck is in the background of the new sea, and it is not only decoration. The coral wreck sends glowing spores that heal a little. The split hull has a cannon still working, and Wren uses it (an extra shot now and then). The crow's-nest wreck is a perch the boarders must jump from (slower waves). Every few seas the background holds a GRAVEYARD of your wins. On the sea chart (the sail screen between seas), each sea you cleared has a little wreck icon: the chart is your own legacy board.

**What the player did:** which card dealt the last hit. A player who saves ULTIMATE for the finish gets the crow's-nest wreck. **AUTO** finishes with whatever lands. All four wreck types are good, they are only different, so AUTO is never punished, only less in control.

**How the next fight visibly changes:** the backdrop itself (it answers the weakness "seas advance but look the same"); one small, visible wreck effect per fight; a sea chart that grows.

**Why a 10-year-old wants one more boss:** "my sea is MY sea: nobody else's chart looks like mine."

**RISK:** stacking many wrecks clutters the backdrop: keep the last 1-2 in the fight and the rest on the chart. It costs art: 4 wreck states for the Harbour Warden's ship, and 4 more per future boss (pixel art, no image tools for bosses, as he ruled). It needs a sea chart screen. Build cost: **medium-large** (art is most of it; the logic is small).

**Trick borrowed:** LEGACY (campaign board games where you put stickers on the board and tear up cards for good). The board permanently remembers what you did, so every game has history and no two players' boards are alike.

---

## 5. RIVAL DRAFT

**One sentence:** the boss's spoils come up as a fan of weapons. You take one, and then the NEXT boss sails by and grabs one of the leftovers, and you will face him holding it, so you also choose what to keep out of his hands.

**What the player sees**
- *In the fight:* each time you land a card in a break window (or in the open window after a blow), a weapon silhouette washes onto the deck beside the chest (lit once the boss is down). The counter is the silhouettes themselves.
- *At the boss's fall:* the chest chain plays as designed. After it, the spoils are fanned out as 2-5 weapons, drawn and readable (the grade is shown as a letter on each blade, and the rarity as the frame colour). You tap one and it flies to your captain. Then a shadowy hand (a grappling hook from the next boss's ship on the horizon) hooks the BEST of the rest and drags it away. You see exactly which one he took.
- *In the next fight:* the next boss walks on holding that weapon and uses its drawn skill move against you (the 36 weapons already have moves). Beat him and the stolen weapon drops back as part of his spoils: you take it back.

**What the player did:** the number of picks offered comes from the window hits (2 for AUTO's usual luck, up to 5 for a timer). Because the boss takes the best leftover, the real choice is a hate-draft. Take the best weapon yourself, or take the one you need and let him have the deadly one, knowing you will face it and can win it back? **AUTO** picks for you the highest-grade weapon, so the boss takes the second best. That is fine, just plain.

**How the next fight visibly changes:** the boss holds a weapon you recognise and uses its move on you; your captain holds your pick.

**Why a 10-year-old wants one more boss:** "he STOLE my Kraken harpoon: I'm getting it back."

**RISK:** a boss using 36 different moves means the boss needs weapon-hold poses (one hand socket, moves reused from the player versions, so mostly reuse). Balance: the stolen weapon must make him harder but beatable. Clutter in the reveal: the draft must come AFTER the chest film, as its own short beat, so it does not spoil the reveal (his rule: the reveal is a film). It fits his rule that anything can drop from the start. Build cost: **medium** (a draft fan UI, boss weapon socket, a return-drop rule).

**Trick borrowed:** HATE-DRAFTING (pass-the-hand drafting games, where you sometimes take a card only so the next player cannot have it). Every pick is about two players at once, and here the "other player" is the next boss.

---

## 6. CREW STATIONS

**One sentence:** the crew members still standing when the boss falls become your workers for the next sea: you place each one on a station on the deck (cannon, rigging, galley, crow's nest), and each station visibly changes the next fight; a crew mate who fell sits that sea out with a bandage.

**What the player sees**
- *In the fight:* as now, Wren and Sorrel fight and can go DOWN.
- *At the boss's fall (after the reveal):* a top-down picture of your deck with four stations drawn as places (a cannon, the rigging, a galley pot, the crow's nest). Your standing crew stand at the bottom as little figures. Drag each one to a station. A crew mate who fell lies in a hammock with a bandage, unusable this time (and back next sea). The captain counts too if he never fell below half HP (a third worker).
- *In the next fight:* you see the crew AT their stations. Wren at the cannon fires a big shot every few seconds instead of fighting on deck. Sorrel in the galley throws food that heals. Someone in the crow's nest shouts early, and boarders are shown before they land (a rope shadow appears earlier). Someone in the rigging drops onto the boss in his break window. Nobody at a station means that crew mate fights on deck as now.
- Later, the boss chests can drop NEW stations (a harpoon gun, a net, a pearl diver's hatch tied to the fishing page), so the deck grows over the voyage.

**What the player did:** kept the crew alive. Timing STYLE or FRUIT to save a falling healer now pays off directly, because a living crew mate is a worker. **AUTO**: unplaced crew go to a default station (Wren to the cannon, Sorrel to the galley), so doing nothing still works.

**How the next fight visibly changes:** crew in new places on the deck; new actions (cannon shots, thrown food, early warning, rigging drops); a growing number of stations.

**Why a 10-year-old wants one more boss:** "if I keep everyone alive this time I get THREE workers and the harpoon gun."

**RISK:** the placement screen must be a picture, not a menu (he rejected pages of text). Crew at stations off the main fight band may make the fight read smaller (GAME-REFERENCE weakness 3); stations should sit at the deck edges, in frame. Build cost: **medium** (a placement screen, 4 station behaviours, crew position states; it gives the crew system the depth it lacks, since crew has no upgrades now).

**Trick borrowed:** WORKER PLACEMENT (farm and city building games where each of your few workers takes one action space per round, and losing a worker hurts). Your few people are your actions; protecting them IS the strategy.

---

## How they fit together (optional note)

They are separate on purpose, but they stack without fighting: Wreck Stays (the world) + Crew Stations (the deck) + Relic Rail (the cards) change three different layers of the same screen. Pennant Sets and Rival Draft both read the break windows, though for different outputs, so if both are built, the windows matter twice. Storm Stakes is the riskiest ethically and should only ever raise a known prize through skill.

Near a rejected verdict: none use posters, stones or orbs; every vessel is at sea (wrecks, flags, ships, chests on a bow). The draft fan shows readable value (grade letter, rarity frame) to answer his "how will I know if it's good" (165).
