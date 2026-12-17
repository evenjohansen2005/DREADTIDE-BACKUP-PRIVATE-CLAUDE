# Core loops, part 3: the craft knowledge from idle, incremental, gacha-RPG and stage-pusher makers (written 2026-12-14 UTC, reader seat)

Asked for: "the most extensive research ever on CORE LOOPS: what keeps players entertained and hooked for hours on end". This part covers what the people who
make these games outside Roblox say. It does NOT repeat `docs/DOPAMINE.md` (surprise, cue, wanting vs liking, near-goal speed-up), `2026-12-14-game-feel.md`
(juice, hitstop, Kao's juice study), `2026-12-13-idle-game-craft.md` (cost growth 7-15%, prestige currency curves, reset at +50-200%, offline caps, session
numbers) or `2026-12-14-retention.md` (Roblox D1/D7/D30, overlapping clocks, dailies that bank, update cadence). Where a point leans on those, it says so.

Confidence marks on every claim: **[SEVERAL]** seen in several independent sources; **[ONE]** one source; **[GUESS]** my own inference, not from a source.

## How this was done, and how to repeat it
- About 30 web searches and 20 pages read through a summarising fetch tool, plus one paper read in full as text (the CHI PLAY 2019 idle-designer interviews,
  via `pdftotext`). Searches used topic words only (no project name, no person's name). Repeat by searching the headings in "Sources" below.
- NOT done: watching talk videos (GDC Vault is paywalled; Pecorella's "Idle Chatter" slides would not load, so its content is a search summary only); playing
  the games; reading Koster's or Hodent's books (summaries only); the GDC 2019 Idle Miner deconstruction (only a teaser loaded); Kolibri's own event-mine post.
- Weak spots: almost nothing here is measured. Developer talks, essays and two academic interview/review papers. Numbers given are the sources' numbers.

---

## Part A. The numbered principles (with examples)

### 1. A core loop is three things, not one: what the hands do, what repeats most, and what moves you forward
Roblox's own design doc splits the core loop into minute-to-minute interaction, the most repeated action, and a progression engine; "without it, a game can
feel repetitive and shallow" (Action RPG: explore, fight, upgrade) **[SEVERAL: Roblox docs, Unity glossary, GameAnalytics]**. Idle Miner's whole game is
Mine, Transport, Sell, Upgrade, all on one screen; the "choke points" between stages set the pace and later became the monetisation **[ONE: Kolibri via
GameAnalytics]**. Test: if you can't name the action, the repeat and the engine in one breath, there isn't a loop yet **[GUESS]**.

### 2. Loops nest by timescale, and each one's payout must be the next one's input
Collier (2011): run three loops at once. Short term = preoccupation, instant gratification, "actions should have a tangible effect"; medium = construction,
the short actions become "building blocks" of something bigger; long = legacy, "earlier activity adds up to something meaningful", a loop that never quite
closes **[ONE, essay; echoed by Unity and GameAnalytics on timescales, SEVERAL]**. The handover from short to medium is "a critical juncture": early
attachment collapses if the deeper hook is not signalled **[ONE]**. Chou's "ladder vs dead end": loops must feed each other (loot feeds builds, builds open
harder content, status feeds community); a loop that ends in a cosmetic or repetitive state is a dead end **[ONE]**.
Typical ladder in the genre **[GUESS, assembled from the games below]**:
| Scale | Idle/stage pusher example | What it hands to the next layer |
|---|---|---|
| 1-5 s | tap, kill, coin | currency |
| 20 s-3 min | buy upgrade, clear stage, level-up pick (VS: one every ~23 s) | power that opens the next stage |
| 5-30 min | push until the wall / boss (Tap Titans: 90 s boss timer) | the wall itself, which makes prestige attractive |
| session | prestige / run end / chest collect | permanent multiplier, unlock |
| day | 12 h idle chest, bounties, dailies (AFK Arena) | the reason to open the game twice |
| meta | collection, ascension, new layer, events | identity, long goals |

### 3. The loop is a story told by maths: things start small and become bigger, faster, stranger
Six idle designers (CHI PLAY 2019) all tied rising complexity to rising action: "you establish a rhythm, establish a pattern and you throw in a twist and then
you're just doing variations on that" (Universal Paperclips' designer). Candy Box starts with one button and ends with an RPG and a world map; Paperclips
changes its whole interface three times, once per act **[ONE paper, six designers; Cookie Clicker's absurd generator tiers and news ticker in a separate
analysis, so SEVERAL on the direction]**. "That initial surprise of finding a first presence of something looming and big ... 'OH MY GOD, YOU GOTTA BE
KIDDING ME' is pure gold" (a Kittens-style designer) **[ONE]**. The paper's advice: write the storyline before setting the numbers, and let story beats
drive the functions **[ONE]**.

