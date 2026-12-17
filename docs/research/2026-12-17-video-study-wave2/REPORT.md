# VIDEO STUDY wave 2 (brief 319-R): 1,016 TikTok videos from 39 creators. Hits vs flops by SUBJECT, and does CONCEPT content work?
Opus 5.5 helper, 2026-12-17 09:05-09:40 UTC (machine time). Research only: no game files, no git, no posting, no logins.

Labels: **MEASURED** = a number from TikTok's metadata (views, likes, comments, dates, length) or from ffmpeg/whisper. **CODED** = a keyword rule over the caption (`tools/research/video/subjects.py`; a rule, it does not see the picture). **BY EYE** = I looked at the cover or the 0-3 s contact sheet. **MINE** = my reading.
Files: `videos.csv` (one row per video, 1,016 rows), `covers.md` (136 covers judged). Scripts (new): `tools/research/video/collect.py` (list creators, build the CSV, fetch covers), `tools/research/video/subjects.py` (subject coding + tables). Downloads, covers and contact sheets: `/tmp/claude-0/s/221222728680/scratchpad/video2/` (thrown away with the container).

## How to repeat (4 lines)
    # handles.txt = one TikTok @handle per line (found with WebSearch, allowed_domains ["tiktok.com"]: the site: operator is ignored)
    python3 -I tools/research/video/collect.py list handles.txt lists 35 5      # ~35 newest videos per creator, 5 s apart, metadata only
    python3 -I tools/research/video/collect.py csv lists videos_raw.csv && python3 -I tools/research/video/subjects.py videos_raw.csv videos.csv
    python3 -I tools/research/video/collect.py covers pairs.csv covers         # covers only; then fetch.py get + analyse.py for full downloads
The creator listing (`yt-dlp --flat-playlist -J https://www.tiktok.com/@handle`) returns views, likes, comments, shares, saves, length, date, caption, music track AND the cover URL for every video in one request: no per-video calls were needed. 41 of 45 handles listed; 4 failed ("Unable to extract secondary user ID" / no videos), none looked like a block.

## The sample
39 creators, 1,016 videos (MEASURED). Kinds (MINE, by reading the captions): 21 DEV accounts (a game they make: zippythedev, xsogon, cosmiellee, lefartus_studios (a pirate game), rbxdevalex, olap0679, invversedd, glazinggorillagames, hotwokstudios, chrollo_blox, joinrfx, calamityrblx...), 12 NEWS/showcase accounts (dakreekcraft, rvgrim, xlayoox, bushidof, vermpray, whoisnikkx...), 4 PLAYERS, 2 OFF-topic (cityburg = Cities Skylines, powblo_fr = GTA) kept in the CSV but left out of every Roblox table (946 Roblox videos).
36 of 39 creators have both a hit and a flop (max/min views >= 10x within their own listing), so within-creator comparison is possible almost everywhere.
Within-creator measure used everywhere: **x/cr** = a video's views divided by its creator's median views. **hit** = x/cr >= 3, **flop** = x/cr <= 0.33.

