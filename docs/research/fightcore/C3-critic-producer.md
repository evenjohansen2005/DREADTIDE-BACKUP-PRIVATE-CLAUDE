> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# C3: THE PRODUCER'S CRITIQUE of A1, A2, A3 (critic 3)
Written 2026-12-14 19:48 UTC (`date -u`). Read in full: A1-the-purist, A2-the-living-world, A3-the-business, charter 030, coreloop-6 (Roblox numbers), roblox-ui-capabilities. Lens files 01-16 were not read; where an assembler cites them I judge only what the assembler wrote.

**Seat:** a producer who has shipped Roblox games, judging for a one-person studio whose builders are AI helpers. Drawings and animation are cheap. Live ops, economy balance, anti-cheat, moderation and support are expensive. Nothing has run in Roblox yet: every prototype is an HTML canvas page, so "already coded" means "already designed". Porting to Luau and Roblox UI is a rewrite. The owner wants no planned updates, so the launch build has to hold up by itself.

Labels: **DOC** = stated in the project's research files from official Roblox docs. **RECALL** = my memory of Roblox docs or practice, not checked today; verify before relying on it. **GUESS** = my judgement.

---

## 0. THE VERDICT IN SIX LINES
1. **Fund A1 (the Purist)**, with three things from A3: build in the order Roblox scores games (the tile, then bounce under 60 s, then day 1), A3's toy 1 ("Second Five"), and A3's survival arithmetic.
2. A2 is three games. Its best idea, the Tale (one data shape that every presence surface reads), is a good *architecture* and should be kept as a code pattern inside A1. Most of its content cannot be kept balanced by one person.
3. A3 is the best-argued document, but it rests on paid rolls (barrel tickets) in a game whose players are mostly under 13. It also stacks New Voyage prestige, eight products and friends on your deck on top of A1's core. That makes it A1 plus the four most expensive systems on the list.
4. **All three share one blind spot: the 20-minute idle kick.** coreloop-6 quotes the official API: "Roblox automatically disconnects players that have been idle for at least 20 minutes." An auto-fight drawn by a script is not player input. All three designs lean on hours of AFK, and all three treat the kick as an open question. It is the documented default, and it has to be tested first.
5. **All three share a second blind spot: the 1-in-5,000,000 Sea King cast is tuned to a player count nobody has.** At launch numbers it never fires (section 6).
6. **Nobody capped luck.** Every design stacks five to ten sources of luck (mates, perfect taps, lanterns, meals, the tide, the book, bait) with no ceiling. That bug shows up in week two and needs a patch the owner says he won't ship.

---

## 1. A1 THE PURIST

### Five riskiest beliefs
1. **About 80 hauls an hour, with near-silent normal kills, hold a 9-year-old better than constant sparkle.** The whole reveal budget rests on this, and A1 says so (toy 1). If it is wrong, the core screen changes.
2. **A perfect tap that pays in luck (a second climb) feels as good as a big number.** If children don't feel it, there is no reason to lean forward and the game becomes a screensaver.
3. **24 moves on one hero, plus finishes and awakenings, is enough to collect for 28 days.** A1 states no numbers for this. My rough maths: poster pieces from ~80 hauls an hour give a player all 24 moves within roughly 10-20 hours of online AFK. After that, power growth for the Endless Sea comes from nowhere that is written down. GUESS, and it needs the pace sim.
4. **Night Watch can run for hours.** It cannot unless the player touches the phone every 20 minutes, or something else counts as input (DOC: 20-minute idle disconnect). Phones also lock their screens and background the app, which Roblox may treat as leaving (GUESS, to be tested).
5. **A server bar plus a raid named after its finisher reads as "the server together" in one look, and a deck with every player's hero on it runs on a phone.** With a 12-player server that is 12 animated heroes, the King, effects and cut-ins on a mid-range Android. Nobody has measured how many ImageLabels can change per frame (UI capabilities doc: "no official or forum measurement found").

