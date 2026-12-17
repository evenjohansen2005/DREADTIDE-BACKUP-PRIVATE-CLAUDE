# Brief 088: the Harbour Warden hurts the captain MORE than the mobs do, and each of his 3 stages a bit more (numbers only, no art).
Written 2026-12-15 19:35 UTC by Opus 5.5 (brainstorm 52 #4; finish-line points 2-3). Helper: Opus 5.5, medium effort.
GOAL (one sentence, what he will SEE differently): in a boss fight the captain's health bar drops lower than in any mob wave, and lower in stage 3 than in stage 1, without the boss fight getting longer or the captain dying often on AUTO.

## His words (verbatim, with OWNER-LOG entry numbers; never paraphrase as a quote)
- "It must feel like its dangerous, GOOD animations, like regular enemies might have basic skill animations to attack you / your crew, but the boss must be very well animated." (entry 103)
- "Perhaps it has stages, like it has 3 bars, each a bit more dangerous, but remember they're going to defeat TONS of bosses, so not like TOO crazy, but still very cool." (entry 103)

## What is known (measured by me, tools/danger-probe.js: 3 AUTO runs x 100 real s at FAST 3, about 3 bosses and 45 kills each; live page 2026-12-15, runs at about 19:01 and 19:30 UTC)
- Captain's lowest HP in mob fights (`SLICE.test.stats().minFight`): 0.34-0.49. In boss fights (`minBoss`): 0.44-0.71. The boss is the LEAST dangerous part of the fight.
- Crew downs 4-10 per run (max 2 at once). Defeats: 0. Errors: 0.
- Knobs (slice.js KN, lines ~20-40): tiers.boss { hp 5200, dmg 95, gap [1300, 1800] } (SWING = dmg, shared with a mate), throwDmg 80 (THROW and REACH's two contacts), blowDmg 0.25 of our max HP (SLAM), stageSpd [1, 0.75, 0.6], crewHp 220, crewShare 0.4; mobs: regular dmg 70 gap [900, 1300], elite dmg 110.
- The Warden targets the crew first (an existing rule): keep it. When crew are down he hits the captain.

## Read first (only these, in this order)
1. docs/briefs/COMMON.md, docs/DISLIKES.md.
2. `tools/danger-probe.js` (run it: `node tools/danger-probe.js 5 100` = live on 8767; `BASE=http://127.0.0.1:8765 node tools/danger-probe.js 5 100` = your source).
3. `slice2/slice.js`: the KN block (lines ~20-50), the boss move choice and targets (search `planNext`, `bossContact`, `hurtHero`), the rage/stage code (search `rage`, `setStage`, `stageSpd`).

## Files you own (and ONLY these)
- `slice2/slice.js`: KN numbers, and the boss's damage/targeting code ONLY if a number cannot do it (say why). A copy of the probe in `/tmp/claude-0/s/856526756403/scratchpad/b088/` if you need a per-stage breakdown (do not edit tools/danger-probe.js).
- Do NOT edit: `warden.js` (no new moves, no animation change), `wpn.js`, `ultshow.js`, `world.js`, `deaths.js`, `defeat.js` / `defeat.css` (lane J: never touch, never copy), engine files.
- PRE-MORTEM (me): this changes balance numbers only; numbers are placeholders until the economy simulators exist (brainstorm 50), so keep every change a KN number with a comment "brief 088: was X".

## What to change (numbers are the spec; measure with 5 runs x 100 s at FAST 3, live vs yours)
1. BOSS > MOBS: median minBoss at least 0.05 BELOW median minFight, and median minBoss in 0.25-0.40.
2. STAGES RISE: the captain's lowest HP per boss stage (1, 2, 3) falls from stage to stage (print the per-stage medians), "each a bit more dangerous" (entry 103).
3. NOT TOO CRAZY: AUTO defeats at most 1 in 5 runs; the time spent in boss fights (probe 'boss' samples) within +-15% of live; mob fights unchanged (median minFight within +-0.05 of live).
4. Crew-first targeting unchanged; the crew may go down more often in boss fights (print crew downs).

## Do NOT
No phone, no sound, no new systems, moves, buttons or words; no animation or art change; nothing outside the owned files; no publish.

## Check (desk 1280x720 only; from /home/user/Ny mappe; servers 8765 / 8767)
- Page errors, console errors, failed requests all 0 (the probe prints errors) for default and `?boss=1`.
- Print a table: live vs yours for minFight, minBoss, per-stage minBoss, crew downs, defeats, boss samples, kills.
- One strip (16 frames at 50 ms) of a stage-3 Warden blow landing on the captain (his HP bar dropping). LOOK at it enlarged.

## Report (under 150 words, weakest first)
The table, each KN change "was -> now", what still misses a target, the files changed, what you did NOT check (MANUAL play, real speed vs FAST 3). No praise. One round, then stop.

## After the report (for me, not the helper)
Run the probe myself (live vs new, 5 runs), look at the strip, ship.py prepare -> publish -> record; tell him the before/after numbers and that his feel decides.

## Rules added 2026-12-15 (brainstorm 43, entry 138: "make sure those helpers are insanely good")
- What HIS EYE should see first: the captain's bar dropping hard when the Warden's blow lands, harder in stage 3.
- DO NOT INVENT: no new system, button, currency or label.
- For anything that fights: every Warden move keeps its look and timing; only how much it hurts changes.
- VARIATIONS: not for a pure numbers round.
- After the report (me): read the output file, verify two claims in the source, look at the picture enlarged, md5-check what a publish would send, log "checked: yes, how".
