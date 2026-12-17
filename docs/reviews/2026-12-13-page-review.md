> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Review of every page of the demo (2026-12-13, asked for by the owner)

His question (verbatim in `docs/OWNER-LOG.md`, entry 10): are the background pictures good enough, how is the colouring, do I feel GOOD about the game, is it
too difficult, is it immersive enough, would a player like it within the first seconds.

WHAT WAS LOOKED AT: the live demo build `docs/redesign/v3/game/out/` (artifact version `1797117039-c6fa`, unchanged), every page at 1280 x 776, the first
seconds as a returning player and as a new player (`#new-player` on the address), and two pages in a phone-sized window (844 x 390). Stills only this time; the
pages in motion were reviewed on 2026-12-12 (NOTES "OWNER ASKED FOR MY GENUINE REVIEW"). Nothing was changed.
HOW TO REPEAT: preview server in `docs/redesign/v3` (`python3 -m http.server 8765 --bind 127.0.0.1`), then `node game/look.js <outdir> <pages>`; the text count
is a walk over every visible text element reading its computed font size (script was a scratch file; the method is this sentence).

## 1. The first seconds
RETURNING PLAYER (what the demo shows by default)
- 0 s: "TAP TO START" on plain blue. Only needed on the web (sound rule); Roblox will not have it.
- Loading (about 3.5 s): a compass on a glowing grid floor, a sunrise tied to the loading, "WHILE YOU WERE AWAY" counting up to about 3.5 million, coins
  streaming, "TAP THE SEA" (10,000 a tap, some 50,000). GOOD: a number rises and the player can cause a reward while waiting. WEAK: the style is a tech
  instrument panel ("LOG POSE SEARCHING", "ASSETS 21 / 128", "HDG 022", latitude and longitude, grid floor). It reads as another game than the painted pages.
- Title (5 to 6 s): the logo is strong; the WANTED poster with the player's own avatar and bounty is the best personal hook in the game. The storm painting is
  moody; after the re-light it is acceptable, still the darkest way to greet someone.
- Home: coins fly into the counter, one red FIGHT BOSS button, three ready cards. Clear what to do. 43 pieces of text.
NEW PLAYER
- Loading: "YOUR FIRST BELI: 0", "One Beli a tap. Some taps find five." One Beli means nothing to someone with no sense of prices: the weakest reward in the game
  is the first one.
- Title: the sunlit harbour town. The best first frame in the whole demo: bright, inviting, a place you want to go.
- Then the demo ENDS: "The white flash opens straight onto fight 1 on the beach. A new player sees no menu first." The first fight, the first win, the first roll
  (guaranteed Rare or better in the old game), the first upgrade, the first job: NONE of it exists in the new design. Fight is "last" by the owner's order.
- In the old game about 3 of 4 new players LOST the first fight (measured with the real engine; `docs/STATUS.md` section 7).
VERDICT: the first 8 seconds are decent for a returning player. The first 60 seconds of a NEW player, the part that decides the analytics he cares about, is
not designed at all. This is the biggest gap in the project.

## 2. Backgrounds, page by page
| Page | Background | Verdict |
|---|---|---|
| New-player title | sunlit harbour town | the best picture in the game |
| Fishing | sunset pier, boat, basket of fish | excellent; the only bright in-game page; the action happens IN the picture |
| Daily | treasure hold, mountain of gold | excellent; rich, warm, says "reward" at once |
| Jobs | night harbour, lanterns, ship | good atmosphere; dark |
| Training | moonlit rock pillars, the boulder to hit | good; dark blue |
| Crew | lantern-lit cabin | good; accepted by the owner; the old ten vinyl figures still stand in the LIVE demo (the three new ones are only in the test build) |
| Skills | cliff dojo at dusk, purple energy | good; busy; purple on purple |
| Home / returning title | storm sea, ship's bow, gold horizon | moody, readable after the re-light; dark |
| Rebirth | phoenix over a maelstrom | asleep it is a brown-black smear (by design it wakes; a first-time visitor sees the smear) |
| Battle Pass | pale sky and a castle | almost fully covered by cards; might as well not be there |
| Rerolls | NONE: navy void, a light ring | the fruit is lovely; the page has no place. This is "the dopamine core" and a money page |
| Upgrades | NONE: navy star chart | an instrument, not a place (the owner called the chart idea "truly innovative": keep the idea) |
| Gear | blurred teal and orange blobs | looks like a placeholder |
| Premium shop | NONE: flat navy | a catalogue |
| Rankings | navy, a spotlight, three posters | the posters carry it; no place |
COUNT: 6 strong pictures, 4 acceptable, 5 pages with no place at all, and those 5 include both pages where money is spent (Rerolls, Premium).
CAUTION FOR A LATER SESSION: the owner has rejected "photo pages" and the navy-gold compass before (memory note `feedback-instrument-ui-not-photo`), and the
sunlit crew deck (NOTES 2026-12-13). Do not answer this table by pasting pictures behind those five pages; ask him first.

## 3. Colour and light
- 11 of 15 screens are night, dusk or navy. Bright ones: Fishing, Daily, Battle Pass sky, the new-player title.
- The interface colours are consistent and work: gold = main action, green = claim or buy, purple = pass and premium, red = fight. Home and Daily show a clear
  order of importance.