### What one person cannot build or keep running
- **Tuning the Sea King cast odds** (section 6): a guaranteed post-launch number change.
- **"FIRST: name" in every book, game-wide**, with a removal switch. Cheap to build, but someone has to watch it. Display names are already moderated by Roblox (RECALL), so the risk is small but not zero. A1 already marks this as idea "(25)", conditional. Good.
- **The Endless Sea's difficulty curve.** Seeded depths are cheap to generate and expensive to balance against a power curve that has no stated end.
- Everything else in A1 runs without a person: date-seeded tide, no trading, no free text, six products.

### What breaks technically
- **Many animated figures.** On the deck at once: the captain, ~5-8 boarders, 3 mates, the haul pile, bundles climbing, pooled slash effects, glyph-sprite digits (fonts cannot be imported, so a big number costs one label per digit), and horizon ships with flares. Any change to a label recomputes its whole ScreenGui (DOC, UI capabilities). It needs separate ScreenGuis for the fight, the HUD and the horizon. ParticleEmitter2D and AnimatedImage are Studio-only betas, so every effect is hand-rolled from pooled labels. The raid deck with all heroes is the worst case.
- **Night Watch's "HUD fades"** must not use CanvasGroup (it can render blank or black on weak phones, DOC). Fade each label instead.
- **The fight must be server-owned.** Drops, rolls, the gold window and sealed-chest contents must be decided on the server from seeds. The client only draws. A1's "contents fixed at the kill" for sealed chests is the right instinct: it stops reconnect re-rolls.
- **Exploits.** The client claims a perfect tap. The server can check the tap against its own window timeline with a latency allowance, but an auto-clicker will land 100% of perfects for hours. Because a perfect is "roll twice, keep the better", the gain is bounded. Accept that macro users get the top luck and price it in. "Tap an enemy = it dies now" needs a server rate limit, or a speed exploit turns into kill speed.
- **Alts.** A1 has **no trading, no gifting and no market**, so an alt's loot is worthless to anyone else. That one choice removes most of the alt-farming problem. What alts can still farm is **fame**: macro-casting alts chasing the Sea King cast, and alts parked in a server to fill the King bar with chum. Low stakes, and nobody can buy the result.
- **Data stores.** Per-player save with session locking (two servers writing the same profile is the classic loss), an autosave interval, and an **immediate save on any Legendary-or-better drop**. Losing a 1-in-millions finish to a crash is the support email a one-person studio cannot answer. The DataStore write budget per server is limited (RECALL: about 60 + 10 per player per minute). Cell-by-cell first-finder keys must use UpdateAsync.
- **Cross-server messages.** A1 needs none of them to work. That is the main technical reason I fund it.
- **Paid server boosts and Roblox's rules.** The Lantern is server-wide paid luck, so its numbers must be shown (charter, official). A1 prints them. The Horn starts a raid whose chest is random for everyone, so print the chest odds on the button, as A2 and A3 do. A1 does not say this. **Horn race:** two players open the Horn prompt at once and both pay. A dev product can't be refunded by the developer (RECALL), so the second receipt must still give something real (queue a second raid, or bank a free Horn). This is not designed in any of the three.

### What is under-designed
- **The elite rate.** A1 caught the red team's own arithmetic error (1 in 15 gives ~420 cues an hour, not 25-40) and left the real figure to the pace sim. Fine, but the haul (~45 s), the elite rate (~1 in 45 kills), pieces per poster (unstated) and moves per haul (unstated) together decide when content runs out. None are set.
- **The gold sink.** Gold buys ~30 ship parts and a rod part. Once the ship is complete (week one or two, GUESS), gold has no use and the coin counter on the top line is dead weight. Either the hull keeps growing per Endless depth band, or gold stops being shown.
- **The luck cap.** Navigator (+1 colour on walk-in), Sniper (+1 mid-air), the perfect re-roll, the Lantern (x2 / x1.25), the Cook's meal and Today's tide all stack. Set one ceiling knob (for example, total luck never above x4 of base) before anything else.
- **Server size.** Not stated. It decides the raid deck's figure count and how fast the bar fills. I'd say 8 (GUESS) for phone performance and readability.
- **The offline rate.** "Plain gold only" does not answer how much, or for how long.

