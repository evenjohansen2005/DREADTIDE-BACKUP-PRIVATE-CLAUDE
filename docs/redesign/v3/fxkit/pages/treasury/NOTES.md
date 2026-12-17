# STORE (pages/treasury; briefs 271 JOB A2 and 280 JOB 1; product list from docs/atlas/STORE-CATALOGUE.md; 2026-12-17 03:40 UTC, Fable helper)

## Brief 289 (2026-12-17, P3 page side, the one game): read this first
What is bought goes to PLAYER.items (ids in fxkit/game/DATA-CONTRACT.md), never PLAYER.treasury. Gem prices are PAID from PLAYER.gems; gem packs pay gems (+ PLAYER.gemsBought); Robux are never charged and the toast says DEMO: NO ROBUX CHARGED. LOCK CHARM costs 40. The FRUITS are the ROLLS page's fruits (GULLS, SALT STATUES, UNDERTOW, LANTERN: drawing code copied from pages/rolls/rolls.js, rasterised by pages/crew/art/pix.js); a fruit bought becomes the FRUIT skill and REPLACES yours. BELI is DOUBLOONS; TIDE PASS PREMIUM is BATTLE PASS PREMIUM (no chests, nothing random: no DETAILS). The DEMO banner shows only with ?dev=1. check.js: fails [], errors [].
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
Open: http://127.0.0.1:8765/fxkit/pages/treasury/index.html  Not published. NOTHING IS BOUGHT: every buy button is a demo toggle and says so.
Switches: ?cat=featured|gems|passes|fruits|boosts|looks (also ?tab=)  ?feat=0|1|2  ?item=<id> (opens straight on one product)  ?opt=<n>  ?odds=1 (its DETAILS)  ?owned=vip,quick  ?region=1 (a restricted player)  ?fast=1  ?noshell=1.
Files: index.html, treasury.js (window.PAGE_TREASURY = { open, ITEMS, ODDS, CATS, test }), check.js, shots/. It loads fight/lab/reveal4v2/chest.js read-only for the chests. The folder is still called treasury; the page title is STORE.

## Opening it from another page (the gem counter's "+")
PAGE_TREASURY.open(stage, { cat: 'gems' }) or the URL ...treasury/index.html?cat=gems opens directly on GEMS. Any tab or product works the same way (?item=k_ruby&odds=1). Nothing depends on which page came before: the state is built in open().

## His 280 and what changed in the look
His words: "Store is still not polished at all, like it needs polishing on the coloring (like on some models too like showing a chest or ships, etc".
- COLOUR: the eighteen candy cards in eighteen colour pairs are gone. Every card is the game's navy plate with a brass edge; the lime price pill is the one bright thing on a card. ONE hero per screen: the wide dusk banner on FEATURED, the KRAKEN'S HOARD on GEMS.
- MODELS: the quick chest and ship drawings are gone. Chests are the game's CHEST4 (regular, gold, diamond, ruby, deep-sea, kraken). Ships are the Tide Pass galleon (its drawing code copied in, six hull palettes). Captains come from the avatar maker.
- PIXEL SIZE: every picture is 2 screen px per art px (the old page mixed 2x, 3x and 5x). Bigger objects are drawn bigger, never scaled.
- Pixel grid (python3 tools/pixelgrid.py, grid 2, 2026-12-17, stills in shots/): gems.png kraken chest [1066,160,1230,288] 100%, gold chest [654,168,818,290] 100%, sack and heap [456,220,600,298] 100%, club ship [40,488,164,592] 100%; featured_2.png chest [780,190,940,338] 100%, royal ship [1046,168,1244,338] 100%; featured_0.png ghost ship [700,150,930,340] 100%; featured_1.png captain [744,228,842,340] 100%, fruit [890,186,996,328] 100%; boosts.png ruby chest [366,396,530,542] 100%; looks.png ship [156,150,282,256] 100%; fruits.png fruit [122,160,212,262] 98%; passes.png four captains with the "4TH" word [340,140,620,262] 96% (the word is font text). All PASS.

