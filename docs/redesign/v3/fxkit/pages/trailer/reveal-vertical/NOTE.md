# reveal-vertical: the chest reveal filmed natively for a phone (1080 x 1920)

Builder V, 2026-12-16. Why: owner 209 about the "26 million luck" TikTok: "The chest seems VERY zoomed in ... I like cant even process whats on it ... I dont want to go ultra zoomed out either ... why does it say 'Beyond mythical', i do like the luck thing tho, also think a bit about timings". The TikTok was a 405-px-wide crop of the 1280x720 film blown up 2.7x.
This folder is a copy of `../../fight/lab/reveal4v2/` (the originals are untouched). Same script, same numbers, same effects; only the frame, the camera and the screen layer are new.

## 1. Open it / re-film it
- Page: `http://127.0.0.1:8765/fxkit/pages/trailer/reveal-vertical/reveal.html` (the server serves `docs/redesign/v3/`). `?v=1` is accepted (the page is always vertical). Clean filming mode: `reveal.html?film` (KRAKEN'S -> CALAMITY, the 26M run); the breathing cut: `reveal.html?film&breathe`. Other paths as on the 16:9 page: `&type=0..5&rarity=0..6&grade=0..6&stage=N&var=...&event=...`.
- Films: `cd tools && node film.js` (both; or `node film.js fast` / `node film.js breathe`). Exact frames through `REVEAL.seek`, 30 fps, H.264 yuv420p crf 16, no scaling. Writes `films/<name>.mp4`, `films/<name>-sheet.png` (one frame every 0.25 s, film time under each) and `films/times.json`. About 6 min a film. `DUMP=dir KEEP=1` keeps the frames.
- `node beats.js [breathe]`: the beat log and the calm read window after each new rarity (the numbers in section 3). `node shots.js <dir> <ms,ms,...> [breathe]`: single frames. `node honesty.js`: the 16:9 page's honesty test, here at 1080x1920 (plus the two kraken pairs in the breathing cut).

## 2. What changed against the 16:9 page
**The frame.** The canvas is 1080 x 1920. The world canvas grew from 640x360 to 640x440 (80 more rows of deck planks under the old bottom edge), so the chest can sit in the middle third with sky above and deck below.
**The camera (stage.js `ST.vcam`).** The script still moves its 16:9 camera; the phone camera derives from it. One art pixel = s screen pixels, s a whole number whenever the camera rests (nearest-neighbour): script zoom <= 4 -> s 5 (the KRAKEN'S chest with its arms is about 70 % of the width, the box about 40 %: the "middle zoom"), zoom 5 -> s 6 (the EPIC / LEGENDARY punch-in), the temper close-up 8 -> s 11 (the blade about 60 % of the width). The phone looks 30 world px lower than the script (the chest in the middle third). Re-framed shots (marked VERTICAL in reveal.js): the kill is framed on the blow (x 400); the kraken's eye (x 204) is panned to while it opens, then the camera follows the chest; the chest on the deck is held in the middle third (y 176 -> 226); the end is framed on the captain with the weapon AND the chest (x 372 -> 290).
**The screen layer (ui.js, rewritten for the phone).**
- TOP THIRD: the rarity word, centred at y 236, 152-212 px tall, fitted to 1000 px so it is never cut (the slam never pushes it wider). Each word stays up until the next one replaces it (on the 16:9 page it left at the next charge), so the top of the phone always says the tier.
- Under it THE RARITY STRIP: 7 gems in a row (it replaces the pips at the right edge), lit up to the current tier, the next one blinking during a gamble, the 7th a "?" until MYTHICAL is reached, then CALAMITY right of MYTHICAL. **"BEYOND MYTHICAL" is gone**; the strip shows it.
- MIDDLE: the whole chest. The reaction panels are a row of three between the strip and the chest.
- LOWER THIRD: LUCK xN, always centred, 88-143 px (big: 140-217 px, max 980 px wide); the INSANE LUCK! tag and the chest-type line under it.
- The six-chest ladder of the intro: two rows of three at 3x (whole pixels) in the top third; KRAKEN'S CHEST / THE RAREST OF SIX in the lower third before the LUCK arrives.
- The weapon: its name and "1 OF 4 CALAMITY WEAPONS" sit under the rarity word (a two-line title: CALAMITY / THE GREAT WAVE) while the LUCK slams to x26,021,529 under the chest; the strip leaves at the lid. (The brief put the item card in the lower third: the END card is there; during the lid the LUCK owns the lower third.)
- The temper: the blade in the middle, a dark "forge bench" over the lower part with F..S and POWER (fix of the weakest second, see 4); the LUCK moves up under the folded name.
- The end: LUCK + "1 in 80,000 chests" on top, the captain with the weapon and the chest in the middle, the weapon card (rarity, name, seal, POWER, grade, vs) with EQUIP NOW / COLLECT at the bottom.
- TikTok's overlays (tabs at the top ~120 px, caption at the bottom ~300 px, buttons at the right) are kept clear of the words and numbers wherever the layout allows (the end card's buttons and the widest LUCK digits touch them).
**The effects, scaled to the vertical frame:** the captain's face cut-in is a vertical panel between two bars (the LUCK and the strip hide under it); the letterbox is 110 px bars at 1 and still slams shut over all 1920 px at CALAMITY; the stepped vignette closes on all four sides; the glass shards and cracks of the CALAMITY black reach the corners of the tall frame; vortex, lightning, shake, flashes, impact frame, sunburst, black sun, frozen throne are the same code (in world pixels).
**Numbers:** unchanged, from the same model.js: KRAKEN'S chest -> CALAMITY -> THE GREAT WAVE, a true 1 in 80,000; LUCK x26,021,529 at stage 15 (counter x1.15 ... x36,366 -> x102,859 -> x3,252,691 -> x26,021,529; chips x2.83, x31.6, x8.0).

## 3. The two films (times in `films/times.json`, every beat in `marks.beats`)
| film | length | card | what |
|---|---|---|---|
| `films/kraken-calamity-9x16.mp4` | 44.7 s (1342 frames) | 39.7 s | the reveal4v2 timing, unchanged |
| `films/kraken-calamity-9x16-breathe.mp4` | 46.8 s | 41.8 s | the breathing cut |

Calm read window = from the new word settled (its slam is 190 ms) or its LUCK landed, whichever is later, to the next beat that pulls the eye (the next charge, the punch-in, the LUCK shrinking, the temper). Measured with `tools/beats.js`:
| step | fast cut | breathing cut |
|---|---|---|
| COMMON | **0.19 s** | 0.50 s |
| UNCOMMON / RARE / EPIC | 0.77 s each | 0.77 s |
| LEGENDARY | 2.56 s | 2.56 s |
| MYTHICAL (LUCK x102,859) | 2.58 s | 2.58 s |
| CALAMITY (LUCK x3,252,691) | 1.08 s | 1.08 s |
| PEAK: CALAMITY + x26,021,529 | **0.76 s** | 0.91 s |
| KRAKEN'S LUCK ladder x1.15 ... x36,366 (6 values) | **0.17 s a value** | 0.50 s a value |
The finding: on the phone layout the fast cut already gives every rarity but COMMON more than 0.5 s; what made the TikTok feel unreadable was mostly the crop. The breathing cut fixes the two short ones and, my call, the LUCK ladder of the kraken intro (the fastest numbers in the film). It is 2.1 s longer. Every extra pause comes after the resolve it follows, so no picture before a resolve depends on the outcome.

## 4. Checks
- Sheets read at real size; key frames scaled to 360x640 (a phone): the rarity word, the whole chest (lid, gems, coral, tentacles) and the LUCK number read at every rung, at the peak and on the end card. The strip's gem row reads; its small tier names (30-36 px, 10-12 px on a phone) do not.
- The weakest second of the first cut, fixed once: 1.5-2.3 s, the kraken's eye opened OUTSIDE the phone frame (it is at x 204; the narrow frame sat on the boss at x 400), so the phone showed an empty night deck. Now the camera pans to the eye as it opens (the crew reacting under it), then follows the chest. Also fixed on the way: the temper close-up had the open chest's lower half fighting the POWER (now the forge bench), and the end LUCK's landing punch clipped its first and last digit for 2 frames.
- `node honesty.js`: 15 pairs, 0 bad (section 6).

## 5. Weak points left
- **The weakest second now: 24.0-26.7 s, the vortex dive.** The tall frame shows the flat code spiral with a lot of empty teal; the chest shrinks to a few pixels; the dive's centre sits at about 40 % of the height, not the middle. It reads as motion, not as a picture.
- The strip's tier names are too small for a phone; only the gems and their colours carry it.
- The KRAKEN'S chest is about 70 % wide with its arms but its box is only about 40 %; the regular chests (no arms) are smaller. A bigger s would cut the arms or the deck.
- The captain is mostly out of frame during the climb (he stands left of the chest); his reactions come only through the face cut-ins and the panels.
- The kraken intro's camera move right after the eye (2.4-3.0 s) is a quick pan.
- Not seen at speed on a real phone, not judged by the panel. Only the KRAKEN'S -> CALAMITY path was filmed and checked frame by frame; the other paths run on the same code but were not watched.

## 6. Last check run
2026-12-16, on the final code:
- `node film.js fast breathe`: 1342 + 1406 frames, h264 1080x1920 30 fps (ffprobe), 0 page / console / request errors. The fast film: card 39.68 s, LUCK x26,021,529, 1 in 80,000. The breathing film: card 41.79 s, same numbers.
- `node honesty.js` (1080x1920, 60 fps hashes of the whole frame): 15 pairs, 0 bad, 0 errors; the first different frame is 0-11 ms after each resolve (8 rarity steps, 4 temper steps, GILDED vs none, and the two KRAKEN'S steps again in the breathing cut).
- fx.js, model.js, chest.js are byte-identical to reveal4v2 (cmp): the numbers come from the same code.
- Not run here: reveal4v2's paths.js / motionlint / gpucost / pixelgrid.
