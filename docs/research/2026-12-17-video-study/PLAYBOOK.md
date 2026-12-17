# HOOK PLAYBOOK: what 43 real Roblox short videos say (brief 311-V). Opus 5.5 helper, 2026-12-17 07:27-08:40 UTC.

Data: `videos.csv` (one row per video, every number below comes from it). Tools: `tools/research/video/` (README re-runs it in 3 lines).
Labels: **MEASURED** = a number from ffmpeg / PySceneDetect / whisper / TikTok metadata. **BY EYE** = I looked at the 0-3 s contact sheet (13 frames) myself and coded it. **MINE** = my reading.
Method in one line: 7 TikTok creators listed with view counts, then for each creator his own HITS (top 2 by views) against his own FLOPS (bottom 2): same face, same audience, same editing habits, so what differs is what the video does. 12 hit/flop pairs from 6 creators (24 pairings). Plus single videos (devlogs, an official teaser, tiny channels).

---

## 0. WHAT THE EARLIER RESEARCH GOT RIGHT / WRONG / MISSED
Earlier research = `docs/research_notes/Roblox promo shorts scripts and editing/` (3 files), the factory rules (`tools/trailer/factory/SCHEMA.md`, `music/README.md` MIX RULE), the AI-panel `docs/videos/LEADERBOARD.md`. It was built from vendor blogs and guides; none of it measured a real video. Here it is tested.

### RIGHT (holds against the measurements)
1. **No logo, no greeting, start mid-action.** BY EYE: 0 of the 24 hit/flop videos open on a logo or a hello. The one logo-first video (official MHA teaser, 455,581 views) is a game with an existing fanbase posting on its own channel; it does not transfer to an unknown game.
2. **Words from the first frame.** MEASURED: in 25 of 33 narrated videos the first word starts at <= 0.1 s. Word-by-word captions are on almost every narrated video. BUT flops do it too: it is the entry ticket, not the lever.
3. **Rare pulls are the format.** MEASURED, same creator (lonthelast): his 3 pull/chest videos 200,000 / 149,200 / 98,900 views; his 4 non-pull videos 794 / 2,239 / 3,945 (and a trailer react). xlayoox's 2.2M video opens on a LUCKY SPIN. powblo's 108,300 = "MAX LEVEL LUCKY THROW".
4. **A spoken CTA at the end.** MEASURED (transcripts): 15 of 20 scripted narrated videos (news, showcase, devlog, drama) end with follow / share / save / Discord / "see you on day N" / "video tomorrow", hits and flops alike. The other 5 end on a punchline, and they include rvgrim's two biggest (3.0M, 1.6M) and KreekCraft's 525k. Raw pull sessions just stop on a reaction and still hit. Keep a CTA; a strong last line matters more.

### WRONG (the measurements say otherwise)
1. **"More cuts = more retention" (a cut every 1.5-3 s).** MEASURED: the hit had more cuts per 10 s than the flop in only 15 of 24 pairings (close to a coin flip). Hits range from 2.0 to 21.2 cuts/10 s. The video with the MOST cuts in the whole set (13 cuts in the first 3 s, 14.2 per 10 s, heavy effects) had **4 views**. benkucremoso's 839-view flop has more cuts (13.6/10 s) than his 889,100-view hit (10.5). Cut rate is not what separates them.
2. **"10-30 s, ideally under 15 s".** MEASURED: no video among 43 is shorter than 11.7 s. Hits median 54.6 s, flops median 33.3 s; the hit was longer than the flop in 15 of 24 pairings. Music-only montages that hit are 16-33 s (xlayoox 15.9-22.3 s, powblo 33-37 s); narrated hits are 30-70 s. Our factory videos (8-13 s, ed1-ed4) are shorter than ANY video in the sample. MINE: 8 s is not "short and loopable", it is too little to carry a promise, a build and a payoff.
3. **"Loudness -14/-15 LUFS matters".** MEASURED: the hit was LOUDER than the flop in only 9 of 24 pairings; a 200,000-view pull video sits at -35 LUFS. Keep the MIX RULE for quality; it does not move views.
4. **"Polished trailers fail."** Mostly right for unknown games, but see RIGHT-1: a 57 s logo-first teaser did 455k on an established channel.
5. **The AI panel's taste for 8-9 s videos** (LEADERBOARD: "the sea gave me" 8.8 s ranked first). Real hits are 2-6x longer. MINE: the panel sees a frame sheet + a transcript, so it rewards a strong first second and cannot feel a 40 s story. Do not use it to choose length.

