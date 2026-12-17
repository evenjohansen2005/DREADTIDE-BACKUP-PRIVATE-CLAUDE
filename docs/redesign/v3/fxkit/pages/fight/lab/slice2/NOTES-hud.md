# THE SLICE: HUD half (round 1, 2026-12-15)

## What it is
`hud.js` + `hud.css` + `hud-icons.js` + ten `hud-card-*.png` build the whole page frame inside `#hud`, on top of the fight canvas.
It only reads `window.SLICE` (state(), on(), tap(), roll(), set*) and gives `window.HUD = { ready, target(name), rects(), cover(), fit(), sign() }`.
The fight runs without it; the HUD runs on the mock (`hud-dev.html` + `mock-slice.js`) without the fight.

## Layout (stage px, 1280 x 720)
- Top row: captain chip (face from PEOPLE bust, LV, XP bar) 8,6 236x66. Goal sign under it. AUTO/MANUAL 320,8 128x60 (green / orange).
  Plate 456,4 368x74 (SEA tab, WAVE, BEST, BOSS IN + 4 pips that fill up toward the boss; boss = red plate, name, segmented bar with white ghost; break = "BREAK! FINISH IT").
  2x 832,8 104x60 (blue / gold). Coins 1068,8 204x60. TEST strip (S1 S2 S3, TOGETHER / ONE BY ONE) at right, top 72.
- Bottom row: HP 8,540 (label + 304x48 bar, ghost trail, red pulse under 30%, gold in LAST STAND). Four cards 150x104 at 344 + i*158, top 532.
  ROLL 1000,532 272x104. Dock 0,648 1280x72, six tabs 204 wide.
- Changed from the SPEC: AUTO and 2x sit left and right of the plate (60 px tall) instead of small under it, so a thumb can hit them at 844x390.

## Measured (hud-run.js, both pages, both sizes)
- Frame cover: 31.2 to 31.6% of the stage, depending on the length of the goal line (HUD.cover(): union of solid widgets on a 2 px grid; limit 32%). Signs, ribbons and FINISH tags are moments and are not counted.
- hud-dev.html (mock): 278 taps, 0 dead, 0 page errors, 0 console errors, 0 failed requests, 120 game seconds per size.
- index.html (real fight): 278 taps, 0 dead, 0 / 0 / 0, 143 to 162 game seconds per size. States reached: auto, manual + pointing hand, FINISH, fire, queued, not ready,
  boss, break, last stand, reward, roll locked / poor / ok, second wind, pushed.
- Repeat: from `/home/user/Ny mappe`: `node docs/redesign/v3/fxkit/pages/fight/lab/slice/hud-run.js index.html 1` (1 = write pictures; about 4 minutes).
- Last runs: index.html with pictures, then one CSS line (the padlock on the REROLLS tab hides once ROLL is open), then hud-dev.html again: both 0 / 0 / 0 / 0. The pictures were taken before that one line, so REROLLS still shows a small padlock in them.

## Pictures
`r1-hud-desk.png`, `r1-hud-phone.png` (real fight under the HUD), `r1-cards-states.png` (13 states, top and bottom rows, 1:1).
Card pictures: `python3 fight/lab/slice/hud-stills.py` from `fxkit/pages` crops 132x76 windows 1:1 out of `lab/swarmbest/stills.png`.

## Rough / honest
- Cover is at most 31.6%: 0.4 under the limit. Any new widget needs something else to shrink.
- Card pictures are small stills cut from the SWARM contact sheet; some contain a damage number, hidden behind the slot header. Charging cards are dark, so the picture reads mostly when READY.
- A skill key without a `hud-card-<key>.png` shows a dark card with only its name.
- HP block has no plate behind the word CAPTAIN (kept off to save cover).
- TEST strip is deliberately tiny (18 px text); it is a tester tool, not a player control.
- No sound from the HUD. No keyboard control.
- The dead-tap test accepts a sign, a shake, a fire flash or a state change as an answer; it does not judge whether the answer is the right one.

## Mock extras beyond the contract
`SLICE.mock`, `SLICE.secondsLeft(i)` (the HUD estimates seconds from the charge rate when it is missing), event `deadtap`, `SLICE.test.{hurt, secondwind, pushed, finish, coins, fast, jump}`.

# Round 2 (2026-12-15, after the coordinator's list and owner entry 102)

