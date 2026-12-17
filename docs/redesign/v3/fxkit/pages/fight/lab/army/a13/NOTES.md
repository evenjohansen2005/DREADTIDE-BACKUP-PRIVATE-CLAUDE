# a13 THE WEAPON AND THE END (army round 1). Written 2026-12-16 18:10 UTC by Opus 5.5 (soldier a13).

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/a13/index.html (loops, 22.7 s). Knobs: `?tier=MYTHICAL|LEGENDARY` and `&g=F..S` (default MYTHICAL, S).
Files: piece.js (everything), index.html (the stage, plus the dojo engine, people.js and the m4 weapons, loaded read-only), film.mp4 / watch.png / strip.png (the blast, 1.85 s) / strip-temper-S.png (A to S, 11.3 s), variant-LEGENDARY-B.png.
Every frame is a pure function of (tier, grade, t). Each shot is drawn into ONE small art canvas (320x180 for 4 px shots, 214x120 for the 6 px hero shot) and scaled by a whole number, so every frame has one pixel size. Rotations (the lid, the spinning weapon) happen at art size, so they stay on the grid. Only the words are drawn at screen size.

## The film (MYTHICAL, S; ms in film.mp4)
| ms | beat | what you see |
|---|---|---|
| 0-850 | the rest | the MYTHICAL chest (r2a rung 6) on a blood-night deck, its glow breathing on the planks |
| 850-1690 | THE KNOCKS | five knocks from inside, each faster and harder: the lid jumps 2-5 art px, a hot slit of light and rays leak out, sparks, the frame bumps |
| 1700-1950 | the inhale | everything holds still and darkens; only the slit glows |
| 1900-2050 | THE BLAST | red lightning comes DOWN into the chest; impact frames (red chest on black, then black chest on dark red); the lid is blown off spinning, splinters and coins |
| 2050-3650 | THE RISE | a red pillar climbs out of the chest; the weapon rises out of it as a pure black SILHOUETTE with a 1 px red rim, spinning 450 degrees and slowing to a 30 degree tilt (so its head reads) |
| 3650-4450 | THE HOLD | the silhouette hangs in the pillar, bobbing 1 px; embers stream past; two distant bolts |
| 4450-4950 | THE IGNITE, tip-first | colour floods from the TIP down to the hilt behind a white-hot front, sparks off the front |
| 4950-5600 | ignited | the blade red-hot (the starforge's own heat state), a living red aura, a glint runs hilt to tip; it turns upright |
| 5600-5800 | THE DROP | it plunges down out of frame |
| 5800-5900 | cut | the captain, fist raised; the blade falls in hilt-first |
| 5900-6000 | THE SLAM | it lands in his fist: impact frames (him and the blade as one shape), shake, a red shock ring on the deck, sparks |
| 6000-7300 | the name | MYTHICAL / STARFORGE BLADE stamps beside him; dust settles, sparks drip from the blade, his victory pose breathes |
| 7300-8250 | the fly-out | the blade leaves his hand and turns into a huge horizontal close-up; it COOLS from red-hot to cold iron on the way; the world sinks to a forge-dark |
| 8550-11730 | THE TEMPER (his v5) | the heat front runs hilt to tip; each letter it reaches lights with sparks; POWER climbs WITH the front (2,320 at F ... 4,930 at S); surges 260/260/280/320/440/760 ms, pauses 90/90/110/170/280 ms: it slows as it rises |
| 11730 | S | the blade goes white-hot with hard rays, the S seal slams in, shake, +113% vs F |
| 12630-13700 | THE QUENCH | steam rises off the blade as it sets (every grade has this); the F line shows where the same blade would have stopped |
| 13730 | cut (6 px) | THE HERO POSE: blade raised (S = the starforge's golden-hot state), the red moon behind, storm bands, embers, the letterbox opens |
| 14080 | MYTHICAL | the rarity word shakes in |
| 14480 / 14880 | name / seal | the name; the grade seal (with rays at S) |
| 15230-16430 | POWER | rolls 0 to 4,930, the biggest number on screen, lands with a pop and sparks |
| 16580 | +212% vs yours | green (red and "COLLECT" becomes the gold button if the new one is weaker) |
| 16980-18480 | 1 in 6,742 | ROLLS UP on a log scale (1, 8, 125, 1,108, 4,720, 6,742: the number gets LONGER), lands gold with a trophy burst; under it "MYTHICAL + S GRADE" |
| 18930 | EQUIP NOW / COLLECT | the gold button pulses; nothing leaves on a timer |

"1 in N" is honest: P(rarity) x P(grade) from tools/chain-sim.py (MYTHICAL 0.5933% x S 2.5% = 1 in 6,742; LEGENDARY B = 1 in 273). It appears only on the end card.

## Checks (2026-12-16)
- 0 page errors / console errors / failed requests (film.js).
- Symmetric suspense, measured: the same film at g=A and g=C is pixel-identical (md5 per frame) to the g=S film until the end of the pause at its final letter (A differs first at 11000 ms, its pause ends 10970; C at 9767, its pause ends 9760). The stop is only told by the cooling; there is no strain-and-fall-back.
- Flashes: 3 frames with a mean-luminance jump > 0.08 (2033, 5967, 6033 ms); at most 2 in any second; brightest frame mean 0.185 (no white screen).
- motionlint: 5 hard cuts, all planned (the two impact frames and the cut to the captain); still runs: 0-700 (the rest before the knocks), 6833-7333 (name hold), and the end-card holds.

## His words it serves
- "the weapon reveal at the end must feel rewarding, and cool to look at. Perhaps "Equip now", with "Collect" to the side" (156): the end card, EQUIP NOW big and gold, COLLECT beside it.
- "they dont get to see how strong their weapon is all that long, like it should be on the dance screen at the end or something where they can choose equip or collect" (169): POWER is the biggest number, on the hero pose, held until a choice.
- "you cannot rush F-S you need to make the grade feel important ... its the reason for the weapons strength" (171): the power number climbs WITH the heat front, so the grade visibly IS the strength; 3.2 s from F to S.
- "For the weapon grading I like the bottom one the v5" (182): the temper keeps v5's look (bands of driftwood, iron, steel, silver, white-hot along the blade, the F line).
- "I want like perhaps a black screen, with some CRAZY cinematic" / "the most cinematic, anametic crazyness" (182): my piece's version is the knocks -> inhale -> lightning blast -> silhouette -> ignite.
- "Yes I want 1 in N ... They love HIGH numbers" (184): it rolls up and the number grows longer as it rolls.
- "INSANELY fast I cant even process" (169): every beat has a hold (silhouette 0.8 s, name 1.3 s, every card line arrives alone).

## Blueprint ideas: used, changed, dropped
- USED: rarity before identity (black silhouette, hold, ignite; C3 #5), tip-first ignite (loop 4 q10), the slam into the hand with an impact frame (loop 3 q45), the temper v5 (loop 3 q48), the hero pose and the card order (loop 3 q50; C3 #20 top item last), 1 in N rolling (184), the letterbox opening at the end (loop 2 q42).
- CHANGED: (1) v5's "strain 0.42 toward the next letter and sink back" is REMOVED. It is a small near-miss (C2 section 0). Instead each letter is a surge and a pause; the pause looks the same whether the next surge comes or not, and a stop is told by the quench. (2) The power number does not roll up before the temper and again after it (loop 3 q46): it climbs once, with the front, because that ties the number to the grade. (3) MYTHICAL's lid is blown off by lightning from above (the loop 4 direction rule: MYTHICAL = lightning DOWN), not just "a pillar of red lightning". (4) The blade cools from red-hot to iron on its way into the temper, then shows its grade in the hero pose (S = golden-hot, A/B = red-hot, below = iron): the celebration matches the result. (5) New: THE KNOCKS (the lid pushed from inside 5 times before it blows) and THE QUENCH (steam as the blade sets).
- LEGENDARY (variant, `?tier=LEGENDARY`): a different verb: a shaft of gold light DESCENDS onto the chest, the lid swings open on its hinge (not blown off), coins fountain and stay on the deck, gentler shake. See variant-LEGENDARY-B.png.
- DROPPED: CALAMITY's open ("a flower of water", the weapon out of a whirlpool). I did not build it; `?tier=CALAMITY` exists but is only MYTHICAL in teal, which breaks the "new KIND of event" rule, so it must not be shown. The "+N% vs yours" uses a placeholder current weapon (1,580).
