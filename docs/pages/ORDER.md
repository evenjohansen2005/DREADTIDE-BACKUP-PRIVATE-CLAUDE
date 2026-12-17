> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# THE ORDER OF PAGES after Fishing (scored list; written 2026-12-14 06:59 UTC by a research helper; read-only job, nothing else was changed)

Asked for by `docs/LOOP.md` ("Loop 2: one PAGE ... The scored list lives in `docs/pages/ORDER.md`") and by the owner in entry 53 of
`docs/OWNER-LOG.md`: "move onto a new page, and make it. Learn whats on the pages, what needs to be done, do the extensive research on what to add
etc, model tons of stuff and model extremely well, start with easy pages first, difficult pages at the end."

WHAT WAS READ (whole, unless a part is named): `docs/NORTH-STAR.md`, `docs/PLAYBOOK.md`, `docs/LOOP.md` (to "One round"), `docs/DECISIONS.md`,
`docs/page-plan.md`, `docs/reviews/2026-12-13-page-review.md`, `docs/reviews/2026-12-13-demo-vs-roblox-audit.md` (table and rule), `docs/ROADMAP.md`,
`docs/NOW.md`, `docs/DOPAMINE.md` (science and first laws), `docs/PARKED.md`, `docs/research/00-INDEX.md`, `2026-12-13-anime-pixel-legends.md`,
`2026-12-13-brainstorm-3-pages-and-fishing.md`, `2026-12-14-brainstorm-5-fishing-everything.md`, `2026-12-13-idle-game-craft.md` (sections 3, 4, 8 and
"What this means"), `docs/redesign/v3/NOTES.md` ("READ THIS FIRST" of 2026-12-10, every "<PAGE> IS LIVE" section, Gear v3, Rankings v6, Premium v2,
Settings, the one-artifact plan, the pull pass, rounds 9 and 10), `docs/redesign/v3/game/build.py` (page list and patches), `docs/redesign/v3/fxkit/`
(kit.js function list, `sea/README.md`, function lists of pix.js, ui.js, weather.js, looks.js, logpage.js, the section list of sea.js, one screenshot
`sea/qa/e50_idle.png`), `docs/game/00-START-HERE.md`, `01-overview.md`, `07` (7.2 to 7.8), `08`, `09`, `10`, `11`, `15-pages-now.md`, and
`docs/OWNER-LOG.md` entries 50 to 53.
NOT READ, SAY SO: the full code of each old board (`docs/redesign/v3/project/*.dc.html`, 1.3 MB): I relied on the NOTES sections that describe them.
`docs/game/04-rolls.md`, `05-skills.md`, `06-combat.md`, `03-story-bosses.md`, `14-pages-original.md` and the Lua data files were not read line by
line; the game docs that summarise them were. Read those before the pages that need them (Rerolls, Skills, Dungeon, Fight). No page was opened in a
browser. Scores are judgement, not measurement.

---

## 0. Facts that hold for EVERY page (read once)

1. NOTHING OF THE OLD DEMO'S ART CARRIES OVER. The 15 old pages (`docs/redesign/v3/project/*.dc.html`, cut into the demo by
   `docs/redesign/v3/game/build.py`) are paintings plus WebGL shaders plus navy glass panels. Pixel art is the look for the whole game
   (`docs/DECISIONS.md`, 2026-12-14 02:28). So every page is a REBUILD. What carries over from the old pages is their IDEAS, their rules and their
   checked numbers (each has a `logic.js` and `check.js` in `docs/redesign/v3/<page>/`).
2. THE OLD PAGES FAIL THE NEW GATES ON TEXT ALONE. The review measured 43 to 106 pieces of text a page, half to two thirds under 14 px
   (`docs/reviews/2026-12-13-page-review.md` section 4). LOOP exit gate: no text under 20 px, chrome at most 18%.
3. THE FISHING KIT, what it really is today (`docs/redesign/v3/fxkit/`):
   - REUSABLE AS IT IS: `kit.js` (282 lines: one clock with `freeze` and `slow`, tweens, particles `p` / `burst` / `light` / `ring` / `bolt`,
     `fly` (rewards fly to the counter), `shake`, `flash`, `dim`, `bars`, `slam`, `pop`, `counter`, `fmt`, `button`, `buzz`, sounds, `parallax`;
     every function has its Roblox recipe in a comment), `kit.css`, `sprites/` (glow, puff, rays, ring, shard, spark, streak).
   - REUSABLE AS IT IS: `sea/pix.js` (turns any drawn shape into pixel art on the 4 px grid: `PIX.frames`; hand-typed sprites from rows of
     letters: `PIX.sprite(rows, palette)`; the finishes gold, diamond, rainbow, molten, charged, ghost, starlit, frozen, bloodmoon, festive:
     `PIX.special`, `PIX.wear`), `sea/ui.js` (nine-slice pixel frames: plate, dark, sign, gold button, off, green, buy, red; the wooden dock;
     `UI.frame(colours)` makes a new one), `sea/weather.js` (sky by weather, moon, stars, cloud banks, gulls, a ship), `sea/looks.js` (the
     look-tournament tool), `sea/logpage.js` (a self-contained collection pop-up: "???" rows, a prize per set, the set again in gold, diamond ...;
     `window.LOGPAGE.open(host, api)`).
   - REUSABLE WITH WORK: `sea/creatures.js` (the vector-shape creature maker with one swim wave; good for anything that swims, flaps or sways:
     flags, sails, birds, a phoenix; NOT a people maker), `sea/scenery.js` and `sea/deepsets.js` (baked set pieces and living plants: the METHOD
     carries, the pieces are sea-only).
   - STUCK INSIDE THE PAGE FILE, MUST BE CUT OUT FIRST: `sea/sea.js` is 946 lines but 154 KB (very long lines). The hook DIAL (timing wheel with
     graded wedges), the depth list with "???", the pearl bubbles, the panel system (`openPanel`, the `.upg` upgrade rows with a BUY button, the
     Robux rows), the fisher, the ship's cat, the feed line, the weather card, the banner, the bottom dock with the page strip and the top
     pills are all in `sea.js` and `sea/index.html`. No other page can use them until they are their own files.
   - SOUNDS: `sea/sfx2/` (12 files: six ambiences, gulls, ice, perfect, pop, thunder, zap) and the older takes in `docs/redesign/v3/sfx/`.
     Nobody has heard any of it by ear (LOOP "What is never claimed").
   - THE METHOD (worth more than the code): variation sheets in `sea/lab/`, the robot player `sea/qa/bot.js`, film strips `sea/qa/film.js`,
     the build check `sea/qa/loop.js`, test hooks on `window.SEA`.
   - STILL BEING FINISHED on the fishing page (entry 53): bait, streak fire, double hook, a secret per zone, a QUEST BOARD that must be opened,
     an INVENTORY pop-up with keep / sell and the cat that eats what is sold, chests opened by a tap with auto-open after 5 s. `sea.js` already
     mentions bait, quest and chest-tap; inventory is not there yet. When they land, the quest board, the inventory and the tap-to-open chest
     are the three most reusable modules in the project. Write them as their own files like `logpage.js`.
