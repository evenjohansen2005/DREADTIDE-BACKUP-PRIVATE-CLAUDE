# NOTES: brief 318-V organic TikTok clips (Opus 5.5 helper, 2026-12-17 08:53-10:30 UTC, machine time)
Brief: docs/briefs/318-V-ORGANIC-TIKTOK-CLIPS.md, plus three orchestrator changes in the run: owner 331 (four concepts from the video study, best three made, a no-music version of each), owner 334 (English captions only), owner 335 (invented scenes allowed; not used: every frame here is the game's own footage).
Ranking of the four scripts BEFORE filming: SCRIPTS-RANKED.md. Scripts: SCRIPT-V2.md, SCRIPT-V1.md, SCRIPT-V3.md, SCRIPT-A.md (written, not made).

## What was made (all 1080x1920, 30 fps, under 9.5 MB, DREADTIDE outro L2, -15 LUFS)
| file | length | sent to the feed? |
|---|---|---|
| v2-ten-chests.mp4 (+ -nomusic) | 40.5 s (body 36.0) | YES, both: docs/videos/loop/c318/10-chests-one-is-calamity.mp4 and ...-no-music-add-a-trending-sound.mp4 |
| v1-devlog-day-1.mp4 (+ -nomusic) | 42.0 s (body 37.5) | NO (judge median 7) |
| v3-before-after.mp4 (+ -nomusic) | 21.8 s (body 17.3) | NO (judge median 6) |
Contact sheets (2 fps, every second looked at): *-sheet.png. Recipes, specs, the film jobs and the scripts that made them: recipes/ (bin/ = assemble.py, comp.py, vfilm.js, capfrom.py, fit.sh, the v1/v2 spec builders).

## How the footage was made (repeatable)
- Frozen copy: `cp -a docs/redesign/v3 <scratch>/318v/frozen/` (cp instead of `git archive`: the orchestrator said no git), served with `python3 -m http.server 8782` from frozen/v3 (stopped by its PID at the end).
- The REAL fight (chest2 in slice2): `slice2/chest2/tools/film.js kraken-calamity 5 6 6 7 equip 500` on the frozen copy, port changed to 8782 and its two mouse clicks replaced by `CHEST2.claim()` / `CHEST2.choose()` (the HUD moved: its old CLAIM click at 322,676 now lands on ARMORY and left the page; that is a bug in the tool, frozen copy only). KEEP=1 kept the 1541 PNG frames. Also filmed: diamond-legendary, gold-epic, regular-common x2, kraken-mythical, gold-rare, regular-uncommon (not used).
- The chest reveal in 9:16: `fxkit/pages/trailer/reveal-vertical/reveal.html` driven by `recipes/bin/vfilm.js` (REVEAL.play(opts) + REVEAL.seek(t) per output frame = exact frames, any speed with no blending). On the frozen copy the page was missing jersey25.woff2, deck-*.png, busts_captain.png, weapons/ (copied in from shared/, reveal4v2/, chest2/); warden.png exists nowhere (only the kill intro uses it; not filmed).
- Ten real pulls (jobs2.json + jobs4.json): REGULAR>COMMON x2, GOLD>UNCOMMON, REGULAR>RARE, GOLD>RARE, GOLD>EPIC, DIAMOND>EPIC, DEEP-SEA>LEGENDARY, RUBY>MYTHICAL (1 in 3,333), KRAKEN'S>CALAMITY (1 in 80,000). Results set with the page's test options (a staged session); every number on screen is the game's model.
- Pixel scaling: the fight is cropped 360x640 and scaled 3x NEAREST; the reveal is native 1080x1920. render.py gets a ready 1080x1920 body in "fill" mode (identity, no push/punch/zoom). Checked: edge sharpness of the final >= the body on sampled frames (V2 2.9 vs 2.7, V1 3.0 vs 2.8, V3 1.98 vs 1.82): 0 blurred pixel art. The 2x band (540x720) was tried for the 16:9 reveal and REJECTED: the rarity words are ~670 px wide and get cut.
- Text: drawn by assemble.py in Jersey 25 (counter, DAY 1, captions at y 1725 in a dark box), so nothing collides with the game's LUCK number (render.py's caption zone ends at y 1530, right on it).
- Sound: voice = ElevenLabs Jessica eleven_v3 via render.py (cached in tools/trailer/factory/voicecache/); music = library only (V2 13-calamity-synth, V1 09-chiptune-adventure, V3 01-hype-trap: three different tracks), MIX RULE by render.py (duck, gap 0.3 s before hit_at, -15 LUFS). The factory's sfx folder docs/videos/trailer/sfx does not exist in this repo (tools/README says so), so render.py's sfx were silent; I synthesised impact/slam/whoosh/tick/riser/glitch with ffmpeg sine+noise (recipes/sfx-synth). They are plain, not designed sounds: only he judges sound.
- No-music versions: render.py forces a bed when "music" is empty (owner 242), so the -nomusic recipes pass a silent wav as the bed. Voice + sfx stay.
- Size: two-pass x264 (recipes/bin/fit.sh) to ~9 MB.

