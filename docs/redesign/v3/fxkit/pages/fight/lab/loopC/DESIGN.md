> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# LOOP C: WANTED WATERS (the fight is a voyage) — 2026-12-14

**In one line:** your ship sails; every 10 s two cards come up, a green SAFE one and a red WANTED one; you (or Wren, your navigator) pick; the fight plays itself; gold sits in the hold until the port, and red cards raise your WANTED stars, which multiply all gold.
**Why:** the real fight is turn-based and server-decided. A route choice is an action the server can trust; a parry is not. Nobody walks: the ship is the locomotion, so no run animation is needed.
Rules: `core.js` (one file, runs in node and in the proof). Numbers below are from `sim.txt` (30 min, 300 seeds).

## 1. THE MINUTE
One voyage = 5 forks + port = about 55 s. Auto, seed 4242: 0.0 fork (PATROL | WANTED), Wren takes WANTED; 3.6 Oro's broadside, 11 rounds of 0.6 s, three bodies fall; 10.2 +4,860 to the hold, star +1; 11.3 fork, REPAIR RAFT (hull 779 to 1,000); 19.0 WANTED again (12 rounds, hull to 575, +6,075, star 2); 30.9 and 40.4 patrols (8 rounds, 3 kills each); 49.9 PORT: 13,851 banked, hull mended; 55.4 next voyage.
- Per minute: 5.8 forks, 12 kills, about 45 named moves, 1 port payday, 0.7 WANTED fights, about 69 events.
- Frequent: a blow every 0.6 s, a kill every 1.5 s in a fight, a fork every 9.5 s. Rare: wreck chest tiers, gear drops, storms, ghost crews, TODAY'S POSTER (1 in 20), GOLDEN WANTED (1 in 150).
- Longest stretch with nothing new: 12.5 s (a 13-round fight between two forks).

## 2. DECISIONS
- Every fork: SAFE or BOLD. The card prints the server's dry run: reward and "SHIP -29%". Calm cards never scale with stars; bold ones do (+18% per star).
- The plan across a voyage: the port mends the hull for free, so unspent hull is wasted; go bold on the last leg; a STORM (-15% hull) doubles the NEXT reward, so ride it before a rich card.
- Stars: +25% gold each (max 5). A voyage with no bold win cools one star. Sinking loses half the hold and all stars; banked gold is never lost.
- Before sailing: which three crew (section 5), which skills.
- Measured: Auto 80% of attentive in the first 5 min, 82% over 30, kid (red card 7 times in 10) 64% and sunk 28 times in 30 min. Wren levels up later (takes costlier cards): Auto efficiency is itself a progression.

## 3. INPUT
One verb: tap a card. No timing. Needed taps (picks that differ from Wren): 1.2 a minute; a player who confirms every fork: 5.8; a boss adds 2. Tap 500 is a new question (other cards, other hull, other stars), not the same reflex.

## 4. THE BUILD ON SCREEN
- Skills: the 4 to 6 equipped real skills are chips with cooldown fills; each round the hero uses one and its NAME pops in the source colour (style teal, fruit orange). Conditions are words: "EXPOSED! THEY TAKE +20%", then "LION DRAW +30%".
- Weapon and gear on the sprite; the weapon's plate with its serial (section 6) sits by the skill chips. Fruit = cast pose and colour. Ship upgrades are drawn on the ship (hull, guns, sail), and hull damage shows as holes and smoke.
- The build is MEASURED by one public number: how many stars you can hold.

## 5. CREW
Three of the eight stand on deck, always. One job each, from the real passives: Wren steers (Auto) and +8% Beli; Oro opens every fight with a broadside (15%) and fires every 4th round; Hale mends 0.4% hull a round; Brakka halves cooldowns; Pim adds crit and sometimes spots a third card; Quill +20% on WANTED; Sorrel feeds a first-fight buff at port; Tide makes storms free. The crew changes which cards are good: that is the pre-fight decision.