## 1. By SUBJECT (CODED subject, MEASURED numbers, Roblox creators only)
| subject (CODED from caption) | videos | creators | median views | median x/cr | like % | hits | flops |
|---|---|---|---|---|---|---|---|
| concept, fan-made / "not real" (labelled concept of something not in the game) | 11 | 4 | 202,900 | **2.06** | 6.1 | 36% | 18% |
| guide / codes / Studio trick | 46 | 11 | 44,900 | 1.83 | 3.5 | 36% | **4%** |
| news / drama / stake | 92 | 16 | 184,950 | 1.26 | 6.0 | 26% | 11% |
| concept-ask ("should I add", "your ideas", "what should we add", "would you play") | 29 | 9 | 28,700 | 1.11 | 4.1 | 24% | 13% |
| power / boss / showcase | 94 | 15 | 55,650 | 1.10 | 4.1 | 19% | 11% |
| pull / chest / spin / secret | 43 | 13 | 40,800 | 1.02 | 3.3 | 20% | 9% |
| devlog "day N" | 102 | 16 | 48,600 | 1.02 | 3.3 | 24% | 15% |
| release / time word as the subject ("drops today", "coming soon", "tester") | 170 | 27 | 51,250 | 1.00 | 4.8 | 19% | 12% |
| update / event | 42 | 14 | 71,450 | 0.90 | 4.4 | 21% | 16% |
| "look at this new game" spotlight | 54 | 16 | 18,700 | 0.91 | 3.5 | 18% | 16% |
| game-name-only clip (music, "Game name: X") | 32 | 10 | 77,450 | 0.83 | 5.3 | 28% | **28%** |
| other (memes, IRL, unclear) | 207 | 34 | 18,900 | 0.79 | 4.1 | 11% | 20% |
"Music montage" and "big-number montage" could not be separated from captions; the nearest is the game-name-only clip: the most all-or-nothing subject (28% hits AND 28% flops). Full tables, incl. creator kind x subject: run subjects.py.
MINE: the medians sit close to 1.0 for most subjects; the subject shows in the TAILS (share of hits and flops) more than in the median. The two subjects that rise above the rest are **"something not in the game yet"** (concept, 2.06x) and **useful/news content for the viewer** (guides 1.83x with almost no flops; news/drama 1.26x and the highest like rate).

Same-creator examples (MEASURED):
- devbloxcommunity: his Studio tricks 45k-128k vs his own "Day 1-5 of making my apocalypse game" 1.5k-5.3k.
- cosmiellee (cozy game): "blender beginner here, will this screwdriver work in my new roblox game?" 2.1M; "should i put it in my game?" 150k (98x her median of 1.5k); weekly "what's new in Star Catchers" 0.8k-1.3k.
- lefartus_studios (Roblox pirate sailing game, 9 videos in 8 days): "This boat is not real. Okay, that part was real. The water isn't real either..." 120,100 vs "Pirates used to drift with anchors" 1,237 and "combat for my roblox pirate game" 2,066. Same ship, same week.
- hotwokstudios: "Our Roblox game before vs." 2.3M, "How it started" 1.7M (pre-release, 2025) vs "Game out now" 412, "Update this weekend" 378 (Dec 2026).
- chrollo_blox: "How much Chrollo's made from Roblox" 11.4M vs "Mountain Tim is coming to ABR!" 110k.

## 2. Wave 1's 5 patterns at 22x the sample
| wave 1 pattern | wave 2 verdict | evidence |
|---|---|---|
| 1. The subject decides, not the editing | **HOLDS** | 36 of 39 creators have a 10x+ gap inside the same template; identical templates (whoisnikkx "THIS NEW ROBLOX GAME RELEASED TODAY": 103k vs 9.0k; bushidof facecam: 316k vs 3.8k) differ only in WHAT they are about (BY EYE, covers.md). |
| 2. Frame 0 = POWER | **WEAKENS: one route, not the rule** | BY EYE on 136 covers: power in 14 of 68 hit covers vs 5 of 68 flops. It separates hits from flops for xlayoox, edgamermaker, lonthelast, zippythedev, rbxdevalex (2/2 vs 0-1/2), but counter-examples exist (king_luffyyt's flashy red armour flops 3.0k/1.9k; xertwel's flashy BALTHAZAR fight 73.9k vs a plain desert shoot-out 6.4M). The other hit covers ask a question, show a problem, give a date or a gain, show before/after, or make a claim ("THIS ... IS NOT REAL"). |
| 3. Pulls / chests | **HOLDS weakly** | pull subject 1.02x median, 20% hits, only 9% flops (low risk); strong for players (1.63x, lonthelast, king_luffyyt "WILL I GET MUI GOKU?" 2.0M); the reward named on the cover wins (tomategatoxide item cards HEARTSHOOK 142k, BALLCANSAW 129k vs 2.8k/1.6k). |
| 4. A stake / a time word | **WEAKENS for the caption word** | a time word in the caption: median x/cr 1.00 with or without (188 vs 758 videos; hits 23% vs 20%). A stake word: 1.12 vs 1.00 (weak). Time words help when the DATE is the news (dakreekcraft "free through Dec 07" 7.4M; vermpray "RELEASING TODAY" 690k vs his 2.2k); stamping "TODAY" on every video does not (whoisnikkx 35 of 35 with time words, 9k-103k). |
| 5. Length: montage 16-33 s, narrated 30-70 s, nothing short | **BREAKS** | MEASURED: median x/cr by length <10 s 0.96, 10-19 s 0.97, 20-34 s 1.00, 35-70 s 0.98, >70 s 1.15. No length band wins. Big hits at 9-12 s exist (glazinggorillagames 15.8M at 9 s, cosmiellee 2.1M at 10 s, xertwel 6.4M at 14 s, dakreekcraft 7.4M at 11 s). MINE: length follows the format; it is not a lever. |
Also re-measured: like rate. Hits' like rate is higher than flops' (news/drama 6.0%, concept 6.1% vs other 4.1%), as wave 1 found.

