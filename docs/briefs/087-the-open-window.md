# Brief 087: when the Harbour Warden is OPEN (x1.5 after each of his moves), you SEE it, and a hit in it shows a bigger gold number (2 variations of the open look).
Written 2026-12-15 18:27 UTC by Opus 5.5 (brainstorm 52; plan from brainstorm 41 ideas 1-2). Helper: Opus 5.5, medium effort. LAUNCH ONLY AFTER brief 086 is shipped (same slice.js).
GOAL (one sentence, what he will SEE differently): after each Warden attack his guard visibly drops for the open window, and a hit landing in it shows a bigger gold number.

## His words (verbatim, with OWNER-LOG entry numbers; never paraphrase as a quote)
- "once we have that one fight page where everything feels perfect, thats when we start branching out IS MY BELIEF" (108)

## What is known (measured 2026-12-15, brainstorm 41; tools/finish-open.js, tools/finish-strip.js)
- slice.js 316: `if (f.tier === 'boss' && f.open) d = Math.round(d * KN.openMul)` (openMul 1.5). `f.open` is true from his last contact (f.cEnd) to the end of the move (lines 576, 613, 615).
- Open windows: SWING 830 ms, THROW 840 ms, SLAM 1,060 ms, REACH 1,730 ms. Nothing draws them: during SWING/THROW/SLAM recovery he reads as still hauling (anchor reeled in), during REACH as idle waiting (pictures: research/2026-12-15-swing-open-window-sheet.png, research/2026-12-15-three-moves-open-window-sheet.png).
- Cards rarely land in the window (AUTO 0 of 5, MANUAL 1 of 9): `canFire` waits 520 ms after any hurt; the token is released 200 ms after the last contact (line ~603).
- Leftover from brief 083: a new arrival can land within 25 art px of a body still dying (4 of 450 samples at ?space=wide; 12 of 450 at ?space=depth).

## Read first (only these, in this order)
1. docs/briefs/COMMON.md, docs/DISLIKES.md, research/2026-12-15-brainstorm-41-when-you-fire.md (ideas 1-3 and "AUTO stays good").
2. `slice2/warden.js`: header (API), `poseAt` (~384), `draw` (~658), the SWING/THROW/SLAM/REACH keyframes.
3. `slice2/slice.js`: 300-320 (damage), 570-620 (boss move, contacts, f.open, token), `canFire`, `numbers()` (~1312, the one number ladder), the wave spawn wait added by brief 083 (search "brief 083").

## Files you own (and ONLY these)
- `slice2/warden.js` (the open look), `slice2/slice.js` (passing the open state to the draw, the gold number, the AUTO timing, the 083 leftover), `slice2/hud.css` only if the number style lives there.
- Do NOT edit: `slice2/defeat.js`, `defeat.css` (lane J, never touch, never copy), `ultshow.js`, `world.js`, `deaths.js`, engine files, m4 files.
- PRE-MORTEM (me, checked 2026-12-15): only slice2/index.html loads slice2/warden.js (boss1 has its own boss1.js), so the change touches the fight page only. Default = variation A; B is a tab.

## What to change (numbers are the spec)
1. THE OPEN LOOK, two variations: `?open=rim` (A, default) and `?open=drag` (B).
   - Both: for the whole of `f.open`, his guard drops: torso 4-6 art px lower, head tilted forward 6-10 degrees, the weapon arm hanging (anchor or chain resting on the deck, not being reeled in), a 1-2 art px stagger in the first 120 ms. Eased in over 120 ms and out over 150 ms when the window ends. The SWING/THROW/SLAM reel-in must move AFTER the window or be shortened so the drop reads; REACH's recovery must read as open, not as idle.
   - A only: a thin gold rim (1 screen px at his scale, colour #FFD36A, alpha 0.7) around his silhouette ONLY while open. No white fill, no full outline flash (white outline is the hit flash).
   - B only: no rim; the anchor drags and scrapes (2-3 dust puffs from the existing dust art) as the open cue.
2. THE NUMBER: a hit on the boss while `f.open` shows its number one step bigger (about +30% size) and in gold (#FFD36A with the usual dark outline), in the same one-number ladder (no second number, no word).
3. AUTO STAYS GOOD: AUTO may fire a ready card into the window: allow a ready card to fire at the boss when `f.open` even inside the 520 ms post-hurt wait. Target (print it): over a 90 s AUTO boss fight, at least 30% of card hits on the boss land in the window (today about 0%). MANUAL taps in the window must always fire.
4. THE 083 LEFTOVER: no new arrival lands within 30 art px of a body that is still dying: 0 such samples in 450 (run my probe: `node /tmp/claude-0/s/856526756403/scratchpad/v083/probe.js wide 45` and `... depth 45` from /home/user/Ny mappe; it prints `nearDying`).

## Do NOT
No phone, no sound, no new systems, no new buttons or words on screen, no change to the x1.5 itself or to move timings except the recovery reel-in in point 1, no white-fill flashes, nothing outside the owned files, no publish.

## Check (desk 1280x720 only; from /home/user/Ny mappe; servers 8765 / 8767)
- Page errors, console errors, failed requests all 0 over 90 s for: default, ?open=drag, ?space=depth, ?ult=tide, ?wpn=starglass (086 is live since 19:09 UTC: m4 weapons via ?wpn; wpn.js is 086's file, do not edit it).
- Strips: 16 frames at 50 ms through the open window of SWING and of REACH, both variations (4 strips). LOOK at them enlarged: does he read as OPEN, not as attacking or idle?
- Print: window hits % (point 3) before and after; the 083 probe counts (point 4); the gold number's size vs a normal one.

## Report (under 150 words, weakest first)
What still reads wrong in the strips, the numbers, the files changed, what you did NOT check. No praise, no quality adjectives. One round, then stop.

## After the report (for me, not the helper)
Look at the 4 strips enlarged, my own probe (errors; window-hit %), ship.py prepare -> publish -> record, tab FIGHT: OPEN WINDOW B (?open=drag); tell him: link, what changed, faults, and that A is the default.

## Rules added 2026-12-15 (brainstorm 43, entry 138: "make sure those helpers are insanely good")
- What HIS EYE should see first: the Warden sagging open right after his blow lands, then the gold number when you hit him in it.
- DO NOT INVENT: no new system, button, currency or label the brief does not name.
- For anything that fights: the Warden's moves still hurt as today; only his recovery looks different.
- VARIATIONS: A (gold rim) and B (anchor drag).
- After the report (me): read the output file, verify two claims in the source, look at the picture enlarged, md5-check what a publish would send, log "checked: yes, how".
