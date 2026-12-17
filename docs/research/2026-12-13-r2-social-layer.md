# Round 2: the best social layer for a game that stays UI-only

Written 2026-12-13 by a research helper. Question from the owner: "really figure this out".

HOW THIS WAS DONE: 33 tool calls (17 web searches, 14 page reads, plus setup). Generic search terms only.
HOW FAR TO TRUST IT: every page was read through a summarising tool, so quotes should be checked at the link before
money is spent on them. Each claim is tagged:
- [READ] = I opened the page today. [SEARCH] = I only saw the search engine's summary of the page (weaker).
- [MEMORY] = from my own knowledge of the Roblox API, not re-checked today.
- FACT = documented by Roblox or measured by the source. OPINION = a developer or analyst says so. INFERENCE = mine.
- "weak" = blog, guide site or fan wiki.
To repeat: open the links in the order given per section.

## Summary (one paragraph)

Roblox counts co-play only when a player DELIBERATELY ends up with a friend: by joining them, accepting an invite or
using a private or reserved server. Being matched into the same server does not count. It is a second-tier
recommendation signal, measured as "unique days played with friends" per player, and only for players who arrived from
the Recommended row. So the features that move the number are the ones that cause a JOIN: an invite button with a
reward that pays when the friend actually arrives, a friends panel, free private servers, and a friend-in-server boost
that gives a reason to do it again tomorrow. No published number was found for how much any of these raise co-play.
For presence without avatars, the mobile idle genre has already solved the problem: its social systems (guild raids,
arenas against other players' saved teams, inspect-and-compare cards, leaderboards with leagues) are all menus, and its
guild raids run with no input at all. Roblox's 2026 chat rules make a one-way system feed ("X rolled a Secret") the
safest social surface there is: developer-written announcements need no filter and work for players who cannot chat,
while anything that lets players converse must go through Roblox's own chat. Trading and guilds are the expensive,
risky end; a friend boost, an invite reward and a richer feed are days of work. Nothing was found that proves any of
this lifts a UI-only game specifically; that part is inference.

## 1. How Roblox defines and measures co-play, and what raises it

### The definition
- FACT [READ]. Current docs: "Intentional co-play days per user: The average number of unique days that users come back
  to play your game with friends", counting co-play "through join, invites, or private servers". Tier: "Important"
  (the second tier, with qualified play sessions, spend days and Robux spent). Top tier is play-through rate, first-play
  bounce, play days and playtime. Every signal "is based on users who organically joined from the Recommended for You
  sort on Home". https://create.roblox.com/docs/discovery (page undated, read 2026-12-13)
- FACT [READ]. Original announcement: "Frequency of users intentionally playing with friends over the last 7 days
  (through join, invite, or private server rather than through a matchmaking)". Why it was added: it "detects users
  manually joining experiences with friends via invites, sessions, or private servers and strongly indicates user
  interest". Roblox's test result: "users with higher frequency of play, spend, and interaction with friends have a
  higher likelihood of long-term retention". The dashboard has a "7 day intentional co-play days per user" chart.
  https://devforum.roblox.com/t/boost-your-discovery-with-the-improved-recommended-for-you-algorithm-and-analytics-for-creators/3587441
  (Roblox staff, 2025-03-31)
- FACT [READ]. Update in the same thread: "Play sessions in reserved servers are now counted as intentional co-play."
  (Roblox staff, 2025-12-11). Before that, a developer bug report said players who pressed Play and were then
  teleported to a friend's reserved server were tagged as unintentional.
  https://devforum.roblox.com/t/reserved-servers-friend-joining-behavior/3631617 [SEARCH] (2025, exact date not checked)
- The docs and the announcement differ on the window (the doc says "unique days", the post says "last 7 days"). No page
  reconciles them. Treat it as a count of days.
- NOT FOUND: whether two friends who happen to land in the same public server count; whether friending someone inside
  the game counts; whether a teleport to a friend's public server from inside the game counts. The wording
  ("manually joining", "rather than through a matchmaking") suggests none of those count. INFERENCE.

### What this means for a friend boost (INFERENCE)
A "+X% while a friend is in your server" boost does not create a co-play day by itself. It creates one only if it makes
a player join a friend, send an invite that is accepted, or open a private server. The boost is the reason; the join is
what is measured. So the boost must be shown next to a button that produces a join.

### The tools Roblox gives, and its rules
- Invite prompt. FACT [READ]. `SocialService:CanSendGameInviteAsync()` then `SocialService:PromptGameInvite()`, with
  `ExperienceInviteOptions`: `PromptMessage`, `InviteUser` (one named friend), `InviteMessageId` (custom notification
  text), `LaunchData` (up to 200 characters, read by `Player:GetJoinData()` when the friend arrives). Roblox says the
  prompts "encourage players to invite their friends and increase co-experience gameplay". The page forbids nothing
  about rewards and points to the reward system below.
  https://create.roblox.com/docs/production/promotion/invite-prompts (undated, read 2026-12-13)
- Friend Invite Reward System (referrals). FACT [READ]. Roblox's own system for rewarding invites: "The Friend Referral
  System enables existing players to directly invite their friends on and off Roblox to play together". Rewards may be
  badges, in-game currency or perks, for "inviters and/or invitees".
  https://devforum.roblox.com/t/announcing-the-new-friend-referral-system-for-your-experiences/3623795 (Roblox staff, 2025-04-23)
- How it works. FACT [READ]. `GetJoinData().ReferredByPlayerId` "automatically populates for all types of invitations".
  Roblox's advice: one-time rewards, record each invitee so each pays once, a cooldown per inviter, watch for abuse.
  A reward banner (icon, reward name, dates, optional limit such as 3 per inviter) is set up in Creator Hub under
  Engagement > Referral Rewards and appears at the top of the invite window. The game must have been live one day.
  Invites are not limited to Roblox friends and links do not expire.
  https://create.roblox.com/docs/production/promotion/referral-system (undated, read 2026-12-13)
- SO: rewarding invites is ALLOWED and has an official tool. What Roblox recommends is rewarding the friend's ARRIVAL,
  once per invitee, not the act of pressing "send". No page was found that forbids rewarding invites. A separate rule
  set for notifications forbids dark patterns (below).
- Developer worries in that thread [READ] (OPINION, 2025-04-23): an invited friend can land in a different public
  server, so the inviter gets neither the friend nor the reward; `ReferredByPlayerId` was 0 for joins into reserved
  servers (bug report); "invite friends for free Robux" style offers look like scams.
- Experience notifications. FACT [READ]. Only for opted-in users aged 13+; "each user can receive one notification per
  day from a given experience"; the game needs 100 visits; text is 99 characters at most; must be personal ("in-game
  activity that's specifically relevant to the user"), not advertising; no "dark patterns", no false time pressure;
  a game must not require notifications to progress. Roblox's own example: "{friend} beat your high score by {points}
  points! Time to level up?" https://create.roblox.com/docs/production/promotion/experience-notifications (undated, read 2026-12-13)
- Private servers. FACT [SEARCH]. Roblox's announcement of free private servers said free servers "can drive increased
  engagement by encouraging players to play with their friends". https://devforum.roblox.com/t/free-vip-servers-now-available/627782
  (Roblox staff, 2020, exact date not checked). From 2026-09-24 Roblox Plus includes one free paid private server per
  game; games that already offer free servers are unaffected.
  https://devforum.roblox.com/t/changes-to-roblox-plus-private-server-limits/4739922 [SEARCH] (2026-09).
  A "Play Together" sort lists games "designed to be played with friends" that offer free private servers [SEARCH],
  https://create.roblox.com/docs/education/support/private-servers-for-classroom-use (undated; a side remark, weak).
- Party. FACT [SEARCH]. Roblox's platform-level group feature launched December 2024.
  https://devforum.roblox.com/t/party-is-here-unlock-a-new-level-of-engagement/3282068 . Whether party joins count as
  intentional co-play: not found (likely, since the party joins together; INFERENCE).

### Numbers on the effect
- FACT [READ]. Sessions with friends are "typically 1.9 times longer than solo sessions" (Roblox, Q2 2024 data, quoted
  2025-04-23 in the referral announcement above). This is platform-wide and is a correlation: players who bring friends
  differ from those who do not.
- NOT FOUND: any before-and-after figure for a friend boost, an invite reward or free private servers.
- For scale only: Duolingo's referral programme (a free premium month) raised new users by 3% (former product chief,
  2023-02-28, https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth) [READ]. Not Roblox.