### Build effort (relative)
| System | Effort | Note |
|---|---|---|
| Server-owned deck fight, seeded drops, client renderer in Roblox UI | **large** | the real port; nothing exists in Luau |
| Haul + gate climb + show-size table | medium | |
| Four slots, 24 moves, clip composition | medium | drawings cheap; clip-playing code medium |
| Gold window | small | |
| Poster + awakening (24) | medium | 24 awakening clips cheap to draw |
| Combo grid 64 cells + first-finder names | **large** | 64 composed clips to judge, plus a global store |
| Three mates | small | |
| Wall: crack, leave, board back, scars | medium | |
| Ship parts on the deck | medium | |
| Endless Sea | medium to build, **large to balance** | |
| Bounty | small | |
| Horizon of real ships + flares | medium | performance risk |
| King bar + raid deck with every hero | **large** | multi-client, performance |
| 4 Sea Kings with screen tricks | medium | each trick is a script |
| Fishing ported to Roblox | **large** | the HTML page is a design, not code |
| Sea King cast + summoners page | small (one server) / medium (game-wide) | |
| Night Watch, sealed chests, bells | medium | idle-kick dependent |
| Today's tide | small | reuses the eight verbs |
| Six Robux products, receipts, PolicyService | medium | |
| Save, session lock, immediate rare save | medium | |
| Scripted first 60 seconds | medium | |
| **Whole game** | **large** | roughly a third of A2 |

---

## 2. A2 THE LIVING WORLD

