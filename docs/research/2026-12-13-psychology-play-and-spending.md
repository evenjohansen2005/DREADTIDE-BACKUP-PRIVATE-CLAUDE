# Why people keep playing and why they pay: the science, the myths and the legal lines

Research date: 13 December 2026. Scope: a UI-only idle/incremental game on Roblox with rerolls (gacha), idle income, bosses, rebirth, daily rewards, a battle pass and a Robux shop, played mostly by children and teenagers.

## Summary

The honest picture is less magical than "dopamine hacks". Dopamine research says the brain reacts to rewards that are better than expected and to cues that predict them, and that "wanting" something is a different system from enjoying it. That supports a few design rules (keep some surprise, make the moment before the reveal count, do not let every reward be fully predictable), but it does not support the idea that each reward is a "hit" you can stack. Most named persuasion tricks (decoys, charm prices, anchors, endowed progress) have small, patchy or contested evidence, and almost none of it comes from games or from children. The strongest evidence in the whole field is the inconvenient part: paid random rewards are linked to problem gambling (about r = 0.26 across studies, stronger in teenagers), a small group of heavy spenders provides most of the revenue and they are not richer than others, and children regret spending, do not understand virtual currency and often spend without their parents knowing. Regulators have moved fast in 2025 and 2026: the FTC, the EU, the UK, the Netherlands, Brazil, Australia and the European age-rating body PEGI now all target paid random items, timers, obscured prices and "buy now" prompts aimed at children. For this game the practical conclusion is that rerolls should be earned by playing and not sold (directly or through a bought currency), that money should buy fixed, clearly priced things, and that the first minutes of play matter far more for revenue than any pricing trick, because the median Roblox game loses about nine in ten players before the next day.

### How to read this document

Each claim is tagged:

- **Solid**: replicated, meta-analysed, or a primary legal or regulator document.
- **Thin**: one or a few studies, small samples, vendor data, or evidence from a different setting (shops, adults, slot machines).
- **Folklore**: widely repeated in the industry, no real evidence found.
- **Not found**: I looked and could not find evidence.

Limits of this research: the web-search budget ran out before I finished. Sources marked *(from background knowledge, not re-checked in this session)* are well-known references that I could not re-open today. Several regulatory facts from late 2026 come from law-firm summaries and news coverage of the primary documents, and are marked as such. Nothing here is legal advice.

---

## 1. Dopamine, correctly

**Dopamine neurons signal the difference between the reward you got and the reward you expected. A fully predicted reward produces roughly no signal. A better-than-expected one produces a burst. A worse-than-expected one produces a dip.** Solid.
Source: Schultz, "Dopamine reward prediction error coding", Dialogues in Clinical Neuroscience, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767

**With learning, the signal moves from the reward itself to the earliest cue that predicts it.** The sound, the glow and the button that announce a reward end up carrying more of the response than the reward. Solid (animal recordings, supported by human imaging).
Source: Schultz 2016, as above; Schultz, "Dopamine reward prediction-error signalling: a two-component response", Nature Reviews Neuroscience, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC5549862

**Uncertainty itself keeps the system active while waiting.** In monkeys, dopamine neurons showed a sustained rise between cue and outcome that was largest when the chance of reward was 50 percent. Thin for direct use in games (small monkey study; the interpretation is debated), but consistent with behaviour research below.
Source: Fiorillo, Tobler and Schultz, "Discrete coding of reward probability and uncertainty by dopamine neurons", Science, 2003. https://pubmed.ncbi.nlm.nih.gov/12649484/

**"Wanting" and "liking" are different systems. Dopamine drives wanting (the pull toward something, especially when a cue appears). It does not produce the pleasure.** Rats with almost no dopamine still showed normal pleasure reactions to sugar, and boosting dopamine made them work harder for food without enjoying it more. Solid.
Source: Berridge and Robinson, "Liking, wanting, and the incentive-sensitization theory of addiction", American Psychologist, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC5171207

**What is oversimplified or wrong in popular talk**

- "Every reward gives a dopamine hit." Wrong as stated. Predicted rewards give little or no signal; that is the core of the theory. Solid (Schultz 2016).
- "Dopamine is the pleasure chemical." Wrong. It is closer to motivation and learning. Solid (Berridge and Robinson 2016).
- "Games flood the brain with dopamine like drugs." The usual source is one PET study of eight men playing a tank game for money. The authors themselves later listed head movement and blood-flow changes as confounds, and the method cannot separate novelty, learning and reward. Thin.
  Source: Koepp et al., "Evidence for striatal dopamine release during a video game", Nature, 1998. https://pubmed.ncbi.nlm.nih.gov/9607763/ ; later methodological review by the same group: https://pmc.ncbi.nlm.nih.gov/articles/PMC3797507
- "Dopamine detox", "dopamine fasting", "low dopamine". Neuroscientists call these meaningless as chemistry. Source is expert journalism, weaker than a review article: The Scientist, "Debunking the Dopamine Detox Trend". https://www.the-scientist.com/debunking-the-dopamine-detox-trend-72036
- Even inside neuroscience the textbook account is contested. Some researchers argue dopamine carries motivation and learning signals at the same time, or signals causal associations in place of prediction errors. So fine-grained claims ("X milliseconds of anticipation maximises dopamine") go far beyond what anyone knows.
  Sources: Berke, "What does dopamine mean?", Nature Neuroscience, 2018. https://www.nature.com/articles/s41593-018-0152-y ; Jeong et al., "Mesolimbic dopamine release conveys causal associations", Science, 2022. https://pmc.ncbi.nlm.nih.gov/articles/PMC9271543

**Behavioural evidence that uncertainty motivates.** People invested more effort for an uncertain reward than for a certain reward of equal or higher value, but only while they were focused on the process. Later work by the same group says the uncertainty must be resolved straight away, after the effort. Thin to moderate (four studies with real rewards, adults, not games).
Source: Shen, Fishbach and Hsee, "The Motivating-Uncertainty Effect", Journal of Consumer Research, 2015. https://ideas.repec.org/a/oup/jconrs/doi10.1086-679418.html

**What this means for timing and presentation in the game** (my inferences from the above, not tested findings)

1. A fixed, identical reward every time fades fast. Idle income is perfectly predictable, so it will feel flat on its own. Excitement has to come from things the player could not fully predict: a boss drop, a lucky reroll, a bonus that is bigger than usual.
2. The moment between pressing the button and seeing the result is where the tension is. A short build-up before a reroll reveal is justified. The best length is **not found**; test it. Let impatient players skip it.
3. Cues matter. A distinct sound and colour for each rarity will, with repetition, carry the excitement by themselves. This is also why cue-heavy purchase prompts aimed at children are the thing regulators object to.
4. Occasional "better than expected" events (a surprise double payout, an unannounced gift) are more effective than a larger but announced reward.
5. Wanting without liking is a real failure mode. A player can feel pulled back every day and still not enjoy it. That produces regret, complaints from parents and quiet churn. Track whether players say they enjoy the game, not only whether they return.