### Games that use a friend boost
- PETS GO: an upgrade gives extra luck when friends are on the same server, stacking per friend.
  https://progameguides.com/roblox/roblox-pets-go-private-server-links [SEARCH] (weak, date not checked)
- Slime RNG: "Friend Boost, stacking Luck per online friend in server, both players gain it; fades when they leave".
  https://allthings.how/how-to-increase-luck-in-slime-rng-on-roblox/ [SEARCH] (weak, date not checked)
- A developer's design from a DevForum help thread: +10% for a friend in the same server, +5% for a friend in the game
  on another server. https://devforum.roblox.com/t/2392990 [SEARCH] (about 2023, not checked)
- The boost is a genre standard in RNG and simulator games. No evidence of its size of effect was found.

## 2. Social features that work with little or no avatar presence

| Feature | Example | How it looks | Evidence it helps |
|---|---|---|---|
| Server feed of rare drops | Sol's RNG | Coloured chat line per rarity tier; above about 1 in 99,999,998 the roll is "global" and the whole server is told; higher tiers add a cutscene and their own music | No measurement found. Guide sites only (weak): https://rblxguide.com/games/sols-rng/updates/auras-list-by-rarity , https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/ [SEARCH] (2026) |
| Cross-server announcement | Roblox's own doc example | "Global Announcements: ... 'A user found a special item!'" sent to every server with MessagingService | FACT that Roblox lists it as the first use case [READ] https://create.roblox.com/docs/cloud-services/cross-server-messaging (undated). No retention data |
| Timed event for everyone | Grow a Garden, Steal a Brainrot "Admin Abuse" | At a set weekend hour, staff trigger rare drops for everyone online | FACT [SEARCH]: on 2025-08-23 the joint event took each game past 20 million players at once and Roblox to about 47.3 million. https://www.tubefilter.com/2025/08/25/roblox-grow-garden-steal-brainrot-admin-war-record/amp/ . Shows appointment events pull crowds; says nothing about retention afterwards |
| Shared goal or boss all chip at | Star Wars: Galaxy of Heroes guild raids (shared health bar); Candy Crush Friends team milestones; Call of Duty Mobile clan milestones | A bar everyone fills; rewards at milestones | FACT [READ]: "More than half of mid-core games in the top 200 grossing utilize co-op tasks"; "Over a third of casual games" do. GameRefinery, 2020-02-06, https://www.gamerefinery.com/keep-players-engaged-with-communal-mechanics/ . Popularity among top earners, not a measured lift |
| Co-op in a UI game with strangers | Legend of Mushroom daily relic boss | Pairs the player with two real players for waves and a boss | Analyst description only [READ], 2024-04-15, https://deconstructoroffun.com/blog/2024/4/15/the-magic-of-legend-of-mushroom |
| Guilds with idle raids | Legend of Mushroom, AFK Journey | Guild raids and guild-versus-guild are "fully idle": sign up, the fight resolves itself. AFK Journey shows every member in the guild hall even when offline | OPINION [READ] (same article); AFK Journey [SEARCH] https://naavik.co/digest/lessons-learned-from-afk-journey/ (date not checked). An old claim that guilds raised daily revenue 600% in one mobile MMO exists [SEARCH] https://www.pocketgamer.biz/gree-adding-guilds-to-your-mobile-mmorpg-can-boost-daily-revenue-by-600 (about 2013, weak, different genre) |
| Guild leaderboards and battles | Pet Simulator 99 clans and clan battles | Clans compete for rewards over an event | Fan wiki [SEARCH] (weak): https://pet-simulator.fandom.com/wiki/Clan_Battles_(Pet_Simulator_99) . Same page records abuse: macros, exploits, clans swapping members mid-battle |
| Inspect and compare | Legend of Mushroom | Tap any player: see their gear, press Compare for stats side by side | OPINION [READ]: it "significantly helps drive a player's ability to show off their hard work"; guild town and inspect panel "provide players an area in the game to peacock the rewards" |
| Gifting | Grow a Garden | No trade window; gifts are the trade. Premium packs can be sent through a Robux gift menu | FACT [SEARCH]: pet gifting was switched off in July 2025 after a duplication exploit. https://www.sportskeeda.com/roblox-news/why-pet-gifting-disabled-grow-garden . Round 1 found gift versions of products in 18 of 20 top earners |
| Stealing from others | Legend of Mushroom garden theft | Rivals steal growing crops unless defended | OPINION [READ]: criticised: "nothing stops your friends from stealing from you either"; progress "requires players to harm folks within their social web" |
| Async duels (arena) | Standard in mobile idle RPGs | Fight another player's saved team; the server resolves it | No measurement found. See section 5 |
| Trading | Pet Simulator 99, Grow a Garden | Trade windows or gifting | No retention figure found. Large off-platform markets and scams exist (section 6) |
| Player auctions, spectating, visiting a profile or base, reactions on a feed | NOT FOUND for UI-only games in this round | | |

