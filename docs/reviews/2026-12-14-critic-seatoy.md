# Critic-player review: SEA 1 fight toy (2026-12-14, fresh eyes)

Setup: `fxkit/pages/fight/lab/seatoy/index.html` at 1280x720 in headless Chromium, with real mouse clicks in real time. I read only COMMON rules 3-7. Shots are in `critic-seatoy/`. To repeat: 3 min untouched at A (a shot every 10 s, `TOY.state()` every 1 s); 2 min clicking every target in rotation; 60 s each of B and C; then `TOY.test.boss()` to film the boss fail.

## His six complaints
1. **"A lot of text": FIXED.** `TOY.words()` returns 7 tokens (SEA 1, 0/9, A B C), plus one short shout at a time. `01-overview-A-10s.png`.
2. **Crew: PARTLY.** The mate's ring fills with kills, then he drops in and hits (`02-mate-assist-B.png`). You can watch it but you can't use it: clicking the portrait does nothing, and he arrives cut off by the top edge.
3. **"Skills a bit weird": PARTLY.** They look great now (Flame Fist pillar, Gale Rush, the full-screen 9999 ultimate in `03-ult-9999-boss.png`). But the icons are dead. I clicked the ult and fruit icons every 250 ms: the ult fired at 14.3 s, and untouched it fires at 15.8 s, so clicking changes nothing. Also, 9999 takes about 10% off the boss bar, which reads as a lie.
4. **"Very slow": PARTLY.** Kills per minute while farming: A 58, B 95, C 42. A's 3 minutes including the boss: 40/min. Game clock against real clock: A 0.86, B 0.92, C 0.67 (hit-stop eats time).
5. **"It might punish us": NOT FIXED.** The first boss always freezes at 30% (`10-boss-stuck-at-30pct.png`), then "NOT YET / GET STRONGER" appears (`04-not-yet-fail.png`). Nothing is taken and it retries itself after 4 s, but it is a scripted loss the player can't avoid.
6. **Progress: PARTLY.** The sea dots filling toward a skull read well, and SEA 2 changes the sky. The "+1" on the sword is tiny (`05-progress-after-fail.png`). The book's "5/9" means nothing to me, and clicking it does nothing (`09a/09b`).

## Measurements (A)
- First "keep watching" moment: about 5 s (Flame Fist, 248). Before it, 1.5 s of a blank loading bar.
- Longest boring stretch: about 10 s (frozen boss for 6 s, then the fail card for 4 s). The first boss takes 63 s in total.
- Words: 7 plus one shout.
- Unreadable: light-hit digits are about 14 px and "1/9" is about 16 px, both under the 22 px rule (`08-...zoom3x.png`). "1/9" is a smooth font, not pixel.
- Looks broken: arriving enemies are see-through and pale (`06-ghost-enemy-sea2.png`) in about a third of the shots. The mate is clipped. The stage is letterboxed at 0.8 scale: it stays crisp, but a black frame is wasted.
- Dead clicks: 10 of 12 targets (4 skill icons, mate, book, skull, coins, sea dots, hero/enemy). Only the gull (x2 coins for 15 s, `07a/07b`) and GET STRONGER respond.
- Console errors: none.

## Ship: B
B nearly doubles the kill rate and its skills still read big. C has the best single moment, but it is the slowest, and slow is his loudest complaint. Ship B, with C's hit-stop and shake used only on the ultimate.

## Five FEEL changes, most valuable first
1. Make the skill icons and the mate portrait respond to clicks (fire early, pulse). The first thing a kid touches is currently dead.
2. Remove the scripted boss loss. Let the 9999 visibly break the bar, and give the "+1 power" before the boss, not as consolation after it.
3. Bring enemies in solid (a leap or pop-in), not as ghosts.
4. Give the ultimate a visible filling meter on the star, and use the TIDE BREAKER cut-in on the farm too (I only saw it in the boss fight).
5. Make progress physical: the book opens or flies somewhere when full, and the upgrade changes the sword the hero holds.

## Must not change
The ultimate: the cream full-screen flash, the boss silhouette and the giant 9999. It is the moment a kid screenshots.

## Not checked
Sound, Sea 2's boss, anything after 3 min, what the book is for, and what the gull gives besides x2.