Layout numbers above are round 1. Round 2 layout: HP 8,540 280 wide. Cards 156x118 at 356 + i*164, top 520. ROLL 1072,532 200x104. Dock 0,648 1280x72. Coins 1068,8 204x60.

1. Cards: 156x118, picture 140x72 in colour at 55% brightness while charging; the charged part rises from the bottom at full brightness with a white-blue line on top; the last 10% flickers. Name sits under the picture, slot word is a small solid chip top-left.
   Pictures re-cut: `hud-stills.py` takes a 70x36 window tight on the action and shows it 2x (nearest), so no damage numbers or lane labels are left.
2. FINISH (owner, entry 102): no FINISH! word on any card. `finish` only matters on a boss BREAK: ready cards get the gold rim and a soft pulse; the boss plate reads "BREAK!". The mock gives `finish` only during a break.
   The real slice.js still set `finish` in ordinary waves when this was tested (the FIGHT half changes that).
3. LEVEL UP: chip flashes, LV number pops, "LEVEL n!" rises over the XP bar inside the chip and fades. The goal line is not touched.
4. No signs at all. ROLL locked / poor: shake, sub-line blinks ("BEAT THE BOSS" / "NEED 313"), padlock wobbles. Locked tab: label flips to "WAVE 10" for 1.2 s, padlock wobbles. ROLL opens: shine + pop. SECOND WIND shows in the HP label. PUSHED uses the ribbon (red).
5. Boss bar: 30 px tall (24 inside the border), 10 px gaps, white ghost trail driven in JS, name above.
6. One coin: the counter coin never changes frame; flying coins are the same drawing, only squashed sideways.
7. Ribbon and boss warning: top = SLICE.insets.top + 2, 36 and 38 px tall, so they end within 40 px under the top row; ribbon 0.78 s, warning 1.05 s. The warning is 592 wide between the goal line and the TEST strip.
8. Phone side bars: NOT done. What it takes: (a) #hud sized to the window width in stage px (844x390 -> about 1558 wide) and shifted left of the canvas, (b) every widget anchored to one of three groups (left edge, centre, right edge) instead of fixed left, the dock tabs spread over the new width, (c) HUD.target / rects / cover corrected by the shift so the fight half still gets stage px, (d) the fight half painting sky and deck out to the full width, otherwise the rows float over black. (a)-(c) are about an hour of my work and touch every left: value, so the desk layout is at risk; (d) is the FIGHT half's. Left for a decision.
9. Reward: 24 coins arc from the middle of the band into the counter (visual only; the number rolls from the 'coin' events or catches up). 'card' form hit = white press flash, kill = gold burst ring around the card.