INFERENCE: the features with the best fit for a menu game are the ones mobile idle games already run in menus: feed,
inspect card, shared bar, idle raids, arena.

## 3. How RNG and incremental games on Roblox present other players

- Sol's RNG. What a player sees of others: the equipped aura's particles and light around the avatar. "The only way to
  show your superiority over random players on the server is by equipping a rare aura." Servers hold up to 20.
  Guide sites [SEARCH] (weak): https://allthings.how/sol-s-rng-how-to-equip-an-aura-in-roblox/ ,
  https://www.sportskeeda.com/roblox-news/sol-s-rng-guide-features-faqs (dates not checked).
- What happens on the whole server: a chat message whose colour depends on the tier; from "Epic" up the roller gets a
  cutscene; the rarest tiers get a unique global message and their own music (same guide sites as in the table, weak).
- What creates the flex (INFERENCE from the above): three things together. (1) Permanence: the rare thing stays visible
  on you for the whole session, not just at the moment of the roll. (2) Legible odds: everyone knows "1 in 10 million"
  is rarer than "1 in 1,000". (3) Witnesses: the announcement names you in front of people who are doing the same thing.
- Simulators (Pet Simulator 99, Grow a Garden, Steal a Brainrot) add trading or gifting, clans, and timed events run
  by the developers (sources in the table above).
