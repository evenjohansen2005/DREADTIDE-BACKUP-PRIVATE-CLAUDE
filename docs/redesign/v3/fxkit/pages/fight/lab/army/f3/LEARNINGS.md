# f3 LEARNINGS (flow builder f3, THE FIRST CALAMITY), 2026-12-16 19:52 UTC

## What I tried (four filmed versions, watch + strip of each in versions/)
- v1 (90.3 s): the whole edit working end to end. Judged on consecutive frames: the titles were cut in half (a canvas `source-in` fill wiped the lower part of every glyph: use `source-atop` for layered fills on a mask), the HUD exit was 0.9 s (too fast to read), every b14 omen ran on into its own flat deck shot, b06 still shattered its own eclipse (not the MYTHICAL we had just seen), the return ended on 3.5 s of a dead standoff (the captured wave never attacked), the WEAPON card picture was too dark to read.
- v2 (90.5 s): fixes: omens cut before their deck shots; b06 fed b04's picture + a 500 ms camera tilt; a frost-line wipe on b08's plain cut; moonlight shafts in b08; the HUD exit stretched to 1.4 s; the capture fixed (see below).
- v3 (94.7 s): owner 188: the BIG LUCK in the centre (b12's layouts up to ~1,000 px wide) with all five of b12's rises.
- v4 FINAL (95.9 s): owner 189 (the kill, the victory and the CLAIM each get their own beat) and owner 190 (LUCK = the chest's luck: x1,000 -> MYTHICAL x2 -> CALAMITY x10 = 1 in 20,000). Three BIG LUCK moments, each a real rise.
- HONESTY (tools/honesty.js, v4): 1,682 frames identical to `?out=stay` from 0 to the resolve at 54,056 ms; the first difference IS the resolve. PASS.

## What WORKED and why
- An EDIT of live pieces (hidden iframes, seeked per frame) instead of re-implementing them: 10 pieces assembled in an afternoon, each keeps its own code and look, every fix is a listed string edit in `tools/mkcopies.py` (asserted to match exactly once). `<base href>` in the copy's index.html lets a copied piece find its own art without touching the original. Filming 96 s at 30 fps took 3.7 minutes.
- Capturing the REAL game instead of imitating it: `SLICE.pause(true)` + `SLICE.test.adv(33.3)` steps the fight deterministically (do NOT use `test.hold`: it stops all new moves). The HUD is a DOM layer: hide `#fight`, `omitBackground`, cut each piece by its DOM box (+3 px margin keeps the drop shadows).
- The real game already breaks the boss plate in two at the kill: letting those halves FLY APART is a better exit than anything I designed.
- The WEAPON card that hesitates before it leaves, and comes back last, changed (shine, NEW!, rings): the reward is told by the UI itself.
- The omen IS the resolve: an omen cut-away (b14) is the cleanest honest tell; the CALAMITY omen's frozen fish rhymes with b06's freeze.
- Night -> light along the climb (kraken night, spotlight seals, pre-dawn EPIC, sunrise omen, heaven) gives the low ladder a direction for free.

## What FAILED and why
- `SLICE.test.jump(6)` while an enemy holds the attack token leaves the new wave standing idle forever (the token is never released). Jump only when `test.whyNot()` no longer starts with "tok".
- My first opening went kill -> titles -> cinematic in 3.6 s: the owner (189, on f2) named exactly this. A reward needs its own BEAT and its own TAP.
- My first luck was b12's x311,040 built from thunder and a kraken kiss: the owner (190) defined luck as the chest's own luck, so fighting causes are out. Numbers in four pieces had to change.
- The chest at the arrival close (b15 P5, r2d rung 1) is 220 px: the one place under 240. The flow is 83 s from the fall to EQUIP NOW (guide 55-75): the owner's three new asks added about 10 s.
- The victory beat stands on a frozen world frame (w138); only the UI moves (the captured death ends where the old chest would drop).

## What surprised me
- A per-pixel "2nd darkest of 4 frames" bakes a clean still out of a busy hold (rain and flying scraps vanish).
- Seeking pieces is exact enough that the honesty check passes across 10 iframes and 54 s with zero tolerance.
- b12 sometimes never reports ready (an image bake race); reloading its iframe after 15 s fixes it.

## The 3 things the next army should DO
1. Build the merge as an edit of live pieces (iframe + seek + `<base href>` copies), and keep a `mkcopies`-style list of every change.
2. Give every reward its own beat and its own tap: KILL (2-2.5 s, freeze hit, BOSS DEFEATED holds) -> VICTORY (stamp + gold/XP tick) -> CLAIM (sealed chest, tap) -> cinematic.
3. Every luck RISE = the centre: old value flies in big, the cause tag slams and multiplies, reels lock digit by digit, pop, then dock; the piece's own docked counter must then show the new real number.

## The 3 things it should NEVER do
1. Never cut a piece in the middle of its own consequence shot (b14's deck shots after an omen): end each piece on its own picture.
2. Never let the HUD leave or return in under ~1.2 s, or as one global fade: one piece at a time, the WEAPON card last.
3. Never show a luck number that a cause outside the chest made (owner 190), and never let a docked counter disagree with the centre moment it came from.
