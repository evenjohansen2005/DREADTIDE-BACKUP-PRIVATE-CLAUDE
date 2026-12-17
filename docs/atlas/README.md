# THE ATLAS: the project's knowledge system (started 2026-12-16 14:43 UTC by Opus 5.5, owner entry 167)

One map of where knowledge lives, so research accumulates instead of piling up. Rule: a finding is stored ONCE, in the file that owns its topic, with its source; other files link to it.

## The files and what each one owns
| Need | File | Owns |
|---|---|---|
| What the game IS now (authoritative) | `docs/GAME-REFERENCE.md` | identity, loop, systems, art identity, strengths, weaknesses, decided vs open, short history |
| Where the work stands, what next | `docs/NOW.md` | the handoff page, rewritten at every step |
| The research programme | `docs/atlas/PORTFOLIO.md` | streams, status, high-potential discoveries, long-term knowledge, open questions, creative opportunities, rejected ideas |
| Hypotheses, prototypes, tests, results | `docs/atlas/EXPERIMENTS.md` | one row per experiment: baseline, change, measure, success/failure line, result, lesson |
| Improvements we could make | `docs/atlas/BACKLOG.md` | design and gameplay opportunities, scored |
| Brain, psychology, behaviour | `docs/atlas/BRAIN.md` (from the research reports) | findings in the 9-point form: claim, source, date, method, establishes, does not, limits, confidence, implication |
| Pixel art, animation, VFX, UI craft | `docs/atlas/CRAFT.md` + the rules in `docs/briefs/ART-DIRECTION.md` | craft knowledge (atlas) vs binding rules (ART-DIRECTION) |
| Roblox platform, competitors, monetisation | `docs/atlas/ROBLOX.md` | official facts vs community theory, competitor studies |
| How to make better ideas | `docs/atlas/CREATIVITY.md` | the creative method and what it produced |
| Decisions and lessons | `docs/DECISIONS.md`, `docs/LESSONS.md` | (existing) |
| What he loved / rejected | `docs/briefs/HIS-TASTE.md`, `docs/DISLIKES.md` | (existing) |
| Every asset already made | `docs/SHELF.md` + `docs/atlas/sweeps/visuals.md` | (existing + the 2026-12-16 visual catalogue) |
| Reveal craft | `docs/REVEAL-BIBLE.md` | (existing) |
| Raw research | `docs/research_notes/<title>/`, reports in `docs/reports/`, older notes in `docs/research/` | sources, untouched by synthesis |
| Raw sweeps of the project | `docs/atlas/sweeps/` | implementation, history, visuals, knowledge inventories |

## How a finding travels
raw notes (research_notes) -> report (reports) -> the topic atlas (BRAIN / CRAFT / ROBLOX / CREATIVITY), 9-point form -> if it can change the game: a BACKLOG row -> if we try it: an EXPERIMENTS row -> the result goes back into the atlas (confirmed, weakened, rejected) and into LESSONS if it changes how I work.

## Labels used everywhere
- FACT (measured or read in code / an official document), with its source.
- HIS (the owner's words, verbatim, with the OWNER-LOG entry number).
- MINE (my interpretation or decision, labelled, with the reason).
- A SOURCE SAYS (one outside source, not confirmed by us).
- OPEN (unresolved).