---

## 2. Reinforcement schedules, near-misses and gacha

**Variable-ratio rewards (a win after an unpredictable number of actions) produce high, steady response rates and behaviour that is slow to stop when rewards end.** Solid in animal and human lab work.
Source: Ferster and Skinner, "Schedules of Reinforcement", 1957 *(from background knowledge, not re-checked in this session)*.

**In games specifically, the best recent evidence points to curiosity about an uncertain outcome.** A pre-registered experiment with 1,699 players found that "uncertain success" was the strongest predictor of enjoyment and the only predictor of how long people played. Feedback that depended on succeeding helped. Simply making the feedback louder reduced motivation in that study. Thin to moderate (one large study, one simple game).
Source: Kao, Ballou, Gerling, Breitsohl and Deterding, "How does Juicy Game Feedback Motivate? Testing Curiosity, Competence, and Effectance", CHI 2024. https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d

**Near-misses: contested.** A brain-imaging study found that near-misses on a slot task activated the same regions as wins and raised the wish to keep playing when the player had made the choice personally. But a 2020 review with new experiments found no reliable evidence that near-misses make people gamble longer, and called the earlier literature inconsistent.
Sources: Clark et al., Neuron, 2009. https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737 ; Pisklak, Yong and Spetch, "The Near-Miss Effect in Slot Machines: A Review and Experimental Analysis Over Half a Century Later", Journal of Gambling Studies, 2020. https://pmc.ncbi.nlm.nih.gov/articles/PMC7214505/
Practical note: a 2026 report on Roblox lists "near-miss visuals" among deceptive designs (section 7). The trick has weak evidence and a clear reputational cost.

**"Losses disguised as wins": solid on slot machines, not tested in games.** When a slot machine pays back less than the bet but celebrates anyway, players' bodies react as if they had won (40 novices, skin conductance). A gacha pull that always gives "something" with fanfare has the same structure. Evidence for the effect in video games or with children: **not found**.
Source: Dixon, Harrigan, Sandhu, Collins and Fugelsang, "Losses disguised as wins in modern multi-line video slot machines", Addiction, 2010. https://uwaterloo.ca/reasoning-decision-making-lab/sites/default/files/uploads/files/DixFugetal_10c.pdf

### Loot boxes and gacha: what the research says

**Spending on paid loot boxes is linked to problem gambling. This is one of the most replicated findings in games research.** Solid as a correlation.
- 7,422 adult gamers: the more spent on loot boxes, the more severe the problem gambling. Zendle and Cairns, PLoS ONE, 2018. https://eprints.whiterose.ac.uk/id/eprint/139116/
- 1,155 teenagers aged 16 to 18: the link was more than twice as strong as in adults. The authors wrote that loot boxes either cause problem gambling in older adolescents, or let companies profit from adolescents with gambling problems, or both. Zendle, Meyer and Over, Royal Society Open Science, 2019. https://pmc.ncbi.nlm.nih.gov/articles/PMC6599795
- Two meta-analyses: r = 0.26 (15 studies) and r = 0.27 (13 studies). Garea, Drummond, Sauer, Hall and Williams, International Gambling Studies, 2021. https://figshare.utas.edu.au/articles/journal_contribution/Meta-analysis_of_the_relationship_between_problem_gambling_excessive_gaming_and_loot_box_spending/22996898 ; Spicer et al., New Media & Society, 2021. https://www.open-access.bcu.ac.uk/14466

**Whether loot boxes cause gambling problems is not settled.** Thin and mixed.
- Young adults who did not gamble: loot box spending (but not ordinary purchases) predicted starting to gamble six months later. Brooks and Clark, Computers in Human Behavior, 2023. https://cgr.psych.ubc.ca/?p=1721
- A replication was only partly successful (seven people started gambling; the standard test was not significant, a Bayesian test gave moderate support). Palmer, Brooks and Clark, BMC Psychology, 2025. https://pmc.ncbi.nlm.nih.gov/articles/PMC12044733/
- A British study of 2,080 people aged 16 to 26 found no overall link between buying loot boxes and gambling problems a year later. Wardle and Tipping, Addiction, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC7614752
- A Belgian study of 10 to 17 year olds reported that those who bought loot boxes were more likely to gamble a year later, and not the other way round (press release only, not read in full). https://www.eurekalert.org/news-releases/1106305

**The heavy spenders are not the wealthy ones.** In pooled survey data from 7,767 loot box buyers, the top 5 percent (over 100 US dollars a month) gave about half of the revenue. Spending tracked problem gambling (rho = 0.34) and had no relation to income (rho = 0.02). Thin to solid (self-report surveys, not sales records).
Source: Close, Spicer, Nicklin, Uther, Lloyd and Lloyd, "Secondary analysis of loot box data: Are high-spending 'whales' wealthy gamers or problem gamblers?", Addictive Behaviors, 2021. https://pearl.plymouth.ac.uk/handle/10026.1/17377

**When one game removed loot boxes, players with gambling problems spent less.** Thin (112 players, before and after).
Source: Zendle, "Problem gamblers spend less money when loot boxes are removed from a game", PeerJ, 2019. https://peerj.com/articles/7700

**Children.**
- UK government-commissioned research published on 4 December 2026 (survey work early 2025): 45.2 percent of 2,493 children aged 11 to 17 in a school sample had spent money on loot boxes, random rewards or premium currency in the past year. Of those, 65.7 percent said their parents were not always aware, and 21.2 percent reported spending more than 20 pounds a week. 9.5 percent of parents believed their money had been spent on loot boxes without consent. The school sample is not nationally representative. Solid as a description, with that caveat.
  Source: PUBLIC, Zendle and Petrovskaya for DCMS, "Understanding player experiences of loot box protections", 2026. https://www.gov.uk/government/publications/understanding-player-experiences-of-loot-box-protections/understanding-player-experiences-of-loot-box-protections-report
- The UK Gambling Commission's 2026 youth survey reportedly found 22 percent of 11 to 17 year olds had paid to open loot boxes with their own money (from news coverage, not checked at source).
- Interviews with 22 children aged 7 to 14, most of them Roblox players, each given 20 Australian dollars to spend: children and parents described random-reward mechanics as "scams", "cash grabs" and "literally just child gambling", and children could not work out what Robux cost in real money. Thin (small, qualitative) but directly about this platform and age group.
  Source: Hardwick and Carter, "'They're Scamming Me': How Children Experience and Conceptualise Harm in Game Monetization", University of Sydney, 2025. https://sydney.edu.au/news-opinion/news/2025/03/24/literally-just-child-gambling-study-urges-swift-regulation-of-roblox.html