- NOT FOUND: a developer postmortem or RDC talk from an RNG-genre developer explaining these choices. Everything here
  is from guides and wikis.
- Translation to a UI-only game (INFERENCE): the avatar is replaced by a CARD. A strip of the players in the server,
  each showing their best fruit with its rarity frame and odds, always on screen, is the permanent part. The feed is
  the witness part. Tapping a card to inspect is the compare part.

## 4. Leaderboards done well

- FACT [READ]. Duolingo copied its leaderboard from FarmVille 2 on the hypothesis that "the closeness of the
  competitor's engagement would be more important than the closeness of personal relationships". Results: "Overall
  learning time increased by 17%" and "the number of highly engaged learners ... tripled"; retention "improved
  materially and with statistical significance". Players were "automatically opted in" and no extra tasks were added.
  The older leaderboard among "friends and family" "wasn't particularly effective".
  Jorge Mazal, former product chief, 2023-02-28, https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth
  (first-hand account, not a published study; a language app, not a game)
- Design of those leagues [SEARCH] (weak, third-party): a weekly board of about 30 players of similar activity, top
  finishers promoted a tier, reset every week. https://duolingo.deconstructoroffun.com/mechanics/leagues ;
  weekly reset confirmed by https://blog.duolingo.com/duolingo-leagues-leaderboards/ (date not checked)
