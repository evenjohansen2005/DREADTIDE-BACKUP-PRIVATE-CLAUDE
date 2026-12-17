# Brief 062: FIGHT CORE SWARM, generation 1 (ten more variants beside A and B)
You build ONE variant of the fight page. Everything in `docs/briefs/061-fight-core-rough.md` applies (read it and all it names first): same screen contents, same first five seconds, same cards, same boss at wave 5, same "done means", same pictures, ONE round. Your folder: `fxkit/pages/fight/lab/core2/<your letter>/`. Default figure size: hero about 24% of screen height (keep the SIZE switch).
Your variant adds ONE IDEA ABOUT HOW THE FIGHTING FEELS (below). Make that idea impossible to miss in the first 20 seconds, and keep everything else plain so the idea can be judged on its own. Generation 1 is for LEARNING: a clear, honest test of your idea is worth more than a pretty page.
- C COMBO: the four cards chain. Firing a second card within 2 s of the first makes a visible link (launch then slam, soak then shock) and a third makes a FINISHER with its own big moment. AUTO fires cards as they fill (few chains); MANUAL lets the player hold and chain. Show a small chain counter.
- D FEVER: every kill fills a meter under the plate; full = 6 seconds of FEVER (gold tint, double attack speed, enemies pour in and die in one hit, coins everywhere), then calm again. First fever inside 20 s.
- E HORDE: many small enemies, 8 to 14 on screen, running in as a crowd; basic attacks cleave 2-3; every card skill clears a whole clump. Bodies fly. The feeling: a lawnmower.
- F HEAVY: few enemies, each one matters. One or two big foes at a time with a visible wind-up; hits have weight: freeze frames, knockback, cracked ground, staggers; an enemy can be BROKEN (guard meter) and then takes a huge punish.
- G BOARDING: an enemy ship is grappled on the right edge; enemies jump and swing across onto our deck; kill enough and the enemy ship sinks (the wave's end beat); the boss arrives on a bigger ship.
- H STATES: big status words and visible states: SOAKED, BURNING, FROZEN, WEAK. One card sets a state, another cashes it in (soaked + lightning = everything chains). In AUTO this happens by luck; in MANUAL on purpose.
- I LOOT: the fight as a slot machine: every kill throws physical loot that bounces and is sucked to the counter; every wave end a small chest pops; rare gold enemies run across and must be killed fast; the boss explodes into a fountain. Counter numbers roll.
- J MARCH: the captain ADVANCES. Between waves the deck/shore scrolls left and he runs right into a new spot (pier, beach, gate, fort); the plate shows a little route with the boss flag at its end. Story feeling: we are going somewhere.
- K BASELINE: the closest honest copy of how Anime Pixel Legends fights (owner-shots 02-05, 09): four in a line, enemies in a line, very fast basic attacks, full-width NAME BANNER when a card fires, level-up text after waves, at their speed. It is the yardstick the others are measured against. Use our art.
- L CINEMA: the camera is the idea: punch-in on every kill, slow motion on the last enemy of a wave, a different angle (close, wide, low) for each card, a two-second boss entrance. Never lose readability: the hero stays on screen.

## The event log (ALL variants, so fighting can be measured the same way)
`window.CORE2.log()` returns an array of `{t: seconds, e: 'kill'|'hit'|'card'|'wave'|'boss_in'|'boss_dead'|'reward'|'hurt'|'special', v: number or name}` from page open. 'special' = your idea happening (chain, fever start, break, state cash-in, gold enemy, march, banner, slow-mo). Paste in NOTES.md from your 150 s run: seconds to first kill, to first card, to boss dead; kills per 10 s; longest gap with no kill and with no card; how many 'special'.
## In NOTES.md also write, honestly: WHAT WORKS in your variant, WHAT DOES NOT, and what you would carry into the next generation. This is read and used.

## ADDENDUM (owner entry 93, applies to ALL variants A-L): a two-way fight with HP bars and FINISHERS
His words: "have you planned for enemies to actually hit our character yet? We need HP bars. In the SWARM BEST OF, they're all just like dead after one skill ... possible like FINISHERS."
1. HP BARS: the captain has a clear HP bar (over his head AND large near the cards). Every enemy has a small HP bar over its head; the boss a big named bar under the plate.
2. ENEMIES HIT BACK: ordinary enemies attack with a short visible wind-up and take visible HP off the captain (number, flinch). He regains some between waves. He still cannot lose in this rough: at 15% HP he gets a "SECOND WIND" (bar refills with a flash); log it as e:'hurt' and e:'special' v:'second_wind'.
3. ENEMIES SURVIVE: an ordinary enemy takes about 3-5 basic hits; small fodder 1-2; an elite more. A card skill is big damage, not an automatic wipe.
4. FINISHERS: when an enemy is low (bar flashing, word "FINISH") the next card fired plays its full KILL clip on it (the death the swarm clips already have). A card fired on healthy enemies plays the hit part and leaves survivors hurt. If a clip cannot be split into hit and kill, use it as a finisher only and say so in NOTES. A finisher pays extra (bigger loot burst). In AUTO, cards fire when full (finishers by luck); in MANUAL the player can wait for FINISH. Log e:'special' v:'finisher'.
5. Keep the pace: with several enemies on screen something should still die about every 2-3 seconds.
In NOTES.md say which swarm clips you could split into hit + kill and which only work as finishers: this list is wanted.

## SEEN IN THE PEEK (06:13 UTC, all 12 pages opened 9 s in; check your own page against this before you report)
- Three pages were still blank and one had no captain 9 seconds after opening: the fight must be visibly running within 1 second of page load, also on a slow machine (do not wait on long preloads; draw first, load the rest behind).
- Figures stood on top of each other (five bodies in one clump): keep at least half a body width between fighters; crew behind the captain, enemies queue in front of him.
- Damage numbers overlapped each other and the FINISH word: stack or offset them; one counting number for multi-hits.
- The hero must be OUR captain (people.js, the orange-haired swordsman of the swarm lanes), the same in every variant.
- Top buttons and cards sat in different places in every variant. Keep: plate top-centre; AUTO and 2x directly under or beside the plate; coins top-right; SIZE top-left; cards bottom-centre; captain HP bar left of the cards.
