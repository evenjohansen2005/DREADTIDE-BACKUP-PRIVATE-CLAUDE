# GUILD (pages/guild; owner 275 "Own page for guilds yes"; polished for his 280, 2026-12-17 03:40 UTC, Fable helper)

## Brief 289 (2026-12-17, P3 page side, the one game): read this first
Mounts as page:'guild' with persist:true; HIT HIM (TEST) only with ?dev=1; CREATE costs DOUBLOONS. check.js: fails [], errors [].
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
Open: http://127.0.0.1:8765/fxkit/pages/guild/index.html  switches: ?state=none (join / make screen) ?dealt=<n> ?fast=1 ?noshell=1. Not published.
ALL DATA IS MOCK: member names are generated Roblox-style names (no real person), damage is seeded, guild names come from word wheels.
Files: index.html, guild.js (window.PAGE_GUILD; its top half is the RANKS page's helper block copied in, so the file stands alone), check.js, shots/. It loads fight/lab/reveal4v2/chest.js read-only for the chest.

## His 280 and what changed
His words: "Guild page has the same issue with polishing. Like the flag, i feel you have to check your pixel count, same with the chest etc."
- THE FLAG was a 16x10 drawing blown up 10 times beside 2x figures. It is now drawn at its real size (132x88 art px on the mast, 60x36 in the join list, 96x64 in the maker) and shown at 2 screen px per art px like everything else. The emblem has a 1-art-px dark edge so a light emblem reads on a light stripe.
- THE CHESTS were three small boxes I drew. Now ONE real chest of the game (CHEST4: regular, gold or deep-sea for the 25 / 60 / 100% step) stands on the quay at 2x as the next guild chest; the week's three steps are notches on one track plate under it.
- The boss is the game's Harbour Warden at 2x. One hero on the screen: the Warden. The flag and the chest are the two smaller things.
- Pixel grid (python3 tools/pixelgrid.py, grid 2, on shots/main.png and shots/join.png, 2026-12-17): flag [46,84,312,276] 100%, 20 colours; chest [362,404,526,546] 100%, 30 colours; Warden [560,160,810,536] 100%, 85 colours; join-list flag [38,290,158,362] 100%; maker flag [748,150,940,286] 100%. All PASS.

## What is on it
- LEFT: your guild's flag waving on a mast, name, level, rank among guilds, members n / 30, how many are online; INVITE A FRIEND, LEAVE, GUILD RANKS (goes to the leaderboards' TOP GUILDS board).
- MIDDLE: the weekly GUILD BOSS as a bar: what is LEFT of 10,000,000, what the guild has dealt, three member figures at his feet, the next chest, HIT HIM (TEST).
- RIGHT: the members by damage this week (8 whole rows, scrolls by rows): porthole face, online dot, name, role, damage; you in gold. The bar always equals the sum of the rows (checked).
- NO GUILD (?state=none or LEAVE): four open guilds to JOIN, or MAKE YOUR OWN: the name comes from two word wheels (no typing, so nothing rude can be written), flag colours, pattern, emblem, CREATE FOR 50,000 BELI.

## ROADMAP (his 280): a real fight against the guild boss
The boss stays a BAR on this page. A real fight against the guild boss (the captain and crew on the deck against the Warden, the damage going to this bar) is on the roadmap. It is NOT wired here: HIT HIM (TEST) is a test button that only adds numbers.

## Invented (all proposals)
The weekly boss and its 10M bar, chest steps (25 / 60 / 100%) and gem amounts (10 / 25 / 60 for every member), the 30-member cap, roles, guild level, the 50,000 Beli price, word-wheel names.

## Weak (blunt)
- No guild chat, no requests, kick or promote, no guild perks: it is one screen and a join screen.
- The three member figures are small beside the Warden.
- The flag on the leaderboards' pinned TOP GUILDS row is not the same flag as here (two mock sources).
- Open-guild flags repeat the anchor often (a weak mock seed).
- Toasts sit in the middle of the scene.

## Checks
node docs/redesign/v3/fxkit/pages/guild/check.js : bar = sum of members; a hit adds the same to you and the bar; the next chest claims; the list scrolls by whole rows; LEAVE; the five wheels; CREATE (1 member, -50,000 Beli); JOIN; 200-click fuzz. Last run 2026-12-17 03:35 UTC: fails [], errors [].
Stills looked at one by one at full size: shots/main.png, join.png, created.png, chest_claim.png. Made by the check but not opened one by one after the polish: hit.png, after_hits.png, members_end.png, make.png, joined.png.

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- In the game a new player sees NO GUILD YET + 4 guilds to join; JOIN/CREATE write PLAYER.guild {seed|null,name,flag,n,rank,solo}, LEAVE sets null; your damage starts at 0.

## Brief 316-P (2026-12-17 ~08:30 UTC, helper P1, Opus 5.5): the page gate's top 3
Backups *.bak-316 (guild.js, check.js). Stills before/after: docs/reviews/2026-12-17-pagegate-run1/fixes-p1/guild-{new,mid,rich}-{before,after}.jpg.
- NO GUILD is a PLACE: the Harbour Warden stands on the quay (left), three pirates hit him, a gold chest beside them, "THIS WEEK: THE HARBOUR WARDEN"; the guilds are a PICK A GUILD panel on the right.
- ONE gold JOIN: the best-ranked open guild (gold edge, "BEST RANK", bigger gold JOIN); the other three JOIN are blue. MAKE YOUR OWN is a blue button that opens the maker (mode 'make', with BACK).
- In a guild: HIT THE WARDEN is the one gold button (in the game it opens the FIGHT; the fight's damage reaching this bar is still ROADMAP, not wired; with ?dev=1 or outside the shell it is the old test hit). INVITE A FRIEND is blue. YOUR row is pinned under 7 scrolling member rows.
- check.js: + MAKE opens the maker, BACK returns. Run 08:2x UTC: fails [], errors []. Gate (measure.py): 0 mixels, 1 gold primary by eye in each state, eye hits MAIN.
