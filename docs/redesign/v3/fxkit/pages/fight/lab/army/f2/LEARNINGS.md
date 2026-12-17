# f2 LEARNINGS (flow builder f2, THE BIG NIGHT, 2026-12-16)

## What I tried
- One director (piece.js) that plays COPIES of eight army pieces on a time map: [flow from, flow to, part, local from, local to], hard cut at every entry, linear (so a shot can be slowed: b14's rail and b03's insert run at 0.6x to reach 1.2 s). Each copy is the original with `window.PIECE` renamed to `window.PARTS.<id>` and a few listed patches (parts/make-parts.py). This made a 66 s flow from 8 pieces in about an hour; rebuilding them would have taken days.
- The real game captured with Playwright's FAKE CLOCK (`page.clock.install()` then `pauseAt()`, then `runFor(33.333)` per frame): the world canvas via toDataURL, the HUD as a transparent screenshot with the canvas hidden. Without `pauseAt` the clock keeps running during screenshots and 180 "frames" covered 30 s of game.
- The new weapon in the real game without touching slice2: load `?wpn=rustcut`, then override `M4.raster` / `M4.silW` in the page for that weapon id so they return w1's sprite rotated about its grip. The captain then fights with the KRAKEN'S FANG at fight size, 1:1.
- Three filmed versions (v1, v2, final), judged on 100-400 ms sheets and on consecutive frames around the blow and the return.

## What worked (and why)
- The HUD leaving from a FROZEN HUD of the killing blow: every piece is a crop of the real HUD, so it is 1:1 by construction. The plate pulled into the event (it cracks and falls into the deck where the boss dies) reads as cause and effect; the cards "dealt away" read as cards.
- THE RETURN STARTING INSIDE THE REWARD: the end card shrinks into the WEAPON slot (500 ms) and lands with a ring; the rest of the HUD comes back around it. The changed thing is the first thing back. Much clearer than "HUD back, then look for the difference".
- Moon continuity across a cut: REWARD!'s night puts a pixel moon where b15's first frame has its moon; the cut lands on the same moon (5.95 -> 6.05 s).
- Entering a piece at its strongest point fixes its weak opening for free: b03's static gold opening and b02's idle chest are never shown.
- The honest counter as ONE UI layer over all the shots (b10's own counter switched off): x3, x12, x20 each with a cause that is ON SCREEN (the dead boss, the chest in the moon, the chest's plate).

## What failed (and why)
- v1 cut to the comic page 240 ms after the crown landed: the climax was eaten by the reaction. A reaction shot needs the result on screen first (>= 1 s).
- v1's hit-stop was 3 frames early (on a frame where nothing happens). Find the kill frame by looking at the frames, not by the event log.
- The captured world after the kill keeps playing the game: the next wave walked into my slow motion. Freeze the world before the game moves on.
- Smooth canvas arcs (ctx.arc) in a pixel film read as vector art at once (v1's moon). Draw discs row by row in art px.
- A cause tag flying in a straight arc crossed REWARD!. UI paths must route around the words.
- b10's RARE chest is smaller (4 px) than b11's RARE (6 px): across the cut the chest SHRINKS before EPIC. Not fixed (it needs b10 at 6 px).

## Numbers
- Real game: 2333 ms of fight (frames 0-69), a 200 ms hit-stop on frame 70, then half speed to frame 96, frozen.
- HUD exit: 16 pieces, the plate at 0 ms (900 ms), cards at 120/190/260/330 ms, gone by ~1000 ms after the blow; return: shrink 500 ms + 16 pieces over 1.0 s.
- Total 66.3 s; fall to end card 54.7 s. Every shot >= 1.2 s except impact frames.
- HONESTY: 1066 frames identical to the resolve (35,500 ms), first difference at 35,533 ms.
- SIZE: 285 / 288 / 330 / ~320 (crowned) / 272 / 342 px at the arrival, RARE, EPIC, LEGENDARY, MYTHICAL, hero.

## 3 things the next army should DO
1. Capture the real game with a paused fake clock and cut the HUD from it: the flow then starts and ends 1:1, and every HUD piece can leave and return on its own.
2. Let the reward go INTO the HUD (shrink the end card into the slot it changes) before the rest of the HUD returns.
3. Enter each borrowed piece at its first strong frame and give each climax >= 1 s on screen before any reaction cut.

## 3 things it should NEVER do
1. Never cut away from a landing in under 1 s (v1's comic page).
2. Never mix pixel sizes inside a shot to add an overlay (the comic page became its own 3 px shot instead).
3. Never let the captured game keep running under a cinema (enemies walk in): freeze it.