4. THE GAME UNDER THE PICTURES IS OLDER THAN THE PICTURES. The fishing page already shows 49 creatures, ten zones, pearls, rods and bait; the
   server has eight catches and two fishing upgrades (`docs/game/08-income.md` 8.3). Every new page widens that gap. PLAYBOOK rule 20 allows it
   (placeholders, build the hooks), but each page's notes must list what it invented, so the later server work has a list.
5. ONE DEMO PLAYER. The old demo's player is five different people (review section 7). The new pixel pages need ONE shared state from the first
   page on (Beli, bosses beaten, what is owned), or the same fault is rebuilt in the new style.

---

## 1. Step zero: the shell (not a page, but every page needs it)
WHAT: the top pills (name, Beli, second currency), the bottom dock with the page strip (HOME FIGHT JOBS REROLLS TRAIN MORE), the MORE / MENU
pop-up, the Settings pop-up, the page change, coins flying to the counter from any page, one shared player state, the test hooks.
TODAY: the old shell is `docs/redesign/v3/game/shell.html` + `mdc.js` (56 px bars, `window.WALLET`, coin flight, MORE pop-up, Settings overlay).
The old Menu board (`project/Menu2.dc.html`, NOTES "MENU IS LIVE") has the good ideas: a NEXT UP pointer, FOR YOU NOW cards, locked pages shown
as goals with what opens them. The fishing page has its own dock and strip inside `sea/index.html`, but the strip goes nowhere.
SIZE: half a session if done while building the first page. Do NOT do it as its own project (owner, entry 17: no test benches).
Settings is a pop-up, never a page (owner, NOTES 2026-12-11): music, sound, ask before rebirth, the roll-away rarity, a code box.
SCORES: systems 2, new art 2 (page icons as pixel sprites, about 17), risk 2.

---

## 2. Every page

Scores: 1 = easy, 5 = hard. SYS = how many game systems and rules it touches. ART = how much new art. RISK = chance of getting it wrong (owner
rejections so far, invented gameplay, money, dependence on things that do not exist).

### FISHING (the bar; in its finishing list)
Nothing to order. Source `docs/redesign/v3/fxkit/sea/`. It is the reference for every line below.

### JOBS  (SYS 2, ART 3, RISK 3)
FOR / TODAY: the idle Beli of the game: one job at a time, a pay every 10 seconds (the 10 s is "SACRED" in the code), 17 jobs, each opened by a
boss and about x2.75 the one before; away you get 25% for up to 4 h (VIP 8 h, VIP+ 12 h). It is a bottom-bar page and tutorial step 3. The demo page
(`project/Jobs2.dc.html`, folder `docs/redesign/v3/jobs/`) is a night-harbour painting with a wooden sign, 3D coins into a chest, a dense pay panel,
17 lanterns, THE HOLD with COLLECT, and a server-wide BELI RUSH x3.
THE REVIEW SAID: good atmosphere, dark; 48 texts, 36 under 14 px, the smallest 7 px ("x3 = 386,538 A MINUTE"); the one page with a designed simple
first state ("PICK A JOB"). In motion the promotion ("PAY x2.75") is good. My own old note: "the 10 seconds between pays are still quiet", "the pay
stack panel is dense". The oldest fault (`docs/game/19-what-to-change.md` B.7): the newest job is always the right answer, so there is no decision.
WHAT IT NEEDS: LOOP: watch the harbour work, a pay lands every 10 s, something unplanned turns up, you answer it or not, the harbour grows.
ONE REAL DECISION: it has none today and needs one that is not a chore (PLAYBOOK 11 and 17). Candidates to put on a variation sheet: a contract
board that offers three runs when one ends (safe pay / a gamble with the odds on the button / a long haul); which ship gets the good crew; a
smuggler who offers a risky cargo. REWARD MOMENTS: payday (small), a surprise cargo nobody announced (DOPAMINE law 1), PROMOTION when a boss opens
a job (medium), COLLECT after being away (big), a Beli Rush the server sees. THE ONE THING NOBODY EXPECTS: the harbour is built by the jobs: each
of the 17 jobs adds its own ship, crane or building, so job 17 is a harbour full of absurd machines (PLAYBOOK 4: progress is seen). ACTIVE FIRST
SCREEN: little pixel workers already carrying crates up a gangway, a ship coming in on the 10 s clock, coins arcing into the chest.
KIT REUSE: HIGH, about 70%. Same world as the pier: `weather.js` sky and ship and gulls, the water, the dock frames of `ui.js`, the cat, coin
flight and `counter` from `kit.js`, the panel rows (job list = upgrade rows), the feed line, the weather card (= the Rush card), `amb_sea` and
`amb_night`. The quest board from fishing is the contract board.
NEW ART: a harbour scene in three depth layers (quay, town, sea), 17 job set pieces (one per job, small), 3 or 4 ships, a crane, the pay chest
(the fishing chest), 6 to 8 small pixel workers with a walk and a carry loop (the first small PEOPLE in the pixel style), the job sign.
SYSTEMS AND DATA: `Progression.Jobs` (17), `ActionJobs` (StartJob, ClaimJob, CancelJob), the pay inside `TrainingSync`, offline pay, the 2x Beli
pass, VIP caps, the event "beli_boost" (`docs/game/08-income.md` 8.1, 8.2; `07` 7.3). Known flaw to keep in mind: three different pay formulas for
one job.

