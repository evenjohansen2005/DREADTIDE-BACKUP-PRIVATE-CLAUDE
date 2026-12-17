# 16. The player's journey, from the first second to the end of the content

Put together from the other files (each fact's source is named). This is the order a player meets the game in, as the code stands NOW. Where the journey is only what the code allows and nobody has measured the time it takes, it says so.

## 16.1 The first session
1. **Join.** The server loads the save (a failed load kicks the player with a message; `12-server.md`). A new save starts with: 0 Beli, Damage 50, HP 500, Speed 100; the build **Civilian** (Common bloodline), **Brawler** (Common style), no fruit, no weapon; **2 Bloodline rolls and 1 Fruit roll**; 3 move slots; Physical training running (`02-save-data.md`).
2. **Intro splash** (`15-pages-now.md` 15.2): the painting, your ship sails in, the title slams, a loading bar, "SET SAIL". Every session.
3. **Build reveal** (first session only): the best item of the starting build on the reveal stage: "YOUR STARTING <TYPE>" (for a new save that is a Common: Civilian or Brawler).
4. **The tutorial** (`14-pages-original.md` 14.1; guide: **Coby**): four steps, each locking the rest of the nav ("Locked -- Finish the tutorial!"):
   - Step 1: win your first fight (East Blue Dawn stage 1). "FIRST VICTORY! Your journey across the seas has begun."
   - Step 2: buy an upgrade.
   - Step 3: start a job.
   - Step 4: roll your Bloodline ("Roll for a Bloodline and see what fate has in store!"). **The very first roll of a save is guaranteed Rare or better** (re-rolled up to 30 times); the first roll of each other type is Uncommon or better (`04-rolls.md` 4.2).
   - Then "TUTORIAL COMPLETE: Captain <name>, the seas are yours!": **+150,000 Beli and +5 rolls of every type**.
   Note: the server's own unlock ladder (`Flags.UnlockTier`: roll first, then fight, then train, then jobs) is a different order from the tutorial module's (fight, upgrade, job, roll). Two onboarding designs live side by side.
5. **After the tutorial** the player has 20+ rolls across four types (5 each from the reward, the starting ones, the free Bloodline roll every 30 minutes) and every item of every rarity can drop. The first visit to each page shows one tip banner (`PageTips`).

## 16.2 The first hours: East Blue (arcs 1 to 6)
- **The loop**: fight a stage, take Beli and Bounty, buy tier 1 upgrades, let the job and Physical training run, roll, come back stronger. Losing shows "FALLEN ... Train harder and try again."; five losses in a row on a stage start the mercy rule (the enemy gets up to 15% weaker).
- **Each boss opens things** (`03-story-bosses.md`, `10-crew.md`, `07`): a crew member, the next job (each job pays more; pay also x1.42 per boss beaten), a dungeon, his gear in the drop tables, first-clear rolls. After 1 boss: Upgrades, Skills, Shop in the old ladder; after 3: Crew, Dungeon, Leaderboard; after 6: Rebirth, Battle Pass.
- **Haki**: Armament unlocks at Physical 10, Observation at 20, Conqueror's at 25 ("You feel something awakening inside you..."). Only one track trains at a time (`07` 7.5).
- **Milestone drops**: clearing Sea Restaurant (arc 4) adds a Fruit of at least Rare to the owned list; later Frozen Kingdom, Shipwright City and Navy HQ do the same with rarer items. (In practice this only writes a name into a list: nothing usable arrives. `06-combat.md`.)
- **The first rebirth** needs Fishman Fortress (arc 5) cleared, 200,000,000 Beli and 1,000,000 Bounty.

## 16.3 The middle: the Grand Line (arcs 7 to 13) and rebirths
- Tier 2 upgrades after 6 bosses, tier 3 after 15.
- Bosses grow real mechanics: phases, regeneration, barriers that need Armament 15, elemental bodies, stuns, heal denial, the hidden escalation (x1.15 damage from round 15 up to x3.5 at round 40; `06-combat.md`).
- **Grove Archipelago (arc 12) cannot be won**: The Light Admiral must be survived for ten rounds.
- **Rebirth** (`07` 7.4, 7.7): each one doubles the Beli and Bounty needed and moves the arc gate one arc further (rebirth 2 needs Execution Port, ... 8 Grove Archipelago, 9 and later Navy HQ). It resets Beli, Bounty, story, training and upgrades (tier 1 kept at 25%, or fully with the perk), keeps the build, rolls, gear, moves and crew, pays credits for the rebirth shop and +5 of every roll, and gives +25% XP, +20% Beli, +15% Bounty, +10% damage and HP for good (half after the tenth).
- **Paradise Rebirth** (once, no reset): after Navy HQ (arc 13), 12 named arcs and 50,000,000 Bounty: +15% damage and HP, and it opens the last five arcs.

## 16.4 The end: the New World (arcs 14 to 18)
Undersea Kingdom, Hazard Island, String Kingdom, Sweet Kingdom, Samurai Country (The Dragon Emperor, with a dragon form). Dungeons 1 to 6 are endless floors with milestone floors; the seventh ("Elbaf") cannot be reached. There is no content after the Dragon Emperor: the remaining goals are rebirth counts, dungeon depth, the leaderboards, Battle Pass tiers and collecting the 130 items.

## 16.5 What a returning player meets
The intro, then "WELCOME BACK!" with offline pay (25% rate; capped at 4 hours, 8 with VIP, 12 with VIP+), a return gift after days away, the daily streak (seven days, one missed day forgiven), five daily challenges (the same for everyone that day), playtime tiers, Battle Pass tiers to claim, finished crew missions, the free Bloodline roll.

## 16.6 What is not known
- **How long any of this takes.** The economy sims on `p5-*` model it (`18-branches-changes.md`), and the owner's target is "one week of evening play to the first rebirth" in `tools/sim/designs/week.json`; the live numbers have not been checked against a real new player by me.
- **The owner's own save** (5.22Q Beli, 700+ unspent rolls of every type, at the last boss with Rebirth #2 ready) shows the far end: rolls pile up unspent, and Beli is thousands of times above every price.
