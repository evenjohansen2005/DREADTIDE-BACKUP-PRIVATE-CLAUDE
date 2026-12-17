# Psychology of motivation and long-term engagement in games, and the ethics for young players

Research notes, compiled 16 December 2026. Scope: what keeps players (mainly ages 9-17 on Roblox) wanting to come back to open, collect and upgrade, and where the ethical and legal lines are. Written for the report writer and for the designer of a 2D pixel-art pirate game on Roblox with fights, loot chests, reveals and purchases.

**How to read each finding.** Each important finding records: **Claim** with its source link; **Date**; **Method** (human experiment / field experiment / survey / qualitative / animal study / computational model / theory / review / meta-analysis / regulation or policy); **Establishes**; **Does not establish**; **Limitations**; **Confidence** (high / medium / low, meaning how far the claim can be relied on as stated); **Game implication** (a possible implication for our pirate game, which is an inference and not part of the source).

**Evidence vs opinion.** Peer-reviewed studies, regulators' texts and platform policy pages are evidence. Trade-press articles, law-firm summaries, blog posts and advocacy reports are marked as such. Where I only saw a search snippet or a secondary summary and not the primary text, I say so.

**Context number for every section below.** Among Roblox daily users who had completed an age check, 35% were under 13, 38% were 13-17 and 27% were 18+ (seven days to 31 Jan 2026; about 45% of 144 million daily users had age-checked at that point) — [Roblox newsroom, 5 Feb 2026](https://about.roblox.com/newsroom/2026/02/moving-beyond-self-reported-age). The Q1 2026 shareholder letter gives 36% / 38% / 26% for the seven days to 31 Mar 2026 — [Roblox Q1 2026 shareholder letter](https://s27.q4cdn.com/984876518/files/doc_financials/2026/q1/Q1-2026-Earnings-Shareholder-Letter.pdf). So about three in four age-checked Roblox users are minors. For any law that turns on "directed at or likely used by minors", a Roblox game should assume it qualifies.

---

## 1. Self-Determination Theory in games: competence, autonomy, relatedness, and what each means for a reward loop

### Takeaway
The strongest evidence on why games stay attractive over time points to need satisfaction: feeling competent, feeling that you chose freely, and feeling connected to others. Expected, controlling tangible rewards tend to weaken intrinsic interest, while informative positive feedback strengthens it. Player well-being tracks the quality of the experience and its motivation, not the hours played. A loot loop lasts longest when the loot works as feedback on skill, comes from choices the player made, and is shared with friends. It wears out fastest when it becomes a wage or a compulsion.

### Cited Findings

- **F1.1 Claim:** Video games pull people in largely because they satisfy three basic psychological needs: autonomy, competence and relatedness. Across four studies, need satisfaction during play predicted enjoyment, preference for future play and short-term well-being changes. — [Ryan, Rigby & Przybylski 2006, Motivation and Emotion 30(4)](https://www.doi.org/10.1007/S11031-006-9051-8); [publisher PDF](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf)
  - Date: 2006. Method: four human studies, mostly self-report questionnaires before and after play (human experiments and surveys).
  - Establishes: that need satisfaction is a reliable correlate of enjoyment and of wanting to play again, across several game genres.
  - Does not establish: that loot, chests or randomness satisfy these needs. It also does not establish anything specific to children aged 9-12.
  - Limitations: mostly adult and student samples; self-report; short sessions. Rigby, one of the authors, runs a games-consulting company (Immersyve), a possible interest.
  - Confidence: high for the general principle (cited more than 2,600 times in Scopus according to one repository, and extended in a 2010 review: [Przybylski, Rigby & Ryan 2010, via ACU research bank](https://acuresearchbank.acu.edu.au/item/8q128/the-motivational-pull-of-video-games-a-self-determination-theory-approach)).
  - Game implication: build each chest reveal to answer a need. **Competence:** the chest's tier reflects how well the player fought (grade, no-hit bonus, boss speed), so the reveal is also a skill report. **Autonomy:** let players choose which chest to open, which route or island to sail to, or which of three rewards to keep. **Relatedness:** let the crew watch and share reveals, with co-op chests that pay out to everyone.

- **F1.2 Claim:** In a meta-analysis of 128 experiments, expected tangible rewards undermined free-choice intrinsic motivation. Engagement-contingent rewards (d = -0.40), completion-contingent rewards (d = -0.36) and performance-contingent rewards (d = -0.28) all lowered it. The abstract also reports that positive verbal feedback enhanced intrinsic motivation, and that unexpected or task-noncontingent tangible rewards did not undermine it. — [Deci, Koestner & Ryan 1999, Psychological Bulletin 125(6), PubMed abstract](https://pubmed.ncbi.nlm.nih.gov/10589297/); [full text PDF](https://leeds-faculty.colorado.edu/dahe7472/deci%201999.pdf)
  - Date: 1999. Method: meta-analysis of lab experiments.
  - Establishes: that how a reward is framed matters. A reward felt as controlling ("do X to get paid") erodes interest in X, while feedback that informs ("you were excellent") supports it.
  - Does not establish: that this holds inside games, where rewards are part of the activity itself. The experiments were mostly simple lab tasks.
  - Limitations: contested. Cameron & Pierce published a rebuttal in the same issue, and the debate continued ([Deci, Koestner & Ryan 2001 follow-up](https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf)). Effect sizes vary by age group and reward type.
  - Confidence: medium-high that the effect exists. How it transfers to game loot is an inference.
  - Game implication: frame chest rewards as recognition ("CAPTAIN'S HAUL — flawless boss kill") and not as payment for chores ("log in 7 days to earn"). Surprise bonus drops that the player did not expect are the safest kind of extra reward. Avoid loops where the fight becomes a mere toll paid to reach the chest.

- **F1.3 Claim:** Telemetry studies with game companies found a small positive link between actual play and well-being (2021). A larger follow-up with about 39,000 players from seven companies found little to no evidence that playtime causally affects well-being, while players' motivations did relate to well-being (2022). A 2025 Nintendo Switch study found that perceived value of games, not hours played, predicted mental well-being. — [Johannes, Vuorre & Przybylski 2021, Royal Society Open Science (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8074794); [Vuorre et al. 2022, Royal Society Open Science (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9326284); [Oxford Internet Institute project page](https://www.oii.ox.ac.uk/research/projects/understanding-video-game-play-and-mental-health/)
  - Date: 2021, 2022, 2025. Method: observational telemetry studies combined with surveys.
  - Establishes: that time played is a poor proxy for harm or benefit, and that the quality of motivation matters.
  - Does not establish: effects in children (the samples were mostly adults), or effects of loot mechanics specifically.
  - Limitations: observational; selection of games and players; the 2021 and 2022 papers differ in emphasis. I read abstracts and summaries, not full texts.
  - Confidence: medium.
  - Game implication: success metrics should include "players felt it was worth it" (session-end sentiment, voluntary return) and not only session length. A reveal loop that makes players feel good about their skill is more defensible than one that just raises hours.

### Inferences
- An SDT reading of a chest loop: **competence** comes from earned tiers and visible mastery (higher tiers come from better fights, not from luck alone). **Autonomy** comes from choice (pick your chest, choose to bank or open, decline a reroll) and from no pressure (no countdown nagging). **Relatedness** comes from shared moments (crew sees your reveal, co-op boss chests, gifting).
- Rewards that look like a wage ("10 fights = 1 chest" with nothing else) risk the undermining effect in F1.2. Rewards that read as a verdict on how you played ("Boss slain in 42s, S-rank, Gold chest") use the enhancing route of informational feedback.
- Rarity tiers carry the most meaning when the player can influence them through skill, for example better fight grades raising the chest tier. Pure chance gives excitement (see Q2, F2.6) but adds no competence.

### Gaps
- I found no peer-reviewed study that tests SDT need satisfaction specifically for loot-chest reveals, or for children under 13. The UNICEF RITEC work (Q5, F5.14) covers ages 8-12 and is the closest match.
- I did not verify newer SDT-in-games reviews (for example Tyack & Mekler, CHI 2020) in this session.

---

## 2. Flow, goal-gradient, endowed progress, Zeigarnik/Ovsiankina, collection and completion drives, uncertainty and rarity

### Takeaway
Effort rises as a reward gets closer (goal-gradient), and a head start on a progress bar raises completion (endowed progress). Unfinished tasks create a tendency to resume them (Ovsiankina), even though the famous "remembered better" Zeigarnik claim does not replicate. People prefer items that complete a set, and uncertainty about a reward can motivate more than a certain, larger one. Rarer outcomes produce more physical arousal and a stronger urge to open again. All of these are strong levers. They are benign when the player is working toward earned rewards, and they become risky when they drive spending.

### Cited Findings

- **F2.1 Claim:** GameFlow models player enjoyment with eight elements mapped onto Csikszentmihalyi's flow: concentration, challenge, player skills, control, clear goals, feedback, immersion and social interaction. Challenge should match the player's skill level and support skill growth. — [Sweetser & Wyeth 2005, ACM Computers in Entertainment (Crossref record)](https://api.crossref.org/works/10.1145%2F1077246.1077253); [GameFlow PDF](https://ntnu.no/wiki/download/attachments/112986425/GameFlow.pdf?api=v2)
  - Date: 2005, with later revisions in 2013 and 2020. Method: theory, a model built from the literature plus expert review.
  - Establishes: a widely used design heuristic that clear goals, immediate feedback and challenge-skill balance underpin enjoyment.
  - Does not establish: a causal effect size, or anything about rewards or loot.
  - Limitations: a heuristic model, not an experiment.
  - Confidence: medium as a design framework.
  - Game implication: the fight that comes before the chest should sit in the flow channel, using difficulty scaling or difficulty choice. The reveal should give clear, immediate feedback that ties back to the fight (what you did well, which is why this tier).

- **F2.2 Claim (goal-gradient):** In a real café "buy 10, get 1 free" program, the time between purchases shrank by about 20% from the first stamp to the last. Customers given a 12-stamp card with 2 stamps pre-filled finished the 10 required purchases faster than those with a plain 10-stamp card. After redeeming, customers "reset" to a slower pace. Online raters also visited more and rated more songs as they neared a reward. — [Kivetz, Urminsky & Zheng 2006, Journal of Marketing Research (author PDF)](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf); [Columbia summary](https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration)
  - Date: 2006, building on Hull's 1932-34 animal work. Method: field experiments and field data with humans, plus lab process studies. The original goal-gradient idea comes from animal studies.
  - Establishes: that people speed up near a visible goal, and that apparent progress (pre-filled stamps) speeds completion.
  - Does not establish: effects in children, or whether the acceleration is good for the person. It can also be read partly as time discounting; Urminsky's later work separates the two ([Urminsky & Jang 2023 PDF](https://home.uchicago.edu/ourminsky/Goal%20vs%20Reward%202023.pdf)).
  - Limitations: a single café plus an online panel; adult consumers.
  - Confidence: high that the effect exists.
  - Game implication: show progress toward the next guaranteed tier ("Kraken chest: 7/10 boss kills"). Expect players to push hardest near the end, so place satisfying beats and not paywalls there. The "reset" after a reward is a natural session end, so let it be one: no "one more!" pop-up right after a big reveal.

- **F2.3 Claim (endowed progress):** At a car wash, 300 loyalty cards were handed out at random. Cards needing 8 purchases with 2 of 10 stamps pre-filled were completed by 34% of customers, against 19% for blank 8-stamp cards, even though both needed 8 purchases. — [Nunes & Drèze 2006, Journal of Consumer Research (author PDF)](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf); [Coglode summary](https://www.coglode.com/nuggets/endowed-progress-effect)
  - Date: 2006 (field data from 2004). Method: field experiment with adults.
  - Establishes: that framing a task as already started raises the chance of finishing it.
  - Does not establish: generalisation beyond this setting, or effects in children.
  - Limitations: a single field site; some numbers come from secondary summaries.
  - Confidence: medium-high.
  - Game implication: new players' collection books and bounty boards can start with a few entries already filled (the starter cutlass, the first map fragment). Doing this for earned progress is harmless. Using it to pull a child toward a paid finish line is the manipulative version.

- **F2.4 Claim (Zeigarnik vs Ovsiankina):** A 2025 meta-analysis found **no memory advantage** for unfinished tasks (the Zeigarnik effect) but **a general tendency to resume** interrupted tasks (the Ovsiankina effect). The authors conclude that the Zeigarnik effect "lacks universal validity". Secondary summaries report about 67% resumption against a 50% baseline; I did not confirm that figure in the paper. — [Ghibellini & Meier 2025, Humanities and Social Sciences Communications (IDEAS record)](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html); [University of Bern PDF](https://www.kog.psy.unibe.ch/e48276/e1785865/s41599-025-05000-w1_ger.pdf)
  - Date: 2025. Method: meta-analysis of human experiments.
  - Establishes: that "open loops" pull people back to resume them, while the popular claim that unfinished things are remembered better is unreliable.
  - Does not establish: effects in games or in children; how long the resumption pull lasts.
  - Limitations: older studies often had demand effects tied to experimenter authority. Study-count figures differ between secondary summaries.
  - Confidence: medium-high for resumption, high that the Zeigarnik memory effect is weak.
  - Game implication: ending a session at a natural "almost there" point (1 fight from a chest key) will tend to bring players back. Do this honestly, by showing what is next. Do not do it manipulatively by withholding a reveal behind a timer.

- **F2.5 Claim (set completion):** People choose items that fit a set they already own, even when the item is objectively worse (pens study: an inferior pen that matched the set was preferred). — [Evers, Inbar & Zeelenberg 2014, Journal of Experimental Psychology: General (Wharton PDF)](https://marketing.wharton.upenn.edu/wp-content/uploads/2016/10/Evers-Ellen-set-fit.pdf). Related: showing consumers an incomplete product collection raised cross-buying (the "incompleteness effect") — [Journal of the Academy of Marketing Science 2021](https://link.springer.com/article/10.1007/s11747-021-00835-6).
  - Date: 2014 and 2021. Method: human experiments; the 2021 paper combines field and experimental studies (from its abstract).
  - Establishes: that a visible incomplete set is a motive in its own right, apart from how much each item is liked.
  - Does not establish: effects in children, or the size of the effect in games.
  - Limitations: lab choices with consumer goods; I did not read the 2021 paper in full.
  - Confidence: medium.
  - Game implication: "x of y" collection pages (Kraken set 4/6, Cursed Blades 2/5) are a strong, legitimate retention tool when filled by play. **Never** combine set completion with *paid* random draws for the final piece. That is the "kompu gacha" mechanic Japan banned (F5.13).

- **F2.6 Claim (motivating uncertainty):** People invested more effort, time and money to qualify for an uncertain reward than for a certain reward of higher expected value. More participants finished drinking a set amount of water for "$1 or $2, coin flip" than for "$2 for sure". The effect appears only when people focus on the *process* of pursuing the reward, and is driven by the excitement of resolving uncertainty. — [Shen, Fishbach & Hsee 2015, Journal of Consumer Research (IDEAS)](https://ideas.repec.org/a/oup/jconrs/doi10.1086-679418.html); [Chicago Booth Review summary](https://www.chicagobooth.edu/review/uncertainty-can-improve-motivation)
  - Date: 2015, with a 2018 follow-up on repetition. Method: human lab experiments.
  - Establishes: that the reveal of an unknown is itself rewarding and can motivate effort.
  - Does not establish: long-term effects, or effects in children. The follow-up found uncertain incentives made people less likely to *start* a task but more likely to *repeat* it (from the summary).
  - Limitations: small stakes; adult samples.
  - Confidence: medium-high.
  - Game implication: the reveal (not knowing what is inside) is a real source of enjoyment and justifies investing in cinematic reveals. Earned randomness carries this benefit without the money risk.

- **F2.7 Claim (rarity and arousal):** In lab experiments with gamers, loot boxes containing rarer items were rated more valuable, arousing, rewarding and urge-inducing. They produced larger skin-conductance responses and larger force on the input device, and longer pauses after the reward (an index of reward reactivity). Arousal rose *before* the reveal, during anticipation. The authors compare this to how slot players respond to big wins. — [Larche, Chini, Lee, Dixon & Fernandes, Journal of Gambling Studies 37(1), 2021, online 2019 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7882574)
  - Date: 2019 online, 2021 in print. Method: human lab experiments with physiological measures.
  - Establishes: that rarer reveals produce bigger physical reward responses and a stronger urge to open more, and that anticipation itself is arousing.
  - Does not establish: harm, or effects in children. The search results did not show it testing near-misses.
  - Limitations: adult gamers; lab setting; the authors frame the results toward a gambling classification, which other researchers dispute.
  - Confidence: medium-high for the arousal pattern.
  - Game implication: escalating the spectacle by rarity matches how people actually respond, so rarer outcomes can earn bigger reveals. But the same response includes "urge to open more". If the next chest can be bought, the escalating reveal becomes a spending accelerator. Keep it tied to earned chests.

### Inferences
- The strongest *non-monetary* retention stack the evidence supports: a visible goal close at hand (goal-gradient), a head start (endowed progress), a clear "next step" at session end (Ovsiankina), visible incomplete sets (set-fit), and a suspenseful reveal (motivating uncertainty and rarity arousal). Every one of these works without real money.
- Each lever has a dark twin: a paywalled last stamp, a kompu-gacha final piece, timers that hold a reveal hostage, a reveal that ends with a "buy another" prompt. The line is whether the lever moves the player toward playing (benign) or toward paying (risky, and increasingly regulated; see Q5).
- Unsourced in this session: near-miss staging (showing a legendary almost landing) is a known slot-machine technique. I could not source it for loot boxes here. Treat it as a red flag in paid contexts until checked.

### Gaps
- No experiments on goal-gradient or endowed progress with children under 13 were found.
- No direct study of "x of y" counters in games was found. The evidence is from consumer psychology.
- I did not retrieve classic flow studies (Csikszentmihalyi 1990) or experimental tests of dynamic difficulty in this session.

---

## 3. Status, showing off, social comparison and social proof: announcements, rare flexing, trading, "only N exist"

### Takeaway
Virtual items are bought and valued for functional, hedonic (looks, sound) and social (prestige, rarity) reasons. Rarity as a status marker is a core driver. For children it has a documented harmful side: kids report being mocked for "default skins" and pressured to spend. Players also report that seeing others show off limited items increases their desire. I found no rigorous studies of server-wide announcements or serial-numbered "only N exist" items specifically. Regulators and researchers treat *artificial* scarcity as misleading.

### Cited Findings

- **F3.1 Claim:** An analysis of 14 virtual-asset platforms proposed that purchase decisions are driven by functional attributes (performance), hedonic attributes (appearance, sound, provenance, customisation) and social attributes (for example the prestige of owning a rare item). Virtual goods work as status markers and identity elements, much like physical goods. — [Lehdonvirta 2009, Electronic Commerce Research (PDF)](https://link.springer.com/content/pdf/10.1007/s10660-009-9028-2.pdf); [author repository copy](https://utupub.fi/bitstream/handle/10024/98536/Ae11_2009lehdonvirta.pdf)
  - Date: 2009. Method: theory built from qualitative case analysis.
  - Establishes: a well-cited framework in which rarity and provenance are part of an item's value.
  - Does not establish: effect sizes, or anything about children.
  - Limitations: early-MMO era; not experimental.
  - Confidence: medium.
  - Game implication: give each earned rare item provenance (who earned it, from which boss, on which date) and a distinct look and sound, because hedonic and social value come from those. Provenance from earned achievements is the clean source of status.

- **F3.2 Claim:** The UK Children's Commissioner's "Gaming the System" interviewed 29 children aged 10-16. Children reported being scorned for wearing the free "default skin", feeling embarrassed when they could not afford skins ("friends see them as poor"), and pressure to spend from friends, online strangers and YouTubers. — [Children's Commissioner for England, Gaming the System (2019)](https://www.childrenscommissioner.gov.uk/report/gaming-the-system/); [Business Insider coverage](https://www.businessinsider.in/tech/news/kids-who-play-fortnite-say-they-get-bullied-and-shamed-if-they-cant-afford-paid-skins-according-to-a-damning-report-on-gaming-habits/articleshow/71709061.cms)
  - Date: October 2019. Method: qualitative interviews.
  - Establishes: that visible paid cosmetics can become a basis for peer exclusion among children.
  - Does not establish: how common this is (n = 29).
  - Limitations: small sample; qualitative; UK only.
  - Confidence: medium that the phenomenon is real; low for its prevalence.
  - Game implication: the free starter look should look good and be clearly "pirate", not a visible "noob" marker. The highest-status visuals should come from earned achievements (boss trophies, crew titles), not from purchases, so that status is not something only paying kids can have.

- **F3.3 Claim:** A Norwegian study (Oslo Metropolitan University; Steinnes & Reich) reported children being bullied over in-game cosmetic purchases. Some children did not realise they were spending real money, because games such as Fortnite and Roblox use virtual currencies (V-Bucks, Robux). Some children described strategies for resisting commercial pressure. — [VGC coverage, Feb 2024](https://videogameschronicle.com/news/kids-face-bullying-over-in-game-items-and-skins-study-suggests); [PSU coverage](https://www.psu.com/news/study-finds-that-children-are-facing-bullying-over-purchase-of-in-game-items/)
  - Date: 2024. Method: qualitative study.
  - Establishes: that the pattern was seen again in a second country, and that virtual currency hides real money from children.
  - Does not establish: prevalence or causation.
  - Limitations: I read news coverage only, not the paper.
  - Confidence: medium.
  - Game implication: if anything is sold, show its real-money value. The proposed EU Digital Fairness Act would require this (F5.11). Avoid layered currencies (Robux to gems to keys) that hide cost.

- **F3.4 Claim:** Players surveyed about predatory monetisation listed "artificial scarcity" among misleading techniques (35 techniques in total). — [Petrovskaya & Zendle 2022, Journal of Business Ethics](https://link.springer.com/article/10.1007/s10551-021-04970-6). The proposed EU Digital Fairness Act lists "false scarcity claims" among always-prohibited dark patterns — [Gaming.net summary of the proposal, 11 Nov 2026](https://www.gaming.net/european-commission-proposes-loot-box-and-virtual-currency-rules/).
  - Date: 2022 and 2026. Method: player survey (n = 1,104) with qualitative coding; a legislative proposal.
  - Establishes: that players perceive manufactured scarcity as unfair, and that EU lawmakers propose banning *false* scarcity claims.
  - Does not establish: that honest scarcity (truly limited items from real events) is harmful.
  - Limitations: self-selected survey; the EU text is a proposal and I read it through trade-press summaries.
  - Confidence: medium.
  - Game implication: a serial number such as "#37 of 100 first-week Kraken slayers" is honest when it records a real, earned event. A fake "only 3 left!" counter on a shop item is a dark pattern and likely illegal in the EU under the proposal.

- **F3.5 Claim:** A USC student paper argues that seeing other players flaunt limited-time items strongly affects whether a player wants them. — [USC Viterbi Conversations in Ethics](https://vce.usc.edu/?p=1237)
  - Date: undated. Method: opinion essay, not empirical.
  - Establishes: nothing rigorous. It is consistent with social-proof theory.
  - Confidence: low.
  - Game implication: server-wide "X just found a LEGENDARY!" announcements are social proof. They raise desire in everyone who sees them. That is fine when the path to the item is play, and pressure when the path is purchase.

- **F3.6 Claim:** Among UK 11-17 year olds aware of in-game items, 55% had opened virtual surprise boxes using in-game money. 77% were aware of opening surprise boxes with in-game money, 73% of doing so with real (own or parents') money, and 50% of betting with in-game items on outside sites, though only 6% had done that. Awareness: boys 86%, girls 80%; ages 14-17 85%, ages 11-13 80%. — [UK Gambling Commission, Young People and Gambling 2025 (official statistics), gaming chapter](https://www.gamblingcommission.gov.uk/report/young-people-and-gambling-2025-official-statistics/ypg-2025-gambling-activities-and-gaming-gaming)
  - Date: 2025. Method: large school-based survey run by Ipsos (bases of about 3,470-3,490 per question).
  - Establishes: that surprise boxes are a normal part of UK teens' gaming.
  - Does not establish: the share who paid real money (not reported); harm.
  - Limitations: the questions changed in 2025, so earlier years are not comparable.
  - Confidence: high for the figures as reported.
  - Game implication: our players will already know the "surprise box" language. The novelty and the trust have to come from how we do it (earned, transparent, fair).

### Inferences
- Status is a powerful, legitimate motive when it is tied to what a player *did*: first-kill serial numbers, boss trophies, crew titles, provenance tags, "server first" honours. It becomes harmful for kids when it is tied to what a player *paid*, because it splits a peer group by family income (F3.2, F3.3).
- Server announcements and rare flexing spread desire across the server. Pointing that desire at in-game goals ("beat the Kraken at Storm Reef") rather than at a shop button keeps the social-proof energy and removes most of the ethical risk.
- Trading multiplies status value but creates real-money markets and scam risk. On Roblox, trading outcomes of *paid* random items is restricted for some users (F5.10), which is another reason to keep random items unpaid.

### Gaps
- I found **no peer-reviewed research** measuring the effect of server-wide rare-drop announcements, or of "only N exist" serial numbers, on retention or spending. No industry data from a reliable primary source either.
- I found no rigorous study of trading systems' effects on children's well-being.

---

## 4. Loss aversion, sunk cost, FOMO, streaks and limited-time events: how they work and when they become dark patterns

### Takeaway
Losses weigh more than equal gains, past investment biases future choices, and the fear of missing what others are having keeps people checking in. Streaks raise engagement while intact, but a *broken* streak makes people drop off, especially when they blame themselves. Daily rewards are felt as motivating by some players and as a chore or a source of FOMO by others. These become "dark patterns" when they work against the player's interests (pressure, guilt, time traps), and regulators are moving against them, especially for minors.

### Cited Findings

- **F4.1 Claim (loss aversion):** Prospect theory: losses loom larger than equivalent gains, and choices depend on gains and losses relative to a reference point. — [Kahneman & Tversky 1979, Econometrica 47(2)](https://doi.org/10.2307/1914185)
  - Date: 1979. Method: theory supported by human choice experiments.
  - Establishes: a foundational asymmetry in how people value things. Its size and generality are still debated in later literature, which I did not review here.
  - Does not establish: anything game-specific.
  - Limitations: hypothetical choices in early work. A canonical citation that I did not re-fetch this session.
  - Confidence: high for the general principle.
  - Game implication: "your streak / chest / event progress will be LOST" messages use loss aversion. Messages about what you can *gain* ("next chest at 3/5") motivate without threatening.

- **F4.2 Claim (sunk cost):** People continue an endeavour after investing money, effort or time, even when continuing is no longer worth it. — [Arkes & Blumer 1985, Organizational Behavior and Human Decision Processes](https://doi.org/10.1016/0749-5978(85)90049-4)
  - Date: 1985. Method: human experiments and field data.
  - Establishes: the classic sunk-cost bias.
  - Does not establish: a game-specific effect size.
  - Limitations: a canonical citation, not re-fetched this session.
  - Confidence: high for the general principle.
  - Game implication: "you've spent 40 keys, the pity is at 45, don't stop now!" stacks sunk cost and goal-gradient onto spending. On earned progress the same cue is acceptable. On paid progress it is exploitative.

- **F4.3 Claim (FOMO):** Fear of missing out was defined and measured as a pervasive worry that others are having rewarding experiences without you, linked to a desire to stay continually connected. — [Przybylski, Murayama, DeHaan & Gladwell 2013, Computers in Human Behavior](https://doi.org/10.1016/j.chb.2013.02.014). A 13-week longitudinal study of 252 college students tested a "FoMO-driven loot box spiral" — [Computers in Human Behavior Reports, Dec 2024 (DOAJ)](https://doaj.org/article/9e858f67693d4eebb05936643cdeca43).
  - Date: 2013 and 2024. Method: scale development surveys; a longitudinal survey.
  - Establishes: that FOMO is a measurable trait linked to compulsive checking. The 2024 study proposes that FOMO and loot box use reinforce each other.
  - Does not establish: from what I saw, the 2024 study's exact results (I saw only the summary). Nothing about children.
  - Limitations: student samples; self-report.
  - Confidence: medium for the 2013 construct; low-medium for the 2024 link (results unread).
  - Game implication: limited-time-only rewards with no return path use FOMO. Rotating events that come back ("the Ghost Fleet returns every October"), or catch-up mechanics, keep the excitement of events without the fear.

- **F4.4 Claim (streaks):** Across seven studies, intact streaks shown in behaviour logs increased later engagement compared with broken streaks. The drop after a break was larger when people blamed themselves, and smaller when they could "repair" the streak. A broken streak lowered continuation even when the break came from outside causes. — [Silverman & Barasch 2023, Journal of Consumer Research 49(6) (Colorado summary)](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions); [University of Delaware item](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb); [Wharton grant summary](https://bakerretail.wharton.upenn.edu/phd-grants/jackie-silverman-2/)
  - Date: 2023. Method: human experiments and field data across seven studies.
  - Establishes: that streaks are double-edged. They motivate while unbroken, and push people away once broken.
  - Does not establish: effects on children's well-being.
  - Limitations: adult consumers; I read summaries, not the full paper.
  - Confidence: medium-high.
  - Game implication: if any streak is used, make it forgiving (freeze days, repair by playing, no "you lost everything" screen). Children often cannot control when they play (school, parents' rules), so hard streaks punish them for things outside their control.

- **F4.5 Claim (daily rewards):** A peer-reviewed study of 178 players found the same engagement rewards (daily quests, login rewards) were seen as beneficial (motivation), negative (FOMO) or an obligation or chore, depending on the player. — ["Daily Quests or Daily Pests? The Benefits and Pitfalls of Engagement Rewards in Games", Proc. ACM HCI (CHI PLAY) 2022, DOI 10.1145/3549489 (Utrecht University research portal)](https://research-portal.uu.nl/en/publications/daily-quests-or-daily-pests-the-benefits-and-pitfalls-of-engageme/)
  - Date: 2022. Method: survey with qualitative and quantitative analysis.
  - Establishes: that daily rewards are not uniformly positive, and that the chore feeling is common.
  - Does not establish: prevalence in children, or long-term effects.
  - Limitations: adult, self-selected players.
  - Confidence: medium.
  - Game implication: make daily rewards a bonus for showing up, never a penalty for missing a day. Rewards that stack while you are away (a "the tide brought in 3 chests while you were away" banked reward) avoid the chore feeling.

- **F4.6 Claim (dark game design patterns):** Dark game design patterns are elements a creator uses "against the player's interests". The concept was proposed at FDG 2013. It was later criticised as a weak basis for ethical analysis (DiGRA 2020), so it is a contested framework. — [Zagal, Björk & Lewis 2013, FDG (Chalmers record)](https://research.chalmers.se/en/publication/177148); [Deterding, Stenros & Montola 2020, "Against 'Dark Game Design Patterns'" (DiGRA PDF)](https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf)
  - Date: 2013 and 2020. Method: theory and conceptual analysis.
  - Establishes: a vocabulary for discussing manipulative game design.
  - Does not establish: the harm of any specific pattern. The critics argue that intent and context matter more than the pattern itself.
  - Limitations: conceptual. I could not confirm the paper's sub-categories (temporal, monetary, social capital) from what I accessed.
  - Confidence: medium as a framework.
  - Game implication: a practical test for any mechanic: "would the player, fully understanding it, thank us for it?"

- **F4.7 Claim (predatory monetisation):** A survey of 1,104 players identified 35 monetisation techniques that players found misleading, aggressive or unfair, across eight domains (including predatory advertising, in-game currency, and charging for basic quality-of-life features). The authors judged many of them potentially in conflict with UK consumer protection law. — [Petrovskaya & Zendle 2022, Journal of Business Ethics](https://link.springer.com/article/10.1007/s10551-021-04970-6); [REPHRAIN summary](https://www.rephrain.ac.uk/paper/predatory-monetisation-a-categorisation-of-unfair-misleading-and-aggressive-monetisation-techniques-in-digital-games-from-the-player-perspective/)
  - Date: 2021 online, 2022 in print. Method: survey with qualitative coding.
  - Establishes: a player-sourced list of what players experience as manipulative, including obfuscating currencies, pestering offers and artificial scarcity.
  - Does not establish: prevalence or harm sizes.
  - Limitations: self-selected adult respondents; recall-based.
  - Confidence: medium.
  - Game implication: never interrupt a reveal or a fight with a purchase offer. Keep the shop where players go to it, not something that comes to them.

- **F4.8 Opinion (industry):** A Game Developer article argues that limited-time content in gacha games works by inflating value through fear that "if they can't get it now, they may never be able to". — [Game Developer, "How video games abuse the fear of missing out"](https://www.gamedeveloper.com/design/how-video-games-abuse-the-fear-of-missing-out)
  - Method: opinion. Confidence: low-medium (opinion, but it matches F4.3).
  - Game implication: as F4.3.

### Inferences
- Loss aversion, sunk cost and FOMO are not evil in themselves. Losing a fight is a loss, and that is part of games. They become dark when they are **(a)** attached to money, **(b)** used to pull players back against their own interest (guilt, threats, punishing absence), or **(c)** aimed at children, who have weaker impulse control and less spending literacy (the premise behind the regulations in Q5).
- Safer versions: forgiving streaks with repair, banked rewards while away, returning events, catch-up mechanics, positive "next goal" framing instead of "you'll lose it".
- Regulatory direction: the UK ICO asks games to risk-assess time-limited and one-time-only offers aimed at children (F5.15). The EU's proposed DFA would let users switch off addictive features and bans false scarcity (F5.11).

### Gaps
- No controlled study isolating daily login rewards or limited-time events in children was found.
- I did not find experiments on loss-framed vs gain-framed messages inside games.

---

## 5. Ethics and regulation for minors: loot-box research, UK, Belgium/Netherlands, PEGI/ESRB/Australia/Brazil/EU/US, Japan, Roblox policy, and design guidance

### Takeaway
Loot-box spending reliably correlates with problem gambling at a small-to-moderate size (r ≈ 0.26-0.27 in meta-analyses), and the link was larger in 16-18 year olds. Causation is not established. Regulation has tightened sharply in 2024-2026:
- Australia: minimum M rating since September 2024.
- US: the FTC's Genshin settlement (January 2025) bars selling loot boxes to under-16s without parental consent.
- Brazil: ban for minors since March 2026.
- PEGI: default 16+ for paid random items since June 2026.
- EU: a November 2026 proposal to ban paid loot boxes for minors outright.
- UK: a December 2026 government finding that industry self-regulation "has not been fully effective".

Roblox requires odds disclosure for any random item bought directly or indirectly with Robux. Through its PolicyService flags it blocks such items for restricted users, which so far explicitly includes UK under-18s (since August 2024) and Brazil under-18s (since 2026). Randomised rewards earned without Robux are exempt from disclosure. For a Roblox game with mostly young players, the clear direction is: **earned randomness is fine; paid randomness is a shrinking, high-risk space.**

### Cited Findings

#### 5a. Loot-box research

- **F5.1 Claim:** Of 22 games with loot boxes released in 2016-2017 (all ESRB-rated for ages 17 or under), 10 (45%) had loot boxes meeting all five of Griffiths' psychological criteria for gambling. All operated on variable-ratio reinforcement. — [Drummond & Sauer 2018, Nature Human Behaviour 2:530-532](https://dx.doi.org/10.1038/s41562-018-0360-1); [Massey University summary](https://www.massey.ac.nz/about/news/videogame-loot-boxes-similar-to-gambling/)
  - Date: 2018. Method: structured content analysis of games against criteria (not a study of players).
  - Establishes: that many loot boxes share structural features with gambling.
  - Does not establish: harm or causation in players.
  - Limitations: a criteria-based judgement; console and PC games only.
  - Confidence: medium-high for the structural similarity.
  - Game implication: our chest system must not meet those criteria when money is involved. Keep money and randomness apart.

- **F5.2 Claim:** A replication found a link between the amount spent on loot boxes and problem-gambling severity (η² = 0.051, small to moderate). — [Zendle & Cairns 2019, PLoS ONE (White Rose repository)](https://eprints.whiterose.ac.uk/143229/3/journal.pone.0213194.pdf)
  - Date: 2019. Method: survey replication with adults.
  - Establishes: that the association replicates.
  - Does not establish: causation (it could run in either direction).
  - Limitations: self-selected sample; participants knew the study's aim (noted by the authors).
  - Confidence: high for the association.

- **F5.3 Claim:** Among 16-18 year olds (n = 1,155), the link between loot-box spending and problem gambling was of moderate to large size (η² ≈ 0.12), larger than in adult samples. The authors note that loot boxes may cause problem gambling, let companies profit from adolescents with gambling problems, or both. — [Zendle, Meyer & Over 2019, Royal Society Open Science (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6599795); [Zendle written evidence to UK Parliament](https://committees.parliament.uk/writtenevidence/83/html/)
  - Date: June 2019. Method: survey.
  - Establishes: that adolescents show a stronger association than adults.
  - Does not establish: causation, or effects in 9-15 year olds.
  - Limitations: self-report; cross-sectional.
  - Confidence: medium-high.
  - Game implication: the age group most like our players shows the strongest link. This is the core reason for caution.

- **F5.4 Claim:** Meta-analyses: Garea et al. (2021; 15 studies) found r ≈ 0.26 between loot-box spending and problem gambling. Spicer et al. (2021; 13 studies) found r ≈ 0.27. — [Garea et al. meta-analysis (UTAS figshare PDF)](https://figshare.utas.edu.au/articles/journal_contribution/Meta-analysis_of_the_relationship_between_problem_gambling_excessive_gaming_and_loot_box_spending/22996898/1/files/40746986.pdf); [Spicer et al. 2021 (BCU open access PDF)](https://www.open-access.bcu.ac.uk/14466/1/Spicer_Loot_Boxes_Problem_Gambling_2021.pdf)
  - Date: 2021. Method: meta-analyses.
  - Establishes: a consistent, small-to-moderate positive association.
  - Does not establish: causation.
  - Limitations: the figures came via a later review's summary; I did not check the primary tables.
  - Confidence: medium-high.

- **F5.5 Claim:** The UK government (2022 call-for-evidence response) found an association between loot-box purchases and problem gambling, but "evidence has not established whether a causal relationship exists". It chose industry-led protections over legislation. — [DCMS, July 2023 update page](https://www.gov.uk/guidance/loot-boxes-in-video-games-update-on-improvements-to-industry-led-protections); [Government response to the call for evidence](https://gov.uk/government/consultations/loot-boxes-in-video-games-call-for-evidence/outcome/government-response-to-the-call-for-evidence-on-loot-boxes-in-video-games)
  - Date: 2022 response; 18 July 2023 update. Method: regulator review.
  - Confidence: high that this was the official position.

#### 5b. Regulation and enforcement by jurisdiction (dates noted)

- **F5.6 UK (independent research, December 2026):** DCMS-commissioned research (PUBLIC Group; fieldwork Sept 2024 - Apr 2025; 2,331 parents, 2,493 children and young people, 20 player interviews, 20 games analysed) found the industry's 11 principles "have not been fully effective". Findings:
  - **Age assurance:** self-declaration was the only age check in all 20 games tested. Platform controls blocked purchases in only 3 of 5 PC games tested when a user self-declared as under 18.
  - **Disclosure:** 10 of 16 app-store listings disclosed loot boxes. 6 of 8 mobile games and 5 of 5 PC games disclosed probabilities for at least one loot box.
  - **Parents:** 83.8% of parents knew of approval mechanisms, but only 21.8% used spending limits. One-third had never heard of loot boxes.

  The government's stated objective: "no child should be able to access loot boxes without parental permission." Under a four-point plan, Ukie must publish updated principles and an implementation plan by **late January 2027**, with progress reports at 6 and 12 months, and legislation will be considered if progress is insufficient. The page also cites PEGI's 16+ rule (June 2026) and an Advertising Standards Authority enforcement notice (February 2026) requiring loot-box disclosure on app-store pages. — [GOV.UK, "Loot boxes: independent research into industry-led principles", 4 Dec 2026](https://www.gov.uk/guidance/loot-boxes-independent-research-into-industry-led-principles); [SBC News coverage, 7 Dec 2026](https://sbcnews.co.uk/social-responsibility/2026/12/07/uk-loot-boxes-dcms-scrutiny/)
  - Method: government-commissioned surveys, interviews and game testing. Confidence: high.
  - Game implication: the UK direction of travel is "no loot boxes for children without parental permission". Roblox already enforces this for UK under-18s through PolicyService (F5.10).

- **F5.7 Belgium:** Belgium has treated paid loot boxes as illegal gambling since the Belgian Gaming Commission's 2018 view. A study of the 100 top-grossing Belgian iPhone games found 82 still used randomised monetisation, including 80.2% of games rated 12+. The author concluded the ban was "not effectively enforced" and advised other countries against blanket bans. — [Xiao, "Breaking Ban" (Peer Community In Registered Reports recommendation)](https://rr.peercommunityin.org/articles/rec?id=264); [Game Developer coverage](https://www.gamedeveloper.com/business/researcher-claims-belgium-s-loot-box-ban-is-ineffective-)
  - Date: published around 2023 (sources disagree on whether the data snapshot is from 2021 or 2022). Method: market audit.
  - Confidence: medium-high for the finding; medium on the dates.

- **F5.8 Netherlands:** On 9 March 2022 the Council of State (Raad van State, the highest administrative court) overturned the gambling regulator's penalty on EA. It ruled that FIFA Ultimate Team player packs were not a separate game of chance under the Dutch Betting and Gaming Act. The ruling was specific to FUT and could not be appealed. The government then explored regulation, with a ban as a last resort. — [CMS law note](https://cms.law/en/nld/legal-updates/Dutch-court-rules-FIFA-loot-boxes-not-a-game-of-chance-revokes-EA-penalty); [Raad van State news](https://www.raadvanstate.nl/actueel/nieuws/@130150/202005769-1-a3/); [Clifford Chance on the planned ban](https://www.cliffordchance.com/insights/resources/blogs/talking-tech/en/articles/2022/09/the-ultimate-loot-drop-the-netherlands-is-planning-to-ban-loot.html)
  - Method: court ruling. Confidence: high.

- **F5.9 PEGI (Europe), from June 2026:** Under criteria announced on 12 March 2026, games with paid random items, defined as "all in-game offers to purchase digital goods or premiums where players don't know exactly what they are getting prior to the purchase", get a default **PEGI 16**, or PEGI 18 depending on implementation. NFT or blockchain mechanics that are required to play and tradeable get PEGI 18. One source says reclassification of existing games starts 1 October 2026 (single source, unverified). — [Osborne Clarke](https://www.osborneclarke.com/insights/games-loot-boxes-get-16-plus-age-rating-europe-under-pegi-overhaul); [Reed Smith](https://www.reedsmith.com/articles/pegi-launches-interactive-risk-categories-overhauls-age-ratings-for-loot-boxes-in-game-spending-and-communication-features/); [PC Gamer](https://www.pcgamer.com/games/europes-game-rating-agency-takes-aim-at-in-app-purchases-loot-boxes-and-unrestricted-communication-with-new-interactive-risk-categories)
  - Method: rating-body policy (via law-firm and press summaries; I did not read PEGI's own page). Confidence: high on the 16+ default.
  - Earlier: PEGI and the ESRB added "In-Game Purchases (Includes Random Items)" notices in 2020 — [ESRB](https://www.esrb.org/blog/in-game-purchases-includes-random-items/).
  - Game implication: Roblox experiences are not normally rated one by one by PEGI. But if this game ever ships elsewhere (mobile, console), paid random items would push it to 16+, which conflicts with a 9-17 audience.

- **F5.10 Roblox: current paid random items policy (Creator Hub, checked Dec 2026):**
  - **Scope.** It covers random items bought directly *or indirectly* with Robux, including items bought with paid in-game currency. Examples: paying Robux to spin a wheel, or buying gems or spin tickets with Robux and spending them on the wheel. Types covered: capsule items (wheels, eggs, chests), enhancement items, combination items, and probability modifiers (luck boosts, **pity systems**, rate-up scrolls). Keys, re-roll tokens and spin tickets bought with Robux count as indirect purchases.
  - **Disclosure.** Before purchase, show all possible outcomes with numerical odds as percentages summing to exactly 100% (rounding allowed with a disclaimer). A clickable "Info"/"Details" pop-up is acceptable for long lists; a bare (i) icon is not. Identical odds can be grouped. If a user can obtain an outcome only once, the remaining odds must update for that user. Probability modifiers must be explained numerically before purchase, and the odds shown must update while they are active.
  - **Earned randomness is exempt.** "Randomized rewards earned through actions that don't involve Robux or in-game currency don't require odds disclosure."
  - **Restriction.** `PolicyService:GetPolicyInfoForPlayerAsync()` returns `ArePaidRandomItemsRestricted`. When it is true, the user cannot use paid random generators, and the creator must do one of: offer an unpaid path; give outcomes in a predetermined, disclosed, non-random order; sell specific outcomes directly at a price based on expected value; remove or hide the item; block the purchase with an error; or move the user away from paid random areas.
  - **Trading.** `IsPaidItemTradingAllowed`: when it is false, the user must not be allowed to trade outcomes of paid random items or other paid items.
  - **Declaration.** Experiences must declare paid random items in the Maturity & Compliance Questionnaire.

  — [Roblox Creator Docs, Paid random items policy guidelines](https://create.roblox.com/docs/production/monetization/paid-random-items); [Randomized virtual items policy page](https://create.roblox.com/docs/production/monetization/randomized-virtual-items-policy)
  - Date: page current as of Dec 2026 (one search result called it "last updated August 2026"; no date shown on the page). Method: platform policy. Confidence: high.
  - **UK:** since **13 August 2024**, `ArePaidRandomItemsRestricted` returns true for UK users under 18, using the birthday entered at signup (not ID-verified age). Experiences that declare paid random items but do not use the API are automatically made unavailable to UK under-18s. Blocking the purchase is sufficient. — [Roblox DevForum announcement, 16 Jul 2024, updated 13 Aug 2024](https://devforum.roblox.com/t/update-on-paid-random-items-restriction-for-uk-users-under-18/3072183). Confidence: high.
  - **Brazil:** under Brazil's Digital ECA, users under 18 are ineligible for paid random item mechanics in Brazil. Adults must be age-checked as 18+ to access them. Games declaring paid random items without using the PolicyService API are not playable for under-18s in Brazil, and Roblox said more controls for under-16s in Brazil were coming. — [Roblox Help, "New Updates for Our Brazilian Community"](https://en.help.roblox.com/hc/cs/articles/48706630819476-Brazil-Digital-ECA-Updates). This page returned HTTP 403 to my fetch, so the content comes from a search-result snippet. Confidence: medium-high.
  - **Related 2026 platform changes:** age checks (facial estimation or ID) became required for chat in January 2026, and age checks are being extended to other interaction surfaces — [Roblox newsroom, 5 Feb 2026](https://about.roblox.com/newsroom/2026/02/moving-beyond-self-reported-age); [DevForum: age check to chat now live globally](https://devforum.roblox.com/t/age-check-requirement-to-chat-now-live-globally/4226101). A DevForum thread titled "Clarifying Requirements for Paid Random Items" (16 Oct 2026) exists, but I could not open it (see Gaps).
  - Game implication (strong): if **no chest, key, reroll, luck boost or pity accelerator can be obtained with Robux, or with any currency that can be bought with Robux**, the chest system is outside the paid-random-items rules entirely. No disclosure is required (still recommended) and no per-country blocking is needed. One Robux-bought key turns the whole chest system into a regulated paid random item system, with country and age restrictions and trading limits. Note that a "pity system" bought with Robux is itself listed as a covered probability modifier.

- **F5.11 EU, proposal of 10 November 2026 (Digital Fairness Act):**
  - **Paid loot boxes.** Paid-for variable reward systems (loot boxes, wheels of fortune, card packs), bought wholly or partly with real money or paid virtual currency, would require clear disclosure of probabilities and tools to switch them off. They **could not be offered at all to minors** (under 18) where a product is directed at minors or "known with reasonable certainty" to be used by them.
  - **Pay-to-win.** Pay-to-win and pay-to-progress mechanics would face the same restriction.
  - **Virtual currencies.** Their real-money value would have to be shown prominently. They would be "disabled by default" for minors, unlocked only with parental approval.
  - **Dark patterns.** False scarcity claims would always be prohibited, and adults could switch off addictive features.

  This is a proposal, not law; it goes to the Parliament and Council. Trade press disagrees on details: an earlier leak suggested loot boxes would only be off by default. — [Gaming.net, 11 Nov 2026](https://www.gaming.net/european-commission-proposes-loot-box-and-virtual-currency-rules/); [Inven Global](https://www.invenglobal.com/articles/28479/european-commission-proposes-ban-on-paid-loot-boxes-and-pay-to-win-for-minors); [Pocket Gamer.biz on the leak](https://www.pocketgamer.biz/leaked-eu-proposal-targets-loot-boxes-and-addictive-game-design)
  - Method: legislative proposal, read through press summaries. Confidence: medium-high on the direction; medium on details and article numbers.
  - Game implication: with about 74% of age-checked Roblox users under 18, a Roblox game would almost certainly meet the "minors test". Any paid randomness would likely be unlawful for EU minors if this passes. Design for that world now.

- **F5.12 Brazil (Law 15.211/2025, "Digital ECA"):** signed 17 September 2025, in force March 2026. It prohibits loot boxes in games aimed at or likely accessed by children and adolescents, defining them functionally as paid, random rewards whose contents are unknown in advance. It is enforced by the national data protection authority (ANPD), with fines (reported up to R$50m) or suspension. Commentators disagree on whether adult-rated games may still sell loot boxes. — [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/alerts/2025/09/brazil-digital-eca-sets-new-protections); [IAPP analysis](https://iapp.org/news/a/brazil-s-digital-eca-rethinking-monetization-and-design-in-games); [PC Gamer](https://www.pcgamer.com/gaming-industry/brazils-president-has-signed-a-ban-on-selling-loot-boxes-to-minors-as-part-of-a-larger-online-child-safety-law)
  - Method: statute, read through law-firm summaries; I did not read the official gazette text. Confidence: high on the ban; medium on edge cases.

- **F5.13 Japan "kompu gacha" (complete gacha):** in May 2012 the Consumer Affairs Agency declared illegal, under the Act against Unjustifiable Premiums and Misleading Representations, mechanics where players collect a set of random paid items to unlock a rarer reward. The ban took effect around July 2012; sources differ on the formal dates. Concerns included gambling-likeness and exposure of minors. — [Bloomberg, 18 May 2012](https://www.bloomberg.com/news/articles/2012-05-18/japan-consumer-agency-says-complete-gacha-game-feature-illegal); [Game Developer, "Why kompu gacha was banned"](https://gamedeveloper.com/business/why-quot-kompu-gacha-quot-was-banned)
  - Method: regulator ruling. Confidence: high.
  - Game implication: "collect all 6 Kraken pieces to unlock the Kraken Blade" is excellent **if** the pieces come from play. If any piece is only obtainable from paid random chests, it is the textbook banned mechanic.

- **F5.14 US (FTC v. Cognosphere / HoYoverse, Genshin Impact), January 2025:** a $20 million settlement over alleged COPPA violations and deception about loot-box odds and prices. Alleged unfair practices included selling bundled, multi-tiered virtual currency and loot boxes to children and teens. The order bars selling loot boxes to **under-16s without parental consent** and requires disclosure of odds and virtual-currency exchange rates. Press summaries say it also requires letting players buy loot-box items directly with real money. The company did not admit wrongdoing. — [FTC business guidance blog, Jan 2025](https://ftc.gov/business-guidance/blog/2025/01/level-tips-businesses-ftcs-settlement-genshin-impact-developer-hoyoverse); [PC Gamer](https://www.pcgamer.com/games/rpg/ftc-says-genshin-impact-deceived-children-and-orders-its-publisher-to-pay-a-usd20-million-fine-and-stop-selling-loot-boxes-to-kids)
  - Method: enforcement settlement. Confidence: high on the main terms; medium on the direct-purchase detail.
  - Game implication: in the US, multi-layer currencies plus loot boxes aimed at kids have already drawn enforcement under general deception and unfairness law, without any loot-box statute.

- **F5.15 Australia:** since **22 September 2024**, games with paid loot boxes get a minimum **M** rating (advisory, recommended 15+), and games with simulated gambling are legally restricted to **R18+**. Loot boxes with no real-money link are not caught by the M rule. — [Australian Classification, new classifications for gambling content](https://www.classification.gov.au/about-us/media-and-news/news/new-classifications-for-gambling-content-video-games); [Fact sheet PDF](https://classification.gov.au/sites/default/files/documents/factsheet-new-mandatory-classifications-for-gambling-like-content-in-video-games.pdf)
  - Method: classification rules. Confidence: high.
  - Game implication: avoid casino-like mini-games (slot machines, roulette for currency) even without real money, because simulated gambling is R18+ in Australia. A "spin the wheel" made to look like a slot machine is risky.

#### 5c. Design guidance for children

- **F5.16 UNICEF RITEC (with the LEGO Group and LEGO Foundation):** the RITEC-8 framework names eight dimensions of children's well-being that digital games can support: autonomy, competence, emotions, relationships, creativity, identities, safety and security, and diversity, equity and inclusion. It is based on research with 787 children, mainly aged 8-12, in 18 countries. Safety and security is mandatory, and games should avoid harming any dimension. The RITEC Design Toolbox, co-created with game studios and launched on **19 November 2024**, gives designers feature cards and principles. — [UNICEF RITEC project](https://www.unicef.org/innocenti/projects/responsible-innovation-technology-children); [RITEC Design Toolbox](https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox); [UNICEF press release](https://www.unicef.org/innocenti/press-releases/unicef-unveils-design-toolkit-digital-creators)
  - Date: 2022 framework; 2024 toolbox. Method: mixed-method research with children plus a co-design process. Confidence: medium-high (high-quality guidance, not experimental proof).
  - Game implication: the reveal loop can be checked against RITEC-8. Competence and autonomy: earned tiers and choice. Emotions: the joy of the reveal, and no shame for a "bad" chest. Relationships: crew sharing. Creativity and identity: customising pirate looks. Safety: no paid randomness, no stranger trading pressure.

- **F5.17 UK ICO Children's Code, games guidance (16 Feb 2023):** asks game makers to identify under-18s, switch off behavioural profiling for marketing by default, add checkpoints and age-appropriate prompts encouraging breaks, avoid nudges that lead children to poor privacy decisions, and **assess and document the risks of time-limited or "one time only" offers on items targeted at children**. The Code is binding; the tips are best-practice guidance, and they are under review after the Data (Use and Access) Act 2025. — [ICO, top tips for games designers](https://ico.org.uk/for-organisations/childrens-code-hub/top-tips-for-games-designers-how-to-comply-with-the-children-s-code); [ICO news release](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/02/new-guidance-to-industry-issued-for-game-developers-on-protecting-children)
  - Method: regulator guidance. Confidence: high.
  - Game implication: a gentle break prompt after long sessions (for example after the 3rd boss chest, "The crew rests. Great haul today!") meets the guidance and can be framed in-world.

- **F5.18 5Rights Foundation, "Disrupted Childhood" (2018, updated 2023):** an advocacy report arguing that persuasive design (autoplay, infinite feeds, attention-grabbing notifications, social rewards) harms children's development. It links persuasive design to sleep loss, low self-esteem and strained relationships, and calls for age-appropriate design standards. — [5Rights, Disrupted Childhood 2023 (PDF)](https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf)
  - Method: advocacy review. Confidence: low-medium as evidence, high as a statement of where child-rights advocates draw the line.

- **F5.19 Academic responsible-design blueprint:** King & Delfabbro (2019) proposed social-responsibility measures for game monetisation, borrowed from gambling harm-minimisation and covering game design, purchase-system features and transparency. Xiao & Henderson (2019) corrected one example in it and suggested regulatory nudges, such as grants and tax relief, to encourage adoption. — [King & Delfabbro 2019, International Journal of Mental Health and Addiction](https://link.springer.com/article/10.1007/s11469-019-00164-4); [Xiao & Henderson commentary (City Research Online)](https://openaccess.city.ac.uk/id/eprint/24865)
  - Method: conceptual papers. Confidence: medium. I did not read the full list of measures.

### Inferences
- **Every major regime now separates *paid* random rewards from *earned* ones.** Roblox exempts earned randomness from disclosure. Australia's M rule needs a real-money link. PEGI, Brazil and the EU proposal all target *paid* random items. The legal and ethical safe harbour for a kids' game is: random chests are earned through play, and anything sold is sold directly with known contents.
- The child-specific risk evidence (F5.3: strongest association in 16-18 year olds) plus regulation (F5.6-F5.15) means paid randomness in a Roblox game for 9-17 year olds is, as of late 2026, an ethical liability, a legal risk in growing parts of the world, and an engineering burden (per-user PolicyService gating, trading gates, odds UIs, questionnaire declarations).
- Roblox restricts by country and age using the signup birthday for UK users and age checks in Brazil. The EU proposal would extend restrictions across a much larger market. Building the game so that it does not need these gates is more robust than gating.

### Gaps
- I could not open the Roblox DevForum thread "Clarifying Requirements for Paid Random Items" (16 Oct 2026), so I cannot report what it changed. **Check it before shipping any monetisation.**
- The Roblox Brazil help page returned 403. Its content comes from a search snippet.
- I did not confirm, from Roblox's own pages, whether `ArePaidRandomItemsRestricted` now returns true in other countries (for example Belgium or the Netherlands). The API decides per user, and Roblox does not list countries publicly on the policy page.
- I did not read the official EU DFA text, PEGI's own announcement, or the Brazilian gazette text. Details come from law-firm and trade-press summaries.
- The UK Gambling Commission 2025 report does not give the share of 11-17s who paid real money for loot boxes.

---

## 6. Which reward mechanics are considered safe and positive for kids (earned rewards, pity/guarantees, transparency, no paid randomness)

### Takeaway
Across regulators, platform policy and research, the consistent "safe" pattern is:
- Random rewards are **earned through play**, not bought.
- Anything sold is **sold directly**, with known contents and visible real-money prices.
- **Odds are shown** even when not required.
- There are **guarantees** (pity timers), which players overwhelmingly accept.
- There is **no pressure design**: no fake scarcity, no punishing streaks, no offers inside reveals.
- **Parents are involved** for any spending.

Disclosure alone is weak protection, because few players change their behaviour after seeing odds. The real protection is structural.

### Cited Findings

- **F6.1 Claim:** Roblox's own approved alternatives for restricted users amount to a menu of safe designs: (1) an unpaid path to the random item; (2) outcomes in a predetermined, disclosed, non-random order; (3) specific outcomes sold directly at expected-value prices. Randomised rewards earned without Robux or paid currency need no disclosure. — [Roblox Creator Docs, Paid random items](https://create.roblox.com/docs/production/monetization/paid-random-items)
  - Date: current (2026). Method: platform policy. Confidence: high.
  - Establishes: what Roblox treats as acceptable for players who cannot access paid randomness.
  - Does not establish: that these are harm-free. It is a compliance baseline.
  - Game implication: for anything sold, prefer known-content offers ("Kraken Captain's Coat, 199 Robux, you get exactly this") or a "deterministic chest" whose contents are revealed with full cinematic flair but are known before purchase. The spectacle stays; the gamble goes.

- **F6.2 Claim (pity timers):** In a survey of Chinese loot-box purchasers, 86.9% judged pity-timers (rising odds or guarantees of rarer rewards) an appropriate feature. 84.6% had seen probability disclosures, but only 19.3% of those said they spent less as a result. The authors note that pity timers make disclosures more complex, since the odds change. — [Xiao, Fraser & Newall, "Opening Pandora's Loot Box", Journal of Gambling Studies 39:645-668 (2022/2023)](https://link.springer.com/article/10.1007/s10899-022-10148-0); [preprint via CORE](https://core.ac.uk/download/492641693.pdf)
  - Date: 2022 online, 2023 in print. Method: survey of adult purchasers in China.
  - Establishes: that players welcome guarantees, and that disclosure has limited effect on spending.
  - Does not establish: effects in children, or whether pity timers reduce harm. In paid contexts they can also act as sunk-cost hooks (F4.2).
  - Limitations: Chinese adult sample; self-report.
  - Confidence: medium.
  - Game implication: an *earned* pity system ("every 10th boss chest is guaranteed Epic or better", shown as a visible meter) gives fairness, goal-gradient pull and a hype build-up, with no money involved. If it were ever sold, Roblox counts it as a probability modifier requiring disclosure (F5.10).

- **F6.3 Claim:** Industry compliance with voluntary disclosure is patchy. A 2023 PLOS ONE audit found UK compliance with industry probability-disclosure self-regulation of only 64.0%, against 95.6% under China's legal requirement. Researchers argue reward structures are often too complex for disclosure alone to protect consumers. — [Xiao, Henderson & Newall 2023, PLOS ONE (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10530011); [Xiao & Newall, "Probability disclosures are not enough" (CityU record)](https://scholars.cityu.edu.hk/en/publications/probability-disclosures-are-not-enough-reducing-loot-box-reward-c/)
  - Date: 2022-2023. Method: compliance audit; conceptual argument.
  - Confidence: medium. The mapping of the PMC ID to this exact paper comes from search results and was not opened.
  - Game implication: show odds clearly even for free chests (a "Chest Odds" page in the captain's log). It builds trust, costs little, and makes the design future-proof.

- **F6.4 Claim:** The UK government's stated aim is that "no child should be able to access loot boxes without parental permission". The FTC order bars loot-box sales to under-16s without parental consent. The EU proposal would disable paid virtual currencies for minors unless a parent approves. — [GOV.UK, 4 Dec 2026](https://www.gov.uk/guidance/loot-boxes-independent-research-into-industry-led-principles); [FTC blog, Jan 2025](https://ftc.gov/business-guidance/blog/2025/01/level-tips-businesses-ftcs-settlement-genshin-impact-developer-hoyoverse); [Gaming.net on the DFA](https://www.gaming.net/european-commission-proposes-loot-box-and-virtual-currency-rules/)
  - Method: regulator positions. Confidence: high (UK, FTC); medium-high (EU proposal).
  - Game implication: parental involvement in any spending is becoming the norm. Roblox's own parental controls and spending limits handle much of this at platform level; the game should not add pressure that works around them.

- **F6.5 Claim:** Children's well-being in games is best supported by designing for autonomy, competence, emotions, relationships, creativity, identity, safety and inclusion, not by maximising engagement. — [UNICEF RITEC](https://www.unicef.org/innocenti/projects/responsible-innovation-technology-children); see also F1.1-F1.3.
  - Method: framework built from child research. Confidence: medium-high.

- **F6.6 Claim:** Players see daily and engagement rewards as positive when they motivate, and negative when they produce FOMO or obligation (F4.5). Streaks motivate while intact, discourage when broken, and the harm is reduced when a streak can be repaired (F4.4). — sources as above.
  - Game implication: positive-only daily bonuses, banked rewards, streak repair, returning events.

### Inferences
**A "safe and still thrilling" pattern for our pirate game.** This is a synthesis; each line ties to the findings above.
1. **All random chests are earned** through fights, bosses, voyages and crew events (F5.10 exemption, F6.1). The cinematic reveal, rarity escalation, rarity arousal and motivating uncertainty all still work (F2.6, F2.7).
2. **Chest tier reflects skill** (fight grade, boss speed, no-hit), so each reveal is also competence feedback (F1.1, F1.2).
3. **Visible guarantees**: a pity meter toward the next Epic or Legendary, shown as progress (F2.2, F6.2). New players' meters and collection books start partly filled (F2.3).
4. **Collections and "x of y" sets** filled only by play. Never a paid random final piece, which is the kompu gacha pattern (F2.5, F5.13).
5. **Status from deeds**: first-kill serial numbers, boss trophies, provenance tags, server announcements for *earned* drops (F3.1, F3.4). Free starter looks are not "noob" markers (F3.2).
6. **Anything sold is sold directly**, with known contents and the real price clearly visible. No Robux to gems to keys chains. No paid rerolls, keys or luck boosts (F3.3, F5.10, F5.11, F5.14).
7. **No pressure design**: no fake scarcity, no offers inside reveals or after losses, no punishing streaks, returning events, optional break prompts (F4.3-F4.7, F5.17).
8. **Show odds anyway** for free chests, in a simple, kid-readable form (F6.3).
9. **Session endings at natural "next goal" points** with honest "what's next" messages, not timers that hold reveals hostage (F2.4).

These keep almost all of the dopamine levers (anticipation, uncertainty, rarity escalation, near goals, sets, status) and remove the parts regulators and child-safety bodies target (money plus randomness, hidden prices, fake scarcity, compulsion loops).

### Gaps
- I found **no controlled study showing that earned-only random rewards are harmless for children**. The safety case is inferred from the fact that the gambling-related concerns and laws centre on money. It remains possible that intense variable-reward loops affect children's play time or mood even without money. The evidence (F1.3) suggests motivation quality matters more than hours, but this has not been tested for loot loops.
- No research was found that measures how big, escalating reveal cinematics affect children specifically. F2.7 is adult lab data.
- I found no peer-reviewed evaluation of pity systems' effect on harm. Only player opinion (F6.2).