## 3. CONCEPT content (things not in the game yet)
**Answer (MEASURED + MINE): yes, it works, and the honest version works for small games too.**
- Fan-made concepts for SOMEONE ELSE'S big game do best: king_luffyyt's "(FAN MADE CONCEPT)" Blox Fruits awakenings 0.5M-1.6M (3.48x his median); mygame43.rblx posts unlabelled "Venom Rework?" / "Halloween update" teasers in a Blox Fruits "admin" persona (598k, 1.4M). They borrow an existing fanbase we do not have, and the second one is not honest (he presents fan work as the game's).
- Honest concept-asks for an unreleased or small OWN game: cosmiellee "should i put it in my game?" 150k (98x median) and the crude-screwdriver question 2.1M; chrollo_blox "What other Stands should we add?" 749k (2.2x) ("People keep asking me what stands I'm adding in my new unreleased game..."); rbxdevalex "How should we call the mini players? DAY 1" 740k (3.4x, **28,300 comments**); lefartus "my roblox pirate game so far. drop ideas below!" 11.2k (2.95x his median); xsogon devlogs ending in an ask 209k-452k (11-25x).
- How the honest ones frame it (BY EYE + transcripts): (a) a QUESTION in the frame-0 caption ("should I put it in my game?", "will this work in my new roblox game?"); (b) "fan made" / "concept" / "(FAKE EVERYTHING)" in the title (edgamermaker's "(FAKE EVERYTHING)" and "(FAKE BLOOD)" previews did 219k and 169k, about 2x his median: disclosure did not hurt); (c) "Day N of adding YOUR ideas/avatars" (olap0679, rbxdevalex, rvgrim, cosmiellee); (d) "unreleased" said out loud (chrollo_blox).
- Asks decay as a series: olap0679 day 1 124k -> day 2 44k -> day 11 1.7k; rbxdevalex's second "add your avatar" series day 1 13.2k (Dec 2026) vs the first 740k. MINE: the ask works on the first try and on big moments; a daily ask loses its pull.
- Pre-release beats post-release for small devs (MEASURED): cosmiellee before launch median 4.1k (23 videos) vs after 1.0k (12); hotwokstudios 2025 median 104k vs Dec 2026 378-8.2k; glazinggorillagames' biggest (15.8M, 14.1M, 2.9M) were all "releasing soon / tester applications open" funny 9-12 s moments.
- Backlash comments ("fake", "not in the game"): **could not check.** yt-dlp returns 0 comments without a login (tried 2 videos), WebFetch of a video page returns an empty shell, and web search shows no comment text.

## 4. Posting rhythm (MEASURED from dates, growing small DEV accounts)
During a series that grew: invversedd 6-7 videos/week for 5 weeks (days 25-52; days 29-34 got 0.5M-1.7M); xsogon 2/week with one 9-video week (median views first half 12.9k -> second half 131k); zippythedev 2-4/week (39k -> 82k); joinrfx 2-5/week (96k -> 222k); calamityrblx 2-3/week; chrollo_blox 2-5/week; lefartus_studios 7 in 8 days then stopped. MINE: **2-4 a week, with daily bursts around a moment** (a release, a tester call). Accounts that dropped to under 1 a week faded (sabissooo, pieceadventures, rbxdevalex after its run).

## 5. Five content series for DREADTIDE (MINE; footage must be the real game per owner 220; ids as in wave 1's `tools/trailer/factory/clips.json`)
1. **"Should I add this?" (honest CONCEPT)** cosmiellee/chrollo. One new thing built for real in the game's style (a sea-king card, a new chest tier, a cursed cutlass), shown big, and asked about. Caption says "concept".
   0.0 s: the thing fills the frame, slowly turning, caption on top "should I add this to my Roblox pirate game?"; 0.3 s VO "Should I put this in my pirate game?"; 1.5 s one line on what it would do ("it eats one card from every chest you open"); 2.5 s "yes or no in the comments."
2. **"Day N of adding YOUR ideas / YOUR name" (honest CONCEPT)** rbxdevalex 740k, olap day 1 124k. Frame 0 reads the comment; the end shows it in the game (a crew member named after the commenter, a ship flag, a wanted poster). Run it in short bursts, not daily for weeks.
   0.0 s: the commenter's line as a TikTok reply bubble over a real chest opening, "Day 1 of adding YOUR ideas to my pirate game"; 1.2 s VO "@name said: let the kraken steal your loot."; 2.5 s cut to it working in the game.
3. **"This sea is not real" (tech reveal)** lefartus 120k vs 1.2k, same pirate game. The UI-only game explaining its tricks honestly.
   0.0 s: the CALAMITY slam full screen, big red "THIS" + arrows, then "IS NOT REAL"; 1.0 s VO "This chest isn't real. Neither is the sea."; 2.0 s split: the same moment as flat layers; 3.0 s "it's all one screen. Here's how."
4. **"I opened 10 chests. Name on the cover."** (pull, low flop risk; tomategatoxide/lonthelast). Wave 1's V2, with the reward's NAME and odds on the cover and frame 0.
   0.0 s: `cal-great-wave` with "THE GREAT WAVE - 1 IN 80,000" on screen; 0.6 s `common-open`, counter "10 CHESTS LEFT"; 2.0 s `common-card` "THE BILGE CUTLASS" VO "...not that."; 3.0 s counter 9.
5. **"How it started vs now" / "testers wanted"** (pre-release; hotwok 2.3M, glazinggorilla 15.8M). Before/after of a real screen, ending on a true call (Discord, testers) and a true date only if one exists.
   0.0 s: left half the oldest real build screenshot, right half `cal-calamity-slam`, caption "my Roblox pirate game: how it started"; 1.0 s swipe to full-screen now; 2.0 s VO "8 months later."; 3.0 s caption "testers wanted - Discord in bio" (only if true).

## What failed / what I did NOT check
- Reading comments (no login): backlash on fake content is unmeasured.
- Subjects are CODED from captions by keyword rules: rough (e.g. "play CONSUME... free face code" lands in news-drama; 18 olap0679 videos have no caption). Spot-checked by reading all 1,016 captions while writing the rules, not re-coded by hand one by one.
- "Newest ~35" per creator: older viral videos are outside the window; some accounts' listings span years (posting gaps), so "videos per week" is over the listed span.
- Covers judged BY EYE after knowing the views (bias). Music vs voice not separated except in the 26 full downloads (`OUT/*.json`; speech covered 72-95% of the narrated hits, music-only hits had none).
- No retention data; views also depend on luck and timing. No YouTube this wave.
