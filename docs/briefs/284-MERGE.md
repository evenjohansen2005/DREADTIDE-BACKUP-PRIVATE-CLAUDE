# 284-MERGE: one conflict map across every economy run (for the planner's calls)

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first: its hard rules bind you, NO WANTED POSTERS above all.

## His words (verbatim, OWNER-LOG)
- "Do as you want, after you have ran SEVERAL RUNS." (284)
- "(numbers can get tuned later in a MULTIPLE DAY simulation, WIDE-game testing with several of my friends, likely in a month or something), but I want you to plan items, what gets used where, rerolls/gems for rerolling, what is luck, is luck only for chest, or is luck also for rerolling? Why people want to trade items, how items are going to be used to forge equipment/weapons, or for enchantment etc, reminder we're going to make probably SO SO SO SO SO MANY enemies and bosses, so you can plan for TONS of items if needed, like im just here for ideas, im the idea man, you are the planner and executor" (284)
- "Reminder to research this game ALOT https://www.roblox.com/games/127888232241302/Anime-Pixel-Legends for the trading, crafting, and items. Its the most popular game doing what we're doing right now." (285)
- "Gems, what are gems for? What is even the currency for the game? Have you brainstormed alot on this? Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too? Get creative, amaze me, dont bore me." (282)
- "We have to monetize ALOT." (275)
- "Yes I want 1 in N, im sure players get addicted to feeling they got a rare item, like high numbers and stuff. They love HIGH numbers" (184)

## Your job
You are NOT designing a new economy. Eleven people already did, alone. Read ALL of them and write the map the planner needs to make his calls in one sitting.

Read, in full:
1. `docs/atlas/ECONOMY-A.md` (v1 creative) and `docs/atlas/ECONOMY-B.md` (v1 math: the numbers everyone tested against)
2. `docs/atlas/economy/runs/R1-items-forge.md`, `R2-luck.md`, `R3-research.md`, `R4-trading.md`, `R5-money.md`, `R6-sim.md` (+ skim `sim.py`'s knob dict), `R7-wild.md`
3. `docs/research/2026-12-17-apl-items-crafting.md`, `docs/research/2026-12-17-apl-trading-economy.md`
4. `docs/atlas/STORE-CATALOGUE.md` (what the store already sells and at what price)
5. `docs/DECISIONS.md`: sections "MONEY + CORE ANSWERS", "STORE ANSWERS", "THE F-S GRADE IS THE TIDE", "ROADMAP NOTE" (these are his decided answers; nothing may contradict them)
6. `docs/DISLIKES.md` and `docs/briefs/HIS-TASTE.md` (grep anything an idea touches)

Write `docs/atlas/economy/MERGE-284.md`, at most ~2,500 words, plain English, short sentences, with these sections:

**A. AGREED** (3+ runs say the same thing): one line each + which runs. These become the plan without debate.

**B. CONFLICTS**: a table, one row per real disagreement: the question, each side in one line with the run names and their best evidence (a sim number, an APL fact, his words), and YOUR recommendation with a one-line reason. Must include at least: the coin name; can an upgrade FAIL (B: yes with HEAT from +6; R5: never); LUCK scope (finding vs grade vs rerolls); pearls (earned only vs a market currency vs scarce; check his entry 139 in OWNER-LOG); trading (bound items vs PULLED BY vs level gate vs auction); how many items per boss at 150+ bosses; what gems buy and what they never buy; duplicates (scrap vs tokens vs +grade); CALAMITY rate (R6: B says ~every 9 days, the model says ~1 per 210 play-hours).

**C. WHAT THE SIM SAYS BREAKS** (R6): each problem in one line + the knob fix R6 proposes + whether another run already solves it differently.

**D. THE BOLD IDEAS WORTH KEEPING**: the 6-10 strongest "amaze me, dont bore me" ideas across all runs (R7 and R1 especially), each one line + why it serves HIS taste (cite the entry). Kill anything that is a poster, a bounty sheet, or a menu-only idea with no picture.

**E. ITEMS AT SCALE, ONE SCHEME**: the single cleanest way to give 150+ bosses their items without the hold exploding: name the shape (e.g. families x depths, one HEART per boss), the count at 50 / 150 / 300 bosses, and where each item is spent. Pick from the runs; do not invent a 12th scheme.

**F. LUCK, ONE PARAGRAPH + ONE FORMULA**: R2 found the chest model multiplies every climb step by the bonus (x2 = 64x CALAMITY). Write the corrected rule in one formula the model can use, and say what luck touches and what it never touches.

**G. OPEN FOR HIM**: at most 3 questions only HE can answer (taste or money, not math), each with the planner-recommended answer first.

## Rules
- Quote his words exactly when you cite them; never invent a quote. Never write the LUCK number as odds.
- Label every number [RUN name], [APL], [SIM] or [MINE].
- No web searches (the research is done). Nothing published, no artifacts, no images.
- Run `python3 tools/briefs/banned.py docs/atlas/economy/MERGE-284.md` before you finish; it must pass.
- Final reply: 8 lines max: the 3 biggest conflicts and your call on each, and the file path.
