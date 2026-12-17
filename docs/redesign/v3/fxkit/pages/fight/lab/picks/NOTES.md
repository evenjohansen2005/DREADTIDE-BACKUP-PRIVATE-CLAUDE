# PICK SHEETS (brief 070, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/picks/index.html (desk 1280x720 only).
Shows the already-built items of five finished part lanes so the owner can star favourites. No new effects; the lane folders are not edited.

## How it works
- Five tabs: DAMAGE NUMBERS (p1-numbers, 22), ENEMY ATTACKS (p3-enemy-attacks, 19), DEFENCE: HEAL / DODGE / SHIELD (p4-defence, 21), FINISHERS AND DEATHS (p5-finishers, 20), STATUS WORDS (p10-states, 20). 102 items.
- Each tab: 4-column grid, tile = number + name in big letters, star button, 295x166 preview.
- Preview: every tile shows its still cut from the lane's own `sheet.png` (cell geometry per lane in `picks.js` LANES). At most 4 tiles are LIVE: a pool of 4 iframes of the lane's own page (`?item=<id>&clean=1`, with injected CSS that hides the lane controls and fills the frame with the canvas). The hovered tile gets a slot first, then the tiles fully in view, top to bottom. An iframe is re-aimed with the lane's own `play(id)` (no reload). Tiles that leave view lose their slot: the iframe is hidden and its `requestAnimationFrame` is held (paused). Tag bottom-right says LIVE or STILL.
- Click a tile: plays it large (896x504) with its name, lane, star; one large iframe per lane, kept and paused when closed. While open, the grid pool is paused (1 live). Escape or BACK returns.
- Picks: kept in memory only (no storage APIs). Bar at bottom: "YOUR PICKS: N", names, COPY (plain text, one line per pick: lane (key): n. NAME [id]).

## Files
`index.html`, `picks.js`, `items.js` (written by `shoot.js --probe`: the item list of each lane, read from the lane's own API, plus left-out items and why), `shoot.js`, `check.txt`, `tab-1..5.png`, `large.png`.

## Repeat
```
cd "/home/user/Ny mappe"
node docs/redesign/v3/fxkit/pages/fight/lab/picks/shoot.js --probe   # ~5 min: every item played alone 2.5 s, rewrites items.js
node docs/redesign/v3/fxkit/pages/fight/lab/picks/shoot.js           # ~2.5 min: tabs, 3 tiles large per tab, 2 stars per tab, COPY, fps, pictures
```

## Last run (2026-12-15)
- Probe: 102 of 102 items play alone without errors; left out: none.
- Check: 22 / 19 / 21 / 20 / 20 tiles; 4 live previews in every tab; never more than 4 live; 10 picks, COPY works.
- Errors: page 0, console 0, failed requests 0, iframe errors 0, lane errors() 0.
- fps with 4 live previews (tab 1, headless Chromium): page 61. Each iframe counts 120 requestAnimationFrame calls/s (two loops per lane page at 60).

## Left out
None. (If a lane changes, rerun `--probe`; an item that errors when played alone is written to `items.js` under `left` with the error, and not shown.)

## Known limits
- Stills are the lanes' own sheet moments (best frame), not the live start frame; a live iframe takes 2-10 s to boot the first time per slot (p5 loads all six swarm kits).
- Only the hovered tile and the first 4 tiles fully in view are live; scroll to bring others live.
