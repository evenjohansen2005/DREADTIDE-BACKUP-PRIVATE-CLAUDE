# Roll ceremonies and the first minute (brief 009, reader, 2026-12-14)

Looked at: Roblox's paid-random-items page and Community Standards (fetched today), Roblox onboarding and monetization docs (curl the .md versions), Hearthstone pack rules, fan guides (Sol's RNG, Grow a Garden, Anime Defenders), a reveal-staging essay, the UK government loot-box player study. **[Roblox]** official, **[src]** third party, **(mine)** my conclusion. No source gives millisecond timings; every ms below is mine, to be tested.

## 1. What good ceremonies share
- **Rarity first, identity second.** Colour arrives before the item; the gap "it's gold, but what?" is stretched. Whole reveal under about 3 s. [src: hostedgg]
- **One colour grammar.** Hearthstone glows none / blue / purple / orange. Gacha stars blue / purple / gold; in Wuthering Waves the colour never changes mid-pull. CookieRun: more shooting stars = higher tier. [src]
- **Tells that climb.** Some games hold a purple flash half a beat before it turns gold. The result is decided before the animation. [src: hostedgg]
- **Skip by threshold, the player's choice.** Sol's RNG "Cutscene Skip Rarity"; veterans set it near 1 in 99,998. Quick Roll (100 Robux pass) drops the opening animation. [src]
- **Visible pity.** Sol's RNG: every 10th roll has double luck and the button says "x2 Luck Ready". Hearthstone: Epic within 10 packs, Legendary within 40, one Legendary in the first 10. [src] 86.9% of surveyed Chinese loot-box buyers approved of pity timers. [src: survey paper via search summary, not opened]
- **Duplicates become something.** Hearthstone: no duplicate Legendary until you own the set; a worse duplicate can be rerolled free; extras become dust. [src]
- **Second luck.** Golden Hearthstone cards are a separate roll on top of rarity. Sol's RNG "Breakthrough": a biome aura rolled outside its biome. [src]
- **Witnesses.** Sol's RNG announces high rolls to the server, and to every server above 1 in 99,999,998. A rare roll is a clip sized for TikTok. [src]

## 2. The roll-for-an-aura genre
Sol's RNG (Dec 2023) made it: one button, no skill, a prize ladder down to 1 in billions, auto-roll while AFK, biomes that change odds, potions and crafted gear for luck. [src: rowatcher] Why players left, from the record: mass false bans (May 2024), a developer editing drop tables unreviewed, an aura released early then taken back for potions, a crafting cost that shut out newcomers. Players' own words: "rolling until you land on a name tag", "afk and do nothing". [src] **(mine)** The killers: taking items back, nothing to DO with a roll, luck inflation that cheapens old rarities. Our answer: the item goes on the hero and fights.

## 3. Beat table for a great ceremony (mine; test it)
| ms | Beat | Picture | Sound |
|---|---|---|---|
| 0-80 | Press answered | button squashes, fruit jolts | click |
| 80-450 | Wind-up | fruit lifts, shakes, light gathers | low hum rising |
| 450-900 | First tell | light in the floor (common) colour | first note |
| 900-1900 | Climb, only up to the true rarity | per tier: colour step + bigger ring, ~250 ms | pitch up a step per tier |
| 1900-2400 | Hold (Epic+ only) | screen dims, fruit pulses | silence |
| 2400-2550 | Burst | 2-3 planned white frames, shake | rarity stinger |
| 2550-3500 | Identity | item, name, rarity word, "1 in 4,000" | sting tail |
| 3500-4500 | Second luck | a shine sweeps; may become a finish | chime if it lands |
| 4500-6000 | Top tiers only | serial ticks to "#312", server banner | fanfare |
| after | Use it | item flies onto the hero; ROLL under the thumb | |

A common ends near 900 ms. A tap jumps to Identity; second luck and serials still show.

## 4. Ten rules (mine)
1. Rarity colour first, identity second, a hold between, for Epic and up only.
2. The climb only goes up and stops at the truth.
3. Size of show = rarity: common under 1 s, top tier 5-6 s.
4. One colour, sound and ring shape per rarity, identical to fishing and every page.
5. Skip is a free setting by rarity plus tap-to-skip; never sold.
6. Pity on screen as a filling bar, and a bonus roll the player sees coming.
7. A duplicate is never nothing: shards toward choosing an item, or fuel for its finish.
8. Second luck is a separate small roll with its own printed odds; the rarest finishes get the serial.
9. Multi-roll: one wind-up coloured by the BEST result, then cards rarest first; the best gets its full beat.
10. The result is used at once: on the hero, in the next fight, seen in the Hall.

