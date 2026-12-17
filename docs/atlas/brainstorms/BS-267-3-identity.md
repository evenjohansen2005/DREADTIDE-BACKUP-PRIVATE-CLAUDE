> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# BS-267-3: THE WHOLE GAME, from OUR OWN IDENTITY (run 3 of brief 267)
Written 2026-12-17 by Fable 5.2 (helper, run 3). Lens: what can ONLY DREADTIDE do?
Brief: `docs/briefs/267-WHOLE-GAME.md`, including the added QUESTION 9 (his entry 269), answered in section 9.
I worked alone and did not read the other BS-267 files.

How to read this file:
- Everything here is **MINE** (an idea, not a fact) unless it is tagged **FACT** (a file says so) or **HIS** (his words, entry number).
- Every number is a **GUESS** unless tagged FACT. Nothing here was built or measured by me.
- Money hooks are marked **FAIR** or **RISKY**.
- What I read: GAME-REFERENCE, HIS-TASTE, SHELF, WHY-IT-WORKED, 266-ROUND, brainstorms 15 and 18 in full, the first 7,000 characters of DISLIKES, the conclusions of the social, monetization and item-uniqueness research, the headings of the character-and-equipment research, the skills NOTES and the picture `skills/shots/main.png`, the boss ROUND266 and WIRING notes. I did not open `line/lab` or the big code files.

---

## 0. THE IDENTITY, in five lines (the test every page below must pass)

1. **ONE DECK, FILMED LIKE A MOVIE.** We have no world to walk in. So every page must be a PLACE with an EVENT, never a list. HIS: "Its a UI-only game, which is a bet against Roblox itself." (13)
2. **THE SEA IS BIGGER THAN US.** A tiny crew, a huge thing beside the ship. The Lantern Maw is HIS favourite picture (139).
3. **LUCK THAT CLIMBS.** One number, LUCK xN, going up and up, then a grade F to S that decides the weapon's strength (153, 171).
4. **SKILLS WITH ONE RULE AND ONE MEGA MOMENT.** Ghost Fleet, Echoes, Double or Drown: one idea you read in a second, a stack that climbs, one giant number (WHY-IT-WORKED).
5. **THE CREW FALL FIRST.** Two mates stand between you and the blow (97, 103). No other Roblox game I know of makes you watch your friends drop before you do (GUESS: I did not search).

**The big claim of this run:** UI-only is not only a risk. It is also a gift. With no avatars to sync, a server of 20 players costs almost nothing: we only share NUMBERS and EVENTS. So we can afford social ideas that a 3D game cannot stage well. Sections 2 to 4 lean on this hard.

**A warning from his own verdicts, applied to names.** He rejected fancy page names: "'The outfitter'? I wouldn't even think to go on that page" (DISLIKES 12-10). So in this file every page has a PLAIN LABEL (the word on the button: GEAR, CREW, SKILLS) and a PLACE (the pirate flavour you see when you arrive). The button always says the plain word.

---

## 1. THE GAME SO FAR, in my own words (10 lines)

1. You open the game and you are already on a deck at dusk. A fight is running.
2. Boarders arrive by rope, plank and jump. Your captain and two mates hit them by themselves. (FACT: AUTO.)
3. You watch four big cards recharge and fire one at a good moment. That is the only thing you do. (FACT.)
4. Every fifth wave the Harbour Warden lands. He has three stages. Your mates go down first. You nearly die. (FACT: measured run, captain at 15.9% HP.)
5. He breaks. A chest drops. It climbs: type, then rarity, then a grade F to S, and the LUCK number climbs with it. (FACT: being wired in now, `?chest=2`.)
6. You get a weapon card: EQUIP or KEEP. Then the ship sails to the next sea, which looks the same, and it starts again, harder.
7. One sea takes about 78 seconds (FACT). After ten minutes you have seen everything the fight has.
8. Beside it: a fishing page he approved (frozen), and new pages being built this round (skills, daily, the Tide Pass).
9. **What is missing:** nothing you win stays (three wallets, no save). There is nothing to DECIDE away from card timing. There is no second kind of fight. The giants are only pictures. The crew are two fixed people with no story. Nobody else exists.
10. **In one line:** we have a great 78 seconds and a great reward film, and no game around them yet.

---

## 2. THE PAGE MAP

### 2.0 How the pages hang together: THE SHIP IS THE MENU, THE CHART IS THE WORLD, THE BAY IS THE SERVER
- **KEEP** from brainstorm 18: every page is a place on or near the ship.
- **NEW:** three levels only, so a new player never sees eighteen buttons.
  - **THE DECK** = the fight. Always one tap away.
  - **THE SHIP** = everything that is YOURS (gear, skills, crew, the log, the ship itself). You stay aboard.
  - **THE CHART** = everything you can GO AND DO (the voyage, the giants, endless, the buoy, events). A sea chart, not a list of mode buttons.
  - **THE BAY** = everyone else (the server as moored ships, the fleet, ranks, the store boat).
- Near a rejection, and why it is different: FIGHT v4 was rejected for filling the FIGHT screen with "bunks, galley, brig, guns" (DISLIKES 12-15). This is the opposite: the fight screen stays clean, and the ship's rooms are only seen when you leave the fight.
- Pages unlock one at a time as seas are cleared (KEEP from brainstorm 15). A lock must really open; FACT: today's locks never do.
- FACT from the skills picture: the shell's bottom bar still reads HOME, FIGHT, JOBS, REROLLS, TRAIN, MORE. JOBS and TRAIN are pages from an older plan (I cut them in section 7). The bar needs a decision once the map is agreed.

Legend for each page: **DO** (verbs) · **BACK** (why they return) · **FIGHT** (how it feeds or is fed by the fight) · **MONEY** · **SHELF** (what exists) · priority **NOW / SOON / LATER**.

### 2.1 THE DECK and its screens

**P1. FIGHT (place: THE DECK)**
- DO: watch, time four cards, fire AVENGE when a mate falls (new, see P7).
- BACK: the next sea, the next chest.
- FIGHT: it is the fight.
- MONEY: none on the deck itself. A x2 loot hour may be offered at a wall, never mid-fight (KEEP, brainstorm 18). FAIR.
- SHELF: `fight/lab/slice2/` (FACT: built, the most worked-on part). The folder `pages/fight/index.html` is the OLD round-three "WANTED DECK" page, not the real fight.
- NOW (running).

**P2. THE LANDING (plain: the chest opening)**
- DO: watch the climb, hold your breath, EQUIP or KEEP.
- BACK: "It needs to get cooler and more cinematic the LONGER / RARER you get" (165).
- FIGHT: fed by the boss; the weapon goes into the captain's hand.
- MONEY: none inside the film. Selling a skip would be selling relief from our own show: I would give fast-open for COMMON and UNCOMMON to everyone for free.
- SHELF: chest labs, the animatic, `?chest=2` (FACT: being built now).
- NOW (running).
- **NEW, identity:** every weapon REMEMBERS ITS LANDING. The card keeps "BORN AT LUCK x26,502 · SEA 4 · off the BISHOP". Small, cheap (three saved values), and it turns a stat stick into a story.

**P3. THE RUN CARD (plain: the result screen)**
- DO: see three stills of your run: your BIGGEST HIT, WHO FELL, WHAT LANDED. One button: AGAIN. One gold hint when you lost.
- BACK: it shows your record and the one thing that would have saved you.
- FIGHT: closes every run, win or lose.
- MONEY: none.
- SHELF: the defeat screen exists (`slice2/defeat.js`, not to be edited). A win summary does not exist.
- NOW. Grounding: in the web prototype this is three canvas snapshots at three flagged moments. In Roblox there are no screenshots, so it would be three POSED stills rebuilt from saved values. Say so before anyone promises "replays".

