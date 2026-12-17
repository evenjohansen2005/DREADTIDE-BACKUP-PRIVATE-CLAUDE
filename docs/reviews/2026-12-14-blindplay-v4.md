# BLIND PLAYER test, FIGHT v4 (brief 052, 2026-12-14 21:49-21:51 UTC)

Three fresh sonnet players each got only `PLAYER.md` and the two commands. They played `fight/lab/v4/index.html` at 844x390 for 25 taps each (p2 stopped at 24). Nobody helped them.

**Build played:** all three sessions loaded the page between 21:49:12 and 21:49:19 UTC (toy.js md5 `99a05b28`, mtime 21:48:46). The other helper changed toy.js again at about 21:49:28 (md5 `41600f61`). Each session keeps its one browser, so none of the three saw that later change. Re-run to judge the repaired build.

**Deviation:** I run as a sub-agent and had no Agent tool. Each player was a headless `claude -p --model sonnet` process, which is just as fresh. Its permissions were `node play.js shot <s>`, `node play.js tap <s>:*` and Read of its own folder, with the logs blocked. The transcripts show no other command.

**Pacing:** the game is frozen between commands and runs only during each tap's 2 s. A slow thinker therefore plays what a child tapping every 2 s would see. 25 taps is about 50 s of game. Under this pacing the run is deterministic, which explains why the three logs agree tap for tap wherever the players chose the same tap.

## Per player
Each prediction was marked wrong when the tap did something other than what the line said, or did nothing when the line expected an effect. "Hit" is the game's own tap log.

| | p1 | p2 | p3 |
|---|---|---|---|
| taps until first skill the player fired | 2 (FRUIT, the TAP hand) | 2 (FRUIT) | 2 (FRUIT) |
| taps until first purchase by the player | 4 (GUNS, via the CREW button) | 4 (GUNS) | 4 (GUNS) |
| skills fired by player / by the game itself in the same time | 4 / 12 | 3 / 12 | 4 / 11 |
| purchases by player / auto | 2 / 1 (BUNKS bought itself) | 3 / 0 | 3 / 0 |
| taps that hit nothing at all | 13 of 25 | 12 of 24 | 8 of 25 |
| wrong predictions | 17 of 25 | 15 of 24 | 16 of 25 |

**p1, three worst predictions.**
- Tap 4, "call my crew to help": it bought GUNS. The buy button is labelled CREW.
- Taps 21, 22, 25, "tap BUNKS to upgrade it": nothing happened, three times on an already bought room sign.
- Tap 16, "tap the BUNKS 140 price tag and buy it": the price plate is not a hit area. BUNKS bought itself in the same 2 s, so he believes the tap worked.

**p1, answers.**
- Goal: "beat the ships to get to the boss" (SHIP 5/6, BOSS IN 1).
- Coins: "buy the rooms, more little people showed up, not sure what each did".
- Buttons: CREW "calls the crew to fight"; PUNCH, SLASH, FRUIT and ULT are attacks; VIEW zooms.
- Rooms: "the game never told me, so I'm guessing".
- Most confused: tap 7, "coins dropped, didn't see what I bought; the screen moved, rooms slid off".
- Keep playing: "kind of; the fight seems to happen by itself".

**p2, three worst predictions.**
- Tap 7, "tap the price tag to buy GALLEY": nothing. The plate is not tappable, and the camera eased out during the tap.
- Taps 12 to 14, "BRIG / HOLD will let me buy or use it": nothing, three times.
- Tap 20, "ULT will do a giant attack": denied (charging), with no reason shown.

**p2, answers.**
- Goal: "beat ships, after 6 a boss".
- Coins: "rooms; nobody told me what each one gave; MAX means?".
- Buttons: CREW "I thought it would show my crew, just a tiny effect"; attacks; VIEW zooms; "couldn't tell what my taps changed".
- Rooms: "BRIG and HOLD did nothing".
- Most confused: tap 7, the zoom moved and the tap missed.
- Keep playing: "a bit; I'd get bored if I couldn't tell I'm getting stronger".