## Judge: (1) measured
| clip | shots.py | first shot | frame 0 | qc.py | blur | words readable at phone size |
|---|---|---|---|---|---|---|
| V2 | 24 shots, avg 1.78 s | 0.90 s HOOK OK | CALAMITY slam, teal jaws, luck x102,859 + "ONE OF THESE IS CALAMITY" | WARN (length only) | none | counter 112 px, yes |
| V1 | 13 shots, avg 3.23 s | 0.90 s HOOK OK | the same CALAMITY slam + DAY 1 | WARN (length only) | none | captions 96 px boxed, yes |
| V3 | 11 shots, avg 1.98 s | 1.00 s HOOK OK | +1,625% DAMAGE / 2,553 at 3x + AFTER | PASS | none | yes |
qc "length" WARN is the factory's old 8-13 s rule; the playbook's measured hits are 30-70 s narrated, 16-33 s montage.
Speech-to-text: every V2 and V1 line heard (V1 line "sixteen hundred percent" heard as "1600", coverage 0.89). V1 voice covers 77% of the body (28.7 of 37.4 s).

## Judge: (2) three viewers (my own scoring, 1-10 "watch to the end / follow"; not a panel)
| clip | Roblox kid 11 | anime fan 16 | scroller 25 | median | why |
|---|---|---|---|---|---|
| V2 ten chests | 8 (END) | 8 (END) | 7 (swipe ~20 s, in the run of small chests 8-9) | **8 PASS** | a pull with a counter and the answer promised in frame 0; near misses at 8 and 9; "Last chest." is a real stake |
| V1 devlog day 1 | 7 (swipe ~24 s) | 7 (swipe ~30 s) | 7 (END) | 7 FAIL | same footage and same payoff as V2, told slower; the first 7 s is a small fight before the system starts; ends on a lone enemy, the captain out of frame; an AI voice says "I" as the developer |
| V3 before/after | 7 (END, it is short) | 6 (swipe ~10 s) | 6 (swipe ~4 s, the Warden/chest-arrives seconds are low action) | 6 FAIL | the AFTER/BEFORE order needs a beat to decode; the cuts are not on the music's beat; 3x fight frames are busy with HUD cards |

## (3) Looked at every second (2 fps sheets) and fixed once
- V2: chests 1-7 were 11.6 s of near-identical climbs from COMMON: each now starts at its last tier, sped 1.3-1.5x (-4 s); chest 9 re-filmed as a RUBY chest (it was a second KRAKEN'S chest = the same picture as chest 10); chests 8-9 start after the type ladder; two reactions added ("Epic!", "Epic... again."); the end card held so "1 in 80,000" reads 2 s.
- V1: a 1.0 s black (qc FAIL) cut to 0.27 s; the last shot panned from the captain to the hit (it was an empty deck); captions moved off the game's LUCK number; "SEE YOU ON DAY 2" moved off the game's weapon band; three short lines added to lift the voice from 66% to 77%.
- V3: qc black FAIL fixed (0.8 s -> 0.27 s); BEFORE moved off the Warden's BREAK plate; CALAMITY + luck sped 1.25x.

## Sent (dry run first, his private feed only)
10:27 UTC `python3 tools/discord/feed.py --dry`: "WOULD POST docs/videos/loop/c318/10-chests-one-is-calamity.mp4", "WOULD POST docs/videos/loop/c318/10-chests-one-is-calamity-no-music-add-a-trending-sound.mp4", "would post: 2" = exactly my two files. (docs/videos/loop/c318-wip/DRAFT-*.mp4, 3 files I did not make, written 10:00 UTC, are already in feed-state.json, so the feed did not list them.)
Then `python3 tools/discord/feed.py --once`: result below.
Result 10:27 UTC: "posted 10-chests-one-is-calamity.mp4", "posted 10-chests-one-is-calamity-no-music-add-a-trending-sound.mp4", "posted 2". Nothing else was sent anywhere.

## Not checked
No real viewers or AI panel (the scores above are mine alone); his ear on the synthesised sfx and the mixes; the outro's own sound; how TikTok's overlays sit on the counter (y 1715) on a real phone; the vertical reveal is the reveal page (the same chest code as the fight), not the fight page itself (the fight's own reveal is 16:9 and its words do not fit a whole-pixel 9:16 crop); V1/V3 not sent, their files are here for him to look at if he wants.
