# MAIN TRAILER shot list (editor job: main-trailer, brief 196)

**Idea and length:** 47.6 s, 16:9 (1280x720). Cold open on THE LANTERN MAW's eye, a fast fight, bosses that grow, weapons and skills, the chest ladder to CALAMITY, a real black silence, the CALAMITY peak, then the sea looks back: the full LANTERN MAW reveal, then the logo, which ends on the open eye (loops into frame 1).

Paths are under `docs/redesign/v3/fxkit/pages/` unless stated. All pictures were opened and looked at. Strip tiles are ~510-640 px wide: scale 2x nearest-neighbour (pixel art). Tiles marked LOW are tiny contact-sheet tiles (240 px): they must be re-captured at 1280x720 from the page or replayed in code before the cut is built.

**Always on:** a small "IN DEVELOPMENT" tag, bottom-left, on every gameplay shot (not on logo, not on the 2 cinematic shots, which carry "CINEMATIC" for 1 s). His username is never shown (none of these frames has it). LUCK numbers are shown only as the game's own LUCK badge, never as odds. The one odds text ("1 in 6,742") is the game's own Starforge Blade card.

## SHOT TABLE

| # | time (s) | source | framing | on-screen text | voice | sound | why |
|---|---|---|---|---|---|---|---|
| 1 | 0.0-1.2 | `fight/lab/art/seaking/strips/m2.png` (1600x900), box (700,150)-(1340,510) pushing to (760,195)-(1000,330): the red-gold eye | ZOOM | none | none | sub-boom on frame 1, low drone | most extreme frame in the library, a giant eye |
| 2 | 1.2-1.7 | `fight/lab/swarm/s1-blades/strips/lanternF.png` @350 ms (black, white diagonal line, two outlines) | FULL | none | none | sword shing, then silence | hard black cut, reads as a slash |
| 3 | 1.7-2.7 | lanternF @865 then 1070 ms (4800 + white beam through the bell-hat pirate) | FULL | in-game 4800 | "They say the sea remembers." (starts 1.8) | impact | first big number |
| 4 | 2.7-3.5 | `swarm/s1-blades/strips/keelF.png` @540 then 735 ms (gold crescent, 3200) | FULL | in-game 3200 | | impact | build the number |
| 5 | 3.5-4.6 | keelF @1600 then 1700 ms (12800, foe flung) | FULL | in-game 12800 | | bigger impact | numbers climb 4800, 3200, 12800 |
| 6 | 4.6-5.6 | `swarm/s3-element/strips/lighthouseF.png` @1240 then 1370 ms (11000, beam over halo moon) | FULL | in-game 11000 | | beam hum + hit | end of fight act |
| 7 | 5.6-6.9 | `swarm/m2-bosses/strips/atoll.png` @1800 ms (island face rises, white wave crest) | FULL | none | | rumble, wave | first huge boss |
| 8 | 6.9-7.9 | atoll @3000 ms (eyes lit, GRANDFATHER ATOLL title) | FULL | in-game title | "Out there, things wake." (7.9) | low horn | boss name |
| 9 | 7.9-9.0 | `swarm/s5-beast/strips/serpentS.png` @1285 ms (serpent rears, jaws, against moon) | FULL | none | | roar | scale |
| 10 | 9.0-10.4 | `fight/lab/art/seaking/strips/m3.png` (THE DROWNED FORT) | FULL, slow push 1.00 to 1.08 | in-game title | | deep bell | fort on a titan's back |
| 11 | 10.4-11.1 | `fight/lab/revealkit-art/creatures/preview-scene.png` middle scene (blood moon, red sea; native 1280x720 crop y 720-1440) | FULL | none | | riser starts | dusk to dread |
| 12 | 11.1-12.3 | preview-scene bottom scene (kraken eye, lightning, tentacles) | FULL | none | | thunder crack | kraken eye |
| 13 | 12.3-13.3 | `fight/lab/army/b15/watch.png` @27000-27767 ms (purple tentacle, moon) | FULL (LOW tile, re-capture) | none | | wet slam | third monster |
| 14 | 13.3-14.2 | `swarm/m4-weapons/strips/aurora.png` @740 ms (aurora bands) | FULL | "AURORA GLAIVE" | "Every blade has a legend." (13.5) | shimmer | skills start |
| 15 | 14.2-15.0 | aurora @1050 ms (glaive raised, three bands) | FULL | | | | |
| 16 | 15.0-16.0 | aurora @1322 ms card | FULL+BANDS (card is letterboxed) | "THE SKY FALLS." | | hit, then 0.2 s hush | caption lands |
| 17 | 16.0-16.8 | aurora @1950 ms (1212, foe dissolves) | FULL | 1212 | | impact | payoff |
| 18 | 16.8-17.8 | `swarm/m4-weapons/strips/comet.png` @908 ms ("CAUGHT A COMET.", fishing line) | FULL+BANDS | "CAUGHT A COMET." | | line zing | the fishing page earns it here: a fished weapon |
| 19 | 17.8-18.8 | comet @1950 then 2220 ms (999, fire pillar, ring) | FULL | 999 | | fire whoomp | |
| 20 | 18.8-19.6 | `swarm/m6-rewards/sheet.png` tile 3 "THE SEA PARTS" (trident in sea gate, red burst) | FULL | | | | weapons range |
| 21 | 19.6-20.4 | `swarm/m6-rewards/strips/card_flip.png` @2900 ms (trident on crimson sunburst) | FULL | | | riser | |
| 22 | 20.4-21.4 | card_flip @3500 ms (MYTHICAL! UNDERTOW TRIDENT) | FULL | in-game MYTHICAL! | | slam | |
| 23 | 21.4-22.4 | m6 sheet tile 2 "SKY TEAR (DAWNSPLITTER)" (red sword, MYTHICAL!) | FULL | | | | |
| 24 | 22.4-23.6 | `fight/lab/army/a13/watch.png` @3267-5267 ms (pink pillar, sword rises) | FULL (LOW tile, re-capture) | | | | |
| 25 | 23.6-25.0 | a13 @18767 ms (STARFORGE BLADE, 4,930, +212%, "1 in 6,742", EQUIP NOW) | FULL (LOW tile, re-capture) | in-game card | | counter ticks | game's own odds text |
| 26 | 25.0-26.2 | `/home/user/Ny mappe/docs/redesign/v3/fxkit/sea/qa/newfish_round1.png` Galleon Whale tile, box (950,340)-(1290,640), placed on a deep-sea gradient with bands | ZOOM+BANDS | "FISH THE DEEP" | | bubble bloop | fishing page, a ship on a whale |
| 27 | 26.2-26.7 | `fight/lab/reveal4/reveal4-ladder.png` COMMON tile | FULL | in-game | "Every chest climbs." (26.3) | tick, pitch +1 | start of climb |
| 28 | 26.7-27.2 | ladder RARE | FULL | | | tick +2 | |
| 29 | 27.2-27.7 | ladder EPIC | FULL | | | tick +3 | |
| 30 | 27.7-28.3 | ladder LEGENDARY | FULL | | | tick +4 | |
| 31 | 28.3-29.8 | `fight/lab/army/a10/watch.png` @9000 to 10267 ms (LUCK x074,174 to x311,040), number enlarged | FULL (LOW tile, re-capture or redraw the counter in code) | LUCK x311,040 | | counter roll | the big luck number |
| 32 | 29.8-30.8 | ladder MYTHICAL tile | FULL | | | slam | |
| 33 | 30.8-32.4 | ladder "the black screen 29060 ms" (red gem ring on black) | FULL | none | none | TOTAL SILENCE (music and sfx cut) | the silence |
| 34 | 32.4-32.8 | ladder "the cracks 30210 ms" | FULL | | | glass crack | |
| 35 | 32.8-33.2 | ladder "the glass breaks 30700 ms" | FULL | | | shatter | |
| 36 | 33.2-34.7 | ladder CALAMITY tile (BEYOND MYTHICAL) | FULL | in-game | | massive hit | |
| 37 | 34.7-36.9 | a10 @25267 to 27000 ms (cyan galaxy vortex, x311,040, CALAMITY) | FULL (LOW tile, re-capture) | LUCK x311,040 / CALAMITY | | peak swell | peak 1 |
| 38 | 36.9-38.6 | `fight/lab/art/seaking/strips/zoom.png` pull-back 5/8, 6/8, 7/8, 8/8 (ship shrinks in the dark sea), 0.4 s each | FULL | | "Then the sea looked back." (36.9) | riser | |
| 39 | 38.6-40.8 | NEW cinematic: black frame, cyan lure orb drifts along the stalk curve, then the red-gold eye opens (see below) | FULL | "CINEMATIC" (1 s) | | heartbeat, eye-open thud | |
| 40 | 40.8-43.6 | m2.png full frame, THE LANTERN MAW, slow push 1.00 to 1.06, lure rings pulse | FULL | THE LANTERN MAW (in game) | | HUGE roar and hit | peak 2, the boss |
| 41 | 43.6-44.6 | m2 eye zoom, same box as shot 1, eye closes at the end | ZOOM | none | | drone falls | loop link |
| 42 | 44.6-47.6 | LOGO REVEAL 3 s | FULL | DREADTIDE | "Dreadtide." (44.7) | logo hit, then drone | last frame = eye open, loops to shot 1 |