## 6. RARITY AND RETURN
- Per kill: 1 in 40 a gear drop; WANTED 15%; chest tiers 80 / 17 / 2.7 / 0.3%. In 30 min Auto: 35 common, 9 rare, 5.2 epic, 0.9 legendary. Odds are printed in the game.
- **The numbered weapon is the lottery tail of a kill** (owner entry 68): every RARE-or-better weapon is base x finish x trait and gets a world serial at the moment it drops ("STORM-CHARGED CUTLASS #312"). The serial is on the drop banner, on the weapon plate in the fight, and on the wanted poster. #1 to #10 are announced to the server. Commons are not numbered. A weapon counts its kills. Each item is a record (id, serial, owner), so trading stays possible; nothing here needs it.
- GOLDEN WANTED 1 in 150 forks (0.75 seen per 30 min on Auto): 20x pay, a guaranteed legendary. Wren rings the bell for it.
- Clocks: voyage 52 s; boss about every 5 ports; hourly SEA EVENT (section 8); daily WANTED LIST of three named elites; your own poster in the hall with the rising bounty.
- Tomorrow: Wren sails safe routes while you are away (8 h cap); "a WANTED was sighted and waits 24 h".
- Ten more minutes: a star streak to keep, a port in 30 s, the flagship in 2 ports.

## 7. BOSSES
A BOARDING ACTION in three decks (gun deck, guard, captain), hull carried through, 29 s the first time, 20 s when strong. Full hull at the start; each star is +6% damage, so the farm loop feeds the boss. Between decks ONE order, two cards: PATCH (+20% hull) or PRESS (next deck EXPOSED). Deck 3: the bell rings every 6th round for a heavy hit unless a BURST is ready; the server's Auto holds one for it.
- No presence gate: Wren boards only when the dry run wins (attack lv 4 + hull lv 2 wins with 7% hull; lv 0 with 3 stars loses with 11% left).
- Losing: towed to port, one star gone, nothing else. ONE line, found by trying, not guessed: "+2 ATTACK LEVELS WOULD HAVE WON" with the button to them.

## 8. CO-OP
- Async now-ish: GHOST CREW cards are other players' saved builds, as rivals or as an escort that earns its owner a share.
- Hourly world Leviathan: a third card in everybody's fork for 10 min; one pass = one resolved fight whose damage leaves a shared pool; personal tiers, half if it escapes.
- Live later: a convoy; players who pick the same boss card share its life; each client plays its own log.
- True NOW: a fight is a pure function of (seed, build snapshot, card, choice) returning damage as a number; the state is seven numbers; a build is a serialisable record.

## 9. ANIMATION
All six stage poses exist in people.js today: idle, attack, cast, hit, victory, defeated. This loop needs nothing else for hero, crew and enemies.
- Hero: round start attack or cast (20 ticks/s, 0.5 s), hit on a heavy blow only, victory at payout and port.
- Crew: idle; attack (Oro), cast (Hale) on their rounds; victory at port.
- Enemy: idle, hit, attack at +0.36 s of a round, defeated then overboard.
- Boss: idle, attack, hit, defeated exist. NEW: a bell wind-up (2 frames), a rope swing for the hero (1 pose). The Leviathan finally stands in water.
- Ships are code (slide in 0.7 s, bob, sink). Phases: fork 3.6 s (lock at 2.9) -> rounds x 0.6 s -> payout 1.1 s -> every 5th: port 5.5 s.

## 10. SERVER
A voyage is a session: seed, counter, leg, hull, stars, hold, x2. The server makes both cards from (seed, counter); the client sends 'calm' or 'bold' or nothing (Wren's rule runs on the server, and offline). The server runs CombatResolver once with the party as one enemy with phases and the hull as carried PlayerHP, and returns the log. A leg cannot be asked for before the last one's duration has passed. The client reports no timing at all. The simulator's fitted fight model survives.

## 11. NUMBERS
`node sim.js 30 300` -> `sim.txt`. Beli a minute: Auto 40.2k, attentive 49.0k, kid 31.8k. Kills in 30 min: 366 / 328 / 293. Stars held: 2.22 / 3.18 / 1.59. Sunk: 0.2 / 1.5 / 28.5. Boss 1 beaten at 4.7 / 5.0 / 9.5 min; all reach lane 3.

## 12. RISKS AND CUTS
- Auto's minute is mostly patrols (a WANTED fight every 90 s); variety leans on the fork cards. Weakest point.
- The kid sinks about once a minute. Soft, but it may sting; needs a real child.
- With a printed cost and small variance the choice is arithmetic; if heavy hits (12%) are not enough spice it gets solved.
- CUT: parry and all timing; walking; the proof has no boss, no upgrades, no crew picking, no sound, no hourly event. All economy numbers are placeholders.