### 4. Boredom is a learned pattern with nothing new behind it; change the KIND of thing, not the size
Koster: fun is learning a pattern; once mastered, "you're just retrieving the pattern from memory"; too easy and too hard both bore **[SEVERAL: Koster's
slides and book summaries]**. Chou adds "competence starvation": the player has mastered the system and it has no use for the mastery **[ONE]**. Cook:
loops last because they are exercised, arcs (one-off content) burn out fast and create a "content treadmill" **[ONE, but a canonical essay]**. In idle
games the fix designers name is a new mechanic or paradigm shift, not a bigger number (Pecorella: change the RULES on prestige so it is not "the same thing
just faster" **[ONE, search summary of slides]**; Antimatter Dimensions gives challenges with altered rules after the first big reset **[ONE, wiki]**).
DOPAMINE.md law 8 already says this; the makers agree.

### 5. Variance on top of a certain base: the base pays the bills, the random layer makes the heart beat
Cookie Clicker's golden cookie appears at random (about every 7 minutes early, every 1.25-3.5 minutes at best) and gives a huge temporary multiplier: the
idle base is slow, so it is the reason to look at the screen **[SEVERAL: wiki, game-studies paper]**. It later grew a "wrath" twin that can hurt, so the
surprise cuts both ways **[ONE]**. Egg, Inc.: drones to tap, faster ones pay better; a gift truck "every few minutes" **[SEVERAL]**. Vampire Survivors'
chests hold 1-5 items and 100-1000 gold, rare good outcomes, and the first chests are hard-coded to be generous **[ONE]**. Pattern: a deterministic engine
plus a small, frequent, unpredictable bonus that rewards attention **[SEVERAL]**.

### 6. Near misses and "almost" are powerful and dangerous
Near-miss slot outcomes raised the wish to keep playing while feeling worse than a plain loss (Clark 2009, replicated on motivation in 2022; a 2020 review
failed to find it in two experiments, so it is debated) **[SEVERAL, mixed]**. One old study found persistence peaked at 30% near misses versus 15% and 45%
**[ONE]**. In games the legitimate form is a real run that ended just short of a visible goal (VS: "close to the next level, another chest, an
achievement") **[ONE, lecturer's article]**. FAKED near misses (a reel shown stopping one short when the result was decided) are the manipulative form
**[GUESS, consistent with DOPAMINE.md law 3 "never fake a cue"]**.

### 7. Reward density: small and often beats big and rare, then a few big spikes on top
VS gives an upgrade roughly every 23 seconds instead of one every 2.5 minutes, and lets difficulty rise to match; occasional big spikes are kept as
events **[ONE analysis, matches every review]**. Diablo III's Loot 2.0 went the other way for items: "fewer items that are better", not "tons of items you
don't want" **[SEVERAL: Blizzard staff in three outlets]**. These agree once split: progress ticks should be dense; ITEMS (things to judge and keep) should be
rare enough that each one is worth reading **[GUESS]**.

### 8. Choice is what makes run N differ from run N-1
VS: you hold 6 weapons + 6 passives from about 30 items; strategy lives in combinations, not in picking upgrade paths; declined options come back, so no
single choice is fatal **[ONE]**. Slay the Spire's designers tracked pick rate ("too low and it's basically not a card in our game") and win rate, and aimed
for every card "reasonably viable", not equal; events and relics can "flip a run on its head" **[SEVERAL: talk coverage plus summaries]**. Chou: options
must keep real trade-offs, or choice "collapses" into one dominant pick **[ONE]**. AFK Arena's faction bonus (+25% for a same-faction team) turns a gacha
roster into a team-building puzzle **[ONE]**. Rule: offer 3 options, one at least slightly tempting off-build, and make the pick visible later in the run
**[GUESS]**.

### 9. Prestige resets boredom because it turns the boring part into a victory lap and the wall into a plan
"There are moments in the game that feel very easy, especially when you prestige and pass through the beginning stages with ease. And then when you hit a
wall you start to think about what things you should be upgrading for your next run." (Tap Titans developer, CHI PLAY 2019) **[ONE quote; the reset-gives-
power framing is SEVERAL: Pecorella's maths series, Kongregate]**. Prestige also shrinks the numbers back to a scale people can feel **[SEVERAL]**. Nonstop
Knight was praised for a speed-up through trivial early content after prestige **[ONE, in idle-game-craft.md]**. Layered prestige (Egg Inc sub-loops ×5,
Clicker Heroes ascension then transcendence, Realm Grinder reincarnation) is how the meta loop is renewed **[SEVERAL]**. Counter-view: one incremental
studio calls prestige "a crutch for developers that can't design a proper game" **[ONE, opinion]**: it works when the reset changes something, not when it
only repeats faster.

### 10. Walls motivate when they are a puzzle with a visible answer, and punish when they are a timer or a paywall
AFK Arena: difficulty rises linearly and spikes at boss stages (every five levels); no energy, so you can always try; the author argues spikes feel fairer
than energy caps but also push players to check upgrades and see offers **[SEVERAL: two analyses]**. Deconstructor of Fun notes a "clear progression block
by the mid game" where players are pushed toward other modes or spending **[ONE]**. Idle designers want "safe places": no state from which progress is
impossible; "progress is always possible, but subtle changes in rates of change" punctuated by bigger changes **[ONE paper]**. So a good wall: (a) visible
before you hit it, (b) shows what would beat it, (c) has at least two ways round (upgrade, different build, prestige, a side mode), (d) is never only money
**[GUESS, built from the above]**.

### 11. Active and idle in one game: interaction should SPEED UP a growth that runs anyway
Pecorella: idle play is designed so "player interaction speeds up a set rate of growth"; Anti-Idle first mixed the two **[ONE report of GDC talk]**. Idle
designers alternate "heavy clicking activity, and enforced idleness" to make "an ebb and flow" **[ONE paper]**. Guan: reinvesting actively is fastest, but
pauses cost little **[ONE]**. AFK Arena lets the player pick the session: 5 minutes or an hour, no energy **[ONE]**. Egg Inc's two-hour offline cap pushes
players toward active play **[ONE, Pecorella's maths series]**. Lean forward = bosses, picks, golden events, timed taps; lean back = the engine, the chest
filling. Both must pay; active should pay MORE per minute but never be required **[SEVERAL in direction]**.

### 12. Session-length drivers and return drivers are different machines
SESSION drivers keep you here now: the next upgrade almost affordable, the wall just ahead, the dense reward ladder, a run in progress, an unfinished pick
**[SEVERAL]**. RETURN drivers bring you back later: something filling while away (AFK Arena's chest stops at 12 h, so two visits a day), bounties that last at
most 12 h, dailies with point tiers, contracts and events **[SEVERAL]**. Idle games have "a natural energy system without an energy currency": the longer
you're away, the bigger the reward for returning **[ONE quote, widely repeated]**. A first session above about 9 minutes went with D1 of 31% versus 20%
(deltaDNA, 275 games, 2016, vendor data) **[ONE]**. A LiveOps essay argues the field is moving from postponing value (hard session limits, appointments) to
putting value INTO the session **[ONE]**. Design them separately: a game with only session drivers is a binge and a goodbye; one with only return drivers is a
chore list **[GUESS]**.

### 13. "One more run" = short run + run ended near a visible goal + nothing wasted + a new choice waiting
VS: hold out 30 minutes; gold carries over into small permanent boosts (together about 2.5× damage, 2× health) so "runs are never wasted" **[SEVERAL]**.
Hades: "an explicit goal ... to take the pain out of dying", the player must "feel the time you spent wasn't a waste"; narrative events are triggered by run
conditions, so the restart itself is a reward **[SEVERAL: Game Developer, GameDaily, Tom's Guide]**. Hades also builds in story stopping points, a
"narrative offramp" **[ONE]**. The meta-shop between runs is the handover from run-loop to meta-loop **[GUESS]**.

### 14. Collection is a second loop with its own clock
Gacha RPGs: pull, upgrade, team, new content, pull; time-limited banners refresh it **[SEVERAL, general sources]**. AFK Arena's small roster (48 heroes at
the time) is filled fast, then long-term progress is duplicates (ascension), which makes the top "exponentially harder"; wishlists and pity "help retention
more than gacha power" **[ONE, Deconstructor of Fun]**. Its Labyrinth keeps dead heroes out, which pushes players to build width, not only one team **[ONE]**.
VS: about 30 items, characters, stages, a bestiary and many achievements give "a sense of abundance" **[ONE]**. AFK Journey later simplified inventory and
let new heroes inherit levels, because players got stuck with their first team **[ONE]**. A collection must DO something (team bonus, mode that needs width)
or it is a cosmetic dead end (Chou) **[SEVERAL in direction]**.

### 15. Sinks and long-tail goals: every surplus must become a decision again
Chou's "mana surplus": veterans pile up a resource with no meaningful sink and engagement stops **[ONE]**. Exponential costs are themselves a sink and make
tuning forgiving **[ONE, Guan]**. Long tails in the genre: very hard achievements (Cookie Clicker, VS), transcendence layers, mastery per item (Melvor 1)
reworked into tasks (Melvor 2), weekly contracts (Egg Inc) **[SEVERAL]**. Players criticise Melvor's mastery as "artificially slow" **[ONE, review
summary]**: a long tail that only adds time reads as padding.

### 16. The first hour and day 30 are built differently by each archetype
| Archetype | First hour | Day 30 |
|---|---|---|
| Cookie Clicker | one big cookie that invites a click; generators every few minutes; "feel-good moments" dense early, later "a sense of accomplishment"; golden cookies | prestige (ascension), very hard achievements, minigames; Orteil's community recommends a first reset far beyond the first session **[SEVERAL]** |
| Tap Titans | tap to kill, a boss every few stages with a 90 s timer, heroes take over damage | prestige at the wall, artifacts, clan raids, tournaments **[SEVERAL wiki/guides; no dev teardown found]** |
| Idle Miner | one-screen loop, managers (automation) early; ~10 min sessions; D1 of 63-81% in the bare prototype | new mines/continents, event mines weekly, expeditions, skill trees, season pass, 160+ updates **[ONE Kolibri source]** |
| AFK Arena | "fast initial progression", generous rewards, features unlocked by stage (tower 2-12, speed-up 2-16) | boss spikes, 12 h chest, bounties 1-2 a day, Labyrinth every 48 h, 14-day Arena seasons, guild wars, ascension by duplicates **[SEVERAL]** |
| Melvor | pick a skill, see it level; offline progress; many parallel skills | mastery and completion percentage, dungeons, very long tails **[ONE]** |
| Vampire Survivors | first run is a 30 min run with a level-up every ~23 s; generous first chests | unlocks by achievements, characters, alternate stages, arcanas; the long tail is completion **[SEVERAL]** |
Common rule: hour one is about DENSITY and one new system at a time; day 30 is about LAYERS (prestige of prestige), CLOCKS (daily/weekly), COLLECTION
and SOCIAL/EVENTS **[SEVERAL in direction]**.

### 17. Rhythm: tension, release, rest
Lantz's "rhythm, pattern, twist, variations" and the "ebb and flow" of clicking versus enforced idleness **[ONE paper]**; the idle designers explicitly
"design for plateaus that encourage players to disengage temporarily" **[ONE]**; Tap Titans' easy dash after prestige then a hard wall is the same curve
**[ONE]**. A loop needs valleys so the peaks register **[GUESS, matches DOPAMINE law 7 on contrast]**.

### 18. Where the documented boredom points are, and the fixes
**[assembled; each line's source in brackets]**
1. After the first minutes, when "feel-good moments" thin out [Cookie Clicker analysis] → a new KIND of reward every few minutes, first automation, first
   random bonus.
2. When the player understands the whole loop [Koster] → reveal the next system (paradigm shift) [CHI PLAY designers].
3. At the first real wall [AFK Arena, Tap Titans] → make prestige or a side mode the answer, shown before the wall.
4. Post-prestige repetition [Pecorella "same thing just faster"] → change a rule per reset; speed through trivial content [Nonstop Knight].
5. Mid-game progression block [Deconstructor of Fun, AFK Arena] → other modes that use the same roster (tower, labyrinth, arena).
6. Endgame dead end / resource surplus / skill plateau [Chou] → new choices at level thresholds, sinks, loops that feed each other.
7. Burnout from treadmills [retention.md: Grow a Garden, PS99; Cook's content treadmill] → events that reuse the core loop.
8. Offline cap too short [Kongregate producer: "I churned out ... because of this", in idle-game-craft.md] → generous cap, told up front.

### 19. Ethics: where the line is, and why crossing it backfires
- Zagal, Björk and Lewis (2013): "dark game design patterns" work against players' interests: temporal (grinding, "playing by appointment"), monetary (pay
  to skip), social (progress that needs recruiting friends) **[SEVERAL papers build on it]**.
- Hodent prefers "exploitative patterns"; children and teens are more exposed (prefrontal cortex matures about 25); loot boxes her main example **[SEVERAL,
  secondary summaries]**.
- The idle designers themselves: "carefully approach addictive qualities even if those promise quick and easy monetisation"; span beats across longer
  intervals "for less addictive potential"; design plateaus that let players leave; limit transactions per time window; let the game be played free or for
  a fixed price; several put in an ENDING ("it's okay, you can stop playing now") **[ONE paper, six designers]**.
- VS is argued to be gambling-shaped yet benign because it takes no money per spin and caps a run at 30 minutes **[ONE essay; the BAFTA article frames the same
  mechanics as gambling psychology, so contested]**.
- Why it backfires: wanting without liking ends in regret (DOPAMINE.md law 10); raising demands made Hearthstone players play less (retention.md); punishing
  streaks lower engagement (index digest) **[SEVERAL across our files]**. My line **[GUESS]**: random is fine when it is earned by play and shows its odds;
  it becomes manipulative when the near miss is faked, the timer is fake, the wall only opens with money, or leaving is punished.

### 20. Measure loops by what players pick and where they stop, not by what designers like
Slay the Spire's pick rate and win rate per card; Idle Miner's bare prototype judged on D1 before any monetisation; staged rollouts 1% → 5% → 20% → 100%
**[SEVERAL]**. For us: log every pick, every wall hit (stage, time spent, what was bought after), every prestige timing, and where the last action of the
last session happened **[GUESS]**.

---

## Part B. Checklist: is this a real core loop? (ten yes/no tests)
1. Can the action, the most repeated thing and the progression engine be named in one sentence each? (P1)
2. Does every loop's output become the next bigger loop's input, up to a goal that never quite closes? (P2)
3. Is there something random the player could not call in advance at least every few minutes, on top of a certain base? (P5)
4. Does the player make a real choice at least every few minutes, with no option that is always right? (P8)
5. Is there a wall the player can SEE coming, with at least two ways past it, none of them only money? (P10)
6. When the player understands the whole loop, is a new KIND of system waiting (rule change, new mode, new layer)? (P3, P4)
7. Does active play pay more per minute, and does leaving still pay something on return? (P11, P12)
8. Is there a reason to stay now AND a separate reason to come back tomorrow? (P12)
9. When a run or session ends, does nothing feel wasted, and is the next choice already visible? (P13)
10. Could the player stop with a good feeling, and would they say they enjoyed it, not only that they kept doing it? (P19)
Fewer than 7 yes: it is a chore list or a slot machine, not a core loop **[GUESS threshold]**.

---

## Part C. What this means for a UI-only pirate idle game (MY VIEW, not the sources')
1. **One sentence loop.** Sail and fight (tap or auto), loot falls, pick what to keep and upgrade, push to the next island; the island boss is the wall,
   the new voyage (prestige) the answer. The engine runs alone; tapping and picks speed it up.
2. **Nested clocks mapped to pirate fiction.** Seconds: hits and coins. Minutes: a stage/island, a loot pick, a bounty. 10-30 min: the boss wall and the
   decision "push or new voyage". Session: the voyage ends with a haul and a permanent gain. Day: ship's hold fills to a cap while away; crew missions
   return. Meta: the crew/fruit collection, bounty-poster rank, new seas.
3. **Change the rules every voyage, not only the multiplier.** Each new voyage starts in a different sea with one twist (storms favour cannons, fog hides
   rarities until struck, a cursed sea where gold is doubled but heals are halved). This is the cheapest fix for the post-prestige boredom point.
4. **Draft picks instead of a linear upgrade list.** After each boss, "choose one of three" (a crew trick, a cannon type, a fruit passive) for this voyage
   only, with a few cross-synergies. That is what makes voyage 12 differ from voyage 11. Keep the permanent upgrades as the lean-back layer.
5. **A random event every few minutes that rewards looking**: the golden-cookie equivalent is a passing merchant ship, a sea-king shadow or a floating
   chest, clickable for a few seconds, never announced. It only takes UI, which is our strength.
6. **Walls shown in advance.** The next boss's power on the map, a "you are at 73% of what beats him" line, and the three ways round (upgrade, a different
   pick, new voyage). Never only Robux.
7. **Collection must do something.** Crew members give team or faction bonuses and are needed in width by one side mode (a tower or a labyrinth-style sea
   where fallen crew sit out), otherwise the collection is cosmetic.
8. **Separate the two machines.** Session drivers: almost-affordable upgrade, the visible wall, a run in progress, a pending pick. Return drivers: the hold
   (cap told up front, generous), crew missions under 12 h, a daily set that banks, a server boss on the clock (already in retention.md).
9. **First hour = density plus one new system at a time**, in story order (DOPAMINE first-minute template stays). **Day 30 = layers, collection, events
   that reuse the loop.** Do not build day-30 systems before the first voyage loop is fun on its own; Idle Miner's bare prototype hit D1 63-81% with no
   meta at all.
10. **Ethical floor.** Earned randomness with shown odds, no faked near misses, no fake timers, no streak that resets, walls with free answers, and a
    real "you finished this sea" ending moment per sea so leaving feels good. In a game whose players are mostly teens this is also self-interest.

---

## Sources
- Roblox, Core loops: https://create.roblox.com/docs/production/game-design/core-loops
- Unity glossary, core game loop: https://unity.com/glossary/core-game-loop
- GameAnalytics, the compulsion loop explained: https://www.gameanalytics.com/blog/the-compulsion-loop-explained
- Collier, Compulsion loops in the short, medium and long term (2011): https://gamedeveloper.com/design/opinion-compulsion-loops-in-the-short-medium-and-long-term
- Cook, Loops and arcs (2012): https://lostgarden.com/2012/04/30/loops-and-arcs/
- Spiel et al., "It Started as a Joke": On the Design of Idle Games, CHI PLAY 2019: https://par.nsf.gov/servlets/purl/10174274
- Pecorella talk report, The rise of games you mostly don't play (2015): https://gamedeveloper.com/design/the-rise-of-games-you-mostly-don-t-play
- Math of idle games part III: https://gamedeveloper.com/design/the-math-of-idle-games-part-iii
- Idle Chatter (GDC 2016) slides: https://pt.slideshare.net/AnthonyPecorella/idle-chatter-gdc-2016-59734260 (did not load; search summary only)
- Quest for Progress (GDC EU 2016): https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507
- Guan, Idle game design principles (2025): https://ericguan.substack.com/p/idle-game-design-principles
- Kolibri, eight lessons: https://www.gameanalytics.com/blog/making-a-hit-idle-game-eight-lessons-from-kolibri-games
- Jesuha, Flexible time session design in AFK Arena (2020): https://gamedeveloper.com/design/flexible-time-session-design-in-afk-arena
- Deconstructor of Fun, AFK Arena (2019): https://www.deconstructoroffun.com/blog/2019/6/6/afk-arena-puts-lilith-into-the-billionaire-club
- Evolution of idle RPG systems (2024): https://www.pocketgamer.biz/game-analysis-the-evolution-of-idle-rpg-systems/
- Vampire Survivors secret sauce: https://jboger.substack.com/p/the-secret-sauce-of-vampire-survivors
- Howell, Vampire Survivors and gambling psychology (2023): https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613
- Anti-gambling reading of VS: https://benjaminglover.substack.com/p/how-a-game-rife-with-gambling-mechanics
- Slay the Spire metrics: https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder
- Hades narrative rewards (2020): https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death ; https://www.tomsguide.com/features/hades-exclusive-interview-supergiant
- Diablo III Loot 2.0: https://di.diablowiki.net/Loot_2.0 ; https://www.gamespot.com/articles/breathing-life-back-into-diablo-3-with-reaper-of-souls/1100-6417912/
- Koster, Theory of Fun keynote: https://www.raphkoster.com/gaming/atof/theoryoffun.pdf
- Chou, Endgame dead ends: https://yukaichou.com/gamification-analysis/endgame-dead-ends-game-loop-design/
- Cookie Clicker recipe (2013): https://gamedeveloper.com/design/the-recipe-behind-cookie-clicker ; https://en.wikipedia.org/wiki/Cookie_Clicker
- Egg, Inc.: https://en.wikipedia.org/wiki/Egg,_Inc. ; https://www.pocketgamer.biz/egg-inc-idle-games-gold-standard/
- Antimatter Dimensions challenges: https://antimatter-dimensions.fandom.com/wiki/Guide
- Near miss: https://pubmed.ncbi.nlm.nih.gov/31522339/ ; https://open.library.ubc.ca/cIRcle/collections/24/items/1.0417326
- Dark patterns: https://arxiv.org/pdf/2412.05039 ; Hodent: https://gamesbeat.com/fun-or-addictive-addressing-warranted-concerns-while-avoiding-moral-panics-around-video-games-celia-hodent/
- First session length (deltaDNA): https://www.gamedeveloper.com/business/how-first-session-length-impacts-game-performance
- LiveOps retention essay: https://gamedesignbites.substack.com/p/liveops-retention-mobile-games
- Melvor 2 mastery rework: https://news.melvoridle.com/what-weve-been-up-to-with-melvor-idle-2/

## Not found / open
- Pecorella's "Idle Chatter" slides in full; the Idle Miner GDC 2019 deconstruction; any developer teardown of Tap Titans 2; a measured study of when idle
  players quit (all boredom points above are designers' and analysts' views); a measured best interval for random bonuses.