### DAILY  (SYS 1, ART 2, RISK 2)
FOR / TODAY: the reason to come back: a 7-day streak (day N gives N rolls of every type and Beli), five challenges a day (same five for
everyone), four playtime tiers. The demo page (`project/Daily2.dc.html`, `docs/redesign/v3/daily/`) is the treasure hold with seven gifts on the
floor, a right panel with the five tasks and the playtime ladder.
THE REVIEW SAID: the background is "excellent; rich, warm, says reward at once"; but 83 texts, 54 under 14 px. Not built: the "your streak waited
for you" state; GO buttons only say where they would go.
WHAT IT NEEDS: LOOP: open today's gift, see tomorrow's, claim what today's play has earned. ONE REAL DECISION: weak by nature; the honest one is
"which task do I go and do now" (GO must really take you there). Do not invent a gamble here: research says streaks that punish lose players, and
the game's rule (a missed day waits once) is already kind. REWARD MOMENTS: the gift opening (tap, or it opens itself after 5 s: the fishing chest
rule), day 7 as the page's movie moment, a task stamp, CLAIM ALL as a chain with rising pitch. THE ONE THING NOBODY EXPECTS: the seven gifts are
not boxes: each day is a different absurd container that has to be opened its own way (a barrel, a locked sea chest, a clam, a cannon that fires
the prize), and day 7's is too big for the hold. ACTIVE FIRST SCREEN: today's container already rocking and glowing with something trying to get
out; gold glinting; the hatch light moving.
KIT REUSE: HIGH, about 75%. The tap-to-open chest, the QUEST BOARD (the five challenges ARE a quest board), `logpage.js` prize cards and CLAIM,
coin flight, `slam`, the ui frames. Almost no new mechanics.
NEW ART: the hold interior in layers, seven containers each with closed, shaking and open frames, about eight reward icons (Beli, the four roll
types, pass XP, crown, gem), a playtime hourglass or candle.
SYSTEMS AND DATA: `ActionDaily` (ClaimDailyStreak, ClaimDailyTask, ClaimPlaytimeReward), `Progression.DailyRewards`, `getDailyTasks`
(`docs/game/08-income.md` 8.4 to 8.6).

### BATTLE PASS  (SYS 2, ART 2, RISK 2)
FOR / TODAY: a 30-tier season track with a free and a gold row, XP from almost everything, Premium (Robux) and Skip a Tier. Demo page
`project/Pass2.dc.html` (`docs/redesign/v3/pass/`): a season plate, the gold-row offer in the player's numbers ("7 READY THE MOMENT YOU BUY"),
a drag track, CLAIM ALL.
THE REVIEW SAID: the painting is "almost fully covered by cards; might as well not be there"; the most text of any page (106 pieces, 70 under
14 px); a dashboard. In motion CLAIM ALL throws coins well. Not built: the end of a season, the skip price.
WHAT IT NEEDS: LOOP: earn XP elsewhere, come here, claim, see what is next. ONE REAL DECISION: buy the gold row or not, made honest by showing
exactly what is already waiting on it. REWARD MOMENTS: a tier claim, the claim chain, the padlocks breaking in a wave when Premium is bought (the
old page has this and it is its best idea), tier 30. THE ONE THING NOBODY EXPECTS: the track is a real voyage seen from the side: the player's
ship sails island to island (30 islands), the gold row is a second, richer ship sailing alongside whose cargo you can see but not touch.
ACTIVE FIRST SCREEN: the ship under sail toward the next island with the XP as the distance left; a ready tier flashing ashore.
KIT REUSE: HIGH, about 70%: weather sky, water, the ship, coin flight, claim chain, ui frames; the Daily page's reward icons and claim module.
NEW ART: 30 small islands (make them with one generator and many variations, the "deeper the cooler" rule: island 30 is the wildest), two ships,
tier chests, a padlock break.
SYSTEMS AND DATA: `LiveContent.BattlePass` (30 tiers, 12,000 XP a tier), claimBattlePassFree / Premium, SkipTier, `grantBPXP`
(`docs/game/11-shop-live.md` 11.6; `catalogs/battlepass.md`). Known bugs to remember: the season end time is in the past and nothing ends a
season; the Skip Tier product id is stored under another name.
DEPENDS ON: Daily (same modules). Build right after it.

### RANKINGS  (SYS 1, ART 2, RISK 3)
FOR / TODAY: the only place other players exist: three boards (Bounty, Rebirths, Arcs cleared), top 50, refreshed every 180 s. Demo page
`project/Rank2.dc.html` (`docs/redesign/v3/rank/`), version 6: three paper wanted posters for the top three with real avatars, YOUR card with what
passes the next player, a scrolling list of 100, a strip map of the hundred.
THE REVIEW SAID: "the posters carry it; no place"; 103 texts. HISTORY: five designs rejected ("horrible", "genuinely ass"), the sixth accepted:
"Yeah thats quite good enough, move onto something else". Do not change its SHAPE.
WHAT IT NEEDS: a reskin to pixel with the accepted layout, plus motion. LOOP: look, find who is just above you, go and beat them. ONE REAL
DECISION: which board to climb (the page should say which is nearest to a pass). REWARD MOMENTS: passing someone (the rows swap, PASSED stamp),
entering a title band, taking a poster. THE ONE THING NOBODY EXPECTS: the top three posters are alive: the pixel avatar on the poster reacts when
you get close to it (glances, sweats, the bounty number is re-inked), and the King's poster is nailed over the remains of the one before.
ACTIVE FIRST SCREEN: the list drifting to your row, a live "X just passed Y" line. PARKED BY HIM: a free-to-play tab (`docs/PARKED.md`).
KIT REUSE: MEDIUM, about 50%: ui frames, `slam`, feed line, finishes from `pix.js` for the title bands. No scene to reuse.
NEW ART: a paper poster frame, a pixel bust maker for players (a Roblox headshot cannot be drawn as pixel art by us: decide between the real
headshot inside a pixel frame and a generic pixel pirate; see open questions), crown, title badges for the five bands.
SYSTEMS AND DATA: `LeaderboardService` (three ordered stores, top 50), `RequestLeaderboard` (`docs/game/11-shop-live.md` 11.9).

