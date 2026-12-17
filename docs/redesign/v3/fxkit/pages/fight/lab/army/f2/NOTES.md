# f2 THE BIG NIGHT: the whole flow, from the real fight to the KRAKEN'S chest at MYTHICAL and back (MOCKUP)
Opus 5.5, flow builder f2, 2026-12-16 18:58-19:45 UTC (owner entry 186). Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f2/index.html (66.3 s, then it loops).
`?out=stay` is the honest other ending: the chest stays LEGENDARY. Up to the resolve it is the same film, pixel for pixel. `?part=<id>&t0=<ms>` plays one copied piece on its own (for checking).

## The flow in one line
The real fight (1:1 capture) -> the killing blow, the HUD leaves piece by piece -> BOSS DEFEATED -> REWARD! -> night falls and the KRAKEN brings its chest across the moon -> the seals snap (certain) -> EPIC goes DOWN -> the sky omen -> LEGENDARY comes from UP (heaven's galleon, the crown on its chain, the crew's comic page) -> the strain -> MYTHICAL at sea at NIGHT (the eyes under the hull snap onto us, then the ECLIPSE) -> the weapon (KRAKEN'S FANG, night deck, temper to S, end card) -> EQUIP NOW: the reveal shrinks into the WEAPON card slot -> the HUD comes back, the card says FANG / NEW, the captain swings it in SEA 3.

## Beat sheet (ms in film.mp4)
| ms | beat | source |
|---|---|---|
| 0-2333 | THE FIGHT 1:1: the real page (world canvas + HUD, captured frame by frame with Playwright's fake clock at 30 fps). The Warden at STAGE III in BREAK!, LAST STAND, KEEL BREAKER, the finisher | game/a (slice2 `?boss=1`, read-only) |
| 2333-2533 | the killing blow: a 200 ms hit-stop on the X-slash frame (the game's own kill flash) | game/a frame 70 |
| 2400-3000 | THE HUD LEAVES (see below); the letterbox closes in; the world drops to half speed and dims in 4 steps | mine |
| 3350-4700 | BOSS DEFEATED / THE HARBOUR WARDEN slams in (1.6 -> 1.3 -> 1.1 -> 1), slow motion behind it (the Warden falls apart) | mine |
| 4800-6000 | REWARD! slams in gold; the counter is born (LUCK x1 -> BOSS SLAIN x3, the tag flies from the body along the bottom and up the left edge); 5300 night falls from the top in hard rows, stars, the moon rises exactly where b15's moon will be | mine |
| 6000-15500 | THE KRAKEN'S ARRIVAL: lights under the sea, the eye opens, the extreme wide, the arm erupts (full frame height) and carries the chest across the moon (FULL MOON x12 at 10850), the deck wide, set down, the arm and eye EXIT, the moonlit close shot and the KRAKEN'S CHEST plate (x20 -> x720 at 14850) | b15 900-10900 |
| 15500-19400 | THE SEALS, fast: two seals snap (UNCOMMON 16190, RARE with the navy impact 18350); the luck stream runs from the counter into each seal | b11 3200-4900 + 5700-7900 |
| 19400-22900 | EPIC = DOWN: the tap, the strain, gravity lets go, the hang, the dark impact frames, the slam (20.9 s), EPIC falls in; 21700-22850 the stream feeds the chest again | b10 600-4100 |
| 22900-24700 | OMEN (its own shot): flying fish cross the setting sun | b14 1500-3300 |
| 24700-32200 | LEGENDARY = UP: the flare, the tilt up, the clouds tear, heaven's galleon out of the sun, the salute, the crown down its anchor chain, the drop (31.06 s), LEGENDARY, 1.1 s of the crowned chest and the cheering crew | b02 800-8300 |
| 32200-33900 | THE COMIC PAGE (its own 3 px shot): the captain's tears, Brakka's wrench, Wren's grin slam in on a gold sunburst around the crowned chest | a08 (panels re-laid, code ported) |
| 33900-35500 | THE STRAIN (the same for both outcomes): back on the gold deck, the stream feeds the chest, the shot shakes by 1 art px faster and faster, a broken ring of light grows in 4 steps, the letterbox creeps in 6 steps | b02 8600-9800 + mine |
| 35500 | RESOLVE | |
| 35500-37600 | MYTHICAL omen: under our hull the red shoal is balled in fear, a back wider than the ship rises, the eyes open and SNAP onto us (36.9 s) | b14 7000-9100 (b05's omen, b14's version) |
| 37600-38800 | the crew at the rail seen from the water: terror, red-lit | b14 9900-10700, slowed to 1.2 s |
| 38800-40000 | INSERT: the chest's gold gem bleeds red, everything but the gem goes dark | b03 1900-2450, slowed to 1.2 s |
| 40000-43150 | the match-cut: the red moon eats LEGENDARY's sun, totality, the world falls UP | b03 2450-5600 |
| 43150-46450 | the dock, the impact pair, THE ECLIPSE PICTURE: the chest alone in colour inside the black sun, MYTHICAL rises letter by letter; the counter catches green fire with red tips | b03 5600-8900 + mine |
| 46450-56950 | THE WEAPON on the NIGHT deck: the knocks, the lid blown off, the black silhouette, the ignite, the catch, THE TEMPER F -> S while he holds the KRAKEN'S FANG up, the S stamp (~55.9 s) | w1 1200-11700 (b13's piece with w1's sprite) |
| 56950-61300 | THE END CARD: POWER 4,930, S, +212% vs yours, 1 in 6,742 rolling up, EQUIP NOW / COLLECT; 60300 a pixel hand comes in, 60950 it taps EQUIP NOW (the button dips, a ring, sparks) | w1 13300-17650 + mine |
| 61300-61800 | the whole reveal SHRINKS INTO THE WEAPON CARD's slot while the game appears behind it | mine |
| 61800-63900 | THE HUD COMES BACK (see below); the WEAPON card already holds the new face (FANG, the fang on a MYTHICAL band) with a red ring and sparks, then a blinking NEW tag | game/b + mine |
| 63900-66300 | the game plays on: SEA 3 WAVE 11 (a new sky), the captain swings the KRAKEN'S FANG at fight size (the real fight page, with the w1 sprite put in his hand) | game/b |

Total 66.3 s; the boss's fall (2.3 s) to the end card (57.0 s) is 54.7 s.

## How each HUD piece LEAVES (from the frozen HUD of the killing blow; rects = slice2's real layout)
- THE BOSS PLATE goes first and is pulled into the event: it cracks on the blow, the two halves tip and fall down through the world into the deck where the Warden dies (0-900 ms).
- THE FOUR SKILL CARDS are dealt away: each hops 7 px and drops off the bottom, WEAPON first, 70 ms apart.
- Crew chips and the CAPTAIN HP bar slide off the left edge; the nav DOCK sinks off the bottom; the captain chip, PAUSE, AUTO, MODES, 1x, SETTINGS and DMG/S rise off the top in a left-to-right wave; the coin counter slides off the right. Each has a small anticipation hop. Everything is gone by ~1.0 s after the blow; the letterbox closes behind it.
## How each piece RETURNS (the home row first, from the live HUD of the next stage)
- The reward shrinks into the WEAPON card slot (500 ms) and lands with a red ring and sparks: the card is the first thing back and it is already the new weapon.
- The DOCK rises, the crew chips and HP slide in from the left, the other three cards are dealt in from the bottom, the top row drops in, the plate drops in last (it now reads SEA 3 / WAVE 11), the coins slide in from the right; then the real HUD runs on with my new card face over the WEAPON card (FANG, a blinking NEW tag).

## Pieces used, and what I fixed (credits: every piece's soldier; copies in parts/, patches listed in parts/make-parts.py)
- b15 (arrivals): the KRAKEN'S segment only. Unchanged; I end it on its close shot and cut straight to the seals (its close shot IS the climb's first frame, as b15 intended). Moon continuity: my REWARD! night puts the moon on b15's moon.
- b11 (seals): played from 3.2 s (two seals, both snap: the KRAKEN'S chest makes the low steps certain), the sigh skipped; r2a -> r2d.
- b10 (EPIC): unchanged beats; its own LUCK x48 counter switched off (one counter for the whole flow); r2a -> r2d.
- b14 (omens): the SKY omen before LEGENDARY, the DEEP omen + the rail reaction after the MYTHICAL resolve. FIX for "dark on dark" (b05's verdict, still true in b14's deep): a screen-lift to moonlit violet and four faint moon shafts, so the back reads against the water and the red eyes stay the brightest thing.
- b02 (LEGENDARY): its flare -> galleon -> crown; FIX for "the deck end is a warm static hold": the hold is replaced by the comic page and then by the strain (shake, light ring, stream, letterbox). The idle opening is skipped (we enter at 0.8 s, right before the flare).
- a08 (comic page): the three panels, halftone and flickering focus lines ported into my piece.js, re-laid for a 427x240 shot at 3 px with the crowned r2d chest in the middle (its own shot: one pixel size).
- b03 (ECLIPSE): FIX for "the static gold opening": the flow enters b03 at its INSERT (1.9 s), so its gold opening is never shown (the gold world was already shown by b02 and the strain). Patch: the gem coordinates and the gem-ring offsets moved from the r2a chest to the r2d chest. The end hold is cut at 3 s; the counter catching fire adds motion to it.
- b12 (counter): its rules (every cause pops it, reels show only TRUE digits, a stream into the chest is the cause of each step, fire at MYTHICAL), re-drawn small in piece.js with its kit.js (copied). Causes: BOSS SLAIN x3, FULL MOON x12, KRAKEN'S CHEST x20 = x720. Nothing about the outcome is in the number.
- b13 / w1 (the weapon): w1's piece (b13 with the lead's MYTHICAL pick, w1's KRAKEN'S FANG, hold -18 deg). FIX for b13's "a MYTHICAL weapon on a noon deck loses the tier's world": at MYTHICAL the stage is re-baked as NIGHT under the kraken's moon (crimson-to-navy sky, stars, a moon path, the deck darkened cool). The stay path keeps the noon deck for LEGENDARY with w2's NOONBLADE (the lead's LEGENDARY pick; its mask converted to w1's format).
- The real game: slice2 (index.html `?boss=1`), never edited. game/a = the boss fight (world + HUD, 120 + 71 frames). game/b = the same page with `?wpn=rustcut` and M4.raster overridden in the page (my capture script, not a file change) to draw w1's KRAKEN'S FANG in his hand, then `SLICE.test.jump(11)` = the next sea.

## Changed from the brief, and why
- The comic page is a separate 3 px shot, not panels laid over b02's 4 px frame: one pixel size per shot.
- The return starts INSIDE the reward: the end card shrinks into the WEAPON slot, so the first piece of HUD back is the one that changed. The player sees where the reward went before anything else returns.
- The tap is a pixel hand on EQUIP NOW, 0.9 s after the buttons land (no timer: the hand is the player).
- The MYTHICAL omen is b14's deep, not b05's: same idea (b05's under-hull omen), but b14's has the snap onto us that the brief asks for.

## Versions (each filmed and judged on consecutive frames)
- v1 (v1/, 67.0 s): everything in place. Faults: the comic page cut away 240 ms after the crown landed (the climax lost); the hit-stop sat on a frame before the kill; the next wave's enemies walked into the slow motion; the night-moon was a smooth vector disc; the hand was a 20 px stick; the cut back to the game was a plain dip to black.
- v2 (v2/, 66.3 s): retimed (the crowning gets 1.1 s before the page), hit-stop on the X-slash frame, the world frozen before the next wave enters, a pixel moon on b15's moon, the b14 lift, a pixel hand, the reveal shrinking into the WEAPON slot. Faults: the BOSS SLAIN tag flew across REWARD!; the strain had no shake on the chest.
- v3 (final, film.mp4): the cause tags fly low and up the left edge; the strain shakes the shot by 1 art px at a quickening rate with a ring of light growing in 4 steps; the counter catches fire at MYTHICAL.

## Checks
- HONESTY: `node .../f2/honesty.js 0 36500` films the MYTHICAL and the `?out=stay` page at 30 fps and hashes every frame: see honesty.txt (all frames identical up to the resolve at 35,500 ms; the first difference is the first frame at or after it).
- SIZE (chest at each climax, of 720): KRAKEN'S close shot ~285 px (b15); RARE at the seals 288 px (48 art px x 6); EPIC slam 330 px (55 x 6); LEGENDARY crowned 260 px body (65 x 4), about 320 px with the crown; MYTHICAL in the black sun 272 px (68 x 4); the hero with the FANG ~342 px. The comic page's chest is 195 px (3 px shot), a reaction beat, not a climax.
- Weapon art: w1's KRAKEN'S FANG (MYTHICAL, the lead's mixed pick); the stay path uses w2's NOONBLADE (LEGENDARY pick).

## Files
index.html, piece.js (the director: time map, HUD exit/return, words, counter, stream, comic page, strain, tap, return), parts/ (copied pieces + make-parts.py + kit.js + weapon.js + weapons/ + b14art/ + b15/), game/a + game/b (captured real-game frames), art/ (w1 sprite for the card), film.js (the lead's film.js with a query string), honesty.js + honesty.txt, storyboard.py, film.mp4, watch.png, strip.png (36 frames at the blow and the HUD exit, 2.4-3.6 s), strip-return.png, STORYBOARD.png, v1/ and v2/ (film, watch, strip).