- Same account, a warning [READ]: a mechanic copied from another game without its reason for working gave a
  "completely neutral" result. Copy the reason, not the feature.
- OPINION [READ]. Legend of Mushroom's leaderboards "have no real catch-up mechanics", "heavily incentivize
  monetization early", and may make revenue spike then collapse (2024-04-15, link above).
- Global all-time boards (INFERENCE): a new player can never reach them, so they motivate only the top few. Weekly
  resets and small brackets give everyone a winnable race.
- A separate free-to-play board (the owner's idea): NOT FOUND. No test or case study of a "never spent" board was
  found. Indirect only: an academic study found that making a game easier cut immediate purchases but raised long-term
  revenue through retention (Ascarza, Netzer, Runge, 2023,
  https://business.columbia.edu/sites/default/files-efs/citation_file_upload/ascarza_netzer_runge_2023-12-04.pdf
  [SEARCH]); it is about difficulty, not leaderboards. INFERENCE: brackets of similar players solve most of the same
  problem, and a "never spent" badge on the normal board is cheaper than a second board. One risk: a visible reward for
  never spending gives players a reason not to make a first purchase. Untested either way.
- Friends board on Roblox: no Roblox-specific evidence found. The Duolingo account says friends boards were weak, but
  on Roblox a friends board doubles as a list of people to join, which is what the co-play signal wants. INFERENCE.

## 5. Mobile idle games that are UI-only and still social

Standard systems (from the Legend of Mushroom breakdown [READ] and GameRefinery's survey [READ], links above):
1. Guild (often called family or alliance): shared level, daily shop, donation.
2. Guild boss or raid with a shared health bar, resolved idle or asynchronously.
3. Guild-versus-guild events on a schedule.
4. Arena: fights against other players' saved teams, with a ladder.
5. Server-based leaderboards with exclusive rewards for the first weeks.
6. Small co-op with strangers (two or three players against a boss).
7. Inspect and compare panels; a hub where members' characters stand, even offline.
8. Light interference (stealing, capturing), which the analyst criticises.
9. Ulala: Idle Adventure: teams of four fight asynchronously and share level progress.

Which are considered the retention drivers:
- OPINION [READ]. GameRefinery: "Communal mechanics, in general, differentiate the top 200 grossing games from the
  others to a high degree"; "guilds are just a platform on which to build other communal features" (2020-02-06).
- OPINION [READ]. Deconstructor of Fun: systems that support "long-term friendship/community building" improve
  retention and recurring revenue; systems that make players hurt their own friends do the opposite (2024-04-15).
- OPINION [SEARCH]. A mobile studio said the pull of guilds is knowing that other like-minded players have invested
  time in the same game (pocketgamer.biz, about 2013, link in the table).
- NOT FOUND: a retention figure with and without a guild for an idle game. The industry belief is strong; the public
  numbers are missing.
- Caution (INFERENCE): mobile idle guilds persist for months among adults with push notifications. Roblox sessions are
  about seven minutes (Round 1), the audience is younger, many cannot chat (section 6), and personal notifications are
  one a day for 13+ only. A guild needs a population to fill it; an empty guild list is worse than none.

## 6. Risks

### Chat and text (this decides what a feed may be)
- FACT [READ]. "Chat is any feature that lets players hold a back-and-forth conversation in under 60 seconds", and
  "chat must go through TextChatService". "If players can converse in your game outside TextChatService, Roblox might
  take your game down." https://create.roblox.com/docs/chat/guidelines (undated, read 2026-12-13)
- FACT [READ]. Developer-set text ("one-way text written and controlled by a game's developers", such as status
  updates and one-way announcements) needs no filtering if players cannot edit it. Same page.
  INFERENCE: a system feed line such as "[name] rolled [fruit] (1 in 2,000,000)" built from a fixed template is
  developer-set text. The page does not name this exact case.
- FACT [READ]. Player-written text that others see (names for crews or pets, signs) is allowed with text filtering and
  a limit of at least one minute between submissions per player; comments may not have replies. Same page.
- FACT [READ]. Filtering: text you do not control must go through `TextService:FilterStringAsync`, then
  `GetNonChatStringForBroadcastAsync` (shown to all) or `GetNonChatStringForUserAsync` (shown to one user, depends on
  age). If a game does not filter, "the system removes the game until you add filtering".
  https://create.roblox.com/docs/ui/text-filtering (undated, read 2026-12-13)
- FACT [READ]. Preset phrases ("Quick Words"): players pick from a fixed list; "up to four custom categories, with
  three to twelve phrases in each"; written in English, translated and reviewed by Roblox; every preset-phrase system
  must move to Quick Words by May 2027. Chat guidelines page above. An earlier staff post set interim rules: presets
  labelled and visually distinct from chat, filtered, a 10-second rate limit, at most 12 per game, deadline 2026-04-26.
  https://devforum.roblox.com/t/march-26-2026-an-update-on-our-age-check-to-chat-fast-follow-roadmap/4539685 (2026-03-26)
- Reactions on a feed (INFERENCE): a single tap from a small fixed set of icons, rate-limited, is not text and is not
  a conversation, so it is probably fine; a stream of preset phrases back and forth starts to look like chat and
  should use Quick Words. Not confirmed by any page.

### Who can chat at all in 2026
- FACT [SEARCH]. Since January 2026 every user worldwide needs an age check to use chat. Six age groups (under 9, 9-12,
  13-15, 16-17, 18-20, 21+); chat only within one's own and adjacent groups; off by default under 9 unless a parent
  consents; stricter filtering under 13. https://about.roblox.com/newsroom/2026/01/roblox-age-checks-required-to-chat
  (2026-01-07); https://devforum.roblox.com/t/age-check-requirement-to-chat-now-live-globally/4226101 (2026-01)
- FACT [READ]. "Trusted Connections" may chat across groups for 13+; an under-13 version with parental permission was
  planned for April 2026 (staff post of 2026-03-26 above). Whether it shipped: not found.
- NOT FOUND: what share of players can chat.
- MEANING (INFERENCE): a social layer that depends on typing reaches only part of the audience and splits a server
  into groups that cannot see each other's messages. A system feed, cards, boosts, shared bars and fixed reactions
  reach everyone. For a UI-only game this is an advantage: its natural social surface is the one with no restrictions.

### Trading and gifting
- FACT [READ]. `PolicyService:GetPolicyInfoForPlayerAsync()` returns `IsPaidItemTradingAllowed` and
  `ArePaidRandomItemsRestricted`. For ineligible users, creators "must not allow them to access the ability to trade
  the resulting outcome of a paid random item or other paid items". Countries are not named on the page.
  https://create.roblox.com/docs/production/monetization/virtual-items (undated, read 2026-12-13)
  MEANING: if rerolls can be bought with Robux, the fruits they produce are "outcomes of a paid random item", and a
  trading system must block trading for flagged players.
- FACT [SEARCH]. Duplication exploits happen to large teams: Grow a Garden disabled pet gifting in July 2025 for this.
- Scams (INFERENCE plus search results): trading games attract off-platform markets (the searches returned real-money
  sellers and "trading values" servers for Pet Simulator 99). A solo developer cannot police that.
- Robux transfers between players exist since 2026-04-30 for Roblox Plus subscribers, with parental approval for
  younger users. https://devforum.roblox.com/t/introducing-roblox-plus/4567894 [SEARCH]. Not needed for this game.
- NOT FOUND: the text of Roblox's Community Standards on in-game trading scams; the October 2026 thread "Clarifying
  Requirements for Paid Random Items" (title seen only); a September 2026 thread on "community gifting" (title only).

### Invites and notifications
- Invite rewards attract farming with second accounts; Roblox's own advice is one reward per invitee, a cooldown and
  monitoring (referral doc above). Notifications may not use false urgency or be generic advertising (doc above).

## 7. Cost for one developer

All estimates are INFERENCE from the API surface ([MEMORY] where an API is named and not cited above). "Days" means
focused days for someone who already has the game's server and data code.

| Feature | Cost | Why |
|---|---|---|
| Friend-in-server boost | under 1 day | `Player:IsFriendsWithAsync` for each pair on join and leave [MEMORY]; one multiplier; one UI chip |
| Invite button with reward on arrival | 1 to 2 days | Roblox's prompt, `ReferredByPlayerId`, a once-per-invitee record in the data store, banner set up in Creator Hub |
| Friends panel ("3 friends are playing: join") | 1 to 2 days | Online friends list and a join or invite action [MEMORY]. Check that a join made from inside the game is counted as intentional; not confirmed |
| Free private servers | minutes | A setting. Costs nothing unless private servers were going to be sold |
| Server feed, richer (odds, rarity frames, tap to inspect) | 1 to 3 days | The announcement already exists |
| Cross-server announcement of the very rarest rolls | under 1 day | MessagingService publish and subscribe; delivery is best effort and rate-limited [MEMORY], so reserve it for Secret-tier events |
| Player strip and inspect card | 2 to 4 days | Replicate a small summary per player; one card layout |
| Gift a product to a player in the server | 1 to 2 days | Developer product plus a recipient picker; no trading rules involved because nothing changes hands between players |
| Server shared goal or boss | 3 to 5 days | One server-side bar, contributions from existing actions, reward tiers, a schedule |
| Weekly global leaderboard | 1 to 2 days | Ordered data store keyed by week [MEMORY] |
| Leagues in brackets with promotion | 1 to 2 weeks | Assigning players to cohorts across servers, weekly rollover, rewards, edge cases |
| Async duels against saved builds | 1 to 2 weeks | Needs a saved snapshot of each player's build and a matchmaking list; the game already resolves fights on the server, which is the hard half |
| Guilds with shared progress | 3 to 6 weeks, then upkeep | Cross-server membership, names that need filtering and rate limits, roles, kick and leave, abuse (member swapping), empty-guild problem |
| Trading | 4 weeks or more, then permanent upkeep | Two-sided confirmation, duplication safety, the policy flag, a value economy, scams, support requests |
| Free-text feed or custom chat | do not build | Must be Roblox's own chat; a custom one risks a takedown |

## Feature table

| Feature | What it gives | Cost | Example | Evidence strength |
|---|---|---|---|---|
| Invite button + reward when the friend arrives | Co-play signal (direct), new players | Low | Roblox Friend Invite Reward System | Medium: official tool aimed at this signal; no effect size |
| Friend-in-server boost | Co-play signal (indirect: the reason to join again tomorrow), retention | Very low | PETS GO, Slime RNG | Low to medium: genre standard, no measurement |
| Friends panel with join | Co-play signal (direct if it counts) | Low | Not found as a documented case | Low: inference |
| Free private servers | Co-play signal (counted by definition) | None | Roblox "Play Together" sort | Medium: Roblox says so; no number |
| Server feed with odds and spectacle | Immersion, flex, desire to roll | Low | Sol's RNG | Low to medium: the genre's defining feature; guides only |
| Cross-server announcement | Immersion ("the game is alive"), flex | Very low | Roblox doc example | Low |
| Player strip + inspect and compare card | Flex, immersion, reason to chase | Low to medium | Legend of Mushroom | Low to medium: analyst opinion |
| Timed server event / shared boss | Retention (appointment), immersion, a reason to bring friends | Medium | Grow a Garden events; mobile guild raids | Medium for crowd-pulling, low for retention |
| Weekly leagues in small brackets | Retention, time played | Medium to high | Duolingo, FarmVille 2 | Medium: one first-hand account with numbers, outside games |
| Friends leaderboard | Co-play prompt, mild retention | Low | Duolingo's old board (weak there) | Low |
| Free-to-play board | Fairness feeling | Low | None found | None found |
| Gift a product | Money, a social gesture | Low | 18 of 20 top earners (Round 1) | Medium for money |
| Async duels | Retention, gives the build a purpose, makes inspect matter | Medium to high | Mobile idle arenas | Low to medium: universal in the genre, no number |
| Guilds | Retention and spending in mobile idle | High | Legend of Mushroom, Pet Simulator 99 clans | Medium on mobile, low for a small Roblox game |
| Trading | Retention and an economy | Very high | Pet Simulator 99 | Low here, with real risk |

## Ranked recommendation: the five to build first

1. THE JOIN LOOP: friend-in-server boost, an invite button that pays both players once when the friend arrives, a
   friends panel, and free private servers. This is the only group that feeds the measured signal, and it costs about
   a week in total. Show the boost as a slot waiting to be filled ("Crewmate aboard: +0%. Invite one: +15%") next to
   the invite button. Pay the reward on arrival, once per friend, per Roblox's own guidance. Confidence: high that it
   targets the right signal; unknown how large the effect is.
2. THE SERVER MADE VISIBLE ON EVERY PAGE: a permanent strip of the other players as cards (best fruit, rarity frame,
   odds), the rare-roll feed upgraded with odds and a full-screen moment for everyone on Secret, a cross-server line
   for the very rarest, tap a card to inspect and compare, one-tap fixed reactions. This is the Sol's RNG island
   rebuilt as interface, and it is exactly the kind of text Roblox does not restrict. Confidence: medium. It fits the
   owner's "feel like a movie" bar and Round 1's finding that the roll is where the excitement is.
3. A SERVER BOSS ON A CLOCK: a sea monster with one health bar for the whole server, appearing at fixed times,
   everyone's fights chip at it, rewards by milestone, larger with more participants. It gives a reason to be in a
   full server and to call a friend in ("boss in 4 minutes"). Confidence: medium that timed events pull people in,
   low on lasting retention.
4. WEEKLY LEAGUES instead of one global board: brackets of about 30 players of similar progress, automatic entry,
   promotion and relegation, weekly reset; keep the global board as a hall of fame and add a friends tab with a join
   button. Mark never-spent players with a badge rather than building a second board, until there is evidence.
   Confidence: medium (the one hard number in this report, +17% time, comes from here, but from a language app).
5. ASYNC DUELS (an arena against other players' saved crews): the game's server-side fight code already exists, the
   genre treats it as standard, and it gives the inspect card and the league a purpose. Build it after 1 to 4.
   Confidence: low to medium.

Alongside 1, cheap and for money rather than co-play: let players gift a product to someone in the server.
Not now: guilds (wait until there is a population; then make their raids idle), trading (heavy, policy flag, scams,
duplication), any free-text feed.

One honest limit: co-play is a second-tier signal. First-play bounce and days played rank above it (Round 1). Each of
the five should also be judged on whether it brings a player back tomorrow, not only on the co-play chart.

## Still not found

- Any figure for how much a friend boost, invite reward or free private server raises co-play or retention on Roblox.
- Whether co-play counts when friends meet in a public server by chance, friend each other in the game, or join through
  an in-game teleport; whether party joins count.
- Any UI-only Roblox game that raised its co-play, or any co-play benchmark by genre.
- A developer postmortem or RDC talk from an RNG or incremental developer on social design.
- Retention with and without guilds, arenas or server feeds in idle games (public numbers).
- Any evidence on a separate free-to-play leaderboard.
- The share of Roblox players who can chat after the 2026 age checks.
- Roblox's exact Community Standards text on trading scams; the October 2026 clarification on paid random items; the
  exact MessagingService limits (the page read today did not list them).
- Examples of player auctions, spectating or profile visits in UI-only Roblox games.
- Whether a system feed line containing a player's name is formally "developer-set text" (reasonable, not stated).
