# Round 2: who plays, phones, numbers, loading, AFK, old analytics, new versus old place

Written 13 December 2026 by a helper agent. 35 web tool calls (21 searches, 14 pages opened). No project name, person name or email was put in any query.

HOW TO READ THE SOURCE MARKS
- **[opened]** = the page itself was fetched today and read through a summarising tool. Quotes are as that tool returned them; check the wording at the link before relying on it.
- **[search only]** = the claim appeared in a search-result summary; the page was NOT opened. Weaker.
- **[memory]** = from the agent's general knowledge, not checked today. Weakest. Verify before using.
- "Roblox states" = Roblox docs, newsroom or an official announcement. "Third party" = analytics firms, press. "Developer" = forum posts by ordinary creators (no staff badge seen). "Inference" = my reasoning, not a source.

## Summary

Nothing found supports the picture of the typical player as "about 17, on PC, leaving it running for hours", and one part of it runs against the base rate: every source that gives a device split puts roughly 80% of Roblox play on mobile (phones and tablets lumped together; no public source separates them). No public data exists on who plays idle, incremental, simulator or RNG games specifically; the only way to get it is the game's own Creator Hub dashboard, which does split by computer, phone, tablet, console, age group and country. The age part is plausible (13 to 17 is the largest age-checked group, and a new game is shown first to age-checked 16+ players anyway). AFK-for-hours is fenced in on three sides: Roblox disconnects after 20 idle minutes and offers no setting to change that, the playtime signal is capped at 60 minutes a day, and Roblox publicly said in 2025 that it changed its payouts because "long, passive, or AFK sessions" were taking too large a share. On phones, Roblox games run in landscape by default, so a 16:9 design is the normal case; Roblox's recommended way to switch layout is `UserInputService.PreferredInput`. The 60-second bounce is measured "after joining" (staff, June 2026), and nobody has said the clock waits for loading, so load time should be assumed to count. UI images are still best treated as capped at 1024 x 1024: the January 2026 4K announcement lists 3D texture types only. Old analytics can be exported (CSV button per chart; an Open Cloud API in beta keeps about four years). On new versus old place Roblox says old games can be revived and that the signals do not favour size; nothing official addresses like ratio or relaunching.

---

## 1. Who plays idle / incremental / simulator / RNG games

