# Sound batch 2 (brief 080, lane D), 2026-12-15. Stylised: cartoon / arcade / toy-like. Desk 1280x720 only. Only the owner judges sound.
Owner on batch 1 (realistic ElevenLabs): "mostly all bad". Wanted: "ROBLOX fitting sound effects, like goofy, funny, cool, not HYPER realistic sounds."

## Repeat (from `slice2/snd/`, then from `/home/user/Ny mappe` with the server on 8765)
1. `node synth.js` -> `v2/raw-synth/*.wav` (46 sounds made in code: oscillators, seeded noise, biquads, envelopes; deterministic).
2. `node gen-el.js` -> `v2/raw-el/*.mp3` (one ElevenLabs take per sound; existing takes are kept, delete one to remake it). Goes through `curl` because node's https does not use the session proxy (node got 401, curl 200). Header `xi-api-key: proxy-injected`; only the prompts are sent. Prompts and status in `v2/raw-el/status.json`; every prompt starts "cartoon game sound effect, stylised, clean, no reverb tail:".
3. `node process.js` -> both takes cut 5 ms before onset to the synth take's length, 3 ms fade in / 15 ms fade out, normalised to -18 LUFS (integrated for >= 1 s, else max momentary with the file padded by silence), limited, mp3 96k mono, re-encoded until true peak < -1 dBTP: `v2/synth/`, `v2/el/`. The lower score is copied to `snd/<name>.mp3` (wired). Numbers in `v2/measure.json`. Score (lower = cleaner) = raw clipped samples/50 + max(0, noise before onset dB + 60) + kept take's ms from peak to -30 dB /20 + 100 x energy share in its last 20% + raw onset ms/10. It is a cleanliness measure, not a taste measure.
4. `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-sound.js 90` -> `snd/run-sound.json`, `snd/check-mix.mp3`.
5. `snd-sheet.html` (open on the server): every sound, PLAY SYNTH / PLAY GEN side by side, the wired one gold. Picture: `snd/sheet.png`.

## Wired (46 sounds): synth 21, generated 25
Synth: band_sweep chainthrow_2 impact_1 roar3 slamcharge swing_2 click cutlass_1 death_pieces dodge enemydeath_2/3 enemyhit_2/3 gun_1/2 heal levelup sig_moon sig_sky sig_smoke.
Generated: chainthrow_1 drag_1/2 impact_2 boss_land roar2 slamimpact swing_1 yank_1/2 cleared coin counter crit cutlass_2/3 death_cut death_splash defeat enemydeath_1 enemyhit_1 fincut sig_keel thunder1/2.

## sound.js changes
New: crit (replaces the cutlass on a captain crit), dodge, counter, fincut (kill with finisher), heal, coin, cleared (not in the boss fight), levelup, defeat, click (pointerdown, capture phase, on any non-canvas element with a pointer cursor). Buses: crit/dodge/counter/fincut/heal on basics; coin/cleared/levelup/defeat/click on frame (+2/+6/+6/+8/-2 dB over its -12).
Missing events in slice.js (not edited): `dodge` and `counter` do not exist; sound.js reads `SLICE.log()` 10x a second for `{e:'fb', v:'dodge'|'counter'}`. A real `emit('dodge')` / `emit('counter')` would be better. No event for a button click (DOM listener instead).
Peak fix: after the DynamicsCompressor a WaveShaper soft-clip ceiling (input halved, linear to 0.6, tanh knee to -1.5 dBFS, 4x oversampling).

## Check (run-sound.js, last run, 90 s AUTO)
0 page / console / request / loop errors. 46/46 loaded. 184 triggers, max voices 6, 0 dropped, 4 blocked by the 60 ms rule. Click probe: 1 click sound. Mix: **-18.3 LUFS, -1.5 dBTP** (in target). Loudest moments: boss death pieces + Smoke card + band + thunder -10.4 LUFS momentary; slam -12.2.
Not heard in this run: sig_sky, death_splash, counter (seen 2x in the run before), defeat (no defeat in 90 s).

## Unfinished / weak
- Picks are by a cleanliness score, not by ear. The generated takes are one take each (batch 1 used 3).
- coin plays on every gold payout (about 20 per 90 s) and cleared on every wave: may get tiring; the owner decides.
- The four empty cards (snuff, wire, beacon, forge) still borrow sig_keel.

---
# (history) Sound batch 1 (brief 079), 2026-12-15. Desk 1280x720 only. Only the owner judges sound; the numbers below are measurements, not verdicts.

Repeat the check (from `/home/user/Ny mappe`, server on 8765): `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-sound.js 90` (about 2 min). Report in `snd/run-sound.json`, offline mix in `snd/check-mix.mp3`.