- THREE styles live side by side: painted scenes; navy glass panels with thin, widely spaced grey capitals ("W H A T  Y O U R  J O B  P A Y S"); cartoon logo
  lettering with a thick outline. The thin spaced capitals are the weakest element everywhere: small, low contrast, and they carry real information.
- Inference (mine, to be checked against the research): the games at the top of Roblox are bright and saturated; this game greets most players in the dark.

## 4. Text: measured
Text pieces on screen / under 14 px / under 11 px, at 1280 px wide:
Home 43/27/15, Jobs 48/36/23, Rerolls 76/49/40, Training 79/53/35, Upgrades 72/51/40, Crew 51/34/23, Fishing 48/39/28, Rebirth 47/32/19, Daily 83/54/34,
Battle Pass 106/70/36, Skills 84/70/39, Gear 72/60/28, Premium 75/50/8, Rankings 103/40/34.
- Smallest found: 6.5 px (Skills "YOUR FRUIT", Fishing "SMALL FISH"), 7 px (Jobs "x3 = 386,538 A MINUTE", Gear, Premium).
- On a phone in landscape the 1280 design is drawn at roughly half size: 10 px becomes about 5 px. A third to half of the words on most pages would be unreadable.
- 50 to 100 pieces of text per page is a lot of reading for a young audience.
- THE DEMO DOES NOT FIT A PHONE AT ALL: in an 844 x 390 window it shows a cropped corner of the page. Nobody has seen this game at phone size.

## 5. Too difficult?
- Fight difficulty cannot be judged: there is no fight in the new design. Old data: 3 of 4 lose fight 1.
- What CAN be judged is how hard the game is to UNDERSTAND, and that is too hard for a first session if pages arrive as they are drawn:
  Rerolls shows about fifteen ideas at once (four tabs with counts, "you use this", two stash slots, a held-fruits board, 1x 3x 5x 10x, SHOW: FULL, LET WEAK
  ONES GO, last rolls, AUTO, a pity line, server luck, WHAT IT DOES / YOUR ODDS, setup and payoff moves, biggest hit). Skills adds setup, payoff, cracked guard,
  seals. Whole game: 15 pages, 4 roll types x 7 rarities, 4 training tracks, Build x Training x Legacy, 169 gear pieces, 17 jobs, crew missions, a fish table,
  5 daily tasks + playtime + streak, a 30-tier pass.
- The Menu board has a NEXT UP pointer and locks for new players, and the old game unlocked pages by bosses beaten. But no page has a designed SIMPLE first-visit
  state (Jobs "PICK A JOB" is the one exception).

## 6. Immersive?
- Pages where the action happens inside the picture feel like places: Fishing (cast into the water), Training (hit the boulder), Jobs (sign and chest), Daily
  (gifts on the gold), Crew (figures in the cabin), Skills (dummy in the dojo).
- Dashboards: Upgrades, Gear, Premium, Rankings, Battle Pass, Rerolls' side panels.
- Nothing links the places: no ship, no journey between them; the same top and bottom bar over fifteen unrelated pictures.
- NO OTHER PLAYER IS VISIBLE ANYWHERE except three posters on Rankings. On Roblox that is unusual; whether it matters is a research question.
- Sound exists in the demo; I cannot hear, and the owner's verdict on the latest sound is not logged.

## 7. The player is five different people
Top bar and Home: EMPEROR, arc 18 of 18, bounty 350 billion. Rankings: "YOU" are number 12 with 2.49 billion, and the same avatar is also number 1 with 6.2
billion. Rebirth: 0 rebirths, 36 of 37 stages. Jobs: 3 bosses beaten. Crew: 4 of 10. Known since 2026-12-11, never fixed. It matters for this review: the demo
cannot be played as ONE story, so nobody (the owner included) has felt the game's loop, only fifteen separate posters.

## 8. The shop, at a glance (before the research)
- Good pattern already in place: offers sit where the want is and speak in the player's own numbers (Jobs "2x Beli pass, with it: 257,694 a minute"; Rerolls
  "UNLOCK 149 R$" on the locked stash slot and "+15 MIN 199 R$" server luck; Crew "+1 CREW SLOT").
- Premium page: three bundles, eight passes and seven products, most as identical green "BUY WITH R$" buttons with no price. Starter Bundle and Captain's Bundle
  both show R$ 560 (confusing; and 560 is a lot for something called "starter"). Buying only flips the card to OWNED: no celebration at the moment of paying.

## 9. Do I feel good about the game? (my honest answer)
About MOMENTS, yes: the roll of ten, the rebirth eruption, the fishing hook, the daily gifts, the wanted poster, the new swordsman.
About the GAME, not yet, for five reasons:
1. It is fifteen good-looking posters, not a loop anyone has played. The core (fight, win, get stronger, fight again) is missing from the design.
2. The first minute of a new player does not exist.
3. It has never been seen at phone size, and its text is built for a desktop.
4. Nothing has run inside Roblox: not a page, not a figure.
5. Polishing page 16 would feel like progress and would not reduce any of the four risks above.

## 10. What I would do next (recommendation, the owner decides)
Not "more pages". In this order: (a) the first five minutes as ONE playable path in the demo (join, a fight that cannot be lost, first roll, first upgrade,
first job, one page opening at a time); (b) a phone pass on that path (big text, fewer words); (c) that same path, rough, inside Roblox; only then (d) the five
pages without a place, and the rest of Fight.