**Showing the odds is required but does little by itself.** In a Chinese survey most loot box buyers had seen the odds, but only a small share said they spent less as a result. Companies also comply badly: 64 percent of top UK iPhone games disclosed odds under self-regulation, and only 6.7 percent did so prominently.
Sources: Xiao, Fraser and Newall, Journal of Gambling Studies, 2022. https://link.springer.com/article/10.1007/s10899-022-10148-0 ; Xiao, Henderson and Newall, PLOS ONE, 2023. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0286681

**Pity timers.** Players like them: 86.9 percent of loot box buyers in the Chinese survey above thought they were appropriate. Whether pity reduces harm or simply keeps people pulling toward the guarantee is **not found** as an experiment. One 2025 modelling paper argues pity lengthens the sequence of pulls and sustains spending (weak evidence). https://www.mdpi.com/2078-2489/16/10/890
Roblox's rule: if anything changes the odds (pity, luck boosts), the change must be explained in numbers before purchase and the displayed odds must update live. https://create.roblox.com/docs/production/monetization/paid-random-items

**Random rewards that are earned, not bought, are a different case.** The research link with problem gambling concerns paid loot boxes. Supercell removed all loot boxes from Brawl Stars in December 2022, saw retention fall to an all-time low, and reported that recovery began when it added random rewards earned by winning matches. Its own conclusion: "Random rewards are exciting for our players." Thin (one company's talk, many changes at once).
Source: MobileGamer.biz report of Supercell's GDC 2024 talk. https://mobilegamer.biz/supercell-explains-brawl-stars-big-comeback-from-an-all-time-low-to-8-8x-revenue/

---

## 3. Progress and motivation

**Goal-gradient effect: people speed up as they get close to a goal.** In a real café loyalty scheme, customers bought coffee more often the closer they were to the free one, and slowed down again after it. Solid for loyalty programmes; reasonable to carry over to progress bars.
Source: Kivetz, Urminsky and Zheng, "The Goal-Gradient Hypothesis Resurrected", Journal of Marketing Research, 2006. https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf

**Endowed progress: a head start makes people more likely to finish.** Car-wash customers given a 10-stamp card with 2 stamps already filled redeemed more often than customers with an empty 8-stamp card (reported as 34 percent against 19 percent; figures from secondary summaries). Thin to moderate: one famous field study plus the related "illusionary progress" result in Kivetz 2006. An independent replication: **not found**.
Source: Nunes and Drèze, "The Endowed Progress Effect", Journal of Consumer Research, 2006. https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html

**Zeigarnik effect ("unfinished tasks stick in memory"): mostly a myth.** A 2025 meta-analysis found no general memory advantage for interrupted tasks. What does hold up is the tendency to go back and finish an interrupted task when given the chance (the Ovsiankina effect).
Source: Ghibellini and Meier, "Interruption, recall and resumption: a meta-analysis of the Zeigarnik and Ovsiankina effects", Humanities and Social Sciences Communications, 2025. https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html
For design: ending a session with something visibly almost done is defensible. Claims that it "haunts" the player are not.

**Flow (Csikszentmihalyi, 1990).** A meta-analysis of 28 studies found a moderate link between challenge-skill balance and flow, with clear goals and a sense of control as the other strong contributors. Solid but moderate. For an idle game, flow in the classic sense is a poor fit: research describes idle games as moving players "from playing to planning".
Sources: Fong, Zaleski and Leach, "The challenge-skill balance and antecedents of flow: a meta-analytic investigation", Journal of Positive Psychology, 2015. https://instituteofcoaching.org/resources/challenge%E2%80%93skill-balance-and-antecedents-flow-meta-analytic-investigation ; Alharthi, Alsaedi, Toups, Tanenbaum and Hammer, "Playing to Wait: A Taxonomy of Idle Games", CHI 2018. https://doi.org/10.1145/3173574.3174195

**Self-determination theory: autonomy, competence and relatedness predict enjoyment and wanting to play again.** Solid as a broad pattern across several studies.
Sources: Ryan, Rigby and Przybylski, "The Motivational Pull of Video Games", Motivation and Emotion, 2006. https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf ; Przybylski, Rigby and Ryan, "A Motivational Model of Video Game Engagement", Review of General Psychology, 2010. https://repository.essex.ac.uk/1605/
Caveat: reviews of 259 games papers found the theory is often applied superficially. Tyack and Mekler, CHI 2020 and ACM TOCHI 2024. https://arxiv.org/abs/2405.12639
For this game: autonomy means real choices (which crew member to build, when to rebirth), competence means the player can see that their decisions made the numbers better, relatedness means something to show friends. A linked warning: tangible rewards given for simply showing up can weaken interest in the activity itself (Deci, Koestner and Ryan, Psychological Bulletin, 1999, *from background knowledge, not re-checked in this session*; the finding has critics).

**Hedonic adaptation: people get used to any steady level of reward.** Solid in general psychology (Brickman and Campbell 1971; Frederick and Loewenstein 1999, *from background knowledge, not re-checked in this session*). It matches the prediction-error account in section 1. For incremental games it explains why "one million" stops feeling like anything, and why the genre relies on new mechanics and resets, not only on larger numbers. Direct studies of this in idle games: **not found**.

**Peak-end rule: weak in games.** People remember an experience by its best moment and its end, in classic lab studies. In a games experiment the effect showed up clearly for how hard players remembered the game being, but results for fun and for wanting to replay were mixed. Thin.
Source: Gutwin, Rooke, Cockburn, Mandryk and Lafreniere, "Peak-End Effects on Player Experience in Casual Games", CHI 2016. https://dx.doi.org/10.1145/2858036.2858419
Roblox's own advice to end onboarding on a "moment of joy" is cheap to follow anyway.

**Juice and game feel.** Experiments find that no feedback and extreme feedback are both worse than a middle level (Kao 2020, as reported in later papers), and that feedback tied to the player's success is what motivates (Kao et al. 2024, section 2). Thin to moderate for player experience. Whether juice measurably changes day-1 or day-7 retention in a live game: **not found**.

**Streaks.** Seven studies found that showing an intact streak raises later engagement, and that a broken streak lowers it, most when the player blames themselves and least when the streak can be repaired. Moderate.
Source: Silverman and Barasch, "On or Off Track: How (Broken) Streaks Affect Consumer Decisions", Journal of Consumer Research, 2023. https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions
For design: a streak that resets to zero is a churn risk and, since June 2026, a rating issue (section 7).

---

## 4. The first minute

**Most players are gone before day 2.** GameAnalytics data for August 2025 to July 2026, covering more than 500 Roblox games with over one million monthly users: median day-1 retention 10.3 percent, day-7 1.6 percent, day-30 0.5 percent. The top 1 percent of games reach 22.2 percent on day 1. Median session 9.8 minutes. Smaller games do worse. For comparison, the median mobile game keeps about 22 percent on day 1. Solid as industry telemetry (vendor data, large sample).
Source: GameAnalytics 2026 Roblox report, summarised at https://gamedevreports.substack.com/p/gameanalytics-key-roblox-and-roblox

**Roblox's official guidance.** Players "usually decide whether they like a game within minutes". Teach only the essentials, get to the fun quickly, keep early level thresholds low so progress is fast, give starter currency, use celebration effects at milestones, show short, medium and long-term goals, and end onboarding on a deliberate moment of joy. Measure the step-by-step funnel and day-1 retention and A/B test tutorial steps. Practitioner guidance from the platform, no numbers attached.
Source: Roblox Creator Docs, "Onboarding". https://create.roblox.com/docs/production/game-design/onboarding

**Tutorials help complex games and do little for simple ones.** In an experiment with more than 45,000 players across three games, tutorials raised play time by up to 29 percent in the most complex game and had no significant effect in the two simpler ones. The authors concluded that tutorials may not be worth it when mechanics can be discovered by trying. Solid (large randomised study, web games, 2012).
Source: Andersen et al., "The Impact of Tutorials on Games of Varying Complexity", CHI 2012. https://grail.cs.washington.edu/projects/game-abtesting/chi2012/
For a UI-only idle game: the first tap should do something rewarding. Explain rerolls, rebirth and the battle pass later, at the moment each becomes relevant.

**Cognitive load.** Working memory is small; every extra thing on screen during the first minute competes for it. This is standard cognitive science applied by practitioners. Hodent, "The Gamer's Brain" (book, 2017) and GDC talk 2016 on onboarding. Practitioner source grounded in research.

**The first session sets expectations and word of mouth.** Qualitative study based on six experienced industry professionals. Thin.
Source: Cheung, Zimmermann and Nagappan, "The First Hour Experience", CHI PLAY 2014. https://www.microsoft.com/en-us/research/?p=167075

**Children and teenagers.**
- About a third of age-checked Roblox users are under 13 and another 38 percent are 13 to 17 (Roblox, February 2026). https://about.roblox.com/newsroom/2026/02/moving-beyond-self-reported-age
- Usability testing with children: young children have less working memory, miss subtle feedback, struggle to connect an abstract number to a goal (seven-year-olds in one test), get more frustrated by errors, and understand a goal faster when an animation shows the end state than when text explains it. Teenagers read less carefully than adults and are less patient. Thin (small qualitative tests), but from a respected practitioner group.
  Source: Liu, "Designing for Kids: Cognitive Considerations", Nielsen Norman Group, 2018. https://www.nngroup.com/articles/kids-cognition/
- Consequence for a numbers game: a child may not grasp what "x1.5 multiplier" or "0.1 percent" means. Show effects visually (the bar fills faster, the ship gets bigger) and keep text short.

**"The first reward must come within N seconds."** Folklore. A specific evidence-based number: **not found**. The direction (sooner is better, an early win is good) is supported by the sources above; the exact figure has to come from the game's own funnel data.

---

## 5. Spending psychology, technique by technique

General warning: almost all of this evidence comes from adults in shops or labs. Tests on children in games are close to nonexistent, and several classic effects have shrunk or failed when re-tested.

**Anchoring (a high first number makes later numbers seem small).** Robust for number estimates (Many Labs replication, Klein et al., 2014). For what people will pay, results are inconsistent, including a failed direct replication of the best-known study. Thin for pricing.
Source for the replication picture: Judgment and Decision Making, 2019. https://dlab.sauder.ubc.ca/sjdm/journal/19/190426/jdm190426.html
Backfire and law: invented "was" prices and inflated "worth" labels are treated as misleading pricing. The 2026 Sydney report on Roblox singles them out.

**Decoy pricing (a deliberately bad middle option).** The original 1982 effect has replication trouble: two 2014 papers found it largely disappears with realistic products and survives mainly when options are compared on plain numbers. Thin.
Sources: Frederick, Lee and Baskin, "The Limits of Attraction", Journal of Marketing Research, 2014. https://marketing.wharton.upenn.edu/wp-content/uploads/2016/10/The-Limits-of-Attraction.pdf ; Yang and Lynn, same journal, 2014. https://ecommons.cornell.edu/entities/publication/0c5b506a-f8d3-4a4c-8825-b2c715e9f956
Currency packs are plain numbers, so a decoy might work there, but evidence in games: **not found**.

**Charm prices (99 instead of 100).** A meta-analysis of 69 studies found a small positive effect (g = 0.13, with the lower bound almost at zero). A pre-registered 2022 experiment found no effect. Small at best. On Roblox the price is in Robux, where the effect is untested.
Sources: Troll, Frankenbach, Friese and Loschelder, Journal of Consumer Psychology, 2023. https://universaar.uni-saarland.de/bitstream/20.500.11880/37531/2/J%20Consum%20Psychol%20-%202023%20-%20Troll%20-%20A%20meta%e2%80%90analysis%20on%20the%20effects%20of%20just%e2%80%90below%20versus%20round%20prices.pdf ; PLOS ONE 2022 non-replication. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9387778/

**Bundles and starter packs.** Players who pay say "a good deal" is one reason, and that motive goes with higher spending (Hamari et al. 2017, below). Controlled evidence that a starter pack creates new payers who would not otherwise pay: **not found**. Industry practice, plausible, unproven.

**Virtual currency hides the real cost.** In a paid experiment with 753 UK adults, pricing loot-box-like gambles in tokens (1 token = 1 pound) raised what people would pay by about 4 percent compared with pounds. Odd exchange rates added nothing further. So the effect is real but small in adults in a lab. With children the problem is larger and different: they cannot do the conversion at all (Sydney 2025; Ofcom-commissioned research 2025, in which 42 percent of children said it was unclear what they were buying in games).
Sources: Toccafondi, Di Paolo and Di Guida, "Virtual currencies in online gaming increase the willingness to pay for loot boxes", Experimental Economics, published online 2026. https://www.cambridge.org/core/product/BA5773D9B866AF75DF978A1410E37B1F/core-reader ; Ofcom research summarised by 5Rights, 2025. https://5rightsfoundation.com/new-research-reveals-how-children-face-financial-harm-online/
Law: this is the practice regulators have targeted most directly (section 7). Robux is already one layer. A second bought currency inside the game (gems bought with Robux, spent on rerolls) is the "multi-tier currency" pattern named in the FTC's Genshin Impact case.

**Limited-time offers and scarcity.** A meta-analysis of 131 studies found scarcity messages raise purchase intentions on average, with the size depending on type. A second meta-analysis found that time and quantity limits in particular were not reliably effective. Moderate that it can work, in adults.
Sources: Barton, Zlatevska and Oppewal, Journal of Retailing, 2022. https://research.monash.edu/en/publications/scarcity-tactics-in-marketing-a-meta-analysis-of-product-scarcity/ ; Ladeira et al., Psychology & Marketing, 2023. https://radar.brookes.ac.uk/radar/items/609e47cf-0367-4af7-82ac-9ab7154e2a2c/1
Backfire and law: this is where the Dutch regulator fined Epic Games 562,500 euros in 2024 for shop timers that exploited children's fear of missing out. Under PEGI's 2026 rules, time-limited or quantity-limited offers alone push a game to at least PEGI 12. Children name limited-time offers as a cause of spending they regret (Ofcom research 2025).

**Loss aversion and streak-loss offers.** Loss aversion is real on average (a 2024 meta-analysis of 607 estimates puts losses at about twice the weight of gains), though some researchers dispute how general it is. Streak research shows broken streaks demotivate and that people will pay (in that study, by watching an ad) to repair one.
Sources: Brown, Imai, Vieider and Camerer, "Meta-analysis of Empirical Estimates of Loss Aversion", Journal of Economic Literature, 2024. https://www.aeaweb.org/doi/10.1257/jel.20221698 ; Silverman and Barasch 2023 (section 3).
Evidence that selling streak repair raises long-term revenue: **not found**. Risk: charging a child to avoid losing progress is the pattern PEGI now rates 12+ ("penalties for not returning") and the EU proposal would require a switch-off for.

**Sunk cost ("I've put so much in already").** A real bias in lab studies (Arkes and Blumer 1985; meta-analysis by Roth, Robbert and Straus 2015, *both from background knowledge, not re-checked in this session*). Direct tests in games: **not found**. Players do describe it in interviews about gacha. It works by itself in any progression game; designing to exploit it (for example pity counters that expire) invites the "predatory" label.

**Endowment effect (people value what they already hold).** Established in adults and reported in children (Kahneman, Knetsch and Thaler 1990; Harbaugh, Krause and Vesterlund 2001, *from background knowledge, not re-checked in this session*). "Try it, then lose it unless you pay" designs in games: evidence **not found**. With children this reads as taking something away from them.

**Social proof and status.** Among 519 paying players, three motives went with higher spending: removing obstacles to play, social interaction, and getting a good deal. Cosmetic buying is tied to status and belonging in later work. Moderate (surveys). The Ofcom research lists peer pressure and appearance as ways children are pushed to spend.
Source: Hamari, Alha, Järvelä, Kivikangas, Koivisto and Paavilainen, "Why do players buy in-game content?", Computers in Human Behavior, 2017. https://trepo.tuni.fi/bitstream/10024/118211/2/why_do_players_buy_in_game_content_2017.pdf

**Reciprocity (give first, ask later).** The classic lab finding exists (Regan 1971). Evidence that free gifts in a game make players spend more out of gratitude: **not found**. A simpler explanation fits the data just as well: generous early progress keeps players, and only players who stay can ever pay.

**"Once a payer, more likely to pay again."** The numbers are real but mostly describe who pays, not what the first purchase does to them. Unity (2024): about 1.8 percent of mobile players pay; 28.8 percent of first-time payers pay again, mostly within 30 days. SOOMLA (2016): people who pay in one game are about six times more likely to pay in another. Both are vendor reports. Thin, and correlational. Causal evidence that a cheap first purchase turns a non-payer into a repeat payer: **not found**.
Sources: https://www.pocketgamer.biz/less-than-2-of-mobile-gamers-make-an-in-app-purchase ; https://gamesbeat.com/players-who-buy-once-are-six-times-more-likely-to-buy-again-in-mobile-games/

**Does it backfire? Yes, measurably.**
- 1,104 players described 35 monetisation techniques across eight areas that they experienced as unfair, misleading or aggressive, including in-game currency, pay-to-win and game dynamics built to drive spending. Petrovskaya and Zendle, Journal of Business Ethics, 2021. https://link.springer.com/article/10.1007/s10551-021-04970-6
- 32 percent of UK children in the Ofcom research regretted money spent in games and 41 percent had spent more than they meant to (93 children, 62 parents; small sample).
- Among UK parents whose child made an unauthorised purchase, 18.4 percent got a refund and 47.5 percent never tried (DCMS 2026).
- A direct measurement of how much each technique raises churn or refunds: **not found**.

---

## 6. Who pays

**Very few players pay, and a tiny group pays most of it.** Solid as an industry pattern, from vendor data.
- Mobile: about 2 percent of players pay in a month, and roughly 0.15 to 0.2 percent of all players produce about half of in-app revenue. Swrve reports, 2014 to 2016. https://www.cnbc.com/2014/02/27/a-long-tail-of-whales-half-of-mobile-games-money-comes-from-015-percent-of-players.html
- Roblox: 3.80 percent of players spent anything in a year. Median game revenue per paying user was 0.70 US dollars; the top 1 percent of games reached 55 dollars. GameAnalytics 2026 (link in section 4).

**What is known about heavy spenders.** Where it has been measured (loot boxes), they are not higher earners; their spending tracks problem-gambling scores (Close et al. 2021, section 2). Adults also buy for children: "indulging the children" was one of six purchase motives in Hamari et al. 2017.

**Children and teenagers.**
- European children who make in-game purchases spend on average 39 euros a month (Ipsos for the industry body Video Games Europe, 2023, as cited by the consumer group BEUC in 2024). https://www.beuc.eu/press-releases/consumer-groups-denounce-video-games-manipulative-spending-tactics
- UK children who spent on loot boxes or premium currency: 77.9 percent used their own money, 70 percent had a parent pay, 52.5 percent had asked for a parent's card. Two thirds said parents were not always aware (DCMS 2026).
- Parental controls are well known but little used: 83.8 percent of UK parents knew about purchase approval, yet only 21.8 percent of those who knew about spending limits used them (DCMS 2026). Roblox offers spending notifications and monthly limits, and from 2026 age-based "Kids" and "Select" accounts. https://about.roblox.com/newsroom/2026/04/introducing-roblox-kids-and-select-accounts
- Impulse control: sensitivity to reward peaks in adolescence while self-control matures slowly into the twenties. A 2016 review found the evidence since 2008 broadly supports this, though how well it predicts real-world behaviour is debated. Shulman et al., "The dual systems model: review, reappraisal, and reaffirmation", Developmental Cognitive Neuroscience, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC6990093
- Refunds and enforcement history: Apple agreed in 2014 to refund at least 32.5 million US dollars for children's in-app purchases made without parental consent; Amazon made more than 70 million available after losing in court; Epic Games paid 245 million in refunds under a 2023 FTC order. https://www.ftc.gov/node/54769 and section 7. Roblox's rules forbid abusing refunds and chargebacks to get Robux, but how Roblox handles a genuine chargeback from a parent, and how that affects a developer's payout: **not found**.

---

## 7. The lines: what is now legally risky and what is considered fair

### Enforcement and rules

**United States, FTC v. Epic Games (2022, final 2023).** 245 million dollars in refunds for using dark patterns to charge players, including children, without clear consent. The order bans charging through dark patterns or without affirmative consent, and bans locking accounts of people who dispute charges. A separate 275 million dollar penalty covered children's privacy. Solid (primary order, law-firm summary).
Source: https://www.orrick.com/en/Insights/2023/02/6-Top-Takeaways-from-FTCs-Landmark-Epic-Games-Settlements

**United States, FTC v. Cognosphere (Genshin Impact), January 2025.** 20 million dollar penalty. The FTC alleged misleading impressions of loot box odds and a currency system with "exchange rates in unusual denominations" that hid real costs. The proposed order bars selling loot boxes to under-16s without a parent's express consent, bars selling loot boxes for virtual currency unless they can also be bought directly with real money, and requires disclosure of odds and exchange rates. Solid.
Source: FTC press release, 2025. https://www.ftc.gov/news-events/news/press-releases/2025/01/genshin-impact-game-developer-will-be-banned-selling-lootboxes-teens-under-16-without-parental

**FTC staff report "Bringing Dark Patterns to Light" (2022).** Names countdown timers for offers that are not really time-limited, hidden terms and fees, and designs that trick people into payments, and lists children's apps among the places these were found. https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers

**Netherlands, ACM v. Epic Games (2024).** Two fines of 562,500 euros. One for shop text such as "Get it now" and "Buy now", which the regulator treated as directly urging children to buy, an aggressive practice that is banned in all circumstances. One for countdown timers that were misleading and exploited children's fear of missing out. Epic removed timers worldwide. Solid.
Source: https://www.acm.nl/en/publications/acm-imposes-fine-epic-unfair-commercial-practices-aimed-children-fortnite-game

**EU, existing law.** The Unfair Commercial Practices Directive, Annex I point 28, bans directly urging children to buy or to persuade adults to buy for them. In March 2025 the EU's network of consumer authorities published seven principles for in-game currency: show prices in real money, do not obscure costs or chain several currencies, let players buy the amount they need, give clear information and the 14-day withdrawal right, and do not exploit children. They are guidance, not law, and the industry disputes them, but they came with enforcement action against the horse game Star Stable.
Source: Linklaters summary, 2025. https://techinsights.linklaters.com/post/102k6t4/game-changer-eu-introduces-consumer-protection-guidance-for-in-game-virtual-curr

**EU, Digital Fairness Act proposal (11 November 2026, COM(2026) 1100).** Not yet law; Parliament and Council must agree, and it would apply 12 months after entry into force. As summarised by a law firm, it would: require real-money values on items bought with virtual currency; switch paid virtual currency off by default for minors, subject to parental approval; require loot box odds and a way to switch loot boxes off; **ban paid loot boxes and pay-to-win features in products aimed at or used by minors**; and require an off-switch for streak rewards and unprompted notifications where a product encourages excessive use. Fines up to 6 percent of worldwide turnover are proposed for large cross-border cases. I read the summary, not the legal text.
Sources: https://www.mayerbrown.com/en/insights/publications/2026/11/new-eu-digital-fairness-act-proposal-revisits-the-unfair-commercial-practices-directive-and-adds-new-digital-rules ; official text reference: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52026PC1100

**United Kingdom.** The 2014 principles for online and app-based games (now the CMA's) say costs must be clear up front, children must not be directly urged to buy, and payments need the account holder's informed consent. https://www.gov.uk/government/publications/principles-for-online-and-app-based-games The advertising regulator upheld complaints in 2015 against two children's games for wording that pressed children to buy, and its guidance treats an in-game shop as advertising when the currency is bought with real money. https://www.asa.org.uk/static/4028c436-5861-4035-8d98c148d3c66b7e/Guidance-on-advertising-in-game-purchases.pdf Since April 2025 the CMA can fine for consumer law breaches directly. On 4 December 2026 the government told the industry that "no child should be able to access loot boxes without parental permission", published research concluding current measures "have not been fully effective", and agreed a four-point plan with the trade body; news coverage says legislation will be considered if progress lags.
Source: https://www.gov.uk/government/news/government-steps-up-industry-pressure-on-loot-box-protections

**Age ratings, PEGI (announced March 2026, applies to games submitted from June 2026).** Paid random items (loot boxes, gacha, prize wheels): PEGI 16 by default, cosmetic or not. Offers limited by time or quantity: at least PEGI 12. Rewards for returning (daily quests, login streaks): at least PEGI 7 with a new label. Penalties for not returning (lost content or progress): at least PEGI 12.
Source: Reed Smith summary, 2026. https://www.reedsmith.com/articles/pegi-launches-interactive-risk-categories-overhauls-age-ratings-for-loot-boxes-in-game-spending-and-communication-features/
Why this matters on Roblox: Roblox announced in September 2025 that it will adopt the international IARC rating system, which shows PEGI ratings in Europe and the UK, and said in April 2026 that the transition would start "later this year". Whether it has happened, and whether a game with paid rerolls would then be hidden from under-16 accounts: **not found**. If it works that way, paid gacha would cut the game off from most of its audience in Europe.

**Other countries.** Belgium has treated paid loot boxes as illegal gambling since 2018, though enforcement is poor (82 percent of top iPhone games there still had them in a 2023 study by Xiao). Australia gives games with paid chance-based purchases a minimum M (15+) advisory rating since September 2024. https://www.classification.gov.au/sites/default/files/documents/game-guidelines-for-gambling-like-content-fact-sheet.pdf Brazil's Law 15.211/2025 bans loot boxes in games aimed at or likely to be accessed by children and adolescents, with effect from March 2026. https://www.pcgamer.com/gaming-industry/brazils-president-has-signed-a-ban-on-selling-loot-boxes-to-minors-as-part-of-a-larger-online-child-safety-law South Korea has required odds disclosure by law since March 2024 and China since 2017. https://pmc.ncbi.nlm.nih.gov/articles/PMC12583229

**Roblox's own rules (binding on every experience).**
- Paid random items include anything random bought "directly or indirectly with Robux", so rerolls bought with a currency that can be bought with Robux count. All outcomes and exact percentage odds must be shown before purchase and must add up to 100 percent. Pity and luck boosts must be explained in numbers and the shown odds must update live. Every outcome must give some benefit.
- For players where `ArePaidRandomItemsRestricted` is true, the game must hide or block paid random items, or offer an earnable path, a fixed disclosed order, or direct purchase at the expected price.
- No simulated gambling. No removing paid functionality without notice. No misleading titles or descriptions to drive monetisation.
Sources: https://create.roblox.com/docs/production/monetization/paid-random-items ; https://about.roblox.com/community-standards

**Roblox in court and in research.**
- Child-safety litigation: a federal multi-district case in California (MDL 3166, roughly 200 cases by late 2026) and suits by at least ten state attorneys general, the first filed by Louisiana in August 2025. These concern exploitation and safety, not monetisation. Case counts come from law-firm tracking pages (weak sources). https://techcrunch.com/2025/08/15/louisiana-attorney-general-sues-roblox
- Gambling: in Colvin v. Roblox (filed 2023) parents allege Roblox enabled third-party casino sites using Robux; the judge let negligence and unfair-competition claims proceed. https://blog.ericgoldman.org/archives/2024/04/roblox-must-defend-illegal-gambling-claims-colvin-v-roblox.htm
- A crawl of 82 very popular Roblox games with an under-13 account found deceptive or manipulative design in 71.9 percent. The researchers counted daily rewards and "gifts for returning players" as "engagement coercion", present in 40.7 percent. Eiger and Roesner, "Why Johnny Spent Money on Roblox", IEEE ConPro workshop, 2025. https://yaeleiger.github.io/assets/papers/Roblox-conpro.pdf
- A University of Sydney report found deceptive or misleading purchase design in 14 of 15 popular Roblox games: gambling-like mechanics, pressure to spend after losing, near-miss visuals, false urgency from timers, and "worth" prices with no basis. It called for a regulator investigation. Carter et al., "Misleading and Deceptive Monetisation in Roblox", 2026. https://www.sydney.edu.au/news-opinion/news/2026/05/17/inside-the-pay-to-play-world-of-roblox-targeting-children-.html

So the features in this game's plan are exactly the ones researchers and regulators are currently cataloguing on this platform.

### Common tricks that are now legally risky with a young audience

1. Selling random rerolls for Robux, or for any currency that can be bought with Robux, without full percentage odds. (Roblox rule today; FTC precedent; proposed EU ban for minors; PEGI 16.)
2. A second purchased currency between Robux and the item. (FTC Genshin order; EU principles; EU proposal.)
3. Countdown timers and "only today" offers, above all false ones. (Dutch fine; FTC report; PEGI 12.)
4. Shop text that tells a child to buy: "Buy now", "Get it now", "Don't miss out". (Banned outright in EU and UK law; Dutch fine.)
5. Invented "was" prices and "worth 5,000" labels. (Misleading pricing.)
6. One-tap purchases with no confirmation, or prompts that appear where a child is tapping quickly. (FTC v. Epic.)
7. Charging to avoid a loss the game created, such as paid streak repair or paid revival after a loss. (PEGI 12 for penalties; EU proposal on streaks; "pressure after losses" in the Sydney report.)
8. Pay-to-win advantages in a game used by minors. (Proposed EU ban.)

### Designs treated as fair

- Direct purchase of a known item at a visible price. The FTC's Genshin order requires a real-money direct-purchase option, and Roblox lists direct purchase at expected value as an approved alternative to paid random items.
- Random rewards earned through play and not sold. Outside the Roblox paid-random-items policy and outside the loot box research.
- Full, prominent percentage odds and a pity guarantee where anything random is paid for. Required or expected almost everywhere; players approve of pity.
- Cosmetic and convenience purchases. In an older, weak poll 69 percent of players accepted cosmetic purchases and 22 percent rejected pay-to-win outright (Qutee, about 2018). https://windowscentral.com/qutee-study-finds-gamers-tolerate-microtransactions-contrary-recent-outrage
- A battle pass. Players in a mixed-methods study of Dota 2 were broadly positive, with worries about elitism and rewards that are too hard to reach without paying more. Petrovskaya and Zendle, "The Battle Pass", preprint 2020 to 2022. https://www.sciencegate.app/document/10.31219/osf.io/vnmeq Caveat: a pass with season-exclusive rewards may count as a time-limited offer under PEGI (not confirmed).
- Real-money prices shown at the point of purchase. Players in the UK research praised platforms that do this.
- Purchase confirmation and easy refunds for mistakes.

---

## 8. Long term: aggressive or generous?

**A clean causal study showing that aggressive monetisation lowers retention, or that generosity raises lifetime revenue: not found.** Studios run these tests privately. What exists is indirect.

- **Players name specific practices as unfair, and children report regret** (Petrovskaya and Zendle 2021; Ofcom research 2025; section 5). An Australian survey of about 800 players reported that 83 percent had experienced negative effects from manipulative game design and 30 percent had spent more than intended (Monash University; taken from news coverage because the source page was unavailable, so treat as weak).
- **Paying players are not hostile to free-to-play as such.** Interviews with 11 paying players found the model was accepted and particular practices were the problem. Alha et al., "Free-to-Play Games: Paying Players' Perspectives", 2018. Thin.
- **A battle pass raised spending in Dota 2 without changing how many people played** (Petrovskaya and Zendle, above). So a pass is a monetisation tool, not a retention tool.
- **The Brawl Stars case cuts both ways.** Removing every random reward coincided with the game's lowest retention; bringing back random rewards earned through play started the recovery, and revenue grew 8.8 times between June 2023 and February 2024 alongside a faster content schedule and a reworked pass. It does not show that selling loot boxes is needed. It suggests that surprise is valuable and that it can be given away through play. Thin (one company, many simultaneous changes).
- **Part of loot box revenue comes from people with gambling problems** (Close et al. 2021; Zendle 2019). That revenue is the part regulators are removing.
- **What people feel good about paying for**, from the surveys above: things that remove friction they understand, good-value deals, things that let them express themselves or keep up with friends, and content they can see before they buy (Hamari et al. 2017). What they resent: unclear currency, paying to win, pressure and timers, and paying without knowing what they will get (Petrovskaya and Zendle 2021).
- **Platform reality.** On Roblox the median game keeps about 10 percent of new players to day 2 and under 4 percent of players ever pay. Any design that trades early retention for early revenue is working against the larger number.

---

## Table: technique, evidence, use, and risk with a young audience

| Technique | Evidence strength | Use it? | Risk with a young audience |
|---|---|---|---|
| Surprise and uncertain rewards earned by play (boss drops, free rerolls) | Moderate (prediction-error theory, Shen 2015, Kao 2024, Brawl Stars) | Yes | Low if nothing is paid for |
| Short anticipation before a reveal, skippable | Thin (theory; no timing data) | Yes, test length | Low |
| Distinct sound and colour cues per rarity | Moderate (cue learning is solid) | Yes | Low in play; high if used to push purchases |
| Paid random rerolls (Robux or a bought currency) | Strong that it earns; strong link to gambling harm | No | Very high: Roblox odds rules, PEGI 16, FTC precedent, proposed EU ban for minors |
| Full percentage odds on anything random | Required; weak effect on behaviour | Yes, always | Not showing them is the risk |
| Pity guarantee | Players approve; harm effect unknown | Yes, with live odds | Low to medium; expiring pity counters are pressure |
| Near-miss animations | Contested | No | High reputational risk; named in Roblox research |
| Celebrating a poor result as a win | Solid on slots; untested in games | No | Medium to high |
| Goal-gradient progress bars | Solid in loyalty schemes | Yes | Low |
| Endowed progress (head start on a bar or pass) | Thin to moderate | Yes | Low if honest |
| "Unfinished task" hooks at session end | Memory claim is a myth; resumption tendency holds | Lightly | Low |
| Real choices and visible mastery (self-determination) | Solid broad pattern | Yes | Low |
| New mechanics and resets against number fatigue | General psychology solid; games evidence missing | Yes | Low |
| Moderate juice tied to success | Thin to moderate | Yes | Low; avoid overload for young children |
| Fast first reward, minimal tutorial, learn by doing | Moderate (Andersen 2012; Roblox guidance) | Yes, top priority | Low |
| Visual explanation in place of text and percentages | Thin (NN/g child testing) | Yes | Low |
| Daily login reward without penalty | Folklore for revenue; mixed for motivation | Yes, modest | Low to medium: PEGI 7 label; coded "engagement coercion" by researchers |
| Streak that resets, or paid streak repair | Moderate that broken streaks hurt | No reset to zero; no paid repair | High: PEGI 12, EU proposal |
| Anchoring with a real higher-priced option | Thin for pricing | Cautiously | Medium; fake reference prices are unlawful |
| Decoy option | Thin, replication trouble | Low priority | Medium |
| Charm prices | Small effect at best | Does not matter | Low |
| Starter pack with fixed contents | Folklore plus payer surveys | Yes, one honest pack | Low to medium; no timer, no "buy now" wording |
| Second premium currency | Small effect in adults; confuses children | No | High: FTC, EU principles, EU proposal |
| Countdown timers, limited-time offers | Moderate in adults | No timers; plain end dates only | High: Dutch fine, PEGI 12 |
| "Buy now" style prompts | Not applicable | No | Very high: banned outright in EU and UK |
| Sunk-cost and endowment plays (take-away trials) | Lab effects; no games evidence | No | Medium to high |
| Status cosmetics | Moderate (surveys) | Yes | Medium: peer pressure among children |
| Free gifts "for reciprocity" | No games evidence | Give them for retention, not as a lever | Low |
| Cheap first purchase to "convert" | Correlational only | Do not design around it | Medium |
| Battle pass, clear contents, reachable by normal play | Thin (accepted by players; raises spend, not retention) | Yes | Medium: seasonal exclusivity may count as time-limited |
| Direct purchase at visible price with confirmation | Treated as fair by regulators and players | Yes, the core of the shop | Low |

---

## What was looked at and how to repeat it

- Done on 13 December 2026 in one session, using web search (about 75 queries, generic terms only, no project or person names) and direct reading of about 25 pages. The search budget ran out before sections 3, 5 and 8 were fully covered; the affected sources are listed in open question 10.
- Read directly (primary or near-primary): Schultz 2016; Berridge and Robinson 2016 (abstract); the UK DCMS loot box report and press release of 4 December 2026 (first 200,000 of 249,000 characters); the FTC press releases on Genshin Impact (2025) and dark patterns (2022); the Dutch ACM decision page on Epic (2024); Roblox's paid-random-items policy, Community Standards and onboarding guide; Eiger and Roesner 2025 (first three pages); Toccafondi et al. 2026; Palmer, Brooks and Clark 2025; Wardle and Tipping 2023; the Nielsen Norman Group article on children's cognition (2018).
- Read as summaries only (law firms, news, abstracts): the Digital Fairness Act proposal, the PEGI 2026 criteria, the EU currency principles, the Epic FTC order, the Roblox lawsuits, GameAnalytics and Unity benchmark reports, the Supercell talk, and most journal papers (abstract level).
- To repeat or update: search each author, year and title given after a claim; re-open the regulator links in section 7 first, because that is the part that changes fastest (the EU proposal, the UK plan due late January 2027, and Roblox's rating transition).

## Open questions

1. Will Roblox's move to IARC and PEGI ratings hide games with paid random items from under-16 accounts, and has the move happened yet? This decides whether paid rerolls are even commercially possible in Europe.
2. What will the final Digital Fairness Act say, and when will it apply? The November 2026 text is a proposal.
3. Does this game's reroll count as a "paid random item" under Roblox policy in every planned route (Robux, bought currency, battle pass tier, paid luck boost)? Any route that touches Robux appears to count; confirm against the policy before building the shop.
4. How does Roblox treat a parent's chargeback, and what does it cost the developer? Not found.
5. No study was found that measures how any single monetisation technique changes retention or refunds in a live game. The game's own A/B tests will be the only real evidence.
6. No evidence-based number was found for time to first reward, reveal length, or daily reward size. These need funnel data from the game.
7. Almost none of the pricing psychology has been tested on children. Whether decoys, anchors or charm prices do anything at all for a ten-year-old spending Robux is unknown.
8. Does a pity system reduce harm or extend spending? Untested.
9. The causal question on loot boxes and later gambling is still open; the next few longitudinal studies could move it either way.
10. Sources I could not re-check today because the search budget ran out, and which should be verified before being quoted elsewhere: Ferster and Skinner 1957; Deci, Koestner and Ryan 1999; Brickman and Campbell 1971; Frederick and Loewenstein 1999; Arkes and Blumer 1985; Roth, Robbert and Straus 2015; Kahneman, Knetsch and Thaler 1990; Harbaugh et al. 2001; Regan 1971; Klein et al. 2014; the exact car-wash percentages in Nunes and Drèze 2006; the exact pooled figures in Ghibellini and Meier 2025; the UK Gambling Commission 2026 figure; the Monash survey figures.