## Files
- `sound.js` (Web Audio mixer, one script tag in `index.html`), `snd/*.mp3` (36 files, 421 KB), `snd/takes/` (72 raw ElevenLabs takes, 3 per sound, + `measure.json` with every take's onset, clipping, tail and the pick), `run-sound.js`, this file.
- Generation: POST `api.elevenlabs.io/v1/sound-generation`, header `xi-api-key: proxy-injected`, prompts in English describing material, size, distance; durations 0.5-2.5 s (API minimum 0.5 s, short ones trimmed). Prompts: no project or person names.
- Processing (`/usr/bin/ffmpeg` + numpy): onset = first sample over 8% of the take's peak (2% for the two risers); cut 10 ms before it; cut to target length; 10 ms fade in, 10 ms fade out; normalise to -18 LUFS integrated (files under 1.0 s: max momentary loudness = -18 LUFS, the short-file equivalent); `alimiter` where the true peak went over -1 dBTP; re-encode loop until the encoded mp3 is under -1 dBTP; mono mp3 96 kbps 44.1 kHz. Pick = fewest clipped samples, earliest onset, least energy in the last 20%, strongest first 30 ms.

## Sounds (length s): event -> sound
Boss: boss_land 0.8 (`boss_land`), boss_swing x2 0.6 (450 ms before the SWING contact), boss_impact x2 0.7 (first contact of SWING/THROW/REACH), boss_chainthrow x2 0.6 (300 ms before THROW contact, 260 ms before REACH contact), boss_yank x2 0.5 (THROW contact +60), boss_drag x2 0.9 (REACH contact +80 = the 520 ms drag start), boss_slamcharge 1.0 (ends on the SLAM contact; in stage 3 the contact is at 969 ms so the first 31 ms are skipped), boss_slamimpact 1.2, boss_roar2 / boss_roar3 1.5 (`boss_stage` 1 / 2), thunder1 2.2 (near strike) and thunder2 2.0 (far bolt), death_cut 0.4 + death_pieces 1.5 at +360 ms (DEATH), death_splash 1.2 at +950 ms (DEATH 2).
Skills: band_sweep 0.42 (full band; ult band 560 ms plays it at rate 0.75; short band: -6 dB, cut at 200 ms), sig_keel 1.8, sig_smoke 2.1, sig_moon 2.1, sig_sky 2.5 (lengths = measured clip times: keel 1.65-2.03 s, smoke 1.67-2.51, moon 2.13; sky not seen in the probe, 2.5 from the brief). A card key without a sound (snuff, wire, beacon, forge) plays sig_keel.
Basics: cutlass x3 0.25 (`hit` by captain), gun x2 0.35 (`crew_shot`, GUN mates only; the LOB mate is silent), enemyhit x3 0.3 (`hurt` by any regular enemy), enemydeath x3 0.5 (`kill` outside the boss fight).

## Mixer
Buses (077): basics -10, enemies -9, skills -4, boss -3, frame -12 (empty), bed -16 (empty). Over the bus: sig_sky +4, slam impact and the three death sounds +3 (= 0 dB); my own calls: thunder near -6, far -12 under the boss bus. Master = SLICE_VOL.master (default 70) -> trim +8 dB -> DynamicsCompressor (threshold -3.5, ratio 20, knee 0, attack 1 ms, release 120 ms) -> out. EFFECTS scales every one-shot bus, MUSIC the bed, mute = master 0. Basics -4 dB for the length of any skill or boss sound. 6 voices max (quietest, then oldest, is faded out), same sound not within 60 ms, rotation over takes with pitch +-5% and gain +-1.5 dB (not on skills, slam, death, roars, thunder). 2x speed: every second basics AND enemies sound is skipped (077 thins both). AudioContext made on the first pointerdown/keydown; `SLICE.pause(true)` suspends it. Missing files are skipped.
Boss timings run on the game clock (`SLICE.state().t`), so hit-stops, the band's slow motion and 2x move them with the game.

## Events added (emit lines only)
slice.js: `boss_move {move, contacts, dur}`, `boss_contact {move, i}`, `boss_land`, `boss_death {kind}`, `band {short, dur, ult, key}` (two places), `thunder {near}` (two places), `crew_shot {id, range}`. warden.js unchanged.

## Check (run-sound.js, last run, 90 s AUTO from wave 1)
0 page / console / request / loop errors. Context 'none' before the click, 'running' after; 36/36 files loaded. 141 triggers: cutlass 39, enemyhit 18, enemydeath 19, gun 11, band 13, sig_keel 7, sig_smoke 3, sig_moon 2, sig_sky 1, boss_land 1, swing 4, impact 7, chainthrow 3, yank 2, drag 1, slamcharge 1, slamimpact 1, roar2 1, roar3 1, thunder near 3 / far 3, death_cut 1, death_pieces 1. Max voices 4-5, 0 dropped, 4 blocked by the 60 ms rule. Separate probe: pause -> 'suspended', resume -> 'running', 2x for 8 s -> 10 basics/enemies skipped.
Mix: round 1 (bus plan alone, master 70, effects 80): -27.4 LUFS, -5.1 dBTP. Fix: +8 dB trim before the limiter; then -19.6 LUFS, +0.1 dBTP; limiter threshold -1.5 -> -3.5: **-18.5 LUFS, -0.4 dBTP** (peak 0.6 dB over the -1 target: the DynamicsCompressor is not a brick-wall limiter). Loudest moments (momentary): sig_sky + band -9.8, death_cut/pieces + thunder -11.8, slam impact -12.3, boss impact + chain -12.8, chain + drag + impact -13.3.

## What the measurements say is wrong or untested
- True peak -0.4 dBTP, not under -1.
- death_splash (DEATH 2) never played in 90 s (deaths alternate, the first is DEATH).
- All ElevenLabs takes of the roars clip heavily (12k-22k clipped samples) and most boss/basic takes clip; the least clipped take was kept and limited.
- Late starts: boss_chainthrow_1 onset 27.8 ms (inside 30), boss_chainthrow_2 / yank_2 / slamcharge / enemyhit / enemydeath 9-11 ms. gun_2 had its tail cut (25% fade-out applied). death_pieces sits at -21 LUFS after limiting, cutlass_1 -21.4, gun_1 -20.2.
- No file needed more than 3 takes. Short band, crew LOB and the frame sounds have no or a borrowed sound.