**Genre-specific data: not found.** No Roblox report, analytics vendor or developer post was found that gives age, device, country, session length or spending for this genre. Roblox files these games under Simulation > "Incremental Simulator" and one list site says the community "mostly calls them AFK games" because rewards accrue "while you sit in the server rather than while you are logged out" (blog, weak; https://www.topincrementalgames.com/lists/best-roblox-idle-games, 2026) [search only].

**Platform-wide age (Roblox states, via a secondary article):** among users who completed an age check, 38% are 13 to 17, 36% under 13, 26% are 18+ (Roblox Q1 2026 shareholder letter as reported by https://zehn-studio26.com/news/roblox-audience-2026-age-breakdown/, 2026) [search only; open the letter itself to confirm].

**Device split, latest found. None of these separates phones from tablets.**
| Claim | Source and date | Does "mobile" include tablets? |
|---|---|---|
| Mobile 80% of sessions, desktop 17%, console 3% | Third party citing Roblox's economic impact report of September 2025 (https://searchengineland.com/guide/roblox-users, 2026). The page's own table labels the base as daily users, not sessions. [search only] | Not said. Almost certainly yes (phones + tablets together). |
| Mobile 78% of sessions among weekly returning users | Third party (https://techpoint.africa/guide/roblox-user-demographics/, 2025) [search only] | Not said. |
| Q3 2025: about 11.5 billion hours on mobile versus about 2.5 billion on PC and console together (about 82% mobile, arithmetic by the search tool) | Press report, 2025 (surfaced by search; exact article not pinned down) [search only] | Described as "phones and tablets". |
| "80% of users access Roblox from mobile devices, but only 24% of players aged 10 to 65 play exclusively on mobile" | Newzoo 2025 report as summarised at https://gamedevreports.substack.com/p/newzoo-roblox-as-a-platform-in-2025 (2025) [search only] | Not said. |
| H1 2026: 4.05 billion hours on PC and console (+15% year on year); 27 million monthly PC/console players; 138.5 minutes a day per PC/console player | Newzoo via https://gamedevreports.substack.com/p/newzoo-and-geeiq-the-roblox-audience (26 October 2026) [opened] | PC and console only; no mobile figure for 2026. |
| Roblox's 10-K filings give total hours only, no device percentages | https://www.sec.gov/Archives/edgar/data/1315098/000131509826000024/rblx-20251231.htm (FY2025) [search only] | n/a |

The Newzoo "24% exclusively on mobile" line matters: many mobile players also use a PC, so "80% mobile" does not mean 80% never touch a computer. And PC/console players who do play, play long (138.5 minutes a day).

**Session length (third party):** median daily playtime per user across Roblox games 22.4 minutes; top quarter 58.7 minutes (GameAnalytics benchmarks hub, https://www.gameanalytics.com/benchmarks-hub, undated) [search only]. Not split by genre or device.

**Spending (third party):** 75% of Roblox players aged 10 to 15 and 80% of those 16+ spent money on games (any game, last six months), against 59% of non-Roblox gamers (Newzoo survey via the 26 October 2026 article above) [opened]. Nothing by genre or device.

**One genre datapoint, weak:** Sonic Speed Simulator's audience is given as 78% male with 49% aged 25 to 29 (GEEIQ via the same article) [opened]. That age figure is implausible for a Roblox game as a whole and probably describes only the slice GEEIQ can measure. Do not build on it.

**What Roblox gives a developer:** the analytics dashboard breaks metrics down by Platform ("Computer, phone, tablet, console, VR"), age group ("<9, 9-12, 13-15, 18+, etc."), OS and top five countries (https://create.roblox.com/docs/production/analytics/analytics-dashboard, ©2026) [opened]. So phone and tablet ARE separated there, just not in anything public.

**Is "older teen on PC who leaves it running" supported?**
- Older teen: plausible, not proven. 13 to 17 is the biggest age-checked band; and round 1 found that a new game is shown only to age-checked 16+ players until it passes the Kids and Select gate, so the first audience is 16+ by construction.
- On PC: not supported. The base rate is about 80% mobile. An AFK-heavy game probably skews more to PC than average (a phone cannot be left in the foreground for hours; inference), but no data confirms by how much.
- Leaves it running for hours: the genre nickname "AFK games" says such players exist; how many, not found.
- Spends some Robux: round 1's figure stands (about 3.8% of players in large games ever pay).

## 2. Phones: orientation, detecting the device, sizes

**Orientation (Roblox states):** "By default, Roblox games run in landscape mode." The default value `LandscapeSensor` is "the default Roblox setting in which the game always appears in landscape mode (no portrait mode)". Five modes exist: LandscapeSensor, Sensor (rotates between landscape and portrait), LandscapeLeft, LandscapeRight, Portrait. The default is set with `StarterGui.ScreenOrientation` in Studio; it can be changed per player at runtime with `PlayerGui.ScreenOrientation` (https://create.roblox.com/docs/input/mobile, ©2026) [opened]. So a game does not need to "force" landscape: it is what happens unless the developer opts into portrait.

**Bugs developers report:** a thread says the setting did not behave as LandscapeSensor on an iPhone 16 (https://devforum.roblox.com/t/starterguiscreenorientation-not-working-properly/3676888, 2025) [search only]. An older thread says that with `Sensor` mode and `CharacterAutoLoads` off, the screen does not rotate until a character first loads (https://devforum.roblox.com/t/screenorientationsensor-stays-in-landscape-until-character-loads-when-playerscharacterautoloads-false/110440, about 2018) [search only]. The second one is worth a test on a real phone if this game switches character loading off.

**What UI-heavy games do in practice:** not found. No survey or post was found on it. Inference: since landscape is the default, almost all are landscape.

**Detecting input, the 2026 recommendation (Roblox states):** use `UserInputService.PreferredInput`. Three values: `KeyboardAndMouse`, `Gamepad`, `Touch`. The docs recommend it over the older `TouchEnabled` and `GetLastInputType()` checks, which made layouts flicker when a player alternated inputs. A phone with a Bluetooth keyboard reports KeyboardAndMouse; a tablet with only a gamepad reports Gamepad. Listen to the property-changed signal and branch (https://create.roblox.com/docs/input ; full-release announcement https://devforum.roblox.com/t/full-release-introducing-preferredinput-and-improved-touch-capabilities/3750890, 2025, exact day not confirmed) [search only].

**Detecting screen size:** nothing on those pages. The usual way is the camera's `ViewportSize` [memory]. Input type and screen size are separate questions: a tablet is Touch with a big screen, a phone is Touch with a small one, so the layout switch should look at size and the control hints should look at PreferredInput (inference).

**Notches and Roblox's own buttons (Roblox states):** `ScreenGui.ScreenInsets` controls this. Default `CoreUISafeInsets` keeps the UI clear of the top bar and cutouts; `DeviceSafeInsets` avoids only hardware cutouts; `None` lets UI run under the notch. `ClipToDeviceSafeArea` (default true) clips everything to the safe area (https://create.roblox.com/docs/reference/engine/classes/ScreenGui ; https://create.roblox.com/docs/ui/on-screen-containers) [search only]. A full-bleed painted page needs the background in a ScreenGui set to `None` and the controls in one that respects the insets (inference).

**Minimum sizes:**
- Roblox: no minimum text size or touch target size found in its docs.
- Google: touch targets "at least 48x48dp, separated by 8dp of space or more" (https://support.google.com/accessibility/android/answer/7101858) [search only].
- Apple: 44 x 44 points minimum (reported in several accessibility sources in the same search; Apple's own page not opened).
- WCAG 2.2: 24 x 24 CSS px at level AA, 44 x 44 at AAA (https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/, July 2024) [search only].
- Text: Apple's floor is 11 pt with 17 pt as the default body size; Material uses 12 sp as the smallest and 14 to 16 sp for body [memory; not opened today].

**What that means for a 1280 x 720 design shrunk to a phone (inference, arithmetic):** a phone in landscape is roughly 360 to 430 points tall, so the 720-tall design is shown at about half size (0.5 to 0.6). To meet the guidelines after shrinking:
| Element | Guideline on the phone | Size needed in the 1280 x 720 design |
|---|---|---|
| Anything tappable | 44 to 48 points | about 80 to 96 px, with about 16 px between targets |
| Smallest text anyone must read | 11 to 12 points | about 20 to 24 px |
| Normal body text | 14 to 17 points | about 28 to 34 px |
Anything in the current design under about 20 px will be unreadable on a phone. Roblox's docs also warn that Studio's device emulator "is useful for checking aspect ratios and controls, but isn't accurate for memory usage" (https://create.roblox.com/docs/performance-optimization/test-on-hardware) [search only], so real-phone tests are needed.

## 3. Numbers and words for young players

**Research (thin; none of it tested in games):**
- Even adults misjudge big-number scale: on a line from 1 thousand to 1 billion about half placed numbers correctly, and "nearly all the remaining participants placed 1 million approximately halfway" (Landy, Silbert and Goldin, Cognitive Science, 2013, https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/cogs.12028) [search only]. People treat "thousand, million, billion" as categories, not as distances (Landy and others, 2017, https://onlinelibrary.wiley.com/doi/10.1111/cogs.12342) [search only].
- Children use the words "million" and "billion" early while their grasp of the size is limited; a study asked whether 5 to 8 year olds can even put hundred, thousand, million, billion, trillion in order (https://repository.nie.edu.sg/server/api/core/bitstreams/3fa1554b-a04b-47df-88d2-34bb2ddeb90a/content) [search only; results not seen].
- Children's sense of number size develops from compressed (logarithmic) to even (linear) through childhood (Siegler and colleagues, several papers) [search only].
- Odds: children in grades 4 to 6 could solve chance problems given as counts ("3 out of 10") but not as percentages (Zhu and Gigerenzer, Cognition, 2006) [memory]. In adults, "1 in X" makes a chance feel bigger than the same chance written another way (Pighin and others, Medical Decision Making, 2011) [memory]. Both need checking before being quoted.
- On abbreviations like 9.3M or 1.2Qa, multipliers like x1.30, or teenagers specifically: **not found.**

**What idle games do (community guides, weak):** K, M, B, T, then two-letter suffixes (aa, ab) or scientific notation; many offer a settings switch between the two; long-time players often prefer scientific, which one guide calls "precise but emotionally flat"; naming is inconsistent between games (https://onirealms.com/guides/idle-game-numbers-notation/ ; https://www.simpleidle.com/learn/big-number-notation-explained ; both undated) [search only].

**Practical reading of this (inference):**
1. The suffix is a rank badge, not a quantity. Players will feel "I reached Qa", not how much bigger it is. Make the moment of crossing into a new suffix an event, and never rely on the player sensing that 1.2Qa is a thousand times 1.2T.
2. Three significant digits, one suffix list used everywhere, the full word on tap or hover.
3. Compare, do not state: "2x your best", a bar, a colour, "enough for 3 more upgrades".
4. Odds as "1 in 570" plus a rarity name and colour. The count form is the one children handle; the tier is what they actually read.
5. A multiplier like x1.30 asks for decimal multiplication in the head. "+30%" is not clearly better for children. Showing the result ("120 → 156 per second") needs neither.

## 4. Load time and the first 60 seconds

**How the 60 seconds are counted (Roblox staff, video Q&A, 18 June 2026):** "if a user leaves your game after joining within 60 seconds". Leaving between 60 and 180 seconds is a weaker bad signal ("not a great experience"). Loading time and loading screens were not mentioned (https://create.roblox.com/docs/videos/recommended-for-you-algorithm-q-a, auto-captioned transcript) [opened]. The docs, the FAQ and the 15 June 2026 announcement do not define the start point either (https://create.roblox.com/docs/discovery-faq ; https://devforum.roblox.com/t/recommended-for-you-algorithm-improvements-that-better-value-long-term-retention/4684575) [opened]. The analytics API has a metric named "Client API calls in first 60s after join" (https://create.roblox.com/docs/cloud/guides/analytics/metrics) [opened], which suggests "join" is a defined moment before the game's own scripts run. **Whether the clock waits for the game to finish loading: not found.** Safe assumption: it does not, so every second of loading is taken out of the 60.

On page 1 of that announcement a developer asked about "players joining with 1.5GB RAM devices who end up crashing in first few minutes"; no staff answer was visible. Staff said in the Q&A that per-device splitting of click and bounce numbers is being designed, not live.

**How long joining takes:** not found. No Roblox or developer figures.

**Loading screens (Roblox states):** put a LocalScript and the loading GUI in `ReplicatedFirst`; call `ReplicatedFirst:RemoveDefaultLoadingScreen()`; the official sample then waits for `game.Loaded`. If anything is in ReplicatedFirst, the default screen is removed after 5 seconds whether or not the function is called (https://create.roblox.com/docs/players/loading-screens ; https://create.roblox.com/docs/reference/engine/classes/ReplicatedFirst) [search only]. Developers add: parent your own GUI first, then remove the default; Roblox "will always show a split second" of its own screen; preload only the important assets with `ContentProvider:PreloadAsync` and do not block play until everything is in (https://devforum.roblox.com/t/cant-make-custom-loadscreen-that-immediately-replaces-roblox-load-screen/3054337 ; https://devforum.roblox.com/t/contentproviderpreloadasync-loads-after-rest-of-game-loads/1666094) [search only].

**Maximum image size:**
- Before June 2024 images over 1024 x 1024 were downsized on upload. Since 27 June 2024 Roblox keeps the original up to 8K, but at first only for Creator Store previews, with "no timeline" for use inside games (official announcement and 28 June 2024 update, https://devforum.roblox.com/t/retaining-high-fidelity-images/3042460) [opened].
- 30 January 2026, "4k Texture Rendering" (signed "The Rendering team"): textures up to 4096 x 4096 now render in published games for MeshPart, SurfaceAppearance, Texture, Decal and MaterialVariant. Uploads up to 8K are stored and transcoded down to 4K. On weaker devices "Texture Streaming will automatically serve a lower-resolution version that fits its memory budget". **UI images (ImageLabel, ImageButton) are not in the list; a commenter asked about GUI and no answer was visible** (https://devforum.roblox.com/t/4k-texture-rendering/4316229) [opened].
- The texture specification page says both "up to 4096×4096" and, in another section, 1024 x 1024 (https://create.roblox.com/docs/art/modeling/texture-specifications) [opened].
- So: for UI, assume 1024 x 1024 is what is shown until tested. Whether an ImageLabel shows more than 1024 in December 2026: **not found**; a five-minute test in Studio settles it.

**Memory limits on low-end phones:** no number from Roblox. The docs say low-end mobile devices "have severe memory limitations and are susceptible to crashes due to out of memory (OOM) errors" and tell developers to pick a baseline device and watch memory on it (https://create.roblox.com/docs/performance-optimization/design ; https://create.roblox.com/docs/projects/performance-optimization/memory) [search only]. A developer claims devices under 3.5 GB RAM are capped at 1K textures (forum, unverified) [search only].

**Budget for a UI of large paintings and sprite sheets (inference, arithmetic):** a 1024 x 1024 image with transparency takes about 4 MB of graphics memory uncompressed, more with smaller copies. Fifty of them loaded at once is 200 MB or more, which is dangerous on a 2 GB phone already running the Roblox app. Whether Roblox unloads UI images that are no longer on screen was not found; measure "GraphicsTexture" in the F9 developer console on a real phone.

**What to do to show something playable in two or three seconds (developers' advice plus inference):**
1. Build the first screen from very few images, or from plain frames, gradients and text that need no download.
2. A tiny script in ReplicatedFirst shows that screen, then removes the default loading screen. No fixed minimum wait.
3. `PreloadAsync` only what the first screen needs. Load the other pages in the background in the order a new player reaches them.
4. Let the player act (first tap, first reward) while the rest loads. The unloaded art fades in when it arrives.
5. Sprite sheets beat many separate files: fewer downloads.

## 5. AFK play

**The rule:** Roblox disconnects a client after about 20 minutes with no input. Developers agree there is no setting for it: "There is no way to officially extend the idle time" (developer, 17 June 2024, https://devforum.roblox.com/t/is-an-afk-system-agaisnt-roblox-tos/3026316) [opened]. Several feature requests ask Roblox to remove or expose it (for example https://devforum.roblox.com/t/stop-disconnecting-players-when-they-idled-for-20-minutes/1261990, 2021) [search only]; no staff reply was found.

**What games do (developers, no staff confirmation):**
- Teleport the player back into the same or another server shortly before 20 minutes: "This is how all games do it" (20 November 2025). The same thread contains the opposite claim, "Teleporting does NOT reset idle kick anymore (Roblox patched it)" (AI-generated, unverified), and ends with the poster saying a scheduled teleport did work (https://devforum.roblox.com/t/how-to-create-auto-rejoin-mechanic-that-is-100-within-the-rules/4084250) [opened]. Unresolved; must be tested.
- "AFK mode" screens that dim the game and keep rewards flowing; detecting focus with `WindowFocused` / `WindowFocusReleased` (same 2024 thread).
- One developer opinion: bypassing the kick "could violate the TOS" as "overriding a core feature"; another: nothing specifically prohibits AFK systems. Neither quotes a rule.
- Required input, private servers as an AFK tool: nothing found.

**What Roblox says:** no rule was found that either permits or forbids auto-rejoin or AFK modes. The clearest official signal is about money: when Roblox replaced engagement-based payouts with Creator Rewards (2025) it wrote that under the old system "experiences encouraging long, passive, or AFK sessions could capture a disproportionate share of earnings, taking away from experiences with shorter, more active gameplay" (https://devforum.roblox.com/t/introducing-creator-rewards-earn-more-by-growing-the-community/3777628) [search only]. Roblox designed AFK time out of its payouts on purpose.

**Does idle time count toward the playtime signal?** Not found. Roblox states the cap: "a maximum of 60 minutes per user, per game, per day" (https://create.roblox.com/docs/discovery, ©2026) [search only]. Inference: even if idle minutes count in full, a player who idles ten hours is worth exactly what a player who plays one hour is worth, and only players who arrived from the recommendations count at all. The number of DAYS a player returns is a top signal and is not helped by one long sitting.

**Does a high concurrent count from AFK players help discovery or clicks?** Concurrent players and likes are not among the listed signals (play-through rate, first-play bounce, play days, playtime, co-play days, qualified sessions, spend days, Robux per user) and "the recommendation signals do not favor larger games with more players" (https://create.roblox.com/docs/discovery-faq, ©2026) [opened]. Whether the player count shown on a tile raises clicks: not found. An analyst (TD Cowen) alleged in 2025 that bots inflated one idle farming game's visibility; Roblox answered that its "preliminary analysis confirms genuine popularity" (press, 2025) [search only].

**The option that needs no workaround (inference):** pay out progress for time away when the player comes back ("offline earnings"). It breaks no rule, works on phones, and brings the player back on another day, which is the signal Roblox weights most.

## 6. Old analytics

- **CSV per chart (Roblox states):** "To export a chart to use with other data analytics tools, click the Export Button and save the metrics in a .csv file", containing "timestamps and values of each datapoint per KPI". The date filter runs from "the first date that the data was available" to today; no maximum look-back is given. Export fails if there is no data in the range (https://create.roblox.com/docs/production/analytics/analytics-dashboard, ©2026) [opened].
- **Threshold:** the same page mentions "more than 10 daily active users (DAU) and 10 play hours for 7 consecutive days" for access. A game with about 4,000 lifetime visits may fall under this for most of its life. Which charts that hides: unclear from the summary; check in the dashboard.
- **Sales:** downloadable per month "up to two years ago" (same page) [opened].
- **Open Cloud Analytics Query API:** retention (day 1, 7, 30), visits ("sessions"), playtime, active users, revenue, payers and acquisition metrics are kept **1,468 days (about four years)**; performance metrics 28 days (https://create.roblox.com/docs/cloud/guides/analytics/metrics, ©2026) [opened]. A developer who tested it on 24 July 2026 says it is marked Beta, needs an API key with `universe.analytics:read`, returned data for a small test game, and leaves out days with no activity. He found no official announcement and wrote an unofficial client that saves CSV (https://devforum.roblox.com/t/open-cloud-analytics-query-api-is-live-beta-%E2%80%94-tested-documented-with-a-client/4753664) [opened].
- **Older than four years:** the old Developer Stats page was shut down around 10 January 2024; four years could be downloaded before then (https://devforum.roblox.com/t/analytics-sunsetting-developer-stats-and-migrating-engagement-based-payouts-data/2711154) [search only]. A developer reports the dashboard pages show only the last 12 months (unverified) [search only]. Inference: anything older than about four years is probably gone, apart from the lifetime totals on the game's public page.
- **What to do this week (inference):** screenshot the public page (visits, favourites, likes, dislikes); in Creator Hub > the game > Analytics set the longest date range on each page and press Export on every chart; download each month of sales; then try the API for the full 1,468 days.

## 7. New game versus the old place (about 4,000 visits, about 40% likes)

**Roblox states:**
- "It is possible for an old game to start growing again. The retrieval stage requires only a very low minimum number of plays from any source." The system "recalibrates and tries showing the game to different users". "New games do not have to wait 28 days before Home can recommend them." Signals "do not favor larger games" (https://create.roblox.com/docs/discovery-faq, ©2026) [opened].
- Staff in the 18 June 2026 Q&A: dormant games can be brought back if plays come from any source and the game has improved. Re-uploading was not discussed [opened].
- Like ratio is not among the listed recommendation signals; the FAQ does not say whether it has any effect [opened].
- Kids and Select: the fee or subscription applies "when you publish a new game" or update an existing one for all-ages audiences; the bar is 100 unique plays from highly engaged age-checked players in 60 days; "highly engaged" depends on account age, playtime in the game and spending anywhere on Roblox. Past visits and like ratio are not mentioned (https://create.roblox.com/docs/production/publishing/kids-and-select, ©2026) [opened]. A thread titled "Existing game ... locked to 16+ despite meeting creator requirements" (https://devforum.roblox.com/t/existing-game-arcadia-locked-to-16-despite-meeting-creator-requirements/4908927, 2026) [search only, not opened] shows old games go through the same gate. No exemption for older games was found.

**Developers (one thread, 12 to 13 October 2025, no staff):** a creator with a four-year-old place, about 450 visits and 85% dislikes asked the same question. One reply: either works, paid private servers are a reason to stay; one: staying is "probably better"; two suspected new places get a boost from the first-published date. Nobody confirmed anything (https://devforum.roblox.com/t/what-would-be-better/4003871) [opened].

**Recommendation history, like-ratio effects, relaunch penalties or boosts: not found.**

**Inference:**
- 4,000 visits is no asset and no burden to the recommendation system; there is no meaningful history to keep or to escape.
- The 40% like figure is on the public page and stays there. Whether it moves the algorithm is unknown; it can only hurt a visitor's decision to press Play. A new experience starts without it.
- A new experience means new saved data, new passes and badges, a new link [memory: these belong to the experience]. For a game being rebuilt, that costs little.
- Both routes face the same Kids and Select gate.
- On this evidence a new experience is the lower-risk choice, mainly for the like ratio. Confidence low, because Roblox has said nothing on it.

---

## What this means for the game

1. **Design for the phone player as an equal, not a later port.** About 80% of the platform is mobile. Even if this genre leans to PC, a 16:9 layout with 14 px labels loses a very large share at the door. The size table in section 2 can be applied to the 1280 x 720 design now: tap targets 80 to 96 px, no text under about 20 px.
2. **Landscape is already the default on phones.** The 16:9 decision costs nothing. Set `ScreenOrientation` explicitly anyway and test on a real phone, especially if character loading is off.
3. **Switch layout by screen size, switch control hints by `PreferredInput`.**
4. **Do not make "leave it running for hours" the competitive core.** It is worth at most 60 minutes a day to the recommendations, needs a teleport trick of uncertain standing to get past 20 minutes, excludes phones, and Roblox has already acted once against AFK-driven earnings. Offline earnings plus a reason to return tomorrow do the same job inside the rules and feed the signal that counts (days played).
5. **Assume the 60-second clock starts at join, before the art has loaded.** The first screen must be interactive in two or three seconds on a phone; the paintings load behind it.
6. **Treat 1024 x 1024 as the ceiling for UI art until a Studio test proves otherwise,** and measure texture memory on a cheap phone early. A UI made of full-screen paintings is exactly the case that crashes low-memory devices.
7. **Big numbers:** celebrate suffix changes, compare rather than state, show the result of a multiplier, give odds as "1 in N" with a rarity name.
8. **Save the old game's numbers now** (section 6 steps). The API's four-year window keeps moving.
9. **New experience rather than the old place** looks slightly better, on thin evidence.
10. **The player picture can be tested cheaply:** the first week of the game's own dashboard shows age group and computer/phone/tablet split. Decide the AFK emphasis after seeing it, not before.

## Still not found

- Any age, device, country, session or spending data for idle / incremental / simulator / RNG games specifically.
- A public phone-versus-tablet split. An official 2026 device split of any kind.
- Whether the 60-second bounce clock starts before or after loading. Typical join times.
- Whether idle time counts toward the playtime signal.
- Any Roblox rule or staff statement on auto-rejoin, AFK modes or getting round the 20-minute disconnect.
- Whether a visible player count raises click-through.
- Whether ImageLabel shows more than 1024 x 1024 in late 2026. A memory figure for low-end phones. Whether off-screen UI images are unloaded.
- Roblox guidance on minimum text or touch sizes. What UI-heavy Roblox games do on phones.
- Research on how children or teenagers read 9.3M, 1.2Qa or x1.30.
- Any staff statement on relaunching versus updating, or on how like ratio affects recommendations.
- How far back the dashboard's own CSV export reaches, and what it shows for a game under the 10-daily-users threshold.

## How to repeat

Searches used (generic terms only): Roblox engagement hours by platform 2026; ScreenOrientation LandscapeSensor; UserInputService PreferredInput; 20 minute idle disconnect AFK; Creator Hub analytics export CSV; simulator/idle developer analytics platform breakdown; Home recommendation first-play bounce 60 seconds; maximum image resolution 1024 4096; ReplicatedFirst RemoveDefaultLoadingScreen PreloadAsync; relaunch new experience versus old place; AFK farming concurrent players; children large numbers / idle game notation; genre deep dive incremental simulator; Kids and Select existing experiences; odds versus percentages children; performance optimization memory mobile; Creator Rewards AFK; economic impact report device share; touch target 44pt 48dp; ScreenInsets safe area.
Pages opened: the fourteen marked [opened] above.
Best next steps if a round 3 is wanted: open the Q1 and Q3 2026 shareholder letters and the September 2025 economic impact report directly; read pages 2+ of the 15 June 2026 announcement thread for staff answers; open the "existing game locked to 16+" thread; open Apple's and Google's own text-size pages; confirm the two [memory] psychology papers.
