# Leveling and Prestige/Rebirth Systems in Idle Games, Auto-Battlers and Roblox Games

Research date: 2026-12-15. "Undated" means the page shows no publish or update date; it was accessed on 2026-12-15. Numbers that only one source gives are marked **[single-source]**. Some hosts could not be reached from this session: the Melvor wiki (testwiki.melvoridle.com, blocked by network policy), the Realm Grinder fandom wiki (HTTP 402) and Patreon (HTTP 403). Findings from those come from search-result snippets only and are marked **[snippet]**.

## 1. Structures: account level vs hero level vs gear level vs skill level

### Takeaway
Hero-collector auto-battlers (AFK Arena, Cookie Run Kingdom) stack several level types. Hero level is gated by a rarity or ascension tier, and skill level is a separate track with its own currency. Roblox action games (Blox Fruits) use one very long player level that gives stat points. Classic idles (Clicker Heroes, Realm Grinder) mostly level buildings or heroes inside a run and put the long-term "level" into prestige currency. Melvor copies RuneScape: one XP track per skill.

### Cited Findings
- **AFK Arena hero level caps follow the ascension tier:** Elite 100, Elite+ 120, Legendary 140, Legendary+ 160, Mythic 180, Mythic+ 200, Ascended 240 — [afk.guide, Level Caps (undated, accessed 2026-12-15)](https://afk.guide/level-caps/)
- **AFK Arena Resonating Crystal (a shared, account-wide level):** once 5 heroes reach level 240, the crystal can be leveled with Gold and XP, and every hero placed in it rises to the crystal's level. Each extra Ascended hero raises the crystal cap by 5, so 10 Ascended heroes give 240 + 10×5 = 290. Max is 465 — [afk.guide (undated)](https://afk.guide/level-caps/). Other guides give the max as 475, and an older one says 410, so the max has been raised over time — [Theria Games (undated)](https://theriagames.com/afk-arena/guides/resonating-crystal); [Pocket Gamer ascension guide (undated)](https://www.pocketgamer.com/afk-arena/afk-arena-ascension-guide)
- **Cookie Run Kingdom has separate Cookie Level and Skill Level tracks.** "A Cookie's Skill has its own dedicated Level which raises separately from the Cookie's base Cookie Level, requiring Coins and Skill Powder" — [Cookie Run Wiki, Cookie Upgrading (Kingdom) (undated)](https://cookierun.wiki/w/Cookie_Upgrading_(Kingdom))
- **Cookie Run Kingdom cap history:** max Cookie Level was 50 at launch (v1.0), 90 after v6.0 (Spire of Shadows) and 100 after v7.0 (At the Edge of Light and Darkness) — [Cookie Run Wiki (undated)](https://cookierun.wiki/w/Cookie_Upgrading_(Kingdom)). An older Game Rant guide says the Kingdom (account) level caps Cookie levels, which may no longer be true — [Game Rant (undated)](https://gamerant.com/cookie-run-kingdom-tips-leveling-up-kingdom/)
- **Cookie Run Kingdom Awakening** (added in v5.6) uses Soulprisms and Coins to awaken Ancient Cookies from ★1 to ★6. The first awakening takes 20 Soulprisms and permanently upgrades the skill. You must already own the base Cookie — [Cookie Run Wiki, Awakening (undated)](https://cookierun.wiki/w/Awakening)
- **Blox Fruits uses one player level:** max level 2800 (raised from 2750 in Update 27.4), and each level grants 3 stat points — [Blox Fruits Wiki, Levels (undated)](https://blox-fruits.fandom.com/wiki/Levels). "Island Secrets" can raise the cap to 3000 — [AllThingsHow (undated)](https://allthings.how/blox-fruits-how-to-get-level-3000-island-secrets/) **[single-source]**
- **Melvor Idle levels each skill separately** on the RuneScape curve. Cap is 99, raised to 120 by the "Throne of the Herald" expansion — [Melvor Wiki, Experience Table (undated)](https://testwiki.melvoridle.com/w/Exp_table) **[snippet]**
- **Clicker Heroes heroes level inside a run.** Ascension wipes hero levels and gold and pays out Hero Souls (permanent currency). Transcendence is a deeper layer that turns Hero Souls into Ancient Souls, which level 9 "Outsiders" — [Clicker Heroes official blog, Hero Souls guide (undated)](https://blog.clickerheroes.com/clicker-heroes-hero-souls-complete-guide-to-power-up/); [GameSkinny Transcendence guide (undated)](https://www.gameskinny.com/tips/clicker-heroes-transcendence-guide/)

### Inferences
- The auto-battler pattern is: hero level is the fast, cheap track, and the cap is set by a slower "quality" track (ascension/stars/awakening) that needs duplicates or rare shards. This turns "I need more XP" into "I need a better or duplicate unit", which is where gacha monetization sits.
- AFK Arena's crystal and Cookie Run's separate tracks both exist to stop roster-wide re-leveling from feeling like a chore. A pirate game with captain + crew + weapons should decide early which track is shared (account/captain) and which is per-unit.

### Gaps
- No reliable numbers found for Idle Heroes, NGU Idle, Anime Defenders or Arm Wrestle Simulator level structures (not searched in depth because of the tool-call budget).
- No source found that explains *why* designers chose account-level vs hero-level splits; the reasoning above is inference.

## 2. XP curves: shapes, start vs late timing, caps and how they are raised

### Takeaway
Real curves are almost all exponential or polynomial in cost against linear (or polynomial) income. RuneScape/Melvor is exponential with base 2^(1/7), so XP doubles about every 7 levels. Blox Fruits is reported as polynomial (level^2.3). Idle buildings use about 1.07–1.15 cost growth per purchase. Caps are raised by new content tiers (expansions, patch-by-patch cap raises) or by a duplicate-gated ascension tier.

### Cited Findings
- **RuneScape/Melvor formula:** XP(L) = floor(¼ × Σ_{ℓ=1}^{L−1} floor(ℓ + 300 × 2^(ℓ/7))). Level 2 = 83, level 10 = 1,154, level 50 = 101,333, level 92 = 6,517,253, level 99 = 13,034,431. Level 92 is "nearly the exact halfway mark to level 99" — [OSRS Wiki, Experience table (undated)](https://oldschool.runescape.wiki/w/Experience_table)
- **Melvor 100–120:** level 100 = 14,391,160 XP, level 113 = 52,136,869, level 120 = 104,273,167 — [Melvor Wiki (undated)](https://testwiki.melvoridle.com/w/Exp_table) **[snippet]**. The RuneScape wiki's level-120 value matches — [RuneScape Wiki, Experience/Table](https://runescape.wiki/w/Experience/Table?oldid=36788598)
- **Blox Fruits:** XP to the next level = ceil(2 × level^2.3 + 84) — [RBLXGUIDE, citing the wiki (undated)](https://rblxguide.com/games/blox-fruits/updates/blox-fruits-leveling-guide) **[single-source, not checked against the wiki]**. Total XP to 2800 is given as 143,840,871,332 by RBLXGUIDE and AllThingsHow, about 144 billion by GameBoost, and about 112.77 billion by the Fandom wiki. **Sources conflict.** — [Blox Fruits Wiki](https://blox-fruits.fandom.com/wiki/Levels); [GameBoost (undated)](https://gameboost.com/blog/what-is-the-max-level-in-blox-fruits)
- **Idle generator costs:** next cost = base × rate^owned. AdVenture Capitalist Lemonade Stand uses rate 1.07, base cost about 4 and base production 1.67/sec, with ×2 multipliers at 25 and 50 owned. Production is linear in the number owned (before multipliers), so costs eventually outrun income: "the wall" — [Pecorella, *The Math of Idle Games, Part I*, Game Developer/Kongregate, 2016-10-13](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)
- **Bulk-buy formula:** cost of n = b × r^k × (r^n − 1)/(r − 1). Max affordable = floor(log_r(c(r−1)/(b·r^k) + 1)) — [Pecorella Part I, 2016-10-13](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)
- **Pecorella's advice:** with several generators, the newest one usually dominates on a log scale. Vary multipliers per generator so priorities shift — [Pecorella Part I, 2016-10-13](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)
- **Cap raising, examples:** AFK Arena raises the cap by ascension tier (100 to 240) and then by counting Ascended heroes (+5 each) — [afk.guide](https://afk.guide/level-caps/). Cookie Run raised the cap by patch (50 to 90 to 100) — [Cookie Run Wiki](https://cookierun.wiki/w/Cookie_Upgrading_(Kingdom)). Melvor raised it by paid expansion (99 to 120) **[snippet]** — [Melvor Wiki](https://testwiki.melvoridle.com/w/Exp_table). Blox Fruits raised it by update (2750 to 2800) — [Blox Fruits Wiki](https://blox-fruits.fandom.com/wiki/Levels)
- **Player sentiment on slow curves:** an AFK Arena App Store review says "been playing for two weeks and I already need a week to level up a single hero" — [AFK Arena App Store page (review undated)](https://apps.apple.com/us/app/afk-arena/id1375425432) **[single anecdote]**

### Inferences
- From the OSRS formula: level 2 costs 83 XP, levels 98→99 cost about 1.2 M XP, a ratio of about 14,000×. If XP income stays flat, early levels take seconds and late levels take hours. This works in Melvor because income also rises (better gear and actions) and because there are many parallel skills.
- From the Blox Fruits formula (if correct): about 86 XP for level 1→2, about 80 k XP at level 100, and about 79 M XP at level 2000 (my arithmetic). A polynomial curve lets later quest/zone XP rewards keep up, so levels-per-session stays roughly stable. That suits a game where the zone you're in sets XP income.
- A practical rule: pick the cost curve's growth so that "time to next level" grows slowly (e.g. 1.0–1.5× per zone), and let new zones or tiers supply jumps in income.

### Gaps
- No measured "minutes per level at start vs late" data found for any game; only formulas. Timing per level has to be modeled.
- Idle Heroes and NGU Idle curves not found.

## 3. Rebirth / prestige / ascension: what resets, what is kept, multipliers, frequency, layering

### Takeaway
Prestige gives currency on a fractional-power (square or cube root) function of what you earned, so each doubling of prestige needs about 3–128× more earnings, depending on the game. Layered prestige (Realm Grinder's 3 layers, Clicker Heroes' Ascension → Transcendence) adds a slower outer loop when the inner one flattens. Roblox simulators use simple rebirths with a flat percentage or multiplier per rebirth and rising cost. Some (Pet Simulator 99) have moved to rebirths that no longer wipe progress.

### Cited Findings
- **Prestige formulas** (Pecorella Part III, Game Developer, 2017-02-01) — [link](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii):
  - Realm Grinder: p = (√(1 + 8·c_max/10^12) − 1)/2, i.e. c_max = 10^12 · p(p+1)/2 (triangular). Resetting at the same point gives nothing new. Doubling p needs about 4× the previous run's earnings.
  - AdVenture Capitalist: p = 150·√(c_lifetime/10^15). Doubling needs about 3–4×. You can re-prestige at the same point, but gains shrink.
  - Cookie Clicker: p = ∛(c_lifetime/10^12). Doubling needs about 8×.
  - Egg, Inc.: Δp = (c_run/10^6)^0.14 (about a 1/7 power). Doubling needs about 128×. It has a sub-prestige loop of about ×5 per tier and offline play capped at 2 hours (as of 2017).
  - Most formulas use fractional exponents. Clicker Heroes is the exception (log-like). Games later added extra systems (Realm Grinder Reincarnations, AdCap Mega Bucks) to rein numbers back in. Pecorella's spreadsheet example: a run of about 120 minutes that ends at 500 generators, with a 16× multiplier.
  - Pecorella gives no recommended reset frequency. He suggests "bumpy" runs with fast and slow stretches.
- **Realm Grinder layers:** Abdication (the most common reset; gems give a bonus), then Reincarnation (needs several abdications), then Ascension (most production multipliers are cut to a small fraction afterward) — [Realm Grinder Wiki, Soft Resets (undated)](https://realm-grinder.fandom.com/wiki/Soft_Resets) **[snippet]**; [PC Gamer beginner's guide (undated)](https://www.pcgamer.com/realm-grinder-guide/2)
- **Clicker Heroes:** Ascension resets hero levels, gold and unequipped relics, and pays Hero Souls. Transcendence trades Hero Souls for Ancient Souls (Outsiders). The community rule of thumb is 3–4 strong ascensions per transcension — [Clicker Heroes blog (undated)](https://blog.clickerheroes.com/clicker-heroes-hero-souls-complete-guide-to-power-up/); [GameSkinny (undated)](https://www.gameskinny.com/tips/clicker-heroes-transcendence-guide/) **[community heuristic]**
- **Muscle Legends (Roblox):** first rebirth at 10,000 Strength. Strength and Durability reset to 0 and Agility is halved. Each rebirth gives +5% to all later training, and the next rebirth costs 5,000 more Strength — [Driffle guide (undated)](https://driffle.com/blog/muscle-legends-rebirth-guide-costs-gains-losses/) **[single low-quality source; treat as unverified]**
- **Pet Simulator 99:** older guides say rebirth resets coins and areas but keeps pets. The first rebirth is around Area 25 (one guide gives a cost of 750k) — [Pro Game Guides (undated)](https://progameguides.com/roblox/how-to-get-rebirth-in-pet-simulator-99/); [GamerTweak (undated)](https://gamertweak.com/how-to-rebirth-pet-simulator-99). A newer page says modern rebirths "keep your progression and simply grant their unlocks, boosts, and reward bundles, making them milestones rather than resets" — [Bloxodes (updated about 2026-12)](https://bloxodes.com/wiki/pet-simulator-99/rebirths). **Sources conflict; the newer one probably reflects a design change.**
- **Roblox DevForum:** rebirths "don't have to reset everything, if anything at all," and each rebirth should cost more than the last so that gains don't speed up over time — [DevForum, "How do clicker simulator games work?" (2019)](https://devforum.roblox.com/t/how-do-clicker-simulator-games-work/286665). Military Base Tycoon uses rebirth tokens as a spendable currency and gates a quest behind 2 rebirths — [DevForum patch notes (undated)](https://devforum.roblox.com/t/military-base-tycoon-patch-notes)

### Inferences
- Why Roblox simulators lean on rebirths: sessions are short, and the audience is young and drawn to visible multipliers. Rebirth gives a cheap "new start, bigger numbers" moment without new content, and a rebirth count is a public status number. Rebirth and multiplier gamepasses are also easy to sell. This is inference; no DevForum or analytics source confirming the reasons was found.
- Pet Simulator 99 apparently moving to non-destructive rebirths suggests the market is moving away from hard wipes in Roblox.
- For a pirate game, the formula choice sets the feel. A square root (doubling needs about 4×) gives frequent satisfying resets. A cube root or 1/7 power gives rare, large resets.

### Gaps
- No data found on how often real players rebirth (session telemetry). Only community heuristics.
- NGU Idle rebirth details (timed rebirths, kept stats) were not retrieved.
- Anime Defenders and Arm Wrestle Simulator rebirth numbers were not found.

## 4. Walls and gates; offline/AFK progress and caps

### Takeaway
A wall is the point where exponential costs outrun linear income. Good games give a tool to break it: a multiplier milestone, a prestige, or a new unit/tier. Offline caps range from 2 h (Egg, Inc., 2017) to 12 h (AFK Arena base, extended by VIP).

### Cited Findings
- "Eventually costs outpace production and the wait for the next generator becomes prohibitively long." Multipliers (e.g. ×2 at 25/50 owned) push production back above costs, and prestige lets the player "get further along the cost curve before falling behind" — [Pecorella Part I, 2016-10-13](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)
- Milestone multipliers cause purchase bursts at 300/400/500 generators — [Pecorella Part III, 2017-02-01](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii)
- **AFK Arena:** AFK rewards build up to a maximum of 12 hours, then stop until collected. VIP levels can extend the cap — [AppGamer, AFK Rewards (undated)](https://www.appgamer.com/afk-arena/strategy-guide/afk-rewards)
- **Egg, Inc.:** offline capped at 2 hours (as of 2017) — [Pecorella Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii)
- **AFK Arena developers:** "AFK Arena firstly is a casual game and our goal is to have the rewards balanced accordingly" — [AFK Arena Wiki, Developer Feedback 28/10/2019](https://afk-arena.fandom.com/wiki/Developer_Feedback_%E2%80%93_28/10/2019)
- An idle developer's advice: make the first reset faster than feels right, because "your prestige loop IS your retention loop" — search snippet from itch.io/dev discussion, [itch.io forum post (undated)](https://itch.io/post/16261154) **[snippet, single-source]**

### Inferences
- "Wall as goal" works when the player can see the breaker ahead of time: the next ×2 milestone, a boss whose reward is a new crew slot, or a prestige button that shows the expected payout. A wave-20 boss wall reads as a goal if the defeat screen names the stat or upgrade that would beat it and that upgrade is reachable within one AFK cycle.
- An 8–12 h offline cap fits a twice-daily check-in. A 2 h cap pushes frequent check-ins and feels punishing to casual players. A 48 h cap was not found in any source (see Gaps).

### Gaps
- No source found for 48 h offline caps or for the specific "wave 20 wall" pattern; both remain design ideas, not documented practice.
- No specific GDC talk on wall design was retrieved beyond Pecorella's GDC Europe 2016 "Quest for Progress" slides — [SlideShare](https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507) (not fetched).

## 5. Level-up moments, unlocks, and when "number goes up" goes flat

### Takeaway
Little sourced material was found on level-up feedback specifically. What was found: numbers go flat when the newest generator dominates and choices disappear, and when per-prestige gains get too small to notice.

### Cited Findings
- On a log scale the newest generator dominates, removing meaningful choices. Fix: vary multipliers per generator so priorities shift — [Pecorella Part I, 2016-10-13](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)
- Prestige's purpose is a "ladder climbing" feeling and reining growth back into manageable numbers. Designers should find where the fun is (new features, achievements, optimizing the loop) — [Pecorella Part III, 2017-02-01](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii)
- A player complaint: "Adding only 0.05 to the production bonus makes very little difference, especially when the amount of money needed for your next prestige doesn't reset" — [itch.io forum post (undated)](https://itch.io/post/4809204) **[snippet]**
- Cookie Run Awakening "permanently upgrades its Skill", a level-type event that changes behavior, not just stats — [Cookie Run Wiki](https://cookierun.wiki/w/Awakening)
- Each Blox Fruits level gives 3 stat points to allocate (a choice per level) — [Blox Fruits Wiki](https://blox-fruits.fandom.com/wiki/Levels)

### Inferences
- Level-ups that change something visible or behavioral (a new skill, a new slot, a stat choice) feel stronger than +x% stat steps. Tie the big unlocks to tier breaks (ascension/awakening) and use small levels for steady numbers.

### Gaps
- No Game Developer, GDC or DevForum source on level-up "juice" (VFX, sound, pacing) was retrieved. This needs a follow-up search.

## 6. Player complaints: grind walls, resets that feel bad, pay-to-skip

### Takeaway
The documented complaints are: resets that wipe things players feel they already earned, prestige payouts too small to notice, forced or timed resets, and slow hero leveling in gacha auto-battlers (a single anecdote). No solid source on pay-to-skip sentiment was retrieved.

### Cited Findings
- "the prestige production boost value shouldn't reset when you spend money. It has still been earned and used after all" — [itch.io forum post (undated)](https://itch.io/post/4801243) **[snippet]**
- Players disliked a forced prestige timer, and the developer promised a manual reset — [itch.io forum posts (undated)](https://itch.io/post/2372267) **[snippet]**
- "I think offline time is a savefile layer thing, so only hard reset should reset it" — [itch.io (undated)](https://itch.io/post/16260934) **[snippet]**
- Prestige currency gain can outpace ways to spend it, trapping players in a loop — [itch.io (undated)](https://itch.io/post/15415088) **[snippet]**
- A developer view: reset layers replace "really fun and unique gameplay with more generic 'buy upgrade, wait til you can afford the next' gameplay" — [PlinkIdle devlog (undated)](https://black-heart-games-studio.itch.io/plinkidle/devlog/949621/plinkidle-game-design-discussion) **[snippet]**
- AFK Arena: "already need a week to level up a single hero" after two weeks of play — [App Store (undated)](https://apps.apple.com/us/app/afk-arena/id1375425432) **[single anecdote]**

### Inferences
- The most common fix pattern: keep collections (pets, heroes, cosmetics) through resets and wipe only the run currency (PS99 kept pets even in the old system, and its newer rebirths reportedly wipe nothing).

### Gaps
- No Reddit threads were retrieved directly (search returned itch.io instead). Pay-to-skip sentiment (rebirth gamepasses, VIP AFK extensions) is unsourced.

---

## Design options for a pirate idle/auto-battler (captain, crew, weapons)

These are recommendations built from the findings above, not sourced facts.

**Option A: "AFK Arena split" (captain = account, crew = heroes, weapons = gear)**
- Captain level is the account level. It drives unlocks (crew slots, islands, features) and is leveled from all XP earned.
- Crew level uses a polynomial curve (e.g. next-level cost ≈ a·L^2.0–2.3 + b, like Blox Fruits) and is capped by crew rank (e.g. 20/40/60/80/100). Rank-ups use duplicate or shard currency, like AFK Arena tiers.
- Once 5 crew hit cap, a "Ship's Bell" crystal syncs new crew to that level (the AFK Arena Resonating Crystal pattern) so swapping crew never means re-grinding.
- Weapons use simple exponential upgrade cost (×1.07–1.15 per level), with ×2 milestones every 25 levels to make visible jumps.

**Option B: "Melvor tracks" (a separate exponential curve per role)**
- Captain, each crew role (gunner, cook, navigator) and each weapon class have their own RuneScape-style curve (doubling about every 7 levels, cap 99). Good for long-tail players; risk of slow mid-game hero levels (the AFK Arena complaint).

**Option C: layered rebirth ("Voyages")**
- Inner loop, "New Voyage" (rebirth): resets gold, island progress and weapon upgrade levels. Keeps crew, captain level and collections. Pays "Infamy" by p ≈ √(max gold this run / K) (Realm Grinder style: doubling needs about 4×). Target the first rebirth at about 20–40 min of play and later ones at 1–3 h.
- Outer loop, "Legend" (transcend): after about 3–5 voyages (the Clicker Heroes heuristic), trade Infamy for "Legend marks" that level permanent captain traits.
- Never reset collections, the offline timer or anything bought. Show expected Infamy on the button.

**Walls and offline**
- A boss every 10 waves. The defeat screen names the cheapest breaker (crew rank, weapon milestone or rebirth) and estimates how many hours of AFK it takes.
- Offline cap of 12 h, matching AFK Arena (with optional extension). Avoid a 2 h cap.

**Level-up moments**
- Small levels give numbers. Rank, awakening and milestone levels give a new skill, a new visible weapon model or a crew slot. Rebirth count and captain level are visible status numbers in Roblox-style social spaces.
