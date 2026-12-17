# Brief 070: PICK SHEETS = one page where the owner picks hit reactions, deaths and good-things-to-us from what is already built
Read first: `docs/LESSONS.md`; this brief; then the `NOTES.md` (top 40 lines) and `index.html` of each of these finished part lanes in `docs/redesign/v3/fxkit/pages/fight/lab/parts/`: `p1-numbers`, `p3-enemy-attacks`, `p4-defence`, `p5-finishers`, `p10-states`. Each lane is a page with about 20 small live fights and a JS API (window.P1, P3, P4DEFENCE, P5, and p10's own; see each index.html and NOTES for how one item is played alone).
Project root `/home/user/Ny mappe`. Preview server http://127.0.0.1:8765 (root `docs/redesign/v3`). Playwright installed; node from the project root. Desk 1280x720 ONLY, no phone.

## Why (owner)
"When enemies die or get damaged, it needs way more work and variation put into it... tons of variations for you to learn and pick from." "I want to see if we heal, like some kind of +55, if we dodge, any effects. Dopamine."
About 100 such items exist in those five lanes and he has seen none. Do NOT build new effects. Build the page that lets him see them fast and pick.

## What to build: `fxkit/pages/fight/lab/picks/index.html` (+ `picks.js`, `NOTES.md`)
A 1280x720 page with five tabs along the top: DAMAGE NUMBERS (p1), ENEMY ATTACKS (p3), DEFENCE: HEAL / DODGE / SHIELD (p4), FINISHERS AND DEATHS (p5), STATUS WORDS (p10).
In a tab: a grid of tiles, one per item of that lane (4 columns, scrolls), each tile = the item's name in big letters + a live looping preview of that item. Simplest sound way: each tile is an iframe of the lane's own page asked to play only that item (use the lane's URL parameter or API for a single item; if a lane has no such switch, load the lane once in a hidden iframe per tile is too heavy: instead show a still cut from the lane's `sheet.png` and play the item live in ONE large preview area at the top when the tile is hovered or clicked). At most 4 live canvases running at once; pause the ones scrolled out of view.
Each tile has a star button (toggle). Starred items are listed in a bar at the bottom ("YOUR PICKS: 7") with a COPY button that copies the list as plain text (lane + item name), and are kept in memory for the visit only (no storage APIs).
Clicking a tile plays it large (about 900x500) with its name; Escape or a BACK button returns to the grid.
Do not edit the lane folders. If an item errors when played alone, leave it out and list it in NOTES.

## Check and pictures
`picks/shoot.js` at 1280x720: open the page, visit each tab, click 3 tiles per tab (open large, back), star 2; 0 page errors / console errors / failed requests; writes `picks/tab-<1..5>.png` and `picks/large.png`. Print how many items each tab shows and how many were left out.
## Report (under 120 words)
Counts per tab, items left out and why, error counts, fps with 4 live previews, files. No opinions. One round, then stop.