### UPGRADES  (SYS 2, ART 3, RISK 3)
FOR / TODAY: where Beli becomes power: 36 upgrades in three tiers (tier 2 after 6 bosses, tier 3 after 15), buy 1 / 5 / MAX. Power in this game
comes mostly from here (about x36 damage against x2.2 from the whole rolled build, `docs/game/01-overview.md`). Demo page
`project/Upgrades.dc.html`: THE STAR CHART: every upgrade a constellation in a sky disc, an eyepiece panel, comets on purchase, hold to buy,
"invest in best", prices in seconds of income. The owner called it "truly innovative".
THE REVIEW SAID: "an instrument, not a place (keep the idea)"; no background; 72 texts, 51 under 14 px, 40 under 11 px.
WHAT IT NEEDS: keep the idea (a night sky you fill in), give it a place (the sky over the ship, seen from the deck or the crow's nest) and big
text. LOOP: Beli arrives, a star is affordable and pulses, buy, your own number jumps. ONE REAL DECISION: where the Beli goes (fight, train, earn),
with the honest help the old page had ("best buy", the player's own numbers "YOUR HIT 1,240 -> 1,290"). REWARD MOMENTS: a level (a star lights),
a finished constellation (the picture draws itself in gold), a whole tier (the sky turns: a new sky), MAX as a rain of comets. THE ONE THING
NOBODY EXPECTS: finished constellations come alive and stay: a pixel creature of stars swims across the sky for ever, so a rich player's sky is
crowded. This is the fishing Log's idea ("finish a set, get a prize") on another page. ACTIVE FIRST SCREEN: shooting stars the player can tap
for a small unannounced bonus (law 1), the sky slowly turning.
KIT REUSE: MEDIUM-HIGH, about 60%: `weather.js` stars and sky, `creatures.js` + `pix.js` for the living constellations, the `.upg` buy rows,
`logpage.js` for the "constellations found" view, `starlit` finish, `bolt` and `light`.
NEW ART: 36 constellation pictures (the 26 old vector icons in `docs/redesign/v3/icons/` are the shapes to start from), a deck or crow's-nest
foreground, a telescope, three skies.
SYSTEMS AND DATA: `Progression.Upgrades` (36), `BuyUpgrade {UpgradeName, Count}` (`docs/game/07-power-progression.md` 7.2, 7.6). Two upgrades do
nothing on the server (Equipment Luck, Crew Stamina): do not give them a star until they do.

### TRAINING  (SYS 2, ART 3, RISK 4)
FOR / TODAY: power that grows by itself: one of four tracks trains at a time (Physical; Armament at Physical 10, Observation at 20, Conqueror's
at 25), XP every second, 25% speed offline. Bottom-bar page. Demo page `project/TrainingGround.dc.html` (`docs/redesign/v3/ground/`): a moonlit
ground, a Blender boulder that cracks and shatters, a timing ring (perfect x2 up to x2.75), four tracks with their own objects.
THE REVIEW SAID: good, dark blue; 79 texts; the worst page for web-only tricks (8 blurs, 4 blend modes). HISTORY: FOUR tries. Rejected: the
hourglass ("just a timer"), the training deck ("our own avatar doesn't fit"), the proving ring ("quite horrible visually"). Accepted so far:
"the rock is good", and he likes that it is "both active and inactive". Correction: only things that belong on a training ground.
WHAT IT NEEDS: LOOP: it trains alone; you may step in and hit, and a good hit is worth more. ONE REAL DECISION: which track trains now (it is
real: while a Haki trains, Physical gets nothing). The timing hit must stay OPTIONAL (hold-to-charge was called a chore in entry 53).
REWARD MOMENTS: a level (the object shatters, the next and bigger one drops in), a Haki unlocking (the page's movie moment: the game already
fires a `HakiUnlock` cinematic), a perfect streak. THE ONE THING NOBODY EXPECTS: the thing you train on gets absurd with level (post, boulder,
pillar, meteorite, a mountain peak, then things that should not be liftable), and broken pieces stay lying around, so the ground itself shows
your history. ACTIVE FIRST SCREEN: a pixel fighter already striking in rhythm, chips flying, the XP number ticking.
KIT REUSE: MEDIUM, about 55%: the hook DIAL is exactly the timing ring (once cut out of `sea.js`), `freeze`, `shake`, `burst`, `slam`, the
depth list becomes the ladder of objects with "???" for the ones not reached, moon and stars from `weather.js`.
NEW ART: THE PLAYER AS A PIXEL FIGURE with strike, guard, dodge and aura loops (the first real fighter sprite; Fight will need him), 5 body
objects and 4 armour objects each with crack stages and a shatter, the Observation props (things flying at you), the Conqueror's props (figures
dropping), a training ground in layers.
SYSTEMS AND DATA: `TrainingSync`, `SwitchTraining`, `Progression.HakiTracks` (`docs/game/07` 7.5; `08` 8.1). Warning from the docs: the texts the
data shows for Haki levels promise things the fight may not do (`06-combat.md`): do not print them as facts.

### CREW  (SYS 3, ART 4, RISK 3)
FOR / TODAY: members join when bosses fall, each with a passive; up to four in slots; each can be sent on a 1 h / 3 h / 8 h mission for Beli, a
gear chance and sometimes a roll. Demo page `project/Crew2.dc.html` (`docs/redesign/v3/crew/`): a lantern-lit cabin, the crew as a group picture,
ghosts for those away, a mission panel; a made-up FINISH NOW for Robux.
THE REVIEW SAID: cabin good and accepted; "the old ten vinyl figures still stand in the LIVE demo". In motion: a demo button that gives nothing.
DECIDED: the crew is EIGHT (no Marine Captain, no Surgeon); the cabin shows owned plus the next one; a strong glow behind the picked figure.
The three Blender figures are no longer the direction (pixel), so all eight are drawn again.
WHAT IT NEEDS: LOOP: send someone, later they come home with a haul, open it. ONE REAL DECISION: who goes and for how long, against who stays
(the passive works while away, so today there is no cost in sending: the decision is only real if the mission has a visible risk or a choice of
destination with different odds on the button). REWARD MOMENTS: the return (the door opens, they walk in carrying it), the haul opened item by
item with a rare one nobody announced, a new member joining (movie moment). THE ONE THING NOBODY EXPECTS: the crew lives in the cabin: they eat,
argue, sleep, play cards, and they react to what you just did on other pages (the cook holds up the fish you caught). ACTIVE FIRST SCREEN: the
cabin already busy, portholes showing the sea moving.
KIT REUSE: MEDIUM, about 45%: ui frames, the inventory pop-up (the haul), chest opening, the feed, the cat, `logpage.js` for "crew found". The
small-people sprites from Jobs are the start of the method, not the art.
NEW ART: eight characters at portrait size, each with idle and at least three activity loops, a leaving and a returning loop: by far the largest
character job before Fight. Plus the cabin in layers, mission destinations (three small scenes), slot rings.
SYSTEMS AND DATA: `Crew.lua`, `ActionCrew` (EquipCrew, UnequipCrew, DeployCrewMission, CollectCrewMission), Crew Permit, the slot pass
(`docs/game/10-crew.md`). The data still has TEN members and the decision says eight: `src/` is untouched, so the page shows eight and the gap
is logged.

### REBIRTH  (SYS 3, ART 3, RISK 4)
FOR / TODAY: the long reset: give up the run for permanent power, credits and rolls; a points shop; once, the New World. Demo page
`project/Rebirth2.dc.html` (`docs/redesign/v3/rebirth/`): the maelstrom and a sleeping phoenix that ignites when the gate boss falls, HOLD TO
REBIRTH, the picture wrung into the eye, a dark beat, the eruption, three stamps.
THE REVIEW SAID: asleep "a brown-black smear"; in motion "the best moment in the demo". The owner defended it: "such a cool animation WHEN you
rebirth, or when you're ABLE to rebirth, it glows up".
WHAT IT NEEDS: the same moment, not weaker, in pixel art and without the shader (the twist is a web trick: its Roblox answer must be named).
LOOP: watch the gate come closer, hold, erupt, spend points. ONE REAL DECISION: now or later (later pays more points: show both numbers on the
button). REWARD MOMENTS: the wake-up, the hold, the eruption (bends time and breaks the frame: WOW gate line 10), the stamps, a perk bought.
THE ONE THING NOBODY EXPECTS: the phoenix remembers: each rebirth leaves it larger and with one more tail of a new finish (gold, diamond,
molten ...), so rebirth 6 is a different animal from rebirth 1. ACTIVE FIRST SCREEN: embers that grow with progress to the gate (the old
"sun" example already does this), the water turning.
KIT REUSE: MEDIUM, about 50%: `creatures.js` + `pix.js` can make the phoenix (a flapping shape with a wave) and its finishes, `freeze`, `slow`,
`bars`, `flash`, `shake`, `slam`, the storm sky of `weather.js`, the `.upg` rows for the points shop.
NEW ART: the phoenix in at least four states (ash, ember, awake, erupting) and its growth stages, the maelstrom as pixel animation (hard: a
turning funnel on a 320 x 180 grid needs several tries), a ship on the rim, stamps.
SYSTEMS AND DATA: `ActionRebirth`, `ActionRebirthShop`, `Progression.RebirthRules`, the knobs in `Shared/Economy.lua`
(`docs/game/07` 7.4, 7.7, 7.8). RISK: three rule sets exist (the live code, the owner's decided knobs, the demo). Game maths comes after visuals
(`docs/DECISIONS.md`), so the page must not print rules as if they were settled.

### GEAR and GEAR SHOP  (SYS 3, ART 4, RISK 4)
FOR / TODAY: four slots (hat, coat, boots, accessory), 169 pieces in six rarities from dungeons, bosses, the shop and fishing; a shop of six
that restocks every 5 minutes. Only damage % and health % are read by the game. Demo page `project/Gear2.dc.html` (`docs/redesign/v3/gear/`),
version 3: "WHAT I WEAR" (avatar on a ring, four sockets, forged plates instead of models) and "GEAR SHOP".
THE REVIEW SAID: background "looks like a placeholder"; 72 texts, 60 under 14 px. HISTORY: v2 rejected hard ("horrendous, horrible models, bad
page", "The outfitter? ... I wouldn't even think to go on that page"); v3 has NO verdict. His rule: "I'm not saying generate 100 models for
equipment".
WHAT IT NEEDS: LOOP: a piece arrives, it is better or not, put it on, see yourself change. ONE REAL DECISION: buy this now or wait for the
restock (the clock is real), and wear for hit or for health. REWARD MOMENTS: putting on a better piece (the figure visibly changes), a rare
piece on the shelf, finishing a dungeon's set. THE ONE THING NOBODY EXPECTS: the pixel captain really wears it: every piece changes the figure,
and the rarest pieces are animated on the body. ACTIVE FIRST SCREEN: the captain turning and showing off, the shop clock, a shopkeeper.
KIT REUSE: MEDIUM, about 50%: the inventory pop-up is the bag, `logpage.js` is "pieces found out of 169, by source" with "???" (the old page
already counts this), finishes for rarity, the buy rows, the shop restock is the weather card with a clock.
NEW ART: the paper-doll captain (shared with Training and Fight) and a piece maker: 169 pieces cannot be drawn one by one, so a generator with
about 10 base shapes a slot, palettes by rarity and source marks. A shop interior and keeper.
SYSTEMS AND DATA: `ActionEquip`, `ActionShop`, the gear part of `Pools.lua`, `generateShopSlots` (`docs/game/09-gear-dungeons.md` 9.1, 9.2;
`catalogs/gear.md`). DEPENDS ON: the pixel captain from Training.

### HOME (and the intro and first minute)  (SYS 4, ART 4, RISK 4)
FOR / TODAY: where am I, what is next: the arc and stage, the next boss, what is waiting to be collected, the wanted poster with your bounty.
Demo: `docs/redesign/v3/game/home_v2.dc.html` (from `project/Main.dc.html`): the loading haul with TAP THE SEA, the title, SET SAIL, then Home
with a red FIGHT BOSS button and three ready cards. He liked the intro and the poster idea; a second Home was thrown out ("makes me want to
log out"). "Never build another Home" was written on 2026-12-10, before pixel art: the rebuild is now ordered by the style change, but the
IDEAS he liked stay.
THE REVIEW SAID: storm painting "moody, dark"; the loading screen is another game's style; the new player's first minute "is not designed at
all. This is the biggest gap in the project"; nothing links the places; no other player is visible. His own words on playing it: "I wasnt
really DRAWN."
WHAT IT NEEDS: it is the hub that makes the other pages one place (research: one ship or map that every page lives on). LOOP: land, collect
what happened, see the one next step, go. ONE REAL DECISION: where to go next, with the NEXT UP pointer as honest advice. REWARD MOMENTS: the
away haul, an island reached, a title step, the poster's bounty re-inked. THE ONE THING NOBODY EXPECTS: Home is your ship cut through like the
fishing sea, and every page is a room or a spot on it that you can see working (the fisher on the rail, the cabin lit, the training deck).
ACTIVE FIRST SCREEN: the ship under way, the server visible (other players' ships passing, a rare-roll line).
KIT REUSE: MEDIUM, about 50% of code, but it needs art from EVERY other page in small.
NEW ART: the ship cut-away, 18 arc islands, the sea chart, the poster, miniature versions of the other pages' scenes.
SYSTEMS AND DATA: story position (`StoryArcs.lua`, 18 arcs, 93 stages), offline pay and the return gift, the tutorial flags, every page's
"something is ready" count, the social layer (`docs/research/2026-12-13-r2-social-layer.md`).
WHY LATE: it shows the other pages, so it is cheapest when they exist; and the first minute cannot be built before a fight exists.

### PREMIUM SHOP  (SYS 3, ART 2, RISK 5)
FOR / TODAY: the Robux shop: eight passes, products (rolls, Beli, skip tier, tips), three bundles, a first-purchase bonus, gems. Demo page
`project/Premium2.dc.html` (`docs/redesign/v3/premium/`), version 2 with gold and rainbow buttons.
THE REVIEW SAID: "a catalogue"; two bundles at the same R$ 560; buying only flips the card to OWNED: "no celebration at the moment of paying".
HISTORY: the throne room rejected ("I don't WANT to purchase any of this"); v2 has changes he asked for and no verdict. His aim: "I WANT THEM
to spend money."
WHAT IT NEEDS: the research says the selling is done on the other pages, where the want is (the old pages already do this). So this page is
the place where everything bought is SEEN and the purchase is celebrated. LOOP: want something elsewhere, land here or on an offer card, buy,
get a moment. ONE REAL DECISION: which one thing (make the cheap starter pack the obvious first; research digest item 17). REWARD MOMENTS: the
purchase itself must be the biggest non-roll moment in the game. THE ONE THING NOBODY EXPECTS: bought passes are not ticks on cards: they move
into your game as visible things (the auto-fisher is a second fisher on the pier, 2x Beli gilds the counter everywhere).
ACTIVE FIRST SCREEN: a merchant ship that has pulled alongside, wares moving, the one offer for you in your own numbers.
RULES THAT BIND: no fake urgency, odds shown for paid random items, prices read live from Roblox (`docs/research/00-INDEX.md` items 15, 19;
`docs/PARKED.md`).
KIT REUSE: MEDIUM, about 55%: buy rows, the Robux rows and the weather-summon mock-up from fishing, chest opening, finishes for the best offer.
NEW ART: a merchant and his ship or stall, one picture per pass (8), three bundles as chests, product icons.
SYSTEMS AND DATA: `Monetization.lua`, `MarketplaceHandler`, `ActionGemShop` (`docs/game/11-shop-live.md` 11.1 to 11.3).
WHY LATE: it sells what the other pages make wanted; two rejections; money.

### REROLLS  (SYS 4, ART 5, RISK 5)
FOR / TODAY: the build and the money page, "the dopamine core": four pools (42 fruits, 30 styles, 29 weapons, 29 bloodlines), seven rarities,
luck, pity at 50 / 200 / 500, stashes, roll 1 / 3 / 5 / 10, AUTO. Demo page `project/Rolls5.dc.html` (`docs/redesign/v3/rolls5/`), version 6:
a 3D fruit, the elimination roll of ten, the pity bar, last rolls, an offer card.
THE REVIEW SAID: "NONE: navy void, a light ring ... the page has no place"; about fifteen ideas on screen at once; 76 texts, 40 under 11 px.
In motion the roll of ten is "real dopamine". The roll is a WebGL shader: Roblox cannot run it. Rejected along the way: the shrines, the chest,
v4, the first Secret board. He wants players to "DOOM-ROLL".
WHAT IT NEEDS: everything above, in pixel art, with nothing weaker than the roll of ten. LOOP: roll, wait (the peak), reveal, keep or stash,
again. ONE REAL DECISION: where the new item goes, and when to stop. REWARD MOMENTS: the full ladder from Common to Secret, one cue per rarity
used on every page (DOPAMINE law 3). THE ONE THING NOBODY EXPECTS: a collection that records everything ever held (the game has none today)
with the fishing Log's set prizes and finishes. ACTIVE FIRST SCREEN: the altar alive, other players' rare rolls arriving.
KIT REUSE: MEDIUM, about 50%: the luck fight ("best of N, the loser chased off"), `logpage.js`, finishes, the dial, `freeze` / `slow` / `bars`.
NEW ART: 130 items. 42 fruits can come from one maker; 30 styles, 29 weapons and 29 bloodlines have NO picture anywhere today
(`docs/game/15-pages-now.md` 15.8). A place for the page. Seven reveal shows.
SYSTEMS AND DATA: `Pools.lua`, the Reroll action, stash actions, pity and luck, the confirm threshold, the paid-random-item rules
(`docs/game/04-rolls.md`: read it whole first).
WHY LATE: his favourite page, the biggest art list outside Fight, and the page where a weaker result costs most.

### SKILLS  (SYS 4, ART 4, RISK 4)
FOR / TODAY: pick 3 to 6 of the moves your fruit, style and weapon give (308 moves exist), with synergy and combos. Demo page
`project/Skills2.dc.html` (`docs/redesign/v3/skills/`), third pass "the dojo": shelves of moves, a seal with sockets, a rehearsal on a dummy
with hit-stop, PICK FOR ME.
THE REVIEW SAID: good, busy, purple on purple; the smallest text in the demo (6.5 px); 84 texts, 70 under 14 px. HISTORY: v1 "just a ton of
blocks", v2 "just blobs?", v3 "clearly on a right track".
WHAT IT NEEDS: LOOP: change a move, watch the rehearsal, see the number. ONE REAL DECISION: the loadout (it is real). REWARD MOMENTS: a combo
found, a new move from a roll. THE ONE THING NOBODY EXPECTS: the rehearsal is a real small fight you watch, with your pixel fighter doing the
actual moves. ACTIVE FIRST SCREEN: the fighter running the current loadout on the dummy.
KIT REUSE: LOW-MEDIUM, about 40%.
NEW ART: a move animation language for 308 moves (by element and kind, never one by one), the dummy, the dojo, move icons.
SYSTEMS AND DATA: `Skills.lua` (123 KB), equip actions, statuses and conditions (`docs/game/05-skills.md`, `06-combat.md`).
WHY LATE: it is half of Fight (the fighter, the move effects, the fight rules). Building it before Fight's figures exist means building it twice.

### DUNGEON  (SYS 4, ART 4, RISK 3)
FOR / TODAY: endless floors on the fight engine with no boss mechanics, full heal each floor, loot held until the run ends, milestones at 10,
25, 50, 75, 100; six dungeons reachable. In the demo: COMING SOON. No board exists.
THE OLD PLAN SAID (`docs/page-plan.md`): "a floor-tower visual (vertical stack, current floor glowing), reward preview, one button."
WHAT IT NEEDS: LOOP: go one floor deeper or leave with the loot. ONE REAL DECISION: exactly the fishing dive ("go deeper?" with the odds on the
button); today losing costs nothing, so the decision is empty until a rule gives it weight (his call, later). REWARD MOMENTS: a drop, a
milestone floor, a new deepest floor. THE ONE THING NOBODY EXPECTS: the descent is one continuous cut-through like the sea, and the deeper
floors get stranger. ACTIVE FIRST SCREEN: the fighter already descending.
KIT REUSE: MEDIUM-HIGH for the descent (the depth list with "???", zones, `deepsets.js` method, the dive offer, the inventory for held loot),
NONE for the fight itself.
NEW ART: six dungeon looks, about 20 enemy kinds, milestone bosses.
SYSTEMS AND DATA: `ActionDungeon`, `Progression` dungeon tables, `CombatResolver` (`docs/game/09-gear-dungeons.md` 9.3).

### FIGHT  (SYS 5, ART 5, RISK 5)
FOR / TODAY: the game itself: 18 arcs, 93 stages, a boss per arc with his own mechanic, turn-based, statuses, auto-fight. Everything else hangs
on the boss ladder. In the demo: COMING SOON. An old board exists (`project/Fight.dc.html`: "read the enemy, pick your move"). Parked by the
owner: "needs 100+ models, at least 2 weeks away". Decided: last.
THE REVIEW SAID: "The core (fight, win, get stronger, fight again) is missing from the design"; in the old game 3 of 4 new players lost fight 1.
The pixel hit he showed puts a fight on the first screen.
WHAT IT NEEDS: everything; its own research round and brief. KIT REUSE: effects and clock only. NEW ART: the fighter with every move kind,
about 75 enemies, 18 bosses with phases, arenas per arc. SYSTEMS: `CombatResolver`, `ActionFight`, `StoryArcs.lua`, `Skills.lua`, the approved
combat rules 2.0 (`docs/game-bible/09-combat-rules-2.md`).

### Pages the game has in code that the demo does not (decide, do not build blind)
- ACHIEVEMENTS (20, granted by the server, page unreachable; `docs/game/11` 11.8): not a page. Make it a `logpage.js` pop-up reachable from Home.
- EVENTS (5 defined, mostly never active; 11.7): not a page. They are the weather card and server events on the pages they change (Beli Rush on
  Jobs, Haki boost on Training).
- SEA CHART / STORY: part of Home and Fight.
- PROMO CODES: inside the Settings pop-up.

---

## 3. THE ORDER (the build order; easy first, hard last; Fight and Dungeon last)

| # | Page | SYS | ART | RISK | Sum | One line of reason |
|---|---|---|---|---|---|---|
| 0 | The shell (with page 1) | 2 | 2 | 2 | 6 | Cut the shared parts out of `sea.js`; every page stands on it |
| 1 | JOBS | 2 | 3 | 3 | 8 | Same world as the pier, most kit reuse of any main-tab page, teaches the most (see below) |
| 2 | DAILY | 1 | 2 | 2 | 5 | The lowest score in the game; reward modules only; a one-round page |
| 3 | BATTLE PASS | 2 | 2 | 2 | 6 | Daily's modules again plus the ship and sky; closes the "reasons to return" pair |
| 4 | RANKINGS | 1 | 2 | 3 | 6 | Accepted shape, reskin only; first page with other players on it |
| 5 | UPGRADES | 2 | 3 | 3 | 8 | A liked idea to keep; sky and creature maker already exist |
| 6 | TRAINING | 2 | 3 | 4 | 9 | The dial is its ring; brings the pixel captain, which Gear, Skills and Fight need |
| 7 | CREW | 3 | 4 | 3 | 10 | Eight characters: the big character job, after the method is proven on Jobs and Training |
| 8 | REBIRTH | 3 | 3 | 4 | 10 | The best old moment must not get weaker; rules unsettled |
| 9 | GEAR + GEAR SHOP | 3 | 4 | 4 | 11 | Needs the captain and a piece maker for 169 pieces; rejected once |
| 10 | HOME + first minute | 4 | 4 | 4 | 12 | Shows all other pages in small; cheapest when they exist |
| 11 | PREMIUM | 3 | 2 | 5 | 10 | Rejected twice, money; sells what the other pages made wanted |
| 12 | REROLLS | 4 | 5 | 5 | 14 | 130 items, his favourite page, the riskiest to touch |
| 13 | SKILLS | 4 | 4 | 4 | 12 | Half of Fight: fighter, move effects, fight rules |
| 14 | DUNGEON | 4 | 4 | 3 | 11 | A fight without boss mechanics plus a descent the kit already knows: Fight's rehearsal |
| 15 | FIGHT | 5 | 5 | 5 | 15 | The whole game; its own research round |

WHERE THE ORDER LEAVES THE PURE SCORE, AND WHY: Jobs (8) goes before Daily (5), Pass (6) and Rankings (6). Premium (10) sits after Home (12)
because of what it depends on, not its size. Rerolls is late although ROADMAP version 2 put it first for results: that roadmap is from before
pixel art and before "easy pages first" (entry 53); his newer words win (PLAYBOOK preface).

---

## 4. THE FIRST PAGE: JOBS

REASONS
1. IT IS THE SAME WORLD. The fishing pier stands in a harbour. Sky, weather, water, ship, gulls, the dock frames, the cat, coin flight, the two
   sea ambiences are already made. About 70% reuse: the fastest route to a second page that looks like it belongs to the first.
2. FEW SYSTEMS: 17 jobs, one 10-second clock, the away hold, two multipliers, one event. Nothing about fights, builds or rarity tables.
3. IT IS SEEN EARLY AND OFTEN: a bottom-bar tab and tutorial step 3. Daily, Pass and Rankings sit behind MORE and are not in a first session.
4. IT TEACHES THE MOST FOR WHAT FOLLOWS:
   - how to make an IDLE page active without a chore (the open problem of Training, Crew and Home too);
   - the first small pixel PEOPLE (walk, carry), cheap at that size, before the captain and the crew;
   - "progress is seen in the place" (the harbour grows), the pattern for Upgrades' sky, Training's ground, Home's ship;
   - the away-and-collect moment, which Home's welcome back and Crew's missions reuse;
   - a server event sold in the player's own numbers (Beli Rush), next to fishing's weather summon;
   - it forces step zero (the shell and the cut-out modules) on a page simple enough to absorb that cost.
5. A CONVINCING WIN: two living pixel places side by side, sea and harbour, is the first proof that the style carries a GAME and not one page.

THE HONEST RISK: Jobs has no decision today, and the last two times gameplay was invented on a page he stopped it ("Why are we tapping a
coin??", entry 17) or it stayed unjudged (the spilled coin on the old Jobs page). So: the decision is chosen on a variation sheet of at least
six rule sets BEFORE any art (LOOP 1 step 2), and checked against PLAYBOOK 11, 17 and 18.
FALLBACK, decided in advance: if one full round of concepts gives no Jobs decision that passes those rules, build DAILY first (it needs no
invention) and return to Jobs second. Step zero is done either way.

---

## 5. Open questions to answer for myself before starting (nobody is asked)

1. THE DECISION ON JOBS: which of the candidates survives "doing nothing must never be the best move" AND "do not add chores"? Is a page whose
   honest verdict is "idle, with surprises" allowed to have no per-loop decision at all (PLAYBOOK 18)?
2. DOES JOBS GET A SECOND CURRENCY (PLAYBOOK 13)? If every page gets its own, the top bar fills up. Rule to set once: how many currencies may
   exist in the whole game, and which pages share one.
3. WHAT IS CUT OUT OF `sea.js` FIRST, and into which files (dial, depth list, panels and buy rows, dock and strip, top pills, cat, feed,
   weather card)? Can the fishing page keep passing all of `sea/qa/` after the cut? Run `qa/loop.js` after every move.
4. ONE DEMO PLAYER: where does the shared state live (Beli, pearls, bosses beaten, owned things), and how far along is this player? One answer
   for every page from now on.
5. HOW ARE PIXEL PEOPLE MADE? `creatures.js` bends one shape along a wave: right for fish, wrong for legs. Hand-typed rows with `PIX.sprite`,
   a small skeleton maker, or both? Answer it with a tournament sheet (the fishing method) on the Jobs workers, because the captain (Training),
   the eight crew and every fighter inherit the answer.
6. THE GRID: fishing is 320 x 180 art pixels shown 4 times larger. Do pages with faces (Crew, Rankings posters) keep that grid, or is a
   portrait drawn larger and shown smaller? Mixed pixel sizes on one screen look wrong; decide once.
7. THE PLAYER'S OWN ROBLOX AVATAR (the wanted poster, Rankings top three, Gear): a real avatar picture inside pixel art, or a generic pixel
   captain? The owner liked his avatar on the poster; the pixel decision came later.
8. NIGHT OR DAY for the harbour? The review counted 11 of 15 screens as dark and the old Jobs page is night. `weather.js` can do both.
9. HOW MUCH MAY A PAGE INVENT beyond `src/`? Fishing went from 8 catches to 49. For Jobs: are 17 job set pieces, a contract board and harbour
   growth inside "placeholders with hooks" (PLAYBOOK 20), and where is the list kept of what the server will need?
10. THE ROBOT'S NUMBERS FOR AN IDLE PAGE: `qa/bot.js` measures taps a loop and dead seconds for a cast. What is a "loop" on Jobs (one pay? one
    contract?), and what replaces "no dead stretch over 2 s" on a page meant to be watched?
11. SOUND: Jobs needs about ten new sounds (coins, crane, gangway, bell, promotion). ElevenLabs is allowed for sound (`docs/DECISIONS.md`), but
    nothing costs money without his yes: is that allowance still standing, and what is the budget for one page?
12. WHAT IS THE HARBOUR'S MOVIE MOMENT, in one sentence, before anything is drawn (WOW gate line 5)? Promotion is the candidate; it must be
    named and built first.
13. FILES THAT CONTRADICT THE CURRENT ORDER and should be fixed by whoever owns them, before a compaction makes them the truth:
    `docs/NOW.md` still says "BUILD NOTHING NEW until he picks" (entry 53 lifted it); `docs/DECISIONS.md` still says "Other pages are NOT
    rebuilt until he says go"; `docs/ROADMAP.md` version 2 still lists Rerolls first and Fishing as a first update; NOTES "READ THIS FIRST"
    says Home, Upgrades and Rolls must never be rebuilt (true for the old style only).
14. AFTER DUNGEON OR BEFORE? This list puts Dungeon before Fight as its rehearsal. The other reading of "Fight and Dungeon last" is Fight then
    Dungeon. Decide when page 13 is done, with what the fighter work has taught.