**p3, three worst predictions.**
- Taps 4 and 8, "this will open the crew": it bought GUNS, then GALLEY. He never learned that CREW buys.
- Tap 7, "buy GALLEY for 60 since I have 85": nothing, and the coins went up.
- Tap 24, "SLASH, since it has a 40 on it": denied. The "40" was a damage number floating above the button row, read as a price or cost.

**p3, answers.**
- Goal: "beat ships one after another, demon is the boss, not totally sure".
- Coins: "upgrades for the rooms; I didn't see what each did".
- Buttons: CREW buys crew and later said MAX; the four attacks "I couldn't tell how they differ"; VIEW "red dot, never found out why".
- Rooms: "not sure".
- Most confused: tap 7 (above) and tap 9, "coins dropped a lot, didn't see what I got".
- Keep playing: "a little; the game seemed to play itself, I wasn't in charge".

## Top five faults by frequency
1. **Dead taps on the rooms and their signs: 33 of 74 taps hit nothing.** All 3 players tried BRIG, HOLD, GUNS, GALLEY and BUNKS (signs and room bodies) again and again. A sign does something only while its job is the next one for sale. The tap gives no feedback and no "not now".
2. **Nobody can say what a purchase gave: 3/3.** The answers were "more little people", "didn't see what I got" and "MAX means?". The job's effect (gunner fires, cook's plate heals, bunk hands load) is not read as caused by the buy. "+15" and "+30" were not understood (3/3).
3. **The buy button says CREW but buys a room's job: 3/3 predicted "show/call my crew".** The price plate above it ("GALLEY 60") looks like the button but is not a hit area: p1 tap 16, p2 tap 7, p3 tap 7.
4. **The camera moves under the finger: 3/3 named tap 7 as the most confused moment.** The auto camera eases between DECK and SHIP during a tap, so signs slide or leave the screen ("rooms slid off, I couldn't find BUNKS").
5. **"The game plays itself": 3/3.** Over the same time the game fired 35 skills by itself and the players fired 11. Denied taps on charging skills (4) show no reason. A damage "40" floating over the button row was read as a price (p3). The VIEW lock pin was read as a notification "red dot" (3/3), and SPLIT was expected to be "zoom out".

**What worked.**
- The TAP hand teaches. All three fired their first skill at tap 2 and bought at tap 4, both by following it.
- The goal was read 3/3: "beat the ships, then the boss" from SHIP n/6 and BOSS IN n. None knew what winning gives.
- 0 page errors.

## How to rerun on any page URL (from the repo root)
```
# one player (fresh headless sonnet; leaves runs/<session>/shots, taps.jsonl, transcript.jsonl, answers.md)
bash docs/redesign/v3/fxkit/tools/blindplay/run-player.sh p1 fxkit/pages/fight/lab/v4/index.html
# three at once: change the session names (old runs/<name> folders are reused, so pick new names or delete them)
# a full URL also works; a path is taken under the preview server root docs/redesign/v3 (started on 127.0.0.1:8765 if down)
node docs/redesign/v3/fxkit/tools/blindplay/summarize.js p1 p2 p3     # per-tap table: prediction vs hit, first skill/buy, auto actions
# manual driving: node .../play.js open <s> <url> [--live] ; shot <s> ; tap <s> <x> <y> ; log <s> ; close <s>
```
Files: `docs/redesign/v3/fxkit/tools/blindplay/` (`play.js`, `PLAYER.md`, `run-player.sh`, `summarize.js`, and `runs/p1..p3` with every screenshot and log). The skill, buy and event fields come from `window.TOY.state()`, read-only. On a page without `TOY` the log keeps only the element under the finger, and nothing is frozen.

## What the harness cannot see
- Motion and sound between the stills: the players see one frame after each tap.
- Real time pressure, because the game is frozen while they think (use `--live` to change that).
- Gestures: drag, long-press and multi-touch.
- A real child's reading level. Sonnet reads every word on screen.
- Independent players. All three are the same model on a deterministic run, and their first six taps were identical. Run more players, or `--live`, for spread.
- Whether a prediction was "wrong" was judged by me from the player's line against the game log.
