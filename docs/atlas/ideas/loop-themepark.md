# The 5-minute loop, seen by a THEME-PARK RIDE DESIGNER (brief 114)
Written 2026-12-16 by an Opus 5.5 idea-maker, working alone. Read: GAME-REFERENCE.md sections 1, 4, 5, 6, 9, 10; briefs/HIS-TASTE.md; REVEAL-BIBLE.md section 10. Everything below is MINE (ideas), not his and not fact.

The lens in one line: a ride designer never lets the guest only *watch*. The queue tells the story, a tall landmark (the "weenie") pulls you forward, the lift hill builds dread before the drop, the on-ride photo turns your face into a keepsake, you exit through a shop that sells the memory, and hidden details make you ride again. Here the "guest" is a 9-17 year old who mostly watches AUTO, so every trick has to work even if they only watch, and reward them a little more if they touched a card.

---

## Step 1: first list (6 concepts, raw)
1. **Hauling the chest** (lift hill): the chest climbs out of the sea during the boss fight; good card timing adds chain links.
2. **On-ride photo**: your best moment is frozen as a panel after the boss and kept.
3. **Weenie on the horizon**: the next sea's landmark is visible during the fight and grows nearer.
4. **Boss souvenir**: the boss drops a piece of himself that you hang on your ship.
5. **Ride overlay / night version**: some seas get a holiday-style overlay (fog, lanterns) that changes the look.
6. **Pre-show between seas**: the sail becomes a short pre-show that sets up the next fight.

## Step 2: rewrite so no two share a mechanism
- #2 (photo kept) and #4 (souvenir kept) were the SAME mechanism: "a keepsake goes on the ship". Fix: the photo now changes a SKILL CARD (your signature move), the souvenir now changes the DECK (a new object in the fight space).
- #3 (weenie) and #6 (pre-show) were both "preview the next sea". Fix: the weenie becomes a ROUTE FORK chosen by how you finished the boss; the pre-show becomes a NEMESIS who remembers how you beat him and shows up prepared.
- #5 (overlay) was only cosmetic and close to #3's "new place". Replaced with a new mechanism: **hidden stowaways** (the Hidden Mickey trick) found by timing, who join the ship as a visible crowd.
- #1 kept: it is the only concept where the reward is built DURING the fight.

Final six mechanisms, all different: (A) in-fight accumulator decides chest tier; (B) recorded moment upgrades one card; (C) finishing blow picks the route; (D) what you broke becomes a deck object; (E) the next boss adapts to your habits; (F) hidden finds become a crowd.

---

## A. THE LIFT HILL (hauled chest)
**One sentence:** during the boss fight the chest is visibly winched up out of the sea, link by link, and every well-timed hit adds links, so when the boss falls the chest DROPS onto the deck from exactly as high as you hauled it.