Measured, round 2: index.html, both sizes: 278 taps, 0 dead, 0 page errors, 0 console errors, 0 failed requests; cover 31.5 to 31.6%.
Pictures: `r2-hud-desk.png`, `r2-hud-phone.png`, `r2-cards-states.png` (taken against index.html; "FINISH" words in them are drawn by the fight canvas, not the HUD).
Repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/slice/hud-run.js index.html 1 r2`.
Rough: ROLL at 200 wide is tight (sub-line fits "NEED 12,345" but not more). A ready card's name sits on the gold plate. The dead-tap test now accepts shake / flip / pop / fire / state change.

## Round 2 addition: boss STAGES (owner, entry 103)
- Boss plate: stage word chip (STAGE I / II / III), name, ONE thick bar (30 px) for the stage being fought with a white ghost trail, three skull pips at its right (current one bobs on its stage colour, fallen ones go dark with a crack).
- Frame, bar and chip colour per stage: I red, II orange, III violet. BREAK: bar turns gold and flashes, the name becomes "BREAK!".
- Stage change (state.boss.seg goes up): the bar shatters into 16 pieces that fall off the plate, the plate shakes, the next bar fills in 0.4 s. boss_dead: pieces again, the plate splits into two halves that tip and drop, then the wave plate drops back in.
- Pieces and halves live in a box clipped to the top 92 px, so nothing enters the fight band.
- Reads only state.boss {hp, max, segs, seg, breakOpen}: stage = seg, bar = share of that stage's HP. The mock drives three stages.

Final round-2 run (after the stages), index.html with pictures, both sizes: 244 taps, 0 dead, 0 page errors, 0 console errors, 0 failed requests, cover 31.6%. hud-dev.html before the stages change: 271 taps, 0 / 0 / 0 / 0.
Fewer taps than round 1 because the "FINISH in a wave" state no longer exists. In the last desk run the pointing hand did not appear inside its 6.6 s window (it did on the phone run and in earlier runs); not chased.

# Round 3 (2026-12-15)
- Contract change from the FIGHT half: tap() answers only fired / queued. A queued card (ready or not) shows a blinking QUEUED bar and a gold rim; it fires by itself. The mock does the same.
- "NEW SKILL: <WORD>" shows in the goal line for 2.6 s after a roll; the new card flips in its slot with the NEW tag. PUSHED reads "WAVE n AGAIN".
- TEST strip is hidden unless the URL has ?test=1 (13 controls without it, 17 with).
- The HUD's white full-page flash is removed (boss dead, last stand). Card land / kill effects stay inside the card's own box.
- Band y 92..516 kept free: chip 2..66, goal line 66..92, TAP and NEW tags moved down onto the card, pulse rings 3 to 4 px. Still inside the band by design: ribbon and boss warning (y 94..132, the coordinator's rule), flying coins, the pointing hand's top few px.
- Pointing hand: its 6 s count no longer restarts every time a skill clip plays.
- Tap test, index.html, both sizes: 208 taps, 0 dead, 0 / 0 / 0, cover 30.5%. Not re-run after the hand fix (one line).
- LAB tile and bundle: see docs/redesign/v3/NOTES.md (section of this date).

---
# Brief 074: four frame pieces (2026-12-15). Files: new `hud-extra.js`, `hud-extra.css`, `run-frame.js`, `NEEDS-hud.md`; edited `hud.js` (card x, ribbon/warn top), `hud.css` (card width 183, ribbon end), `index.html` (two tags only).
Repeat: from /home/user/Ny mappe, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-frame.js` (about 1.5 min). Numbers in `run-frame.json`; pictures f2-rest, f2-stats, f2-paused, f2-modes, f2-custom.
- MODES: 168 x 30 at x 556, y 84. WAVE CLEARED ribbon and BOSS warning stripe now start at y 120 (the ribbon no longer drifts up as it fades).
  Panel 560 x 300 at (360,150), page dimmed 35% (fight runs). ENDLESS = PLAYING + BEST WAVE n (state.best), STORY / HORDE / BOSS RUSH locked: shake + LOCKED for 1 s. Closes on ENDLESS, X, outside, Escape.
- CREW: plates 92 x 34 at x 12 / 110, y 548: PEOPLE bust (28 px, cut from the idle frame), names WREN / SORREL (slice.js crew ids, PEOPLE data names), bar.
  state().crew does not exist: bars stay full; `crewdown` greys the plate with DOWN until the next `wave` (NEEDS-hud.md). Captain block moved down: label y 586 (22 px), bar y 608-638 (30 px).
