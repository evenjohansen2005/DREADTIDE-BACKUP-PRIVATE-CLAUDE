# temper-opus: five ways to land the GRADE (F..S), round 266

Made by an Opus 5.5 helper of the lead on 2026-12-17 (brief: `docs/briefs/266-ROUND.md`). Nothing outside this folder was changed. Nothing was published. No sound.

## The owner's words this answers
"go through some different cool concepts for the F-S, like get opus and fable working on COOL variations with a lot of creative freedom, like perhaps the blade fills like common collor, to green, etc till it goes to whatever it lands on." (266)

## How to open it
- Page: `temper.html?v=1..5&rarity=0..6&grade=0..6` (http://127.0.0.1:8765/fxkit/pages/fight/lab/temper-opus/temper.html). Its bar picks the variant, rarity and grade, and has HONEST ROLL (rolls the grade with MODEL4's odds) and REPLAY. Add `&film` for the clean 1280x720 picture alone. R replays.
- API: `window.TEMPER = { init, play({v, rarity, grade}), seek(ms), dur(), plan(), marks() }`. Every frame is a pure function of (variant, rarity, grade, ms): there is no state between frames, so seek is exact and films repeat bit for bit.
- It reuses reveal4v2's kit and numbers by reference (nothing copied, nothing edited): `../reveal4v2/fx.js` (Jersey 25 text, pixel shapes), `../reveal4v2/model.js` (DMG, GMUL, GODDS), the deck pictures, the seven weapon sprites with their fill masks, the font. The seal is the one from reveal4v2/ui.js (material = rank: driftwood, iron, steel, silver, white-hot), redrawn here in code.
- Numbers: POWER = DMG[rarity] x GMUL[grade]. LEGENDARY (The Noonblade): D 1,100, A 1,540, S 1,870. CALAMITY (The Great Wave) S 14,280. "+N% vs F" = GMUL[g] / GMUL[F] - 1 (S: +113%). "1 in N" under A and S = 1 / that grade's odds (A 1 in 13, S 1 in 40). Checked by hand against model.js.

## The films (mp4, h264, 1280x720, 30 fps, no sound) and watch sheets (a frame every 250 ms)
All in `films/` (`films/sheets/` for the sheets); timings of the final pass in `films/times-pass2.txt`.

| variant | LEGENDARY D | LEGENDARY A | LEGENDARY S | CALAMITY S |
|---|---|---|---|---|
| 1 RARITY TIDE | v1-legendary-D.mp4 5.6 s | v1-legendary-A.mp4 7.9 s | v1-legendary-S.mp4 8.6 s | v1-calamity-S.mp4 9.2 s |
| 2 COLOUR LADDER | v2-legendary-D.mp4 4.0 s | v2-legendary-A.mp4 7.0 s | v2-legendary-S.mp4 7.7 s | v2-calamity-S.mp4 7.9 s |
| 3 THE FORGE | v3-legendary-D.mp4 4.2 s | v3-legendary-A.mp4 7.5 s | v3-legendary-S.mp4 8.2 s | v3-calamity-S.mp4 8.4 s |
| 4 THE GAUGE | v4-legendary-D.mp4 3.9 s | v4-legendary-A.mp4 7.0 s | v4-legendary-S.mp4 8.1 s | v4-calamity-S.mp4 8.3 s |
| 5 THE SALUTE | v5-legendary-D.mp4 4.2 s | v5-legendary-A.mp4 7.3 s | v5-legendary-S.mp4 8.0 s | v5-calamity-S.mp4 8.3 s |

The S films run 0.0-1.2 s past the 8 s ceiling because the S hold is 2.6 s (the jackpot slam needs ~1 s before the seal settles). V1 is the longest because it also replays the rarity climb (7 washes on a CALAMITY).

## Shared rules (all five)
- **Steps**: the grade is told as steps F->E ... A->S. Each step has a BUILD-UP whose length depends only on its index (later steps are longer: never rushed, slower near the top), then a RESOLVE frame. The build-up looks the same whether the step will rise or not; the outcome is first visible at the resolve.
- **No staged near-miss** (REVEAL-BIBLE): a climb that stops never strains toward the next letter and sinks back. The stop is its own clean event (the stamp, the quench, the seal shell).
- **Speed**: step lengths x (0.92 + 0.03 x rarity): a CALAMITY weapon's grade is told about 6 % slower than a LEGENDARY one.
- **The landing (stamp at resolve + 160 ms)**: the seal falls from 2.6x and stamps (dust ring, sparks in its material, shake 4-14 px by grade), POWER lands big at +260 ms, "+N% vs F" at +480 ms. A: silver rays, MASTERWORK, "GRADE A 1 in 13". **S (the jackpot)**: the frame darkens, the S seal SLAMS at 2.15x its size in the middle of the screen with a white flash (28 %), two rings and 60 sparks; 0.65 s later it flies to its place; a slow gold 16-ray sunburst turns behind the whole scene, 8 white rays behind the seal, PERFECT!, "GRADE S 1 in 40", gold POWER, four more spark bursts, the weapon turns white-hot with a gold outline. Holds: F-C 1.5 s, B 1.6 s, A 1.9 s, S 2.6 s.
- **Grade language**: the letter is cream on the material seal (DECISIONS 2026-12-16 14:55), except in V2 (see there).

## 1 RARITY TIDE (his idea)
**Idea**: the dark blade is flooded grip -> tip once per rarity, COMMON grey, UNCOMMON green, RARE blue, EPIC purple, LEGENDARY gold, MYTHICAL red, CALAMITY teal, each wash a little faster, up to the rarity it landed on; the LAST wash reveals the weapon's TRUE colours, with a flash and the rarity word ("LEGENDARY!"). Then the grade: the blade slides left, the F..S row appears under it at the blade's own notches, the part of the blade ahead of the heat dims, and a white-hot temper band runs notch by notch. Where it stops, the seal stamps to the right of the tip.
**Beats (LEGENDARY S)**: 0-0.38 s the dark blade rises; washes start 0.38 / 0.76 / 1.10 / 1.40 s (0.34 -> 0.22 s each); the gold wash 1.66-2.28 s = true colours, flash, ring, LEGENDARY!; 2.28-2.82 s the word shrinks to a title with the rarity pips, the blade slides left, the letter row slides in; grade resolves 3.09, 3.56, 4.08, 4.67, 5.30, 6.00 s (build-ups 0.27 -> 0.58 s, white sparks climbing off the band); 6.16 s S slam; 6.65-7.03 s the seal flies to its place; end 8.6 s. CALAMITY: seven washes, resolves 3.55 ... 6.59 s, end 9.2 s.
**Why it is cool**: it is literally what he described; the blade is the rarity ladder replayed in one object, so the rarity he just won is felt again in two seconds, and the last wash turning into the real weapon is a little reveal of its own. The grade then happens on the same blade, so the weapon is always the subject.
**Weak points**: the longest of the five (8.6-9.2 s on S) because it tells the rarity twice (the climb already told it); the grade act on a bright gold blade relies on dimming the blade ahead of the band; the rarity title stays on screen during the grade; the first 2.3 s are not about the grade at all.

## 2 COLOUR LADDER (his sentence read literally)
**Idea**: each GRADE step repaints the whole blade in the next colour of the ladder: F grey, E green, D blue, C purple, B gold, A red, S teal; the letter row on top is seven coloured tiles. When it stops, the blade's true colours come back, ringed in the colour it reached. S: a prism of all seven colours runs along the blade and the outline cycles through them.
**Beats (LEGENDARY S)**: 0-0.4 s the dark blade rises; 0.2-0.6 s grey paint (F); resolves 1.11, 1.79, 2.52, 3.32, 4.18, 5.11 s, each repaint 0.28 s grip -> tip with a tip burst and a small coloured flash; 5.27 s S slam then the prism; end 7.7 s.
**Why it is cool**: the simplest to read of all (one colour = one step, a kid gets it in one second), and the colours already mean "better" to every player.
**Weak points**: **it breaks DECISIONS 2026-12-16 14:55** (the grade must not reuse the rarity hues): a LEGENDARY sword graded S turns CALAMITY teal and an EPIC graded B looks LEGENDARY gold for a moment, which mixes the two ladders players must learn. Built only because his sentence may mean exactly this; if he picks it, the decision needs his word. The seal stays material, so two colour languages sit on one screen.

## 3 THE FORGE
**Idea**: the blade lies glowing on an anvil; a huge hammer swings in from off-screen right. ONE BLOW PER STEP. The wind-up is the build-up (it rises higher for each step, highest before A->S); the blow is the resolve. A blow that raises the grade throws a fountain of sparks and burns the next letter into the air above the anvil; the blade's heat climbs (dull red -> orange -> yellow -> white). The blow that does NOT raise it is the one that STAMPS the seal into the steel: the seal is born at the point of impact, the hammer lifts away, the blade is quenched (steam) back to its true colours and the seal moves to the side. S: the blow cracks the anvil and the blade goes white-hot.
**Beats (LEGENDARY S)**: 0-0.42 s the blade drops onto the anvil; blows at 1.00, 1.80, 2.66, 3.59, 4.58, 5.63 s (wind-ups 0.48 -> 0.79 s, the last blow 90 ms of fall); 5.79 s S slam over the cracked anvil; end 8.2 s. D: the third blow (2.66 s) stamps D, quench 2.96-3.56 s, end 4.2 s.
**Why it is cool**: the clearest CAUSE -> EFFECT (each blow = one letter), physical, rhythmic and loud without sound; the stop is not a failure but the smith's final stamp; the quench gives low grades their own little reveal (the true colours come back); it fits the word "temper" and the ship world (a ship's forge).
**Weak points**: the hammer is flat code art (two quads and a line) and the arm that swings it is never seen; while the blade is hot the weapon's own colours are hidden until the end; the letters rise into the hammer's path for a moment.

