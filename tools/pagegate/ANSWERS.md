# PAGE GATE: what a stranger SHOULD answer (written from the CODE, before any still was judged)

Written 2026-12-17 by the page-gate helper (Opus 5.5, brief 313-G). Sources: shared/shell.js PAGES lines, each page's header comment and its button words.
A judge's answer is UNDERSTOOD when it matches the PURPOSE and the NEXT below in meaning (not in wording). MAIN = the thing judges are asked "what does it do?".
States: NEW = `?game=1` with no save; MID / RICH = the saves `gate.js` writes (see README.md).

| page | PURPOSE (5 s answer) | the ONE NEXT a new player should tap | MAIN thing and what it means |
|---|---|---|---|
| fight | Your captain fights waves of sea enemies by himself; beat the boss to win a chest with a weapon | nothing is needed (auto fight); the active NEXT is a skill card when it is ready, then the boss chest CLAIM / EQUIP | the waves + boss bar: progress to the boss; the 4 skill cards at the bottom = your moves (weapon, fruit, crew, ultimate) |
| armory | Your weapons: see, compare, equip and improve them | EQUIP a better weapon, or REROLL GRADE / UPGRADE the selected one | the weapon rack (rarity colour = how rare, letter F..S = grade, power number); the selected weapon's card |
| skills | Pick the 4 moves (WEAPON, FRUIT, CREW, ULTIMATE) your captain uses in fights | tap a skill tile, then EQUIP it into its slot | the loadout of 4 slots + the shelf of skill tiles (locked = not owned yet; a locked fruit tile says ROLL A FRUIT) |
| rolls | Roll for a random DREADFRUIT (a power) or a CREW mate | ROLL 1 (free roll for a new player) | the fruit pod on the Dread Tree that ripens through rarity colours = what you will get; LUCK / "for sure in N" counters |
| fishing | Cast a line to catch fish for doubloons and pearls | CAST | the sea and the line; the catch and its rarity; BAG / BAIT / ROD = what you caught and upgrades |
| crew | Your mates on deck: who fights beside you and what each one does | tap a mate to see it; GO IN FRONT to put it in front; a missing mate offers ROLL FOR IT | the mates standing on the deck (front / behind slots); the card with the mate's move |
| daily | A free gift every day; come back tomorrow for a bigger one (streak) | CLAIM today's gift | the 7-day road / haul with today's prize lit; streak count; the day-15 and day-30 big prizes |
| pass | Season reward track: play to earn XP, claim prizes tier by tier; premium track costs Robux | CLAIM the next free reward (or GO on a quest) | the tier track (free row + premium row), XP bar, the galleon / premium offer |
| store | Buy gems, passes, fruits, boosts and looks for Robux | the featured card's BUY pill (one lime pill per card) | the shelf cards: each a picture of what you get, one line, one price |
| ranks | Leaderboards: see the top pirates by several boards; you are pinned at the bottom | tap a person (or switch board tab) | the podium of the top 3 captains, the list 4-100, YOUR ROW pinned |
| guild | Your guild: members, the weekly guild boss everyone hits, guild chests; or join / make one | (no guild) JOIN A GUILD; (in a guild) hit / view the guild boss | the guild flag + name, the weekly boss bar, the three chests along the week's damage |

## Honesty (gate A, NEW state)
A NEW player must not see invented data presented as HIS OWN: his own rank number, his guild, a streak he did not earn, weapons he does not own.
Other people's names on a leaderboard are labelled mock in code (ranks.js: "ALL DATA IS MOCK"): fine for a prototype, but HIS row must show "not ranked yet" or his real number.

## Known from code (not from stills) that judges must NOT be told
- daily.js seeds `PLAYER.daily = { streak: 2, total: 2, ... }` for every player, also a NEW GAME (state.js line ~41): a new player is shown a 2-day streak.
- crew.js keeps a demo state S (kuroshio, biscuit, bond numbers) used outside the game; in the game it reads PLAYER.crew (wren, sorrel).
- guild.js: no "not in a guild" state is chosen from the save; `?state=none` shows JOIN. Check what a NEW player sees.