### MISSED (the measurements found it; the earlier research did not have it)
1. **SUBJECT beats editing.** Same creator, same template, same voice: benkucremoso 889,100 vs 839 vs 274; zippythedev 227,000 vs 16,700; rvgrim 3,000,000 vs 58,800. The editing did not change; WHAT the video is about did. This is the biggest finding.
2. **Frame 0 shows POWER, not mood.** BY EYE: xlayoox hits open on a sparkle hit + yellow spin flash (2.2M), an attack flash + a dragon (1.2M), a spear strike with an impact flash (820k); his flops open on a slow dark red hall (12,100) and a character lying on a floor (23,600). edgamermaker hits: a big creature next to the player (420k), a red portal smashing into a giant beast (225k); his flops: a turn-based menu (4,763), a swipe to BLACK at 0.75 s (6,550), a waiting screen "BATTLE START" in a letterbox (16,600). zippythedev's best: a crowd of giant creatures behind him in frame 0 (227k).
3. **A time word.** BY EYE + views: "DROPS TODAY" 820k, "DROP TOMORROW" 1.2M, "starting tomorrow" (KreekCraft) 7.4M; "DROPS SUMMER" 12,100. MINE: a near date is a reason to watch now.
4. **What it means for YOU, and conflict.** KreekCraft "everybody gets free Roblox Plus starting tomorrow" 7,400,000 vs "Roblox has ads now" (music only, no voice) 87,700. rvgrim's accusation stories ("This developer STOLE...", 3.0M; "keeps LYING", 1.6M) vs his game reviews (59,700). KreekCraft "How is this allowed?" about Anime Pixel Legends 525,000. A story with a named villain or a stake beats "look at this game".
5. **Devlogs: a SYSTEM with a payoff, numbered days.** zippythedev: day 1 "I built some of the map" 18,300; day 3 "a new ice location" 16,700; day 2 "this mammoth took forever to animate" 89,600; day 8 "the MUTATION system: pet + material into the machine = mutated pet" 176,700; day 10 "my scorpion boss" with giant creatures in frame 0 227,000. MINE: assets alone flop; a machine the viewer understands in one sentence, with a reward coming out of it, works.
6. **One recurring sound.** MEASURED (TikTok track field): zippythedev's three best all use the same track ("Matcha Latte", J C M); his two flops use other tracks. powblo's two hits share one sped-up song. MINE: pick one signature bed and keep it, or use a trending in-app sound (the owner can add it when posting).
7. **Talk the whole time.** MEASURED: speech covers 83% of a hit's length (median) vs 61% of a flop's; words/s 2.45 vs 1.97 (weak: 14 and 16 of 24 pairings). Nearly every video has a continuous sound bed (silent share 0.00 in 36 of 43; only raw recordings have gaps).
8. **Liked, not only watched.** MEASURED: like rate (likes/views) is higher on the hit in 21 of 24 pairings (hits 3.9-14.2%, flops 1.1-9.5%). Shares are not a clean signal (rvgrim's 3M video has 0.37% shares).

---

## 1. The 5 strongest measured patterns (ranked by evidence)
| # | pattern | the numbers | examples |
|---|---|---|---|
| 1 | The subject decides; editing is the same on hits and flops | same-creator gaps of 100x to 3,000x with an identical template; cut rate, loudness, words in 0-3 s do not separate them (15/24, 9/24, ~even) | [benku 889k](https://www.tiktok.com/@benkucremoso/video/7626060147491704072) vs [benku 839](https://www.tiktok.com/@benkucremoso/video/7718216276878920967); [zippy day 10 227k](https://www.tiktok.com/@zippythedev/video/7702132181052820769) vs [day 3 16.7k](https://www.tiktok.com/@zippythedev/video/7694400911925366049) |
| 2 | Frame 0 = a power moment (hit flash, summon, a creature bigger than the player); never mood, menus or black | BY EYE: 5 of 5 xlayoox/edgamermaker hits vs 0 of 5 of their flops | [2.2M spin](https://www.tiktok.com/@xlayoox/video/7533016766537010463), [820k spear](https://www.tiktok.com/@xlayoox/video/7646472913817750798) vs [12.1k dark hall](https://www.tiktok.com/@xlayoox/video/7662423734694858014), [6.5k black](https://www.tiktok.com/@edgamermaker/video/7574560217074027831) |
| 3 | A pull / chest / roll with a result you wait for | pull videos 98.9k-200k vs the same creator's other videos 794-3,945 | [pull 200k](https://www.tiktok.com/@lonthelast/video/7700345909443349773), [chests 98.9k](https://www.tiktok.com/@lonthelast/video/7700347563769138445) vs [idle golem 794](https://www.tiktok.com/@lonthelast/video/7694715222140947725) |
| 4 | A story with stakes (a villain, a consequence for the viewer, a date) | 3.0M / 1.6M / 7.4M vs 59.7k / 87.7k from the same creators | [rvgrim 3M](https://www.tiktok.com/@rvgrim/video/7647907075867217175) vs [review 59.7k](https://www.tiktok.com/@rvgrim/video/7680723139302624534); [Kreek 7.4M](https://www.tiktok.com/@dakreekcraft/video/7714875576212884767) vs [87.7k](https://www.tiktok.com/@dakreekcraft/video/7719296528602369311) |
| 5 | Length that fits the format: music montage 16-33 s, narrated 30-70 s; nothing under 11.7 s | hits median 54.6 s vs flops 33.3 s; longer in 15/24 | [edgamermaker 420k, 64.6 s](https://www.tiktok.com/@edgamermaker/video/7545599403843800333), [rvgrim 3M, 68.6 s](https://www.tiktok.com/@rvgrim/video/7647907075867217175) |

## 2. Formats that recur (BY EYE + MEASURED, 43 videos)
- **"This game drops TODAY" montage** (xlayoox): one title on top for the whole video, music only (a song, no voice), 16-22 s, 9-21 cuts/10 s, loops. Hits when every shot is a power move; flops on mood.
- **Narrated news / showcase with giant word-by-word captions** (edgamermaker, benkucremoso, rvgrim): voice from 0.0 s, one huge word per beat, 30-65 s, ends "follow / see you next one".
- **Raw pull session** (lonthelast): landscape, quiet (-30 to -35 LUFS), almost no editing, real reactions. Hits only when there is a pull.
- **Facecam + screenshot news** (KreekCraft): face under the proof (a Roblox post, a game page), 12-16 s, ~4 words/s.
- **Devlog "Day N of making a GOOD Roblox game"** (zippythedev): the same 2.5 s intro (avatar + DAY N title), then one system per day, 23-46 s, ends "see you on day N+1", Discord, tester applications at 250 members.
- **Big-number montage** (powblo): "MAX LEVEL LUCKY THROW" + "LEVEL 2629" + "+96.8Qi XP", music only, 33-37 s.

## 3. What a developer's own video does that works (zippythedev, 5 days measured)
Day 1 18,300 -> day 2 89,600 -> day 3 16,700 -> day 8 176,700 -> day 10 227,000 (MEASURED). What the good days share (BY EYE + transcript): (a) a big finished thing visible in frame 0 (a crowd of creatures, the mutation machine), (b) ONE system explained in plain steps with a reward at the end ("choose a pet, choose a material, you get a mutated pet"), (c) a human line ("I wasted even more time animating this mammoth"), (d) a community goal at the end ("tester applications once we reach 250 members"). Day 1 was a phone filming a monitor; day 3 was "a new ice location": no system, no payoff.

## 4. How they end
Scripted narrated videos: a spoken CTA in the last seconds on 15 of 20 (follow / share / save / Discord / next day), hits and flops alike; 5 end on a punchline instead, among them the two biggest drama videos. Raw pull sessions stop on a reaction. Music-only montages loop (the song restarts with the first shot). Best ending seen (MINE): rvgrim closes the case in one line ("The evidence is public. And Trish is still running the game."), KreekCraft promises the next video ("I'll make a video tomorrow on how to do it").

## 5. Rules for OUR videos (MINE, from the above; these replace the "under 15 s" and "more cuts" rules)
1. Choose the SUBJECT first: a pull with a result, a fight with stakes, a system with a payoff, a day-N build. Editing will not rescue a weak subject.
2. Frame 0 = the biggest power moment of the video (a slam, a flash, a creature bigger than the ship), at full screen. No mood shot, no menu, no black frame in the first second.
3. Two lengths only: a music-only montage 16-25 s that loops, or a narrated story 30-50 s with the voice running most of the time (> 75% of the length).
4. Put a time word or a stake on screen when there is a true one ("1 CARD LEFT", "10 CHESTS", "DAY 3"). Never a fake date.
5. One signature sound bed across a series (the 136 BPM drop track from `docs/research/2026-12-17-music-313.md` is a good candidate: its drop at ~5 s lands where the payoff starts); also export a version without music so he can add a trending in-app sound.
6. Keep the MIX RULE, the word-by-word captions, the spoken CTA: they are the entry ticket.

## 6. FIVE VIDEO IDEAS for our game (only footage the game has; NEW formats or upgrades of his fire votes; first 3 s written out)
Footage ids are from `tools/trailer/factory/clips.json` (real = genuine game footage). Voice per owner 234: jessica.

**V1. DEVLOG SERIES "Day 1 of making a Roblox pirate game"** (NEW format; pattern 1+5, zippythedev). 35-45 s, voice > 80% of the time. Each day = ONE system with a payoff (day 1 the chest ladder, day 2 the Tide Breaker card, day 3 fishing depth, day 4 the Harbour Warden...). Ends "See you on day 2. Discord in bio." Honest: it IS being made.
- 0.0 s: `cal-calamity-slam` full screen (CALAMITY slams, teal flash), title on top DAY 1 / MAKING A ROBLOX PIRATE GAME (word-by-word).
- 0.1 s VO: "Day one of making a Roblox pirate game."
- 1.4 s: cut to `cal-chest-lands` (the Kraken's Chest lands). VO: "Today: a chest that keeps upgrading."
- 2.6 s: `cal-luck-climb` starts (x1.15 -> x36,366), caption LUCK x36,366. Then the ladder explained in 3 steps while it climbs.

**V2. "10 CHESTS. ONE OF THEM IS CALAMITY."** (upgrade of "guess the rarity" and the chest videos; pattern 3, lonthelast's pull session). 30-40 s, a counter 10 -> 1 at the top, the real odds on screen (1 IN 80,000 from the end card), near misses (EPIC, LEGENDARY), the anticlimax COMMON as a laugh, CALAMITY on the last chest.
- 0.0 s: `cal-great-wave` 0.6 s flash-forward (THE GREAT WAVE, x26,021,529) under the caption ONE OF THESE IS CALAMITY.
- 0.6 s: hard cut to `common-open` (plain chest, COMMON). Counter 10 CHESTS LEFT. VO: "Ten chests. One of them is that."
- 2.0 s: `common-card` (THE BILGE CUTLASS, 1 in 19). VO: "...that is not that."
- 3.0 s: counter 9, `gold-ladder` starts.

**V3. "LEVEL 1 vs MAX: Tide Breaker"** (NEW format; pattern 2+5, powblo's big numbers). 18-22 s, music only (the drop track, the drop on the first max hit), giant numbers, loops. Honest contrast from the real fight page: small first hits vs the ultimate.
- 0.0 s: `gp3-final` (white flash, 261,744 x7 HITS slam) full screen, caption MAX.
- 0.9 s: smash cut to `gp1-hit` (first hits 151 / 105), caption LEVEL 1. Beat of silence (MIX RULE).
- 1.7 s: `gp3-card` (TIDE BREAKER card + face band), caption WATCH THIS.
- 3.0 s: the drop: `gp3-hits` 41,328 -> 123,984, numbers counting at 3x the size.

**V4. "Both my crew are down. I have one card."** (NEW format: one real boss fight told as a story; pattern 4, rvgrim's stakes). 35-45 s, narrated, from a NEW film of the Harbour Warden stage III (the game really does this: captain at 15.9%, LAST STAND, SECOND WIND, both crew DOWN, GAME-REFERENCE section 4). Film it first with `tools/trailer/film.js`; the clip does not exist in clips.json yet.
- 0.0 s: the captain's HP bar red with LAST STAND flashing, full screen, caption 1 CARD LEFT.
- 0.1 s VO: "Both my crew are down. I have one card."
- 1.5 s: the Warden winding up a hit, slow (0.5x). VO: "If I fire it now, I lose."
- 2.8 s: the card held, pulsing. VO: "So I waited." (the wait is the story; the payoff ~25 s later is the card at the right moment, the Warden falling, the chest dropping)

**V5. "How deep can you go?" depth run** (upgrade of his fire votes "my secret fishing spot" and "a fish stole my rod"; pattern 2+3). 30-35 s, narrated, a depth counter 0 -> 5,840 M on the side, each zone a beat, SOMETHING HUGE at the bottom, the RAINBOW MYTHICAL 1 IN 625,000.
- 0.0 s: `f2m-hit` (MYTHICAL hit, 1.5x punch) full screen, caption 5,840 M DOWN.
- 0.6 s: cut to `f2m-pier` (the rod across the frame, HOW DEEP CAN YOU GO?). VO: "The deeper you go, the rarer it gets."
- 1.8 s: `f2r-depths` starts (SHALLOWS 410 M ...), counter running. VO: "Shallows. Boring."
- 3.0 s: REEF, counter 1,200 M, music builds to the drop on THE ABYSS.

## 7. What was NOT checked (honest limits)
- No retention curves (only the creator sees them); views are the outcome measured, and views also depend on the algorithm's luck and timing.
- 43 videos, 12 hit/flop pairs from 6 creators: patterns, not proof. Two benkucremoso flops are 1 and 5 days old (views may still grow).
- Music vs game sound under the voice was not separated automatically (only "is there a continuous bed": yes on 36 of 43).
- YouTube Shorts were nearly impossible to download from this cloud IP (bot check after ~6 files), so the sample is mostly TikTok; tag and search pages need a login, so creators were found by web search (a selection bias toward creators who show up in search).
- The hit/flop coding of frame 0 is mine (BY EYE), done before looking at the cut numbers but after knowing the views.