## 5. Five traps
1. A tell that lies (gold flash, then common): kills the cue, reads as rigged.
2. Taking anything back after it was rolled.
3. Luck inflation until the old top tier is common.
4. Tier-only odds when items inside differ; UK players said that was not enough. [src: UK study]
5. A roll result with no use.

## 6. Roblox policy on paid randomness (page last updated 2026-12-14) [Roblox]
- Covers anything random bought with Robux OR with Robux-bought currency. **"Re-roll tokens" are named.** Luck boosts and **pity systems** are "probability modifier items".
- Before purchase: "all possible outcomes and the actual numerical odds", as percentages summing to exactly 100% (rounding allowed with a disclaimer).
- A long list may sit behind a button labelled "Info" or "Details"; "a standalone symbol like the (i) icon without a descriptive word is not sufficient".
- One-time outcomes: remaining odds must update for that player.
- Luck boosts: effect stated numerically before purchase; shown odds update live while active.
- `PolicyService:GetPolicyInfoForPlayerAsync()`: if `ArePaidRandomItemsRestricted`, the player may not use paid random generators. Give a free earnable path, a disclosed fixed order, direct purchase priced at expected value, or hide/block it. If `IsPaidItemTradingAllowed` is false, no trading of results. No countries named (earlier research: AU, BE, NL, UK under 18, BR; the list changes).
- Community Standards: "All possible outcomes for a paid random item must provide some benefit to the user."
- Free random rewards need no odds shown. Rewarded-ad rewards must not be random (2026-12-13-roblox-monetization.md 5.1).

## 7. The first minute
Found: Roblox wants players at "the fun" within about 5 minutes, low early level thresholds, free starter items, and a designed "moment of joy" ending onboarding. A starter pack is an offer seen "within the first few minutes", but not on the first-ever loading screen. [Roblox] Grow a Garden: about 20 coins, buy two carrot seeds, plant, harvest, sell; profit within a minute or two. Sol's RNG: a big Roll button on spawn, a quest (roll, equip, roll 10 times). Anime Defenders: a free starter unit and about 500 gems. [src] Not found: a second-by-second record of any top game, or when their first paid prompt appears. **(mine)** Those games teach by moving your avatar; a UI-only game has no body, so every second must be a tap that changes the picture.

**Script (mine):**
- 0 s: storm at sea, already moving; one glowing thing to tap.
- 2 s: tap: lightning, the wreck; the hero lands, facing us.
- 6 s: a fruit washes up, shaking. Tap: first ROLL, full ceremony, guaranteed Rare or better, plus a finish.
- 14 s: the power goes onto the hero, visibly.
- 18 s: first enemy; one tap fires the power; crit, big number; won.
- 28 s: loot bursts; Beli fly to a counter that jumps far past "1".
- 38 s: a bar already 2 of 10 toward a free roll; the second roll, short ceremony.
- 50 s: the idle fight runs by itself.
- 60 s: one more page lights up. No paid offer yet; the starter pack comes after the second fight or next visit.

## Links
- https://create.roblox.com/docs/production/monetization/paid-random-items
- https://about.roblox.com/community-standards
- https://create.roblox.com/docs/production/game-design/onboarding
- https://create.roblox.com/docs/production/analytics/retention
- https://create.roblox.com/docs/production/game-design/monetization-foundations
- https://create.roblox.com/docs/production/game-design/contextual-purchases
- https://hostedgg.com/blog/gacha-pull-reveal-color-culture
- https://hearthstone.wiki.gg/wiki/Card_pack
- https://samurai-gamers.com/wuthering-waves/wuwa-wish-rarity-indicator-guide/
- https://roonby.com/2026/04/02/all-cookierun-ovensmash-gacha-animations-explained/amp/
- https://rowatcher.com/news/sol-s-rng-and-the-luck-based-game-craze-why-players-keep-rolling
- https://allthings.how/sol-s-rng-on-roblox-how-to-play-full-guide/
- https://rblxguide.com/games/sols-rng/updates/how-luck-works
- https://rblxguide.com/games/sols-rng/updates/beginners-guide
- https://sol-rng.fandom.com/f/p/4400000000000091017
- https://link.springer.com/article/10.1007/s10899-022-10148-0
- https://www.gov.uk/government/publications/understanding-player-experiences-of-loot-box-protections/understanding-player-experiences-of-loot-box-protections-report
- https://allthings.how/how-to-play-grow-a-garden-beginners/
- https://bloxmeta.gg/games/anime-defenders/guides/beginners-guide