## 4 THE GAUGE
**Idea**: a big brass pressure gauge reads the weapon, a copper pipe runs to the blade. Each step the needle shudders on its mark (build-up) and KICKS with a spring to the next mark (resolve up); the pipe flashes, steam puffs and the heat runs one notch further along the blade. The stop: the needle rests and the seal is stamped on the glass, the words under the gauge. S: the needle slams into the red zone past S, the glass cracks for 0.2 s and BURSTS (shards, steam, the needle spins off the screen).
**Beats (LEGENDARY S)**: 0-0.45 s the gauge slides in from the left; kicks at 0.96, 1.66, 2.42, 3.24, 4.13, 5.08 s; 5.08-5.38 s the needle shakes in the red; 5.28-5.50 s cracks; 5.50 s the burst; 5.66 s S slam; end 8.1 s.
**Why it is cool**: a meter everyone understands; the red zone tells you A and S are special before you get there; the S burst is the most "too much power for the instrument" moment of the five, and a broken gauge is a good joke.
**Weak points**: the weapon shares the frame with the gauge (zoom 7, smaller); the gauge face is cream, so the lower-grade seal sits on a light ground; the burst's steam is plain discs; the S burst comes 0.42 s after the resolve (honest, but the S is known at the slam into the red).

## 5 THE SALUTE
**Idea**: the crew fires a salute for the weapon. Wide shot of the dusk deck, the weapon floats above the rail, six cannons on the deck. One cannon per step: its fuse sparks, it fires, the shell climbs (the build-up) and bursts in the sky (the resolve) as a firework in the shape of the next LETTER, in gold dots. The shell that does not raise the grade bursts as the SEAL. S: every gun fires at once, six shells, nine fireworks across the sky.
**Beats (LEGENDARY S)**: 0-0.5 s the weapon rises over the deck; each step: fuse 0.16 s, fire, flight; bursts at 1.10, 1.88, 2.70, 3.57, 4.48, 5.45 s, each letter hangs until the next burst; 5.49 s broadside; 5.61 s S slam; 5.9-6.9 s fireworks; end 8.0 s.
**Why it is cool**: SCALE and a world: the letters are as big as the sails, the whole ship celebrates; a salute is a sea custom, so the grade becomes an honour the crew gives the weapon; the firework letter is the most readable letter of the five.
**Weak points**: the weapon is small (zoom 5, wide shot) and is not what changes most; the cannons are simple dark barrels; the end frame is crowded (seal, words, weapon, letter row, POWER in one column).