Voice total: 24 words.

## NEW shots (2)
- **Shot 39 (cinematic, ~1 h in code):** 1280x720 black. A pixel lure orb, 24 px, cyan (#27e6e0) with 5 dithered concentric rings (#0b3a3a to #27e6e0), drifts left to right along the stalk arc taken from m2 (the stalk is the curve from (636,210) up to (1090,40) in m2), 10-px fading trail. At 39.4 s the eye (m2 crop x860-1050, y280-450, scaled 3x) cuts in from a three-frame lid: slit, half, open, with one thud.
- **Shot 38 pull-back** is real art, only reordered. **Shot 42** is the logo (being drawn).

## First 2 s, frame by frame
- 0.00: hard cut, no fade, boom. The eye fills the frame: yellow cracked sclera, red slit pupil, white glint.
- 0.00-1.20: slow push in; the glint stays still, a faint drone.
- 1.20: hard cut to near-black: one white diagonal line, blue and white outlines of two fighters, sword shing.
- 1.70: cut to the 4800 slam with the white beam through the bell-hat pirate; voice starts at 1.8.

## Where a viewer swipes, and what was done
- 9.0-10.4 (Drowned Fort is still): slow push, rain, deep bell, 1.4 s only.
- 13.3-16.0 (aurora wait): cut at 0.9 s, the card lands with a hush then a hit.
- 28.3-29.8 (luck roll, source tile is low-res): enlarge the number, tick each stage. Re-capture.
- 30.8-32.4 is silence by design. It is the only 1.6 s gap and it holds a red ring on black; the ladder before it speeds up (0.5 s per tier).
- 36.9-38.6 pull-back is slow: 0.4 s per frame with a riser.

## Weakest second
25.4 s: the Galleon Whale is a QA-sheet sprite, not a game moment. Second weakest: the low-res tiles (13, 24, 25, 31, 37), which can fail at 1280x720 if not re-captured.

## 9:16 TikTok cut, 20.0 s (from this trailer)
Shots in order, with the 9:16 window (405x720 inside 1280x720) centre x:
1 eye 1.0 ZOOM (box centred x960); 2 slash 0.5 CROP x640; 3 4800 1.0 CROP x820; 5 12800 1.0 CROP x800; 7 atoll 1.2 CROP x960; 12 kraken eye 1.0 CROP x830; 22 MYTHICAL trident 1.0 FULL+BANDS; 27-30 ladder, 4 cuts at 0.4 = 1.6, CROP x640 on the chest; 31 luck roll 1.2 FULL+BANDS (number in the top band); 33 silence 1.0; 34-35 cracks and break 0.6; 36 CALAMITY 1.0 FULL+BANDS; 37 vortex 1.6 FULL+BANDS; 39 orb and eye 1.5 CROP x960; 40 LANTERN MAW 2.0 FULL+BANDS; 42 logo 2.8 (vertical logo version). Voice: only "Then the sea looked back." over the vortex and the Maw.

## 3 runner-ups
1. `fight/lab/army/b05/watch.png` @5500 ms, two red eyes opening in the black sea (needs a 1280 re-capture, tile is 240 px).
2. `daily/sheet.png` "day 30 5.5s": the teal beast beside the big chest on a night page (UI-heavy).
3. `swarm/s1-blades/strips/lanternF.png` @1290 ms, hero leaping over the felled pirate (replaces shot 6 if the lighthouse reads weak).
