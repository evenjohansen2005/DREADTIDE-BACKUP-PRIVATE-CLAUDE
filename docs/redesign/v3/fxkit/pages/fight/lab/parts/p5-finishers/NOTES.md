> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# P5 FINISHERS (parts swarm, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p5-finishers/index.html (`?item=keel` opens one; PLAY ALL cycles all 20).
Built on the dojo engine + all six swarm skill lanes (s1-s6 kits and items loaded, never edited) + the m1 enemy cast. My files: `p5kit.js` (model, HUD, marks, triggers, payouts), `p5items.js` (16 finishers on swarm clips), `p5custom.js` (2 multi-finishes, 2 boss-segment finishers, own clips), `page.js`, `shoot.js`.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p5-finishers/shoot.js` (all) or `shoot.js keel needle3 --strips` / `--sheet` / `--phone` / `--check`.
Outputs: `sheet.png` (20 items at the kill frame), `sheet_mark.png` (20 items at FINISH mark + trigger), `sheet_phone.png` (4 at 844 x 390), `strips/<id>.png` (8 frames over the whole item).

## How every item runs (5.6-9.3 s loop)
1. LEAD-IN (own clip, 2.8-4.6 s): the swarm clip's own enemy walks in; the captain dashes in, 3-5 basic hits (40-60, one crit with a red burst plate), the enemy winds up (red glint, 0.6 s / boss 1.5 s with a red ground mark), hits him (-25 / boss -250, red number, flinch, both his bars drop with a ghost trail); the enemy crosses 25 % -> the item's MARK; he hops back; the item's TRIGGER.
2. KILL: the swarm clip itself (its foe no longer slides in; it is already standing there). His bar holds a sliver on early hits and hits 0 at the clip's kill.
3. PAYOUT (own clip, 1.3-1.7 s): what the finisher pays flies to where it is kept (coin counter, card, HP bar, bag, level bar) and the number there rolls.
HUD on every frame: enemy bar over the head (ghost trail; elites have a guard layer and a name), captain bar over his head AND by the cards, 4 cards (the finishing card fills, pops, empties), wave plate, coin counter. Numbers: regular 220 HP, elite 900 + 200 guard, boss 6,000 in 4 x 1,500, captain 1,000, FINISH at 25 % (brainstorm 31).

## Items (idea / what it costs on a fight page)
| # | item | kill clip (judged) | MARK / TRIGGER / PAYOUT | cost |
|---|---|---|---|---|
| 1 | KEEL BREAKER | s1 keelF (TOP 3/3) | gold cracked bar + FINISH / card fills and fires itself / coins x2 to the counter | low |
| 2 | LANTERN SNUFF | s1 lanternF (TOP 3/3) | red notch at 25 % that SNAPS / the basic hit that crosses it chains straight into the cut, no card / an orb refills the card | low (a rule + notch sprite) |
| 3 | MOONWELL | s1 moonwellF (TOP 3/3) | spotlight: deck dims to a pool of light on him / mythical card / a gem in the rarity colour, held, to the bag | medium (dark overlay with a hole) |
| 4 | SMOKE FAN | s2 smokefan (TOP 3/3) | swinging skull sign / hand + TAP on the card (AUTO presses) / green threads heal +60 | low |
| 5 | SKYFIRE SALUTE | s2 skyfire (TOP 3/3) | WANTED poster with the exact pay (+150) / auto / the poster flies to the counter, pays exactly that | low |
| 6 | KEG KICK | s2 kegkick (TOP 2/3) | no word: he staggers, dizzy stars / combo: 1-2-3 HITS, the 4th is the kick / COMBO x1.5 | low |
| 7 | HOURGLASS | s3 hourglassS (TOP 3/3) | ELITE: GUARD BREAK, then a 12-pip 2 s ring / fired IN TIME / two coin streams x2 | medium |
| 8 | LIGHTHOUSE | s3 lighthouseF (TOP 2/3) | 4 gold corners close in, LOCK / the beam follows the lock / XP stars fill a level bar: LEVEL UP | low |
| 9 | ROLLING DECK | s3 quakeF (TOP 2/3) | the deck under his feet cracks and glows / auto / coins spring out of the planks, bounce, vacuum | medium |
| 10 | LANTERN SHADE | s4 shadeF (TOP 3/3) | his soul (outline copy) lifts out of him / auto / the soul flies into the ULT card: +40 % | medium (pre-made outline frame) |
| 11 | BACKSPRING | s4 springS (TOP 3/3) | 5-pip FINISH meter by the captain's bar, one pip per basic / meter full = free finisher / PERFECT | low |
| 12 | KRAKEN GRIP | s5 krakenF (TOP 3/3) | chains + padlock snap around his bar / auto / coins on every grip hit | low |
| 13 | CHIMERA SHIFT | s5 chimeraF (TOP 3/3) | ELITE (guard 40) / ultimate: screen goes red / a chest drops and bursts: ELITE DOWN | medium |
| 14 | ANGLER LURE | s5 anglerF (KEEP) | RUNNING!: at 25 % he backs off to the rail with a coin sack / the lure / STOLEN x2 | medium (retreat move per kind) |
| 15 | FOURTH WALL | s6 glassS (TOP 3/3) | his HUD bar turns to glass and cracks / auto / the shards turn into coins | medium |
| 16 | ORBIT | s6 orbitS (TOP 2/3) | just red LOW / auto / OVERKILL 9,9xx counts up, pays 1 coin per 100 | low |
| 17 | THREAD THE NEEDLE | own, 3 m1 enemies | cleaves leave THREE under 25 % (3 FINISH) / one card / dash through, 3 cuts 60 ms apart, 3 deaths, TRIPLE FINISH | medium (rule "2+ low = fire") |
| 18 | DOMINO KICK | own, 3 m1 enemies | three low in a row / a plain kick / each body kills the next: CHAIN x3, no card | medium |
| 19 | SEGMENT CLEAVE | own, brasswick boss | boss slam telegraph 1.5 s (-250); segment < 25 % -> he kneels, BREAK + 2 s ring / card: giant blade / the SEGMENT snaps off the bar and flies, he survives, segment purse | medium |
| 20 | LAST LIGHT | own, leviathan boss | last segment (x1) BREAK / ultimate, red screen / beam chips 180-240-300, then 9,999, he sinks: BOSS DOWN, 30 + 12 legendary coins (+1,200) | medium |

## Which swarm clips work best as finishers (clip on a standing low enemy)
Best: s1 keelF, s1 lanternF, s2 kegkick, s3 lighthouseF, s5 krakenF, s3 quakeF: the enemy stands where the lead-in left him, the kill lands within 0.7-2.1 s, one big shape, death leaves the screen clean for the payout. Workable: s1 moonwellF, s3 hourglassS, s4 shadeF, s4 springS (3.5 s), s5 anglerF (needs the enemy at x 212: I made him RUN there, which became the item's idea).
Poor as finishers: s2 skyfire (kill at 0.3 s of a 4.4 s clip: the bar is empty while 4 s of fireworks play), s5 chimeraF (3.9 s, the elite becomes a whale; the elite name plate rides on the whale), s6 glassS and orbitS (they paint their OWN HUD: "SHIP 6/10", a second coin counter and cards appear over mine for ~1 s).

## TOP 3 (mine; the conductor's judges decide)
1. KEEL BREAKER (1): the plainest rule (gold bar + FINISH + card fires) and the best clip; the payout is the coins the brainstorm already wants. Ships first.
2. SEGMENT CLEAVE (19): solves bosses: the finisher takes exactly the rest of a segment, the bar piece flies off, the boss survives; a telegraphed -250 makes the captain's bar matter.
3. LANTERN SNUFF (2): the finisher without a card (the basic hit that crosses 25 % chains into the cut) keeps AUTO alive; refund orb = next card sooner.
## WORST 3
1. ORBIT (16): its own HUD overlaps mine; "LOW" is no mark; the overkill number is a fake-feeling 9,999 (COMMON 24).
2. FOURTH WALL (15): same double-HUD problem; the glass bar is small at phone size.
3. SKYFIRE SALUTE (5): the poster idea is good, but the clip kills in 0.3 s and the payout waits 4 s behind fireworks.

## How to plug an item into a fight page
- Rule: when `hp <= max * P5K.FIN_AT`, draw `P5K.MARK[name](D, { x, y (screen, top of head), fy (screen, feet), w (bar width), u (hp/max), t (ms since marked), it })` on the hud canvas.
- Trigger: `P5K.TRIG[name](D, it, clip, msSinceTrigger)`; payout: `P5K.PAY[name](D, it, msSinceKill)` with `it.deathS = {x, y}` (screen point of the death) and `it.cardPos`; coins arrive at the counter at 1236, 36 (change `CNT`).
- Kill clip: any swarm clip key; call what `adoptSrc` does: `foe.enter = -400; foe.slide = 1; foe.visible = g >= 0 && old` so the clip's enemy is the one already standing there. Its kill time is `clip.kills[0]`; HP goes to 0 there.
- Whole item as a playlist: `P5K.init(id).keys` = [lead-in, kill clip, payout] for `DJ.playList`.

## Numbers (2026-12-15)
- check (`shoot.js` full run, 1600 x 900): 20 items played once live at 1x (147 s of clips): pageerror 0, console-error 0, failed requests 0, P5.errors() 0, fps 61.
- Loop lengths 5.6-9.3 s; lead-ins 2.8-4.6 s; captain loses 25 per item (820 -> 795) or 250 on bosses.

## Could not make work / not checked
- Swapping the swarm clips' enemies for m1 enemies: the clip's death pieces (halves, shards) are cut from the original body when the clip is built, so a swap shows the wrong body breaking. The clips keep the dojo enemies; m1 enemies are only in my own clips (17, 18).
- s6 clips' own HUD cannot be switched off without editing s6 files.
- Elites are not violet-lit (needs a pre-made lit sprite); they are marked by a name plate and a guard layer only.
- Not checked: sound, the 1280 x 720 shell, 10 enemies at once, Roblox port (the spotlight hole and the ghost outline need pre-made sprites; everything else is sprite moves and number labels).