- CUSTOMIZE: click the captain chip. Panel 380 x 300 at (20,96), not dimmed. Preview: idle sprite x3 (8 ticks, 10/s), crop art x 81-126, y 75-132.
  Families found by rendering the captain with ONE family changed (hair colour, skin tone, shirt colour of the salvager item, scarf + colorA) and taking the pixels that differ: exact masks, 3 steps each, no overlaps, so all four rows are shown.
  New colour per pixel: target hue/sat, lightness = target + (pixel L - family's main step L), clamped so all steps stay apart. The chip portrait is recoloured the same way (bust masks). Fight canvas untouched. Choice kept in HUD.extra.look (no storage).

## Round 2 (owner's verdict, same day). Where it differs from the text above, this is true.
- LOOT CHEST removed completely (code, CSS, notes). The four cards are back to 230 px at x 306 / 548 / 790 / 1032; the bottom-right corner is empty.
- CREW plates 137 x 34 at x 8 / 151 (they span the HP bar, x 8-288, 6 px gap): portrait, name, HP bar to the right edge; under the name WREN "GUNNER" (range GUN),
  SORREL "HEAL ns" (16 px) (healer, LOB). No heal event: 8000 ms / 55 HP hard-coded from slice.js KN; the countdown runs on game time, re-syncs when the captain's HP rises by exactly 55, restarts on `wave`.
- PAUSE 96 x 60 at x 250 (purple #6A5ACD plate); AUTO narrowed to 98 px at x 352; wave plate unchanged (centre 640). setSpeed(0) is refused by slice.js (n !== 2 -> 1),
  so PAUSE shows the look only (veil over y 92-516, PAUSED, button turns PLAY) and the fight KEEPS RUNNING under it. Wish SLICE.pause(bool) in NEEDS-hud.md.
- STATS chip 196 x 28 at x 1072, y 84: DMG/S over the last 5 game seconds, from SLICE.log() 'hit' entries (no hit event); counts to each new value in 200 ms.
  Click: panel 300 x 220 at (968,150), under the GAP row: TIME, KILLS (kill events), DAMAGE DEALT and BIGGEST HIT (log hits, crew shots included), DAMAGE TAKEN (hurt events, captain only), SKILLS USED (card events). Counted from page load.
- GAP test buttons moved down to y 120 (they sat under the stats chip). Boss-plate shatter clip box 92 -> 84 px high, so the falling halves stop above the MODES button.

# Brief 076: JOBS -> FISHING (same day). Check: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-fish.js` (about 45 s); run-fish.json, fishing-files.txt, g1-dock.png, g1-fishing.png.
- Small fixes first: crew job text 16 px ("GUNNER", "HEAL 7s"); stats panel at x 968-1268, y 150 (under the GAP row y 120-144).
- Dock tab 3 = FISHING (fish-and-hook icon, open, no padlock). Click: PAUSE look (+ SLICE.pause(true) if it exists; today it does not), then a 1280 x 720 iframe at 0,0 above everything
  (z 200 in #stage), src ../../../../sea/out/index.html?full=1. The fishing page is not changed.
- The frame gets allow="autoplay; fullscreen 'none'": with ?full=1 the page asks for real fullscreen on load; in a same-origin frame that is allowed by default and lifts the frame
  over our BACK button. Blocked, Chrome logs one "Permissions policy violation: fullscreen" console message per open (from sea.js).
- BACK TO FIGHT: x 228-412, y 96-136, over the page's sky / scenery only (elementFromPoint = #world). Escape (in our page or in the frame) does the same.
- Close REMOVES the frame (sound stops, fishing restarts each visit). Hiding + its own K.mute(true) worked, but the hidden page kept running (fight 58.6 -> 50.2 fps headless).
- Its own dock: when the frame leaves the fishing page (e.g. its FIGHT tab), the layer closes, the frame is dropped, the fight resumes.

# Round 4 (owner, same day): top row filled + boss intent. Pictures f3-rest, f3-settings, f3-boss-intent (run-frame.js).
- DMG/S stays under the coins (owner); GAP row y 120. The top-row gap 936-1068 holds SOUND (x 938) and SETTINGS (x 1006), 60 x 60 each, 8 px apart.
- SOUND toggles window.SLICE_MUTED + 'slice-mute'. SETTINGS panel 340 x 250 at x 728-1068, y 84: SOUND / MUSIC / EFFECTS sliders (70/50/80, drag the knob) -> window.SLICE_VOL
  + 'slice-volume' on release; SCREEN SHAKE / DAMAGE NUMBERS switches -> window.SLICE_OPTS + 'slice-opts'. X and Escape close. Memory only. The fight reads none of it yet (NEEDS-hud.md 6).
- BOSS INTENT row x 728-1044, y 86-112 (right of MODES: left of it there are only 210 px, and the plate has no room under its bar without growing past y 80):
  "NEXT: MOVE", a target head (captain / crew bust, three dots = all), a 200 x 10 bar filling as inMs falls, stage colour, two white flashes in the last 400 ms, a wipe when the move starts.
  It reads state().boss.next (the fight half now provides it); run-frame.js only mocks .next when it is missing.

# Round 5 (owner: "It should all be on the settings page, along with claiming codes")
- SOUND button removed. ONE SETTINGS button (gear + word) fills the top-row gap: x 944-1060, 116 x 60. Panel 360 x 330 at x 700-1060, y 76:
  SOUND (mute speaker left of MASTER -> SLICE_MUTED / 'slice-mute'; MASTER / MUSIC / EFFECTS 70 / 50 / 80 -> SLICE_VOL / 'slice-volume'),
  GAME (SCREEN SHAKE, DAMAGE NUMBERS -> SLICE_OPTS / 'slice-opts'), CODES (field, 16 chars, upper-cased; CLAIM or Enter).
- NO CODES EXIST YET: every code answers "CODE NOT FOUND" (red, 1.5 s) and the field shakes. Key events in the field are stopped there, so typing 1/2/3 does not move the gap preset.
- Pictures f4-rest, f4-settings (run-frame.js).