## My favourite
**3 THE FORGE**: one idea a kid reads at once (a hammer makes the weapon stronger), a cause for every letter, and a stop that feels like a finish, not a loss. Best combined with his idea: open with V1's rarity washes (short, 1.5 s), then the hammer blows. Second: 1 RARITY TIDE (his words, the most polished). V2 only with his word on DECISIONS 14:55.

## Checks (all on the final code)
- **0 page errors, 0 console errors, 0 failed requests** in all 40 film runs (pass 1 and pass 2), and in the stills.
- **HONESTY** (`node tools/honesty.js`): for each variant, LEGENDARY and CALAMITY, grade g against grade g+1 (g = F..A), every 1280x720 frame hashed at 60 fps from 0 to 0.3 s after step g's resolve: the resolve times are equal and the first different frame is at or after the resolve. Pass-1 code: 60 pairs, 0 bad (`tools/honesty-pass1.txt`); final code: 60 pairs, 0 bad, 0 errors (`tools/honesty-final.txt`); the first different frame is 0-17 ms after the resolve.
- The resolve times of D, A and S agree in every variant (`films/times-pass2.txt`).
- POWER values checked against model.js by hand (above).
- NOT checked: a human eye at speed in a browser (only the films and sheets were watched); flash counts per second (the brightest single step is the S white flash at 28 %); the other rarities (only LEGENDARY and CALAMITY were filmed; the page plays all seven).

## Passes (what each review changed)
- Draft sheets (S only): V1 grade act invisible on a gold blade -> the blade ahead of the band dims; ladder moved off the guard; rays smaller; the blade slides left so the seal has its own place. V3 hammer invisible (pivot above the frame) -> pivot off the right edge, bigger head; seal born at the impact and moved aside; quench. V5 9.5 s and stick-like cannons -> shorter steps, bigger cannons with muzzles, gold firework dots. V2 seal on top of POWER -> seal left, POWER right. Shared: a gold sunburst behind S.
- Pass 1 (20 films, all sheets watched) -> pass 2: the grade letters too small for "huge" -> every seal bigger (F-A +25-28 %, S +15 %); S had no single unmistakable beat -> the S SLAM in the middle of a darkened frame, then the seal flies to its place, S hold 2.6 s; V4's words on the cream dial did not read -> moved under the gauge; V5's S broadside fired no visible shells -> six shells climb.
- Pass 2 (20 films, all sheets watched): no breakage; the weak points above remain.

## Files
`temper.html`, `temper.js` (the five variants), `tools/film.js` (one film + its sheet: `node film.js <v> <rarity> <grade> [film|sheet]`, one browser at a time), `tools/still.js` (frames at given ms), `tools/sheet.py`, `tools/honesty.js`, `films/*.mp4`, `films/sheets/*.png`, `films/times-pass2.txt`.