## The product list (catalogue section 5; prices and gem amounts are the catalogue's)
- FEATURED: a banner that turns every 4.2 s with dots: TIDE PASS PREMIUM 449, today's best fruit (STORM IN A BOTTLE 999), ADMIRAL'S HOARD 1,999. Under it: STARTER PACK 99, VIP 349, the newest look (SHIP SKINS).
- GEMS: HANDFUL 80 for 79, POUCH 220 for 199, SACK 470 for 399, CHEST 1,000 for 799, HOARD 2,300 for 1,699, KRAKEN'S HOARD 5,800 for 3,999 (its chest breaks out of the card). Each shows its real bonus against the smallest pack and FIRST TIME: x2. CAPTAIN'S CLUB ($4.99 a month) beside WHAT GEMS BUY: GRADE REROLL 50, LOCK CHARM 120, FRUIT ROLL 75, KEYS from 150, LUCK POTIONS from 30, FRUIT STORAGE from 250 (each chip opens its panel).
- PASSES: VIP 349, 4TH CREW SLOT 399, LUCKY FLAG 449, QUICK OPEN 99, x3 FIGHT SPEED 149, DOUBLE BELI 299, BIGGER HOLD 149, AUTO-CLAIM 99. Owned = green pill with a tick.
- FRUITS: four named fruits (RARE 199 or 220 gems, EPIC 449 or 500, LEGENDARY 999 or 1,100), "REPLACES: MOONWELL" on every card, the true time to the next 6-hour change as plain text (from the real clock), FRUIT STORAGE slot 2 for 250 gems.
- BOOSTS: SERVER LUCK x2 / x4 / x8 / x16 for 49 / 99 / 199 / 399, BUY A ROUND 149 / 299, SUMMON BELL 249, LUCK POTION 30 / 100 / 120 gems, SECOND WIND x3 for 60 gems or 59 Robux, RUBY KEY 150 gems, DEEP-SEA KEY 450, KRAKEN'S KEY 1,500.
- LOOKS: six shelves of three looks each, every look with its own price: SHIP SKINS 299 / 499 / 799, WEAPON FINISHERS 249 / 499 / 699, OUTFITS 149 / 299 / 499, CHEST SKINS 249 / 349 / 499, DECK PETS 299 / 399 / 499, EMOTES + TITLES 49 / 99 / 149.
- Left out on purpose (the catalogue puts them on other pages): PREMIUM + 10 TIERS and TIER SKIP (battle pass page), CAPTAIN'S CHEST (offered once at sea 10), CREW BUNDLE and CREW ROLL (crew page), PRIVATE SERVER (play menu).

## Honesty rules built in (catalogue section 0)
- Every PAID RANDOM item has a button with the word DETAILS on its card and in its panel: TIDE PASS PREMIUM, ADMIRAL'S HOARD, LUCKY FLAG, GRADE REROLL, FRUIT ROLL, SERVER LUCK, SUMMON BELL, LUCK POTION and the three keys (11). Each table is in percent and adds to exactly 100 (checked).
- The three key tables are the catalogue's own numbers (section 2b). The others (grade, fruit roll, boss or pass chest, luck x2, flag x1.2) are MOCK and say so under the table.
- ?region=1 shows a restricted player: every paid random item's pill becomes "NOT IN YOUR REGION", its panel says NOT AVAILABLE IN YOUR REGION and has no buy button. Fixed items (fruits, passes, looks, gem packs) stay.
- No countdown pressure and no fake discounts. The only clock is the fruit shop's real one. The season bundle names a real end date (mock date: 31 January). "+25% MORE GEMS" and "FIRST TIME: x2" are true statements about the pack.
- Rerolls: "THE NEW GRADE REPLACES THE OLD ONE: IT CAN GO WORSE" (his 275). GIFT IT on passes and looks. TRY IT on fruits, the 4th crew slot, x3 speed, finishers, the Tide Pass (Ghost Fleet) and the Lucky Flag (a demo line: the training room is not built).