### Five riskiest beliefs
1. **"Build the pipe once; every absurd idea is then one row of content, not one system."** False. The Tale pipe saves the *display* work, but Lucky Larry, the jailbreak, the nemesis, Crab World, the World Fish, the Thirteenth Bell, the trillionth statue and the tavern liar each have their own behaviour, trigger, odds and balance. The pipe is one system; the ideas behind it are still about forty systems.
2. **A Tale can reach every server fast and reliably enough to carry a legend.** A2's own toy 2. MessagingService is described in its docs as best-effort, not guaranteed (RECALL), and it has quotas.
3. **A busy screen (three rail mates, a friend's hero, five horizon ships, a witness window, carriers, a director camera, stars from overkills) runs on a mid phone and a child can still find himself.** A2's own toy 3, and its own line 7 says this is what the red team's tester quit on.
4. **Abundance doesn't break the economy.** A2's line 2 admits there is no luck cap across book %, meals, bait, relics, trophies, bond, moods, lanterns, sea rows and the rising tide.
5. **A calendar (30 daily rules, hourly moods, the Thirteenth Bell, weekly strangers) stands in for updates.** It might. But each rule interacts with eight seas, eight Kings and the luck stack, and nobody can test every combination.

### What one person cannot build or keep running
- **Cross-server fame surfaces:** the tavern liar retelling real Tales, names scratched on bosses, phantoms of your hero in other players' fights (A3 rightly flags this as a child-privacy question), the Hall of Hooks, the constellation, the Horizon bar that the whole game chips at, the trillionth-kill statue. Each needs a global counter or list (a hot key in a data store or MemoryStore under contention), a moderation switch and someone watching it.
- **Balance across ~30 Today's-Sea rules × 8 seas × 8 Kings × hourly moods × lane-rule skills × variants that change behaviour and stack.** A2's own drawing list says the expensive part is "the eight Sea King trick scripts and the ~30 Today's-Sea rule scripts, which are code and balance". Correct, and it is past what one person can tune.
- **The mastery composer "judged by a judge"** and **live fusion (144 cells)**: an open-ended clip-quality judging job.
- **Gift twins of paid products** (a parrot carries a bottle to a stranger): gifting is where chargebacks, scams and "my kid spent Robux on a stranger" complaints come from. A2 marks this as to be tested. I'd cut it.
- **The Night Watch pass** sells AFK extras, which A3 and the red team rule out.
- **Odds tuning** for 1 in 5,000,000, 1 in 50,000,000 (Larry, the World Fish), 1 in 10,000,000 (Tide Breaker opening the sea floor) and the Horizon's fall date. Every one depends on the real player count. A2's section 5.15 admits "the one patch I expect". There are a dozen of them.

### What breaks technically
- **Figure count.** It is the worst of the three: 24 Hands in the rigging, 8 crew, rail mates at 56 units, carriers, specials, a witness window that *replays another player's reveal from its seed* (a second renderer instance on screen), and a director camera that punches in (non-integer UIScale zoom means uneven pixels, DOC).
- **The witness window needs a deterministic replay renderer.** That is a large system on its own, and the replay must match what the other player saw.
- **The Horizon bar and Gary's counter** are global counters fed by every kill in the game. You can't write to a data store at kill rate. It needs per-server batching into MemoryStore or periodic UpdateAsync. GUESS: medium-large, and its "fall date" is a pure function of DAU.
- **Exploits and alts.** No trading, but the Watch Ladder pays per hour of presence, so alts and macros farm it (A2's 5.20 answers only for the raid chain). "Launched swab lands on a friend's deck with a shared chest" and gifting create the transfer paths that alts need.
- **Paid boosts.** The Variant Hunter pass sells x2 odds on shinies, which is paid luck: show its numbers. Two random-result paid things (Horn chest, Lantern) plus gift versions that cross PolicyService regions (a restricted player receiving a gifted random product) is the hardest compliance surface of the three.

### What is under-designed
The luck cap (admitted), meal refill economics, bait consumption, the gem currency (born at minute 2, with no stated sinks or sources), the Hands' power contribution, the Endless Current past depth 500, how a server of two players gets a Sea King every 40 minutes without the chest flooding the economy, and the cost of 30 rules × 8 seas.

### Build effort (relative)
| System | Effort |
|---|---|
| Everything in A1's core table | large |
| Tale pipe (one server) | medium |
| Tale pipe (game-wide, rumours, phantoms) | **huge** |
| 24 families with verbs + stacking variants that change behaviour | large |
| Nemesis / Rook / rivals / boarding a rival ship (a second scene) | large |
| Mastery composer + 144-cell live fusion | **huge** |
| The Eight + Hands + bond + drag faces + bench fishing | large |
| Six secret seas, bottles, sea floor, Dream Sea | large |
| Bait, beasts sent to deck, King's Wake, World Fish | medium each |
| Watch Ladder, Deep Watch, hour moods, Thirteenth Bell, weekly stranger, one-week chest | large together |
| 30 daily rules + 8 King scripts | large to build, **huge to balance** |
| Witness window with seeded replay | large |
| Horizon global bar, trillionth statue, Gary | large |
| 40+ secrets | medium |
| Seven products with gifting | large |
| **Whole game** | **huge**, and it has no natural point where it is finished |

---

## 3. A3 THE BUSINESS

### Five riskiest beliefs
1. **Paid rolls (barrel tickets "at the same odds as free") are honest enough for a mostly under-13 audience and safe enough for a one-person studio.** They are paid random items that give *moves*, which is power. They are legal on Roblox with odds and PolicyService (charter). They are also the one product category that draws regulators, parents and press. It also contradicts A3's own "never sold: the top of any ladder" in spirit: a ticket buys a chance at a mythic fruit.
2. **A dense first five minutes (an elite every ~6 s) then thinning to 1 in 50 does not feel like the game going quiet at minute 5.** It is a classic "the casino cools off" curve, and children notice.
3. **New Voyage (x10 run, keep everything) fits "never takes" and can be balanced.** Prestige maths with a x10 multiplier, stacked on a luck stack with no cap, is the hardest balance job in all three files. A3 asks the owner to confirm the rule question but does not cost the balance.
4. **Friends fight on your deck, on a phone.** This means replicating another player's fight onto your client in real time. A3's own line 9 doubts it, and several of its spread features depend on it.
5. **Eight products with fixed prices and timers that pause when you leave are cheap to support.** Every timed product that pauses needs its remaining time saved, restored and shown. Every one is a support email when it goes wrong.

### What one person cannot build or keep running
- **Barrel tickets:** the odds sheet, pity, region gating, and the complaints. The product with the highest revenue is also the one with the highest risk.
- **New Voyage balance**, kept up forever without patches.
- **Eight products.** A3 says fewer products means fewer support emails, then ships eight.
- A3 is right that Crab World, Calamity skills, Lucky Larry and the 40 secrets are cheap. They are mostly drawings and one effect each.

### What breaks technically
- **Friends on the deck:** the client draws two fights, and the server owns both. It is the same frame-rate risk A3 flags.
- **Paused timers, the one-week chest (7 real days that nothing can speed up), parked chests:** all need server time, never client time, saved per player.
- **Alts:** no trading, so alts gain only fame, as in A1. The one-week chest with a guaranteed Mythic gives an alt a Mythic it can't pass on. Harmless.
- **Horn race:** same as A1, and A3 at least caps the Horn at one per server per 15 minutes. That cap *creates* the race when two players buy inside the window.
- **Cross-server:** A3's rule "every feature must work inside one server" is exactly right. A1 follows it in practice; A3 wrote it down.

### What is under-designed
The pity numbers, the wanted board's piece rate against barrel tickets (the cheaper path decides what sells), the New Voyage curve, the luck cap (luck bottle + Tide + perfect + storms + book Mastered odds), and meal duration in kills (1,000 kills is ~11 minutes at 1.5/s, so a meal is effectively a timer).

### Build effort (relative)
| System | Effort |
|---|---|
| A1's core | large |
| Barrel, rolls, pity, wanted board, tickets, odds sheet, PolicyService | large |
| New Voyage | medium to build, **huge to balance** |
| Friends on your deck | large |
| Eight crew + bench fishing + boss signs + book-is-weapon | large together |
| Ghost lane (renderer at low opacity) | medium |
| Today's Sea (30 rules) + weekly stranger | large |
| Crab World, Calamity (2), Larry, 40 secrets | small to medium each |
| Eight products with paused timers | large |
| **Whole game** | **large-to-huge** |

---

## 4. THE GAME I FUND: A1, AND WHY
- **Smallest surface that needs a person.** No trading, no gifting, no free text, no loot-box product, nothing that needs cross-server messages to work, and six products.
- **Its spine is the same as the other two.** All three converged on the same fight: boarders on your own deck, elites that glow before they die, a kicked haul with an honest climb, a gold window that pays luck, a cracked wall that boards you back, a server bar that summons the King, the deck as home with drawers, fishing as the one full page with a porthole. So funding A1 does not bet against the other two designers. It funds what they agreed on and leaves out what only one of them wanted.
- **Its costs are drawings, and drawings are cheap.** A2's costs are rules, balance and cross-server work, which are expensive. A3's costs are money mechanics and balance.
- **What I take from A3:** build in gate order (the first toy is the first 60 seconds in real Roblox on a real phone); the "every feature works in one server" rule written into the spec; the Horn cap plus a fix for the race; printed chest odds on the Horn.
- **What I take from A2:** the Tale as a single code type (`who, what, odds, where, when, seed`) that the horizon flares, the summoners page and the sealed-chest return read from. It costs little extra in one server and keeps the door open.

### What I cut from A1 before starting
1. **The combo grid: 64 cells to 12 hand-made pairs** (A3's number), and **no global first-finder names at launch**. Each pair gets a name in its own book entry, per player. Cuts 52 composed clips that someone has to judge, and a global store.
2. **The cross-server "THE SEA KING ANSWERED MIRA" banner** is out of scope. The summoner lives in the server, on the King's hook tag, and on a summoners page read from one data store list. Add the banner only if it passes a test later. It is not in the build plan.
3. **"FIRST: name" (idea 25)** is cut for the same reason.
4. **Awakenings: 24 to 8** (the top moves only), as A3 did. Every awakening adds to the "they look alike" risk the K2 toy already failed.
5. **Sea Kings: 4 to 2 at the start**, because each screen trick is a script and a performance test. The other two are drawings that can follow during the build.
6. **The Lantern's x1.25 share for everyone** stays, but **the Second Poster product is cut**. It sells progress toward a chosen move, which is the closest thing in A1 to selling power, and the product list is better at five.
7. **Add before starting, not cut:** one luck ceiling knob, a server size (8), the gold sink after the ship is complete, a written answer for the Horn race, and an immediate save on rare drops.

### The first five playable pieces (each a small toy that proves one belief; built in this order; this is a build order, not an update plan)
1. **SECOND FIVE, IN ROBLOX, ON A PHONE.** The deck, the captain a third of the screen tall, tappable boarders, the boss in second 5, Tide Breaker, the 1-HP Sniper beat, the first bundle climbing. Built in Roblox UI, not canvas: sprites on 1024 sheets, integer UIScale at 733 x 313, separate ScreenGuis, glyph digits. **Belief:** the opening reads with no words and runs at 60 fps on a low-end Android. Pass: A3's toy 1 criteria (4 of 5 children tap within 10 s, all still holding at 60 s) plus a frame-rate log.
2. **THE HAUL vs EVERY KILL** (A1 toy 1, in Roblox, server-owned drops). **Belief:** ~80 anticipated hauls an hour hold a child better than ~360 kill reveals. The pace numbers (elite rate, haul interval) come out of this toy, not out of a document.
3. **THE GOLD WINDOW** (A1 toy 2). **Belief:** luck in the thumb (a second climb) is a feeling a child goes back for. It also measures what an auto-clicker gains.
4. **THE WALL AND THE SAVE.** A 20-minute session ending at a cracked wall that leaves, boards back and keeps its scars. Gold buys two ship parts that appear on the deck. The player quits, rejoins and finds everything there, including a sealed chest. **Belief:** being stuck feels like progress, not loss, and the save (session lock, immediate rare save) holds up through a forced disconnect.
5. **THE KING BAR WITH REAL PLAYERS.** 8 real clients in one published server (not bots), the bar filled by everyone, the King rising, every hero landing on one deck, the raid named after the finisher, and a Horn bought by two players at once in test mode. **Belief:** strangers read as a crew in one look, the deck with 8 heroes holds frame rate, and the Horn race is handled.

Fishing and the Sea King cast come after these five. The HTML fishing page is the most proven design in the project, so it needs a port, not a test.

### The three things to test in real Roblox first (before piece 1 is polished)
1. **The idle kick and the phone that goes to sleep.** Leave the published game auto-fighting on a phone and a PC with no touches: is the player disconnected at 20 minutes (DOC says yes)? What happens when the phone locks or the app goes to the background? Then decide openly: either Night Watch asks for one touch per ~19 minutes (a bell that wants an answer, which A1 rejected as a chore), or the game accepts the kick and makes the offline rate the AFK story. Every AFK promise in all three files depends on this.
2. **The busiest honest minute on a low-end phone.** Captain, 8 boarders, 3 mates, a haul climbing, 60 pooled effect labels, glyph digits, horizon ships with one flare, then the raid deck with 8 heroes and a King. Measure fps, memory and MicroProfiler on a low-end Android and an older iPhone. Also upload one 1024 sheet and check its stored size, offsets and moderation time (each of the ~280 drawings passes image moderation before it is visible in the live game, DOC).
3. **Server-owned fight, save and receipt under load.** One server with 8 players, each with a server-run fight at 2 kills a second, seeded drops sent to clients, the DataStore write budget watched, a session-locked save with an immediate write on a rare drop, a forced server shutdown mid-haul, and `ProcessReceipt` for the Horn with two buyers inside the same 15-minute cap. This is the backbone of anti-cheat, data and money. If it is weak, nothing above it matters.

(Not in the top three, on purpose: MessagingService. A1 works without it, so it is a later bonus test, not a gate.)

---

## 5. CLAIMS STATED AS FACT THAT ARE GUESSES (or the reverse)

**Stated as more certain than the source supports**
- **A1 §12.6:** "update cadence is the strongest measured predictor of 12-month survival (FACT, coreloop-6, one source)". coreloop-6 cites this to RoWatcher, labelled TRACKER, "no dataset given", "ONE SOURCE, weak". It is not a measurement. **A2 (closing paragraph)** repeats it as "the measured research". A3 states it most honestly ("the one fact we have (one source)"), but it is still a tracker's opinion.
- **All three: "1 in 5,000,000, tuned so the whole game sees about one a day".** That needs ~5M casts a day game-wide. My arithmetic, as a GUESS: A3's 10,000 daily players at 35 min ≈ 5,800 hours. At ~60 casts an hour (a rod at the rail casting once per haul cycle) that is ~350,000 casts a day, or **one Sea King every ~2 weeks**. At 100,000 daily players, about one every 1.5 days. At launch, with hundreds of players, it will **never happen**. The "about one a day" claim is a hope tied to a player count. Pick printed odds for the player count you expect at launch (somewhere around 1 in 200,000 to 1 in 500,000, GUESS) and accept that it becomes less special if the game grows.
- **A2 §0:** "every absurd idea in this file is then one row of content, not one system". Not true; see A2 belief 1.
- **A2 §7 and A3 §7:** "paid luck always shows its numbers, as Roblox requires". The charter's official rule is about **server-wide** paid luck. A personal luck bottle or the Variant Hunter pass may not be covered by that rule. Showing the numbers is the right choice anyway, but it is a choice, not a requirement. Verify.
- **A1 §6.4 and A3 §6.4:** "the fishing page already doubles fish value per boss beaten in code" and "`perBoss` already exists in `sea.js`". True of the HTML prototype. It is not code in Roblox: nothing has run there. The same applies to A2's "mutations already designed and coded on the fishing page" and to every "existing" skill clip (they are canvas strips and need re-sheeting to ≤1024 sheets).
- **A3 §4 #2:** "A dead click in second 3 is the most common way kids leave." No source. coreloop-6 says no public first-30-second exit data exists.
- **A3 §4 #42 and §7:** looks are "the genre's steady seller". Plausible, but unsourced.
- **A3 §4c:** the Watch Ladder "rewards macros and alts, which is the documented abuse". "Documented" where? Not in the files given.
- **A3 §5.8:** "prestige is the cheapest way to turn hours 5-15 into a new reason to return (coreloop-6)". coreloop-6 marks this as its own GUESS.
- **A1 §2 and A3 §2:** "~140 cues an hour" and "100-140 cues an hour". These are derived from placeholder rates and can read as facts. They are not, and A1 itself shows the red team's version was off by about 3x.
- **A1 §11, A2 §11 toy 3:** the toys measure "with children" and "eyes". No children have been arranged in any file. That is a logistics guess, not a plan.
- **A2 §5.1:** "about 1 in 15 enemies" elite rate with "~40-80 reveals an hour". At A2's 1.6 kills a second that is ~380 elites an hour. This is the same arithmetic error A1 caught in the red team, repeated.
- **A3 §5.7:** "a meal lasts 1,000 kills, never minutes, so it never runs out while he is away". At 1.5 kills a second during online AFK it runs out in ~11 minutes. It is a timer by another name.

**Stated as unknown, but actually documented**
- **The idle kick.** A1 ("whether Roblox kicks an auto-fighting player is TO BE TESTED"), A2 §5.17 and A3 §5.12 all treat it as open or simply override it with the owner's observation. coreloop-6 quotes the official API: idle players are disconnected at 20 minutes, and `Player.Idled` fires at about 2 minutes. What remains to test is only whether anything in a UI game counts as input. The default answer is no.
- **Cross-server messages.** All three call MessagingService untested. True for our use, but its docs describe it as best-effort with published quotas (RECALL). So "will it reach every server *reliably*" already has a likely answer: not guaranteed. Design for "usually, not always", which is what A1 and A3 do.

**Guesses the files label honestly (credit where due)**
A1's header rule ("placeholders unless marked FACT"), A3's "MY CALCULATION ... labelled guess" survival arithmetic, and A2's "to be tested" on every name surface are all used correctly almost everywhere. The errors above are the exceptions, not the pattern.

---

## 6. ONE NOTE FOR THE OWNER, PLAINLY
"No planned updates" and "odds tuned to the real player count" cannot both be true. Any design with 1-in-millions fame events will need at least one numbers patch after launch. Decide now whether a knob read from a data store at server start counts as an update. If it does not, build that one knob (Sea King odds, luck ceiling, elite rate) into piece 3 of the build, and the launch can stand by itself.
