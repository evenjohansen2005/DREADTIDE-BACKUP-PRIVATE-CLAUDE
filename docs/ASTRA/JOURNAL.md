# Astra journal

## 17 December 2026 - 10:36 UTC - Handoff and setup

- Took main b4438d9 as the baseline. The checkout excludes the legacy game. Imported the three intervening owner entries from Claude's late branch through 626359f. The takeover message itself is entry 353. No late gameplay or media imported.
- Read the handoff and charter, owner words 200-349 on main plus the late messages, taste and rejection history, decisions, north star, reward and reveal notes, reference, learning and night records, leave run 1, page gate and both video studies. Treat old screenshots as history. The 528 s quiet stretch came from a bot that repeatedly equipped worse weapons. The three page judges were one reviewer in three roles. Neither is human retention data.
- Isolated Node, Chromium, ffmpeg and Python tooling in LocalAppData/DreadtideDev. Clean quick check 23 passed, 4 failed, 4 skipped. All four failures traced to the ignored p3/1-fresh-fight.png. Regenerated with p3-robot, reran 27 passed, 0 failed, 4 quick-mode skips. Two legacy video checks report missing inputs even on success.
- Running the game robots outside the checkout, retaining logs and frames. P3, weapon identity and one-crew checks clear. Chromium made simultaneous requests that exceeded the default Python server queue. A separate local server on 8766 uses 128 pending connections for the playtest. Move sheet captions require a font fallback on Windows.

## 17 December 2026 | 10:47 UTC | Baseline tests

- Ran p3-robot, p3-weapon, chest-choice-robot, train-robot and onecrew-robot. All passed. For crew-robot, replayed decks, moves and AFK separately via the larger server queue and Windows caption font. 12 decks clean, 28 hit/kill and boss cases clean. Inspected the 49.5 s reel as timed frames. All 13 moves show up. Biscuit and Moonfall read instantly. I had to zoom in to read Gulls.
- AFK is diagnostic. The robot prints 2035 vs 3003 and 2400 vs 3472 per hour. Inspect the sampled save vs active-time measurement before changing the economy. No page errors in either sample.
- The first run from a clean clone needs a tracked screenshot. The Linux-only font crashed the move sheet on Windows. Fix both after the playtest.

## 17 December 2026 | 11:01 UTC | First voyage

- [23m16s playtest](RUN.md) in one new save. 11 pages, ten chests, one wave 20 loss, paused at wave 51. Inspected the 13 move reel separately. Posted [first report](FIRST-REPORT.md), ranked backlog and questions.
- Key findings are the uncounted boss weapons, dead Fruit card, false locks, a first fish sale worth 298,108 and one boss repeated ten times. Kept the late training multiplier out. No game code changed yet.

## 17 December 2026 | 11:06 UTC | Portable checks

- Committed the baseline p3 robot's opening screenshot as a fixture. The quick suite no longer expects an ignored output. 23 pass / 4 fail / 4 skip on a clean checkout became 27 pass / 0 fail / 4 skip without the ignored file. Pixel grid 95%. The moving frame from my own run scored 79%, so I kept the test's original subject and threshold.
- The crew report uses Arial Bold on Windows. Pillow found the font. This affects proof labels only. The quick suite skips the media factory, judge, outro and browser groups. Run the game robots separately.

## 17 December 2026 | 11:08 UTC | Honest controls

- A tap on [EMPTY](changes/empty.png) explains the socket and leaves the battle running. [AUTO](changes/auto.png) drops the padlock after unlock. The HUD canvas rule had overridden the icon rule. Preserved the shared navigation. No timers or combat balance changed.
- [Story](changes/story.png) no longer promises wave 10. Both unavailable [Crew](changes/crew.png) slots say CLOSED. Their tap explains the current two-mate limit.
- New game/voyage-robot.js exercises real clicks and then a saved wave 6 fixture. The opening hides the whole HUD, so the check waits for the button itself. Passed with no page errors. Windows crew proof also rendered 12 deck cases with zero errors.

## 17 December 2026 | 11:12 UTC | The blade I earned

- [Before](first-voyage/collection.png) the left half shows my Mythical Fang, while the right counts 1/27 and 0 Mythicals. [After](changes/fang.png) the same loadout shows 2/8 and the Fang in hand at 2,900. [Harpoon](changes/harpoon.png) reads 3/8, B, +1, one star and 233. My Weapons sorts by power. Collection has fixed positions. The latter is for seeing what is missing.
- Judged three rendered takes at full resolution. The [list](changes/ledger-crop.png) shrinks the blades too far. The [vertical rack](changes/vertical-crop.png) makes players turn their heads to read. Chose the four-by-two cabinet with the original sprites at 2x and [unowned silhouettes](changes/unknown.png).
- Browser checks passed on fresh, Fang, upgraded Harpoon and legacy saves. Archive retains old claims without counting those rows toward the current eight. The standalone lab still has 27. Removed the fictitious weapon count from the reveal. The existing reveal score still uses historical pool sizes. Its meaning needs a separate review.
- The save, weapon round trip, TRAIN and crew integration checks passed. No loot, grade, price or drop logic changed here.

## 17 December 2026 | 11:16 UTC | Fishing wallet

- Reproduced the first [angelfish](changes/fish-before.png) in Playwright with its weight draw held fixed. The original earned exactly 298108.33468176785. [Same catch](changes/fish-after.png) earns 37. SELL ALL paid exactly 37. The wallet went 6017 to 6054. No adjustment to existing balances.
- Removed three mock boss clears and converted thousands to coins only in the shared game. Round once per fish. The [Brass Rod](changes/rod-after.png) costs 31 instead of [250000](changes/rod-before.png). A Hook upgrade costs 7. The bag, lock, rod ownership, selected rod and upgrades share the save. Returned with 6016, two 41-coin fish with distinct IDs and the purchased gear. Standalone Brass remained 250000. Matched source and served JS. No artwork, cast controls or audio changed.
- The 31 and 7 are first-pass tuning. Test an hour of varied catches and compare Forge iron and TRAIN before raising damage. The price fix is measured, hourly balance is open. The last two existing game checks passed, including 28 hit, kill and Warden cases. The full tool suite found a Windows import failure in the offline video pipeline.

## 17 December 2026 | 11:18 UTC | Offline tools

- The full suite failed render, then both consumers of the missing MP4. Added a Windows byte lock for cache writes and retained flock on Unix. A second Python process was denied while locked and acquired it after release. Replaced the isolated 2018 FFmpeg binary with the locally available 7.1 build for the audio mixer. No voice requests.
- Full selftest 35 passed / 0 failed / 0 skipped. GPU cost warns on the four-second warm-up. The one-second proof clip is short and dark. Two older video check commands return success while reporting absent inputs. These are tool checks only.

## 17 December 2026 | 11:21 UTC | Measure AFK on one clock

- The old robot sampled a live rate, set an unused window variable, then compared against the previous save. The new check requests a normal save through AUTO and computes 15% of that exact saved window. Allows one coin for rounded milliseconds and hundredths. It fails on a short or inconsistent sample.
- Wave 1 start, previous 1778, snapshot 447.98 in 92776 ms, saved 2607 and expected 2607. Wave 6 start, previous 2122, snapshot 439.18 in 75864 ms, saved 3126 and expected 3126. No page errors. A player can still see an old rate until the next save. No change to the AFK formula.