## Mock or stand-in (say so to him)
- The FRUIT pictures are stand-ins I drew (the game has no fruit pictures yet): four plain shapes in the rarity colour.
- CHEST SKINS shows the game's gold, diamond and ruby chests as the three skins. In the game those are chest TYPES, so real skins need their own art.
- The pouch, the sack, the keys, the bell, the lucky flag, the crab and the parrot are small drawings of mine at the game's pixel size.
- Which fruits are in today's shop, the fruit the captain holds (MOONWELL), the look names and the season end date are made up.
- Buy pills are lime (BUY-BUTTONS "Our version"). COMMON rule 17 says green means done: a clash for him to settle.

## Weak (blunt)
- LOOKS shelves hold three looks each inside the panel. There is no big grid of looks.
- The eight narrow cards on PASSES and BOOSTS each carry a full-width lime pill: eight bright bars on one screen is more lime than the "one hero" idea wants.
- On BOOSTS the three key cards are nearly all chest; the Kraken's chest is cut by its window.
- The gem wallet split (EARNED and BOUGHT gems, catalogue section 0) is not shown anywhere.
- Buying with gems does not check or lower the gem counter (demo).
- The FEATURED fruit and the hoard banner art are static apart from a bob.

## Checks
node docs/redesign/v3/fxkit/pages/treasury/check.js (108 checks with real mouse clicks): six tabs in the catalogue order and their product lists; every card opens its panel and closes; every paid random item has a DETAILS button and a table adding to 100; gem pack first-time doubling; the club; the six chips; options (x10 reroll, x16 server luck, a fruit paid with gems, one look of a shelf); UNLOCK, OWNED, GIFT IT, TRY IT, Escape, click beside the panel; the banner dots; the restricted player; opening on ?cat=gems and ?item=; a 200-click fuzz. Last run 2026-12-17 03:30 UTC: fails [], errors [], 61 fps.
Stills looked at one by one at full size: shots/featured_0.png, featured_1.png, featured_2.png, gems.png, fruits.png, boosts.png, tab_gems.png, tab_looks.png, passes_owned.png, panel_pack.png, panel_reroll_details.png, panel_flag_details.png, region_boosts.png, region_panel.png.
Made by the check but NOT opened one by one after the last run (same screens as above, or seen in an earlier run): passes.png, looks.png, tab_passes.png, tab_fruits.png, tab_boosts.png, panel_vip.png, panel_fruit.png, panel_server_luck.png, panel_key_details.png, panel_ships.png.
Backup of the candy-card version: none in the project (it was replaced in place).

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- In the game a shop fruit is PLAYER.fruit (none -> yours, same -> +1 star, other -> replaces), texts say YOUR FIRST FRUIT when you have none. Outside the game the old skills.own path stays.

## Brief 316-P2 (2026-12-17 08:45 UTC, Opus 5.5 helper): page-gate fixes
Backups *.bak-316. Stills before/after: docs/reviews/2026-12-17-pagegate-run1/fixes-p2/<page>-<state>-before|after.jpg; measured-after.json there. check.js fails [] after.
- THE LANTERN re-baked at 96 x 96 art px (bigLantern in treasury.js) and drawn at 2 px on the FEATURED banner (was the 32-px fruit at 6-px pixels): pixelgrid 100% on grid 2. Other fruits on the FRUITS tab cards are still 32-px art at 4 px (not changed).
- VIP card: +10% stands still on a dark plate (was gold on gold art, floating and fading: 1.1-2.4:1).
- One primary on FEATURED: the three card pills are navy candy with a lime price (QUIET), the banner's lime pill is the only lime; the open tab is a navy plate with gold words, not a lime pill.