**What the player sees:**
- In the fight: at the bow, a chain runs over the rail into dark water. When the boss appears, a faint glow starts under the waves. Each boss BREAK (he kneels 2 s) the winch clanks a notch and the chest rises a little: first a silhouette, then its lid colour (Regular wood, Gold trim, Diamond glint, Ruby eye, Deep-Sea barnacles, Kraken's tentacle wrapped round it). A hit landed INSIDE the break window or the open window after his blow gives an extra notch, shown as a bright link snapping on.
- At the boss's fall: the camera tilts up the chain (the lift hill), holds one breath at the top, then the chest drops and slams the deck (his approved style A slam). Height = type, so the value is readable before the lid opens: higher chest, better chest.
- Next fight: the chest's weapon is in the captain's hand at the first wave, with its own skill move on the WEAPON card. The winch keeps the top notch you reached as a carved mark on the mast, a "personal best" line you can see next boss.

**What the player DID:** card hits in break and open windows add bonus notches. AUTO does fire cards and hauls the base height; AUTO times cards plainly and lands few window hits, so a watcher gets a fair chest and a timer gets a higher one.

**How the next fight visibly changes:** new weapon in hand and its move on the card; the mast mark shows last time's height as a target to beat.

**Why one more boss:** "I can SEE how high I hauled it, and I bet I can haul it higher."

**Risk / cost:** MEDIUM. Needs the chain/winch at the bow, 6 chest silhouettes on a rope (the chest ideas exist), window-hit detection (the windows already exist in code). Risk: it ties chest TYPE to skill, so a pure watcher may feel capped; keep the AUTO base fair. Ethics: the climb only goes UP, notches sit at known heights, the chest never slips back (REVEAL-BIBLE 10: no near-miss, no falter before a stop). Keeps the rarity/grade rolls random and earned.

**Trick borrowed:** the LIFT HILL and THE DROP (slow, audible-looking climb you can see, then release), plus the ride's "height = thrill" legibility.

---

## B. THE ON-RIDE PHOTO (signature move)
**One sentence:** at the boss's fall the game freezes your single best card hit as a pixel manga panel, and that card becomes your SIGNATURE move next fight, wearing the photo's colours.

**What the player sees:**
- In the fight: nothing extra (the fight screen holds only the fight). The game quietly notes the best hit: biggest damage, with a bonus for landing inside a break window.
- At the boss's fall, before the chest: a camera "flash" (a soft white edge, inside one panel, flash-safe) and a single panel slides in: the captain mid-swing, the boss reeling, the damage number big. If it was a window hit, the frame is gold with rope edges and the panel is slightly bigger. Then it shrinks and flies onto the ship's sail, where it is painted as a faded mural.
- Next fight: the card that made the photo (say FRUIT) has a gold rope border and a small copy of the photo on it; when fired, its effect is drawn in the photo's colour and is a little larger. The sail mural is behind the fight all the way.

**What the player DID:** which card they timed and when. AUTO still produces a photo of its best hit, in a plain wooden frame; manual window hits get the gold frame. A player sees the difference without reading anything.

**How the next fight visibly changes:** one card glows as "yours", the sail shows your last moment. Over many bosses the sail fills with a strip of panels: a comic of your run.

**Why one more boss:** "I want a better picture on my sail," and kids love seeing their own moment replayed.

**Risk / cost:** SMALL to MEDIUM. A snapshot of the canvas at the hit frame (or a redrawn panel template), a card border state, a sail texture slot. Risk: a dull photo if the best hit happened off-centre; build the panel as a redrawn pose, not a screenshot. Near the rejected WANTED POSTER? No: it is a mural of an action moment on a sail, not a poster or a menu.

**Trick borrowed:** the ON-RIDE PHOTO (the camera at the scariest drop, shown at the exit, which you want to own).

---

## C. THE WEENIE FORK (finishing blow picks the sea)
**One sentence:** during the boss fight two far landmarks stand on the horizon, and the card that lands the FINISHING blow decides which one the ship sails toward.

**What the player sees:**
- In the fight: on the skyline, small but lit (the Maw rule: dark scene, one glow): on the left a storm lighthouse with lightning; on the right a red-orange ember reef glow (sea-born: a volcanic reef, glowing water). Each landmark is lit in the colour of a card family: e.g. the lighthouse pulses when a WEAPON or STYLE card fires, the reef pulses when FRUIT or ULTIMATE fires. The player learns the link by watching it.
- At the boss's fall: the finishing card's colour races across the water toward one landmark; that landmark grows bright, the other dims. The sail turns the ship that way.
- Next fight: the deck is at that place (the painted storm strait, ember reef or wreck fog that already exist): different light, different enemy mix, and a chest TYPE leaning to match (storm sea leans Deep-Sea, ember reef leans Ruby), always still random.

**What the player DID:** held a card for the kill. AUTO fires on cooldown, so its route is effectively random: a watcher still travels, a timer steers.

**How the next fight visibly changes:** a whole new backdrop and enemy mix, chosen by you. Fixes "seas advance but look the same".

**Why one more boss:** "I want to see what's at the lighthouse."

**Risk / cost:** MEDIUM to LARGE. Backdrops exist as paintings; needs per-sea enemy tables and a route map. Risk: players may not discover the link; the pulse on each card fire must be very clear.

**Trick borrowed:** the WEENIE (Cinderella's castle at the end of Main Street: a tall lit landmark that pulls you without a sign) plus the branching dark-ride track.

---

## D. THE BOW SOUVENIR (what you broke comes aboard)
**One sentence:** each stage of the boss you break leaves a piece of him behind (his lantern, his anchor-hook, his coat), and the piece is bolted onto your ship where it fights for you next sea.

**What the player sees:**
- In the fight: when the Harbour Warden loses a stage and kneels, a piece of his gear cracks and falls to the deck (a visible clatter, no text).
- At the boss's fall: the crew hoist the pieces you broke off onto the ship: the lantern on the mast, the hook on the rail, and so on. A short "loading the cart" shot.
- Next fight: the lantern swings and lights boarders as they climb (lit boarders take more hits); the hook on the rail snags one rope boarder per wave and drops him in the sea. Pieces stack over seas into a ship full of trophies from different bosses, each with one simple action.

**What the player DID:** which piece falls depends on which card broke the stage (WEAPON knocks off the hook, FRUIT shatters the lantern into a "ghost lantern", STYLE tears the coat into a sail patch). Breaking in a break window with a timed card gives the "clean" version (whole lantern), AUTO tends to give the cracked version (still works, smaller effect).

**How the next fight visibly changes:** new objects on the deck, each doing a small visible thing on its own. The ship itself becomes the progress bar.

**Why one more boss:** "What will the NEXT boss leave on my ship?"

**Risk / cost:** MEDIUM. Each boss needs 3 droppable pieces, each piece one deck behaviour. Risk: a crowded deck; cap at a few slots and let new pieces replace old (old ones go to a trophy wall later, never destroyed).

**Trick borrowed:** EXIT THROUGH THE GIFT SHOP (the ride's own props sold as souvenirs you carry home), made physical: the souvenir rides with you.

---

## E. THE QUEUE PRE-SHOW (the nemesis who remembers)
**One sentence:** the sail between seas becomes a short pre-show where you watch the NEXT boss get ready, and he visibly prepares against the card you used most.

**What the player sees:**
- In the fight: nothing extra.
- At the boss's fall (after the chest): the ship sails; a small cut-in shows the next boss on his own deck, reading a torn page (a picture of your most-used card's icon), then strapping on a counter: a wet sailcloth against FRUIT fire, an iron collar against WEAPON, a mirror buckler against STYLE.
- Next fight: he wears that gear; hits from that card spark and do less; hits from your OTHER cards land on bare spots and crack it off (a bonus BREAK). The counter is plainly drawn, so the plan is readable from the picture.

**What the player DID:** their card-use pattern. AUTO's even pattern gives a weak, half-worn counter (one strap), so a watcher just sees a fun prep scene.

**How the next fight visibly changes:** a boss with new visible gear and a weak spot; varying your cards is rewarded with a gear-crack moment.

**Why one more boss:** "He thinks he can stop my fire? Watch this."

**Risk / cost:** MEDIUM. One cut-in template, 4 counter overlays per boss, a damage rule. Risk: feeling punished; the counter must always be crackable and the crack must be a big, fun beat.

**Trick borrowed:** the QUEUE AS STORY and the PRE-SHOW (Tower of Terror's library, the villain's lair you walk through before you board): anticipation built while you wait.

---

## F. THE STOWAWAY HUNT (hidden finds join the crowd)
**One sentence:** every sea hides one tiny stowaway who peeks out at a certain moment, and firing a card while he peeks knocks him loose so he joins your ship as a visible, cheering crowd member.

**What the player sees:**
- In the fight: once per sea, for about 1.5 s, a tiny figure pops out (a cabin boy from a barrel, a parrot under the boss's hat, a monkey up the mast). It is never announced; it just happens.
- At the boss's fall: found stowaways climb into the rigging and cheer the slam; the chest drop gets a crowd reaction (arms up, hats thrown) that grows with how many you have.
- Next fight: they sit in the rigging all fight, cheer big hits, and each does one tiny thing (the parrot pecks a boarder, the cabin boy throws an apple). A silhouette row on the dock's ship log shows which you have not found yet (shapes only, no text).

**What the player DID:** spotted the peek and fired a card in time. AUTO never targets stowaways, so finds are purely player skill, and a watcher who notices one is invited to try.

**How the next fight visibly changes:** a fuller, livelier ship and louder-looking celebrations: the audience grows.

**Why one more boss:** "There's a secret in every sea and I haven't found the parrot yet."

**Risk / cost:** SMALL to MEDIUM. Small sprites, a peek timer, one hit-check, a rigging seat list. Risk: too hidden to ever be found; the peek should be bright against the dark (the Maw rule) and repeat at the same moment each time a sea is replayed.

**Trick borrowed:** HIDDEN MICKEYS (secrets that reward re-riding and spreading the word) plus the RIDE AUDIENCE (the people watching from the exit ramp who make the drop feel bigger).

---

## Notes for the judge (mine)
- All six work with AUTO alone and give a visible extra for manual timing, matching his "fully auto, or a manual mode" (90).
- Nothing is sold; no "one more!" prompt anywhere; the climb in A never falls back; the celebration in F grows with real finds only.
- No new sounds; nothing new on the fight screen except things that belong on a ship at sea (a chain, a horizon light, debris, a stowaway).
- They combine well: A (chest) + B (photo) form the after-boss show; C, D, E, F each change the next fight in a different place (backdrop, deck, boss, crowd).
