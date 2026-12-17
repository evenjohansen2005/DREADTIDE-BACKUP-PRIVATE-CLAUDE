# Chest in the fight: BASELINE before the Round 266 landing work (measured 2026-12-17 ~02:03 UTC by Opus 5.5, main session)
What: the LIVE workbench build (version 1797470839-963d, served from <scratchpad>/wb on 8767), forced landings with ?chest=2&boss=1&c2type=T&c2rarity=R&c2grade=4&c2seed=7&c2auto=1500, on the virtual clock (30 fps ticks).
Repeat: <scratchpad>/c2base/probe.js <port> <label> (film.js clock frozen as film-frozen.js). Numbers in ms. "at tier" = time the chest's climb shows that tier (S.chest.rar); the LANDED tier's time includes the grade and card build.

| chest -> lands on | kill->open | open->card button | ms at each tier (0 common .. 6 calamity) |
|---|---|---|---|
| regular -> COMMON | 8167 | 12800 | 0:12800 |
| gold -> RARE | 8167 | 16900 | 0:2933 1:1733 2:12233 |
| gold -> EPIC | 8167 | 19167 | ... 2:2000 3:12500 |
| gold -> LEGENDARY | 8167 | 24267 | ... 3:2433 4:15167 |
| kraken -> LEGENDARY | 12767 | 23667 | 0:4067 1:1467 2:1433 3:1733 4:14967 |
| kraken -> MYTHICAL | 12767 | 29533 | ... 4:4000 5:16833 |
| kraken -> CALAMITY | 12767 | 38733 | ... 4:4000 5:6467 6:19567 |

Reading (mine): passing through a tier costs 1.4-2.4 s (MYTHICAL passed on the way to CALAMITY: 6.5 s). Landing adds ~10-12 s, but most of that is the grade and the card, not a landing moment: there is no near-miss of the next tier and no hold before the landed tier's own scene. This is the "it felt SO quick, no crazy cinematic when I landed" of entry 266. The new version must show a LANDING beat from EPIC up (target: the landed tier's own scene lasts clearly longer than passing it, and MYTHICAL-landed approaches the LEGENDARY cinematic's scale).