**P4. FIRST VOYAGE (plain: the first five minutes)**
- DO: play, with no reading.
- BACK: it is the hook.
- FIGHT: see section 5, gap 3 for the script.
- SHELF: nothing. HIS: "an INSANE intro", "amaze them INSTANTLY" (13).
- SOON (after the loop closes; an intro for a game with no loop is a trailer).

### 2.2 THE SHIP (what is yours)

**P5. GEAR (place: THE WEAPON RACK in the captain's cabin)**
- DO: wear, compare, lock a favourite, scrap by choice.
- BACK: a new weapon landed and you want to see it on the captain.
- FIGHT: this is the missing link. FACT: nothing earned changes the next fight today. The weapon in hand changes the WEAPON card and the look of every light hit.
- Layout: the captain BIG in the middle, holding it. The GRADE LETTER is the hero of the card, as big as the weapon, because HIS: "its the reason for the weapons strength" (171). Rarity colour as the frame. Then serial "#312" on EPIC and above only (research: never number commons). Then "BORN AT LUCK x...".
- Slots: WEAPON first. Hat, coat, trinket later (the old research's four slots: KEEP the idea, DELAY three of them).
- MONEY: rack slots beyond a real free number (FAIR: storage, 14 of 20 top games sell it, FACT from the monetization research). Weapon LOOKS (trail colour, finisher) FAIR.
- SHELF: `gear/lab/concepts` (eight concept stills, old), the avatar builder, 36 weapon drawings with moves (m4).
- NOW. This is the single most important page that does not exist.

**P6. SKILLS (place: THE CAPTAIN'S HAND)**
- DO: pick four cards, watch each one play, read where a locked one comes from.
- BACK: a new card, a card that is "3/10" from awakening.
- FIGHT: the four slots ARE the fight's four cards (FACT: same place, same size on the new page).
- **The slots change: WEAPON, FRUIT, CREW, ULTIMATE.** The full answer to his question 269 is section 9.
- MONEY: a second saved hand (FAIR). Skill LOOK variants (FAIR). Selling a MYTHICAL skill outright for Robux: RISKY (it is power; and it kills the chase). Putting one at pass tier 30 on the PAID track only: RISKY; put it at the end of the FREE track, with a paid LOOK for it.
- SHELF: `pages/skills/` (FACT: built this round, 21 skills, 9 real and 12 invented, with the locked tease that freezes before the mega number).
- NOW (running).
- **NEW:** TRY IT ON THE BUOY. Every locked skill has a button that takes you to the test room (P14) with that skill BORROWED for one go. The tease becomes a real test drive. FAIR, and the most honest ad we can make.

**P7. CREW (place: THE MESS, a table with a lamp, the mates sitting at it)**
- DO: choose your two mates, choose WHO STANDS IN FRONT, read each mate's three lines: their MOVE, their SAVE, their FALL.
- BACK: a mate's bond went up; a new mate is one boss away.
- FIGHT, and this is the identity idea of the page: **THE FALL IS A RESOURCE.**
  - The third card in your hand is the CREW card: your front mate's move, fired by you.
  - When that mate goes down, the card does not go dark. It FLIPS, in red, to **AVENGE**: the same move, fired by the captain in anger, once, bigger. WREN falls: the captain grabs her gun and empties it. SORREL falls: one full heal that should have been hers.
  - One idea, one second: "they hurt my friend, now I hit harder". Cause then effect. A cut-in of the mate hitting the deck and the captain's eyes.
  - It also fixes a FACT weakness: today a fallen mate just lies there through the sail.
- BOND: each mate keeps one honest counter, "HITS TAKEN FOR YOU: 412". It only goes up. At marks, their AVENGE grows (a longer cut-in, a bigger number). Your crew get better BY falling for you. Nothing is punished.
- Where mates come from: **beaten human bosses can JOIN.** The twist on defeat (WHY-IT-WORKED reason 7) becomes a system: you beat Major Mortar five times, he asks for a bunk. His boss move becomes his crew card. (Run 4 owns the people-bosses; this is only the hook.)
- MONEY: crew LOOKS (FAIR). A THIRD mate sold for Robux: RISKY (straight power). I would make the third bunk earned.
- SHELF: WREN and SORREL (FACT: fixed pair), m5 crew lane (RAIL WAVE, POWDER BREAK, SINGING TEMPO), `crewlife.js` (unpublished), the people-bosses in m2.
- NOW for AVENGE (it is a fight rule), SOON for the page.

**P8. THE WHETSTONE (plain: REROLL; the grade reroll)**
- DO: put a weapon on the stone, pull, watch the grade letter re-forge.
- BACK: "people prob like rerolling or something" (267). A weapon at B that could be an A.
- FIGHT: grade = strength.
- The rule that keeps it honest: **the grade can never go DOWN, and every pull fills HEAT.** A full HEAT bar is a guaranteed step up. So no pull is ever worth nothing. (This also matters for Roblox's rule that a paid random outcome may not be "simply losing their payment": FACT from the item-uniqueness research.)
- The show: reuse the F-S "temper" variants being made this round. The LUCK number climbs here too.
- Free path: whetstones drop from fights and from scrapping weapons you do not want. That gives duplicates a use (gap 8).
- MONEY: whetstone packs. This is a PAID RANDOM ITEM: it needs the odds sheet (P24), live odds, and the country check. With HEAT and never-down it is FAIR. Without them it is RISKY. A weapon tempered with paid stones is marked on its card, and only drop-fresh grades count for the luck board (KEEP from research item 10).
- SHELF: the temper variants (running).
- SOON, right after GEAR.

**P9. THE DREAD TREE (plain: ROLL; where FRUITS come from)**
- HIS: "the fruits can be rollable on like a roll page or something?" (269). Yes. This is that page. What a fruit is in our game: section 9b.
- The picture: one black, dead tree on a rock in the sea, at night. It should not be alive. It has one fruit on it.
- DO: SHAKE. The fruit swells and RIPENS through the rarity colours, grey, green, blue, purple, gold, while LUCK climbs. Each colour is a held breath: does it stop here, or go on? Then it drops into your hand. It is the same grammar as his own idea for the grade, "the blade fills like common collor, to green, etc till it goes to whatever it lands on" (266), so the player learns ONE language for luck.
- BACK: free shakes each day; a fruit you saw cross the sky; a new fruit each season.
- FIGHT: fills the FRUIT slot. Weapons stay with the boss chest. So each reward has ONE source a child can say: "weapons from bosses, fruits from the tree, crew from the people I beat".
- Rules I respect: HIS "ROLL is its own page, never on the fight page" (105); "why from a stone?" (a fruit from a tree needs no explaining); anything can drop from the start.
- You KEEP every fruit you ever get (they sit in a bowl). A duplicate ripens the one you have (section 9c). So no shake is worth nothing.
- MONEY: extra shakes: a paid random item, same rules as P8 (odds sheet, live odds, country check, a pity count). FAIR with those; RISKY without.
- SHELF: `rerolls/lab/toy` (THE ROLL ceremony toy, waiting).
- SOON. Earlier than I first thought, because he asked for it and because it is the cleanest thing to sell.

**P10. THE LOG (plain: COLLECTION; one book for everything found)**
- DO: turn pages: WEAPONS (best grade found of each), FRUITS, BOSSES (with the day you first beat them), ENEMIES, and LUCK RECORDS (your ten luckiest landings).
- BACK: empty silhouettes; a row prize when a row fills.
- FIGHT: tells you what you have not seen; row prizes are whetstones and shakes.
- MONEY: none. This page is trust.
- SHELF: the fishing log idea; m1 (28 enemy types), m2 (10 bosses), m4 (36 weapons) are ready-made rows.
- SOON. Near a rejection: he disliked pages of "text, numbers and rectangles" (58). So this is a book of PICTURES with one number each.

**P11. THE SHIP (plain: SHIP; upgrades and trophies in one place)**
- DO: build upgrades, and hang TROPHIES.
- **TROPHIES are the identity idea:** every boss leaves ONE thing on your ship. FACT: Grandmother Moray's defeat already ends with her lantern left on our deck. So: the Moray's lantern hangs at the stern. The Bishop's censer swings from the mast. Old Lance's tusk becomes the bowsprit. The Maw's lure becomes your masthead light.
- BACK: your ship visibly becomes the ship that killed those things. In a game with no avatar to dress, THE SHIP IS THE AVATAR.
- FIGHT: trophies show in the fight's own background (cheap: static sprites on the deck layer), and each gives one small honest bonus.
- MONEY: sails, flags, hull paint, a figurehead: FAIR, cosmetic, and seen by the whole server in the bay (P16).
- SHELF: `pages/upgrades/` ("the dry dock", FACT: old and not approved), deck art in four looks.
- SOON.

### 2.3 THE CHART (what you can go and do)

**P12. THE CHART (plain: MODES)**
- DO: point at a place on one sea chart and sail there.
- What is drawn on it: the VOYAGE route (the story seas in a line), the WHIRLPOOL (endless), the red marks where giants sleep (DREAD HUNT), the BELL BUOY (test room), the DREAD TREE on its rock, the weekly event island, and the TIDE CLOCK in the corner (when the next Dread Tide comes).
- BACK: a red mark appeared; the clock is close.
- FIGHT: it is the door to every kind of fight.
- MONEY: none on the chart.
- SHELF: the MODES sign in the fight (FACT: only ENDLESS plays), three painted alternative seas waiting unpicked (storm strait, ember reef, wreck fog).
- NOW, as soon as there are two things to choose between.

The modes themselves are in section 3. Their screens: **P13 DREAD HUNT**, **P14 BUOY BASH**, **P15 THE DREAD TIDE**.

### 2.4 THE BAY (everyone else)

**P16. HOME (place: THE ANCHORAGE)**
- The picture: a bay at dusk. YOUR ship in front. Every other player on the server is a SHIP moored around you: their sails, their flag, their trophies, their captain on deck holding their best weapon, their best LUCK painted on the sail.
- DO: look, tap a ship to inspect it (P17), wave (one of five fixed reactions), invite a friend to moor alongside.
- BACK: someone new has a thing you have never seen.
- FIGHT: a friend moored ALONGSIDE gives both of you a small boost (research: the friend-in-server boost and the invite reward are the cheapest social tools that feed the signal Roblox measures: FACT from the social research, no effect size known).
- Why this and not the walking hall: HIS hall idea (59) is avatars walking a harbour, which bends UI-only (GAME-REFERENCE, OPEN). Ships at anchor give the same feeling ("other people are here, look what they have") with NO movement to sync. I am not calling his hall wrong. This is the UI-only version of it. It is a question for him.
- MONEY: ship cosmetics are finally SEEN. FAIR.
- NEEDS: a per-server list of each player's ship card (in-server only).
- SHELF: `home/lab` (ten hall stills and a `hall.js`, for the walking version).
- SOON as a still picture with fake ships; real when the game is in Roblox.

**P17. THE SHIP CARD (plain: INSPECT)**
- DO: see one player's captain, weapon with grade and serial, four cards, two mates, trophies, records. One button: JOIN THEIR HUNT, when they have one open.
- SHELF: `home/lab/d_card.png` (a card concept).
- SOON, with P16.

**P18. THE SKY FEED (not a page: a rule for the whole game)**
- FACT weakness: the fight sits in a thin band under "a large static sky" (GAME-REFERENCE §7).
- **So the sky becomes the server feed.** When anyone on the server lands MYTHICAL or better, a comet in that rarity's colour crosses EVERYONE'S dusk sky, on whatever page shows the sky, with a small flag: their name and "LUCK x200,491". For CALAMITY, the whole server's horizon flashes teal for a second.
- It is the genre's best social feature (the rare-roll feed), done in our own picture instead of a chat box. And developer-written announcements need no chat filter (FACT from the social research).
- NEEDS: one server message per rare landing; a cross-server message for CALAMITY only.
- MONEY: a comet look (FAIR).
- SOON (trivial in the web prototype: a fake neighbour every few minutes shows him the feel).

**P19. FLEET (plain: GUILD; place: THE FLEET'S COVE)**
- See section 4. LATER.

**P20. RANKS (plain: LEADERBOARDS; place: THE TALLY, chalk marks on the harbour wall)**
- See section 4. Not a wanted wall: "wanted poster is ass" (32). LATER, with one board earlier inside Buoy Bash.

**P21. TIDE PASS (plain: BATTLE PASS)**
- DO: claim tiers, see the season's theme, do quests.
- BACK: the next tier; the season ends.
- FIGHT: pass XP comes from fights, hunts and quests.
- Identity twist: **each season IS one invented idea made real.** FACT: the page is already titled "SEASON 1, THE GHOST FLEET". So a season brings one boss, one fruit, one ultimate, one ship look, one sky. The TikTok that showed it "not in the game yet" becomes "in the game now". That is a marketing loop nobody else has.
- MONEY: the premium track: FAIR when the free track is real, the dates are true, and nothing can only be finished by paying. Selling tier skips: RISKY, leave out at first.
- Honest disagreement to flag: the plan is about 30 tiers (brief); Roblox's own guide says about a month and about TEN tiers to start (FACT from the monetization research). I would start nearer 15.
- SHELF: `pages/pass/` (FACT: exists, being rebuilt now).
- SOON (running).

**P22. THE TREASURY (plain: STORE; place: a merchant boat tied up beside yours)**
- DO: see EVERY game pass and pack on one page, see which you own, buy, gift.
- BACK: a new season's looks; a starter pack on day one.
- Identity rule (KEEP from brainstorm 18): every offer shows what it DOES as a moving picture on our deck, never a text list. HIS on the old page: "doesn't appetize me at all to spend robux".
- What I would sell (all GUESS, no prices):
  - STARTER PACK, once, cheap: a ship look, whetstones, a guaranteed EPIC landing. FAIR.
  - CAPTAIN'S TABLE (VIP): a name colour on the sky feed, a sail mark, +1 daily hunt lure. FAIR.
  - SERVER LUCK: everyone on the server gets it, your name crosses the sky. FAIR, with live odds. (The best fit for us: it is generous and it is a show.)
  - PERSONAL x2 LUCK: the genre standard (12 of 20 top games sell a permanent x2 of something: FACT). FAIR only if odds show live and the luck board uses base odds. Otherwise RISKY.
  - LANDING LOOKS: your own chest-landing finisher. FAIR. This is our "skin": the reveal is the thing everyone watches.
  - SHIP LOOKS, CREW LOOKS, WEAPON TRAILS, COMET LOOKS, NUMBER STYLES (how your damage numbers look). FAIR.
  - RACK SLOTS, a SECOND HAND of skills. FAIR.
  - WHETSTONES and SHAKES of the tree: paid random, see P8 and P9. FAIR with HEAT, pity and the odds sheet.
  - GIFT versions of everything (18 of 20 top games: FACT). FAIR.
  - NOT sold: a third mate, a specific MYTHICAL skill or fruit, extra lives inside a boss fight, anything in Double or Drown.
- SHELF: nothing approved; the button lab was rejected ("I WOULD NEVER CLICK THOSE").
- SOON, after there are things worth wanting.

**P23. DAILY (place: THE DAWN COVE)**
- DO: claim today's gift; meet YESTERDAY'S ECHO (section 8, idea 2).
- SHELF: `pages/daily/` (FACT: round 3 of an old, unapproved page; being rebuilt now).
- SOON (running).

### 2.5 Small screens the game cannot ship without

**P24. THE ODDS SHEET (plain: DETAILS).** Every chest type and every paid pull: the full list, adding to 100%, changing live when luck is active. Mandatory for anything random that Robux can reach (FACT, Roblox rule). Shown on the LUCK scale by his rule, with the exact percentages one tap deeper because the platform rule asks for percentages (OPEN: check the exact wording before launch). FACT weakness to fix first: three different odds tables exist today. NOW (one table), SOON (the sheet).

**P25. QUESTS (place: the notice nailed to the mast).** Three a day, three a week, as PICTURES ("beat the Bishop with Ghost Fleet"). They point players at modes and skills they have not tried. They feed the pass. I avoid the word "bounty" because he has not decided on it (HIS-TASTE says ask). SOON.

**P26. BOTTLE POST (plain: MAIL).** A row of bottles: gifts, event rewards, pass rewards you missed, a sorry-gift after a bug. Needed the day gifting or events exist. LATER.

**P27. SETTINGS, STATS, CODES.** FACT: exist in the fight (one SETTINGS button, his 114; CODE is inside it). KEEP as they are.

**P28. WHAT'S NEW.** One picture per update, shown once. LATER. HIS mentioned update rhythm (13).

**P29. FISHING.** FACT: approved and frozen. I would change nothing. One later link: section 3.1 (the giant's lure).

**No page: TRADING.** See section 4.4.

### 2.6 What is in the page folders today (one line each, FACT from the first lines and NOTES)
- `bundle/`: the build script of the OLD web bundle. Not a page.
- `daily/`: THE DAWN COVE, round 3 (2026-12-14), old and unapproved; being rebuilt.
- `dungeon/lab/toy`: a toy of the "pick one of three" run. Never judged that I can find.
- `fight/`: the OLD round-three "WANTED DECK" at the root; the real fight is `fight/lab/slice2/`.
- `gear/lab/concepts`: eight old concept stills. No page.
- `home/lab`: ten hall stills and `hall.js`. No page.
- `pass/`: TIDE PASS, SEASON 1, THE GHOST FLEET. Being rebuilt.
- `rerolls/lab/toy`: THE ROLL ceremony toy. Waiting.
- `skills/`: the captain's loadout, built this round, 21 skills.
- `upgrades/`: the dry dock, round 3 (2026-12-14), old and unapproved.
- `line/lab` (deep, ship): not opened by me.
- `lab/`, `trailer/`, `shared/`: toys, films and boss design, shared kit.
- `fxkit/sea/` (outside `pages/`): the approved fishing page.

---

## 3. GAME MODES

### 3.1 The HUGE BOSSES as a mode: **DREAD HUNT**

**His question:** "WE HAVE LIKE HUGE BOSSES, HOW CAN WE ADD IT / WHAT DO WE CALL THE GAMEMEMODE" (267).

**The problem, said plainly.** His test for a boss (268): can it BE on our boat, and does its body carry a weapon that promises moves? A giant cannot stand on our deck. That is the whole point of a giant.

**The answer: THE GIANT STAYS IN THE SEA. ONE PART OF IT COMES ABOARD. THE PART IS THE WEAPON.**
- The Lantern Maw: its LURE swings in over the rail (stage 1), its JAW bites onto the deck (stage 2), its EYE comes level with the rail (stage 3).
- Old Lance the narwhal: the TUSK punches up through the deck, sweeps the line, and then, as he asked, fires a BEAM down the spiral ("perhaps like shoot a beam with it?" 268).
- The walking Lighthouse: its BEAM marks a lane on the deck; its claw comes down where the beam points.
- So each stage is fought against a thing that is ON the deck, at crew scale times three, with a tell and contacts. That is exactly the boss contract the fight already has (FACT: WIRING.md: three stages, move lists, tells, contacts, OPEN, BREAK).
- **The camera does the rest.** At every stage break the camera PULLS BACK (FACT: the pull-back shot exists in `art/seaking/zoom.png`) and for two seconds you see the whole monster beside your tiny ship, taking the hit. Then back to the deck. Scale against something known: reason 2 of WHY-IT-WORKED.
- What is new to build: the part rigs per giant, and the wide cutaway shot. What is NOT new: the fight rules.

**What makes it feel different from the plain fight:** no waves. One enemy. A long shot of the sea. And the crew-fall rule matters most here, because there is no small fry to hide behind.

**How you enter.** On the Chart a red mark appears where a giant sleeps. You need a LURE. You get one free each day (GUESS: one, plus one from quests). Later link, cheap and nice: the approved fishing page's catches can be turned into lures, which finally makes fishing feed the fight (FACT: today its currency does not reach the fight). The fishing page itself is not touched: only its wallet is read.

**How long.** About 3 to 4 minutes (GUESS; a plain sea is 78 s FACT, so this is the long sitting).

**What you win.** The giant's own chest (the Deep-Sea and Kraken's types already exist in the chain), its TROPHY for your ship the first time (P11), and a small chance at its own fruit (section 9b: the Lantern Fruit grows where the Maw sank).

**How often.** One or two a day, on purpose. A giant must stay an event. Extra lures for Robux: FAIR in small numbers with the free one real; RISKY if the best rewards only come from paid lures.

**With friends (later).** JOIN THEIR HUNT from a ship card: your ship appears on their horizon and your ultimate fires as a volley from it. Needs: both players in one server, one shared boss HP value.

**NAME CANDIDATES (12), and my pick**
1. **DREAD HUNT** (my pick)
2. LEVIATHAN WATCH
3. HERE BE GIANTS
4. THE BIG WATER
5. BLACKWATER
6. THE DEEP CALLS
7. GIANT'S BELL
8. MONSTER CHART
9. WHALE ROAD
10. THE DROP-OFF
11. TITAN TIDE
12. DEEPWATER HUNT

Why DREAD HUNT: two short words a child can say ("I'm doing a Dread Hunt"); it carries the game's own name; "hunt" says you chose to go after it; and it pairs with the server event below, THE DREAD TIDE. Runner-up: HERE BE GIANTS, which is the old sea-chart warning and would look great written on the Chart itself. I would use it as the line on the map and DREAD HUNT as the button.

One name warning, honest: the shelf folder is called "sea kings". I believe "Sea King" is a known term in a famous pirate manga (from memory, not checked). The rule is original names only, so I would not use it in front of players.

### 3.2 The SERVER-WIDE boss: **THE DREAD TIDE**

The game is called DREADTIDE. So the biggest thing that can happen on a server should be THE DREAD TIDE coming in.

**How it works with many players in a UI-only game.**
- Everyone keeps fighting on their OWN deck. Nobody moves anywhere.
- A TIDE GAUGE fills from every kill by every player on the server. Cause then effect: our fighting wakes it. (Also on a clock, so a quiet server still gets one. GUESS: about once an hour.)
- When it fills, the sky goes the event's colour on every page, and ONE giant rises behind EVERYBODY'S deck. Same monster, one shared health bar across the top.
- Each player fights the part that came aboard their own ship, with the Dread Hunt rules. All damage goes into the one bar.

**What you see of the others. This is the idea I most want him to see:**
- The other players are SHIPS on your horizon, ringed around the monster, each with a name flag.
- When another player fires an ultimate, a volley in THAT skill's colour leaves their ship and hits the giant.
- **This is the Ghost Fleet picture, made real.** He loved a sky full of ships firing for you. In the Dread Tide the ships are the server, and they really are firing.
- The top hitter's ship is drawn nearest. A new player's ship is still there, still firing.

**The one mega moment: ALL SHIPS FIRE.**
- At each of the giant's breaks, a five-second window opens on every screen.
- Every player who fires a card in the window adds one ship to ONE stacked broadside: x1, x2 ... x14. Then one number for the whole server slams.
- Escalation, a stack, one mega moment: reasons 3 and 4 of WHY-IT-WORKED, done with real people.

**Rewards.**
- By the SERVER'S total: everyone who took part gets the same chest, and its type rises with the total. A small player in a strong server gets a great chest. That is the reason to stay in full servers and to call a friend in.
- Your own share only changes a title on the result (deck hand, gunner, harpooner). Nobody is shamed.
- First kill of a new giant on a server: everyone's sky gets its comet.

**When.** The clock on the Chart shows "DREAD TIDE IN 4:10". An appointment is the point (research: timed server events pull people in; the lasting effect is unknown).

**NEEDS:** one shared boss HP value and a list of ship cards per server. A WORLD version across all servers would need a global counter; keep that for one weekend event a season.

**MONEY:** none inside. Server luck bought during a Dread Tide is seen by everyone: FAIR.

**Why UI-only wins here:** a 3D game must sync twenty avatars around a boss. We sync one number and a list of events.

### 3.3 The DPS dummy: **BUOY BASH** (place: THE BELL BUOY)

- What stands there: an old iron bell buoy on a chain, with a face of barnacles. It belongs at sea. It rings when hit.
- **What it measures:** total damage in 30 seconds; biggest single hit; hits; time to your first ultimate.
- **Why it is fun, not a spreadsheet:** the damage becomes DISTANCE. For 30 seconds every hit cranks the number. At the bell, your last card LAUNCHES the buoy, the camera follows it over the sea, and it lands: "4,210 m". One idea, a stack, one mega moment. And a twist at the end (it lands on a rowing boat; on a big launch it comes back down a minute later, in the middle of a real fight).
- **How it shows a new weapon or skill:**
  - After every landing: TRY IT ON THE BUOY. Old weapon against new weapon, two launch lines on one sea. A grade A against a grade C is seen as metres, which makes the grade "feel important" (171) in a way a stat line cannot.
  - Every LOCKED skill can be borrowed for one launch (P6). Every store offer that touches power can be tried here first.
- **A fair leaderboard lives here:** best distance per weapon type, this week. Everyone has the same 30 seconds.
- What is new to build: a target with HP that never dies, a 30 s clock, the launch shot. The fight engine does the rest (FACT: the SPLIT kit already plays any clip against real HP).
- Different from the plain fight: nothing attacks you. It is a toy and a ruler.
- MONEY: none.

### 3.4 Other modes (one line each on what feels different)

- **THE VOYAGE (story).** The seas in a line on the Chart, each with its own look and its own boss. Different because it ENDS, and because the bosses are PEOPLE with a grudge. First step, FACT planned: the Bishop as the sea-2 boss.
- **THE WHIRLPOOL (endless).** FACT: plays today. Different because of one number, FARTHEST SEA, and the stage bonus to luck (FACT: in DECISIONS).
- **DOUBLE OR DROWN (a mode named after the skill he loved).** After each boss the chest is on the deck, shut. TAKE IT, or DOUBLE: sail on to a harder boss and the chest climbs one TYPE. Fall, and you keep a soaked chest two types lower. Different because it is the only place you gamble with something you already hold. It is the luck climb as a whole mode. No Robux can enter it, no paid continue, ever: with that rule it is FAIR; with a paid revive it would be the worst kind of RISKY. Shelf: the dungeon toy's "a bigger gamble the deeper you go" (brainstorm 15).
- **ALL HANDS (horde).** A hundred weak boarders, no boss. HIS: HORDE = a future mode (102). Different because wide skills finally matter and the kill counter is the star. Shelf: way E HORDE in core2.
- **ROGUES' ROW (boss rush).** Every boss you have beaten, in a row, and the crew do NOT get back up between them. Different because of attrition: it is the mode where "the crew fall first" hurts most, and AVENGE decides it.
- **MAN OVERBOARD (a crew mode).** The captain goes over the side in the first second. You play the two MATES for 60 seconds until he climbs back. Different because it flips our own rule. It makes people love the crew. Grounding: the same fight with the captain switched off and the mates' moves on the cards.
- **RIVAL SHIPS (people-bosses, and later async duels).** A ship pulls alongside: a captain and two mates. THEIR mates fall first too. Different because it is a mirror: you learn our rule by doing it to someone else. Later the rival is another player's saved crew, fought by the game. NEEDS: a global store of saved loadouts. The fight needs no new rules.
- **THE WEEKLY GIANT.** One Dread Hunt giant each week has a strange rule (the Lighthouse walks BACKWARDS; the Maw has two lures). One line of content, a reason to look at the Chart on Monday.

---

## 4. SOCIAL

### 4.1 Guild = a **FLEET**
- **What it gives, in one idea: CALL THE FLEET.** Once per fight, a fleet-mate's ship appears on your horizon and fires THEIR equipped ultimate for you. Not a stat bonus: their actual skill, with their look, on your screen.
  - It is async (they do not need to be online). NEEDS: a global store of each member's saved loadout.
  - It makes a stranger's MYTHICAL skill play on your deck. That is the best advert for the skills page that exists, and it costs nothing.
- **What you do together: THE FLEET HUNT.** One giant a week with a huge bar. Every member's Dread Hunts chip at it. Chests for all at marks. Idle-friendly, no meeting time (the research says to make guild raids need no shared schedule).
- **What you see:** the Fleet's Cove, with every member's ship moored, trophies and all. The fleet flag flies on your sail in every bay.
- **What it does NOT have:** free text chat of our own. Anything players type must go through Roblox's own chat (FACT from the social research). Fixed signals only: wave, cheer, "hunt open".
- MONEY: a fleet flag designer (FAIR).
- LATER. The research is blunt: guilds are the expensive end, and worth it only with a population. CALL THE FLEET can be tested long before, with fake fleet-mates.

### 4.2 Leaderboards: which, and what is fair to rank
- **Weekly LEAGUES of about 30 players of similar progress**, not one world board (research: the one hard number in the social file, +17% time, comes from leagues, though from a language app, not a game).
- Boards I would have:
  1. FARTHEST SEA in the Whirlpool, this week.
  2. BUOY BASH distance, per weapon type.
  3. FASTEST DREAD HUNT, per giant.
  4. LUCKIEST LANDING of the week. Ranked by the weapon's BASE rarity, the same for every player (FACT: DECISIONS keeps that number for exactly this), so bought luck cannot buy the board. Shown as LUCK.
  5. FLEET damage on the Fleet Hunt.
- Fair: skill, time, luck. Not fair, never ranked: Robux spent, total power, anything a pass multiplies.
- A FREE LADDER, as he asked (13): research found no game that does it. Cheaper first step: a small mark on players who never spent, on the same board.
- NEEDS: ordered global stores (the platform has them), one per board.

### 4.3 Showing off
- THE SKY FEED (P18): the comet for MYTHICAL and up.
- THE SHIP (P11, P16): trophies, sails, the LUCK on the sail.
- TITLES earned by deeds, shown under the name flag: "MAW-SLAYER", "TEN TIMES DOUBLED", "THE ONE WREN FELL FOR 1,000 TIMES". Funny ones matter: HIS "somewhat really crazy and funny" (146).
- SERIALS on EPIC and above: "#312" (his idea, 68 and 136). Needs one global counter per weapon. Never reset.
- WORLD FIRSTS: the first captain to kill a new giant gets their name on the Chart next to it for the season.

### 4.4 Trading: **NO for launch. GIFTING yes.**
- Why no:
  1. Our rewards are FELT in the landing. A traded weapon has no landing. Trading turns our best moment into a menu.
  2. Dupes and scams. The research: do not ship trading before dupes are impossible; two big games had to shut it.
  3. Rules: paid random items and trading are restricted in several countries (FACT from the research).
  4. Serials are only worth something if they are never duplicated.
- What instead: GIFT a product (the standard, 18 of 20). And later, maybe, a HANDOVER: you may give ONE weapon a week to a fleet-mate, and they get a small landing film when they take it. That keeps the feeling and has no market. LATER and OPEN.
- His idea of trading capped by progress (68) stays on file; the research already wrote its rules.

---

## 5. WHAT THE GAME NEEDS THAT NOBODY ASKED FOR (my top 10, honest)

1. **A SAVE and ONE WALLET.** FACT: three wallets, fight level resets with the page. Until this exists every page above is a picture. It is boring and it is first.
2. **ONE DECISION outside card timing.** FACT: "There is no decision outside card timing." The cheap ones: which four cards, who stands in front, TAKE or DOUBLE. A game where AUTO plays everything is a screensaver with rewards.
3. **A FIRST FIVE MINUTES.** My script: second 1, you are in a fight. Second 40, the sea goes dark and the LANTERN MAW rises beside the ship, looks at you, and sinks. "NOT YET." Minute 2, the first boss and a first landing that is guaranteed to reach EPIC so the player sees a landing cinematic once. Minute 4, GEAR opens by itself with the weapon in hand. The red mark appears on the Chart. Now they know what the game is FOR.
4. **A REASON TO COME BACK TOMORROW that is ours.** YESTERDAY'S ECHO (section 8), the daily lure, the free shake of the tree, the Tide clock.
5. **A VISIBLE NEXT GOAL.** One gold line under the fight: "SEA 3 OPENS THE WHETSTONE". Pages that unlock one at a time. Locks that open.
6. **LOSING AS A STORY.** The run card names who fell and shows the one thing to change. Today a loss teaches nothing.
7. **SEAS THAT LOOK DIFFERENT.** FACT: seas advance but look the same; three painted places wait unpicked. A number going up is not a voyage.
8. **A USE FOR THE WEAPON YOU DID NOT EQUIP.** Scrap by choice into whetstones. Otherwise 9 of 10 landings end in "KEEP" and a full rack.
9. **ONE ODDS TABLE and the ODDS SHEET.** FACT: three tables disagree today. The pass and the store cannot open without this.
10. **PROOF with real people and on the real platform.** FACT (GAME-REFERENCE weakness 5): every "understood" number comes from model judges, and every Roblox capability claim is untested. Our whole identity is "a movie made of UI". I am told not to write porting plans, so only this one line: someone must find out early whether the landing film and the sky feed survive there.

Also open and unowned: what happens while the player is AWAY. He wanted AFK progress once (13, 74) and did not restate it after 119. If the ship "sails on" offline, that changes the daily page and the store. A question for him, not for me.

---

## 6. THE ORDER: the 10 things to build next

1. **The chest landing inside the real fight, with ONE odds table.** Running now. First because every other page pays out through it.
2. **The SAVE, one wallet, and GEAR (weapon slot only).** Before skills, because a landing that changes nothing is the game's biggest hole (FACT, weakness 1).
3. **THE CAPTAIN'S HAND with the four slots settled (section 9) and three invented skills as real cards.** Running now. After gear, because the WEAPON card hangs on the weapon you hold. Settle the slots BEFORE more tiles are drawn for a STYLE shelf that may go.
4. **The Bishop as the sea-2 boss, and sea 2 with its own look.** Planned. Before the giants, because it proves a second boss can plug into the contract.
5. **DREAD HUNT with ONE giant: the Lantern Maw (lure, jaw, eye, and the pull-back).** His loudest question. After 4 because it is the same contract with a wide shot added.
6. **THE CHART.** The moment there are three places to go (voyage, whirlpool, hunt). Before more modes, so every new mode has a home.
7. **The CREW card, AVENGE, and the CREW page.** A fight rule plus a small page. After the hunt because the hunt is where the fall hurts and where the rule will be judged.
8. **THE DREAD TREE with five fruits, and BUOY BASH.** The tree gives the third reward source and the first thing worth selling; the buoy lets every new fruit be tried. Before the store, because "try it first" is what makes the store honest.
9. **TIDE PASS, THE TREASURY and THE ODDS SHEET together.** Only now: by this point there are fruits, looks, landings and hunts worth wanting. Money pages built before that sell air.
10. **DAILY with YESTERDAY'S ECHO, QUESTS, and the SKY FEED with fake neighbours.** Last of the ten because they are about coming back, and there must be a game to come back to. Then: THE ANCHORAGE, THE DREAD TIDE, FLEETS, RANKS, when the game runs on the real platform.

---

## 7. WHAT I'D CUT OR DELAY, and why

- **TRADING: cut for launch.** Section 4.4.
- **The STYLE slot: cut.** Section 9a. It is the one slot nobody can point at.
- **REBIRTH: delay a long way.** A reset is the answer to "the players ran out of game". We have not got a game to run out of yet.
- **TRAIN and JOBS pages (brainstorm 18, still in the shell's bottom bar): cut.** They are timers. HIS on the old training page: "its just a timer... REALLY INNOVATIVE".
- **THE MERCHANT GEAR SHOP (brainstorm 18): cut.** Weapons come from landings. A second source dilutes our best moment.
- **THREE OF THE FOUR GEAR SLOTS: delay.** One slot done with love beats four rows of rectangles.
- **THE WALKING HALL: delay, and ask him.** The Anchorage gives most of it and keeps the UI-only bet. If he still wants to walk, that is his call (59).
- **FLEETS: delay until there are players.** Test CALL THE FLEET with fake mates first.
- **A separate UPGRADES page: fold into THE SHIP.**
- **The DUNGEON toy as its own page: fold into DOUBLE OR DROWN.** Same idea, better name, and he already loves the name.
- **Luck as an in-world object: stays cut.** HIS: "Its a luck meter" (171).
- **A wanted wall for ranks (brainstorm 18): cut.** "wanted poster is ass" (32).
- **Selling skips for the landing film: do not build.** If people want to skip it, the film is wrong.
- **A 30-tier pass at the start: shrink.** See P21.
- **AWAKENED skills as their own tiles: cut.** Section 9c.

### What I KEEP, what is now WRONG, and what is NEW against the old thinking
- **KEEP:** every page is a place with one verb (bs 18). Pages unlock one at a time (bs 15). Skills come from what you own, one source per slot (bs 18). The store shows offers as moving pictures (bs 18). Serials on rare items; never reset (item research). Upgrades that never fail backwards (item research). The join loop: friend boost, invite reward (social research). The server boss on a clock and weekly leagues (social research). Gift versions, a starter pack, storage (money research). Fruits from a roll with a ceremony (bs 15, 18), now with our own fruit.
- **WRONG NOW:**
  - "The fishing recipe, everywhere" as the core (bs 15): HIS "WHY WOULD FISHING BE THE CORE LOOP GAMEPLAY?" (78).
  - "About one kill a second" (bs 15): HIS "Its still a bit TOO FAST" (DISLIKES 12-15).
  - Weapons from the roll (bs 15, 18): weapons now come from the boss chest (153-157).
  - A STYLE slot fed by "your fighting style" (bs 18): no object behind it; he doubts the slots himself (269).
  - The ultimate as "the fruit's big move" (bs 18): the ultimates he loves (Ghost Fleet) stand alone.
  - Odds as "1 in N" on screen (bs 15 "Odds printed"): now the LUCK scale (his luck-scale decision).
  - The hall as the only answer to "other players" (bs 15): it bends UI-only; still his idea, now a question.
  - "Sells: a third mate slot" (bs 18): I now mark it RISKY.
  - Fights as an idle stage-pusher for an AFK seventeen-year-old (bs 15): HIS "This game doesn't HAVE TO BE AN INCREMENTAL." (119).
  - Old data words that belong to an existing show (FACT: flagged in the character-and-equipment research): none may return with the fruits.
- **NEW in this file:** the part-comes-aboard rule for giants; DREAD HUNT and THE DREAD TIDE as a named pair; the server as ships and the server boss as the Ghost Fleet made real; ALL SHIPS FIRE; the sky as the feed; the CREW card that flips to AVENGE, and bond-by-falling; bosses who join the crew; trophies on the ship; the weapon that remembers its landing; Buoy Bash as distance; his three loved skill names turned into a mode, a daily and a guild feature; MAN OVERBOARD; a season as one "not in the game yet" idea made real; DREADFRUIT from the Dread Tree; ripening instead of awakened tiles.

---

## 8. THREE SURPRISING IDEAS the other runs will probably miss

**1. THE SERVER IS THE GHOST FLEET.**
Other players are ships on your horizon. In the Dread Tide their ultimates fly from their ships into the giant, and ALL SHIPS FIRE stacks one number for the whole server. Outside it, their luck crosses your sky as comets. The film he loved was a sky full of ships firing for you. We can make that literally true, and UI-only makes it cheap, because we share numbers, not bodies.

**2. HIS THREE FAVOURITE SKILL NAMES ARE ALSO THREE SYSTEMS.**
- **ECHOES becomes the reason to come back: YESTERDAY'S ECHO.** When you log in, a ghost of yesterday's captain, with yesterday's weapon and cards, is standing on your deck. It fights beside you for your first run, one beat late, like the skill. The further you got yesterday, the stronger it is. It lasts three days, so a missed day costs nothing and nobody is punished. It is a daily reward you can SEE, made of your own play.
- **DOUBLE OR DROWN becomes a mode** (3.4).
- **GHOST FLEET becomes the guild** (CALL THE FLEET, 4.1).
He already loves the names. The players will already know them from the TikTok.

**3. THE FALL IS A RESOURCE.**
The crew fall first: every other game would treat that as a loss. We treat it as the charge-up. A mate drops, their card flips to AVENGE. Their counter "HITS TAKEN FOR YOU" only goes up, and their AVENGE grows with it. Beaten people-bosses ask to join. MAN OVERBOARD lets you play as them. It gives the two figures beside the captain a reason to exist, and it costs one fight rule and one counter.

Three smaller ones I would not want lost: the giant's PART comes aboard (3.1); damage as DISTANCE on the buoy (3.3); the ship is the avatar, wearing its kills (P11).

---

## 9. QUESTION 9 (his entry 269): the slots, the fruits, awakening, and 100+ skills

HIS: "Are we still running the weapon - style - fruit, then ultimate? I agree with weapon and ultimate so far, but idk we have fruits etc anymore, you must figure that out in your brainstorm." (269)

I looked at the page's picture first (`skills/shots/main.png`). What it shows (FACT): tabs WEAPON / STYLE / FRUIT / ULT, a shelf of five WEAPON tiles (2 of 5 owned), a big preview in the middle with KEEL BREAKER hitting for 150, four numbers on the right, the four loadout cards along the bottom (KEEL, SMOKE, MOON, SKYFIRE). The layout is good: the film is the biggest thing on the page. My answers change what is ON the shelf, not the layout.

### 9a. THE SLOTS. My decision: **WEAPON · FRUIT · CREW · ULTIMATE.** STYLE goes. FRUIT stays. CREW is new.

The test for a slot: **can a child point at the thing it comes from?**
- WEAPON: the thing in the captain's hand. From the boss chest. Yes.
- FRUIT: the thing the captain ate. From the Dread Tree. Yes.
- CREW: the person standing next to the captain. From the people you beat. Yes.
- ULTIMATE: the one giant move. From the rarest places (Kraken's chest, the pass, a giant). It is the exception on purpose: it is the trophy slot.
- STYLE: "how you move". There is no object. Nobody can say where it comes from. It fails the test, and it is the slot he did not name when he said what he agrees with.

Why CREW takes its place, and not nothing:
- The crew are one fifth of our identity and today they have no card. The player cannot DO anything with them.
- The CREW card is the only card in the genre that can FLIP: when the mate falls, it turns red and becomes AVENGE (P7). The hand itself tells the story of the fight.
- Still four cards. FACT: the fight HUD and the page are built for four. Five would crowd a HUD that already pulls the eye more than the fight does (FACT: measured, GAME-REFERENCE weakness 3).

What this throws away, said plainly:
- The STYLE tab and its four skills' homes. FACT: SMOKE FAN, FORGE FLOOR (real) and LIGHTS OUT, ECHOES OF THE DROWNED (invented) sit there. No art is lost. They move: SMOKE FAN and FORGE FLOOR become crew moves (a mate throws the smoke; a mate heats the deck). LIGHTS OUT becomes a fruit. ECHOES OF THE DROWNED becomes an ULTIMATE, which it already looks like.
- FACT from the skills NOTES: the slot of five real skills on that page was the helper's own guess anyway, so little that he approved moves.

### 9b. FRUITS, our way: **DREADFRUIT**

HIS: "It might be like a peek back at one-piece which is pirate, which players might like, and we might have to create REALLY cool skills for it" (269). I agree with keeping them. A fruit that gives a power is the one thing every pirate-anime player understands in one second. The job is to make it OURS.

**What a Dreadfruit is.**
- It grows on THE DREAD TREE (P9): one black, dead tree on a rock in the open sea. Its roots go down to where the giants sleep. **Each fruit is a giant's power, grown into something you can eat.** So the fruits and the huge bosses are one story: beat the Lantern Maw, and the Lantern Fruit can grow.
- The look: not round and pretty. A sea thing shaped like a fruit: a barnacled rind, a kelp stalk, and a GLOWING CORE in the fruit's own colour showing through a crack. One story light, one focal glow, like every boss we got right. When you own it, the tile shows it with one bite taken out.
- The captain shows it: the core's colour glows faintly in his chest in the fight, and on every hit of that card.

**What makes it not the famous one (the rule is: nothing copied).**
- No swirl patterns. No "one fruit per person in the world". No losing the power to swim. No element classes with borrowed names. FACT: the old game's data is full of that show's words, and the research already flagged it. None of them come back.
- Ours are named for SEA THINGS and SEA DISASTERS, never for elements: not "fire fruit", but LANTERN FRUIT.
- You may hold many and eat a different one before any fight. Kids want to try everything; a permanent choice only punishes them.

**How you get one.** SHAKE the Dread Tree (P9): the fruit ripens through the rarity colours while LUCK climbs, then drops. Free shakes every day; quests and row prizes give more; paid shakes follow the paid-random rules (odds sheet, live odds, pity). A few special fruits only grow after you beat their giant.

**Five fruit skills (what you SEE):**
1. **LANTERN FRUIT** (MYTHICAL, grows after the Maw). The whole screen goes black. One light swings in the captain's chest. Every enemy drops its weapon and walks toward it, smiling. Then huge jaws made of light close around all of them. Twist: one enemy at the back was not looking, and is left standing alone, confused.
2. **UNDERTOW FRUIT** (LEGENDARY). The sea DRAINS away. For one second our ship sits on the wet seabed among old wrecks, and the enemies look over the rail. Then all of it comes back from below as one fist of water. The number is how far they fly.
3. **BARNACLE FRUIT** (EPIC). Every hit plants a barnacle on the enemy. They grow and double: 1, 2, 4, 8. The enemy gets slower and heavier and sinks into the planks. Then every barnacle pops at once. A stack you can count, one mega burst.
4. **SKYKEEL FRUIT** (LEGENDARY). A second ship appears UPSIDE DOWN in the sky above ours, mast to mast. Its crew are us. They swing downward as we swing upward, and every enemy is hit from both sides. Twist: the upside-down WREN waves.
5. **GULL FRUIT** (RARE, the funny one). One gull lands on an enemy's head. He looks up. Then two. Then the sky goes white with ten thousand gulls. When they leave, only his hat is on the deck, and one gull is wearing it.

Each passes the WHY-IT-WORKED list: one idea in a second, scale against our crew, a cause you can follow, a stack or a build, its own colour, a twist.
FACT: the page already has fruit-shaped ideas waiting: MOONWELL, MOONFALL, STORM IN A BOTTLE, ANCHOR RAIN, THE SEVENTH DOOR. Those become fruits with almost no new work.

### 9c. AWAKENING. My decision: **keep the idea, change the shape. One skill, one tile, and it RIPENS.**

Does "awaken a skill" make sense to a player? Half.
- The WORD is known to anyone who has played an anime game: a stronger second form. That part is fine.
- The SHAPE on our page does not make sense. FACT: "GHOST FLEET: AWAKENED" is a separate locked tile with a different rarity than GHOST FLEET. A player sees two skills. With 100 skills that is 200 tiles. And "win 10 bosses with Ghost Fleet" hides on a tile they may never tap.

What I would do:
- **An awakening is never a second skill. It is the SAME tile, grown.** Each skill of RARE and above has ONE second form. On the tile it is a second star, empty, filling as you go. Commons have none (that halves the work).
- **How you earn it: by USING it.** Boss wins with that card in your hand: "3 / 10" on the tile. No material, no extra roll, no shop. He already had this rule on the page and it is the right one: it rewards loving a skill.
- **A duplicate helps:** shake the tree and get a fruit you own, and it adds to that count. So duplicates are never worthless.
- **What the second form IS: one new beat, not only a bigger number.** The Ghost Fleet's flagship arrives. The Lantern Fruit's jaws bite twice. The late echo finally lands on time. The player must be able to SEE that it changed in one second.
- **The word.** For fruits I would say **RIPE**: a fruit ripens, it is our own word, and it matches the tree. "LANTERN FRUIT (RIPE)". For weapon and crew cards the same star with the word AWAKENED is fine. If he wants ONE word everywhere, use AWAKENED; players know it. That is his call.
- **In the film:** a locked second form plays in the preview up to the new beat and freezes behind the chains. FACT: the page already does this tease. Keep it.
- MONEY: none. Selling awakenings would be selling the grind we just made fun. A paid LOOK for the awakened form is FAIR.

### 9d. 100+ SKILLS: how the page looks and works (5 lines)
1. **You never see 100.** The shelf shows ONE slot at a time (FACT: it already does), so about 25 tiles, and the tabs become the four slots WEAPON / FRUIT / CREW / ULT, each with its count ("12 / 31").
2. **What comes first, always in this order:** IN YOUR HAND, then NEW (a gold dot until you have watched it once), then CLOSE TO RIPE ("9/10"), then the rest you own by rarity. Everything you do NOT own folds into one last tile: a silhouette saying "19 MORE TO FIND". Tap it and they open, each with where it comes from.
3. **Three picture filters, no typing:** OWNED, FAVOURITES (a star you set), and a row of rarity dots. One SORT button that cycles RARITY, DAMAGE, NEWEST. No search box: nobody types "barnacle" with a controller, and typed text on Roblox brings filter rules with it (GUESS).
4. **The shelf flips, it does not scroll.** Two rows of tiles a page, with page pips, so tiles stay big enough to show their picture. Only the selected tile shows its full name.
5. **Two helpers for players who do not want to choose:** three saved HANDS, and a BEST HAND button that fills the slots with your strongest cards. The full catalogue lives in THE LOG (P10), so this page can stay a place where you PICK, not a database.

---

## 10. PEOPLE-BOSSES, from this lens only (run 4 owns the designs)
- A person-boss should arrive the way we fight: as a **RIVAL SHIP, a captain with two mates who fall first.** The mirror teaches our rule.
- The weapon on the body, promised in one look (his 268). Three sketches, original names, moves first:
  - **THE TOLLMAN**, a harbour tax collector with a brass scale as tall as he is. Moves: WEIGH (he takes a share of your coins per hit into his pan), TIP (the pan swings as a flail), FINAL NOTICE (he stamps the deck, a red zone). Gimmick: his pan gets heavier, and slower, with your coins; a card knocks it over and everything he took rains back doubled.
  - **CAPTAIN MERCY VANE**, a rival with a storm-glass on her belt. Moves: READ THE GLASS (tell: it changes colour), CROSSWIND (pushes your front mate to the back), LIGHTNING ROD (her sabre up, then down the line). Gimmick: the colour of the glass tells you which move is next; she becomes a mate who shows YOU the enemy's next move.
  - **THE DIVER**, an old brass helmet suit with an air hose running over the side. Moves: HAUL (he pulls the hose taut across the deck, a trip line), BENDS (a slow heavy fist), VENT (steam). Gimmick: cut the hose with a card and he has ten seconds of air. Twist: "only his helmet floats" is already a loved ending (FACT: WHY-IT-WORKED).

---

## 11. WHAT I COULD NOT DECIDE (questions for him)
1. **Ships or people in the home?** The Anchorage keeps UI-only. His hall (59) has walking avatars. I cannot choose for him.
2. **May a mode put a chest at risk?** DOUBLE OR DROWN needs that. My own old rule says nothing is ever taken away. I softened it (you keep a lower chest), but it is still his call.
3. **Is personal x2 luck sold?** It is the genre standard and it sits badly next to a luck leaderboard. I ranked by base odds to keep both; that may be too clever.
4. **Are the giants solo first or server first?** I put DREAD HUNT (solo) before THE DREAD TIDE (server) because solo can be built and judged in the web prototype today.
5. **The third mate: earned or sold?** I say earned.
6. **How long is the first pass?** About 30 tiers (the plan) or about 10 to 15 (Roblox's guide).
7. **What happens while the player is away?** Not restated by him since 119.
8. **RIPE or AWAKENED?** One word for the second form everywhere, or RIPE for fruits only.
9. **Is CREW the right third slot?** It is the boldest change here. The safe version keeps STYLE and adds AVENGE as a free fifth button; I think that is weaker and more crowded, but he has not seen either.
