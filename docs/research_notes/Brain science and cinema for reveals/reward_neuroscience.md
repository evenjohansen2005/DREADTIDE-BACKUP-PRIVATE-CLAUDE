# Neuroscience and Psychology of Reward, Applied to Reward Reveals (chests, rarity rolls, item grades)

Notes for a report writer. Each important finding uses the same record: claim, source, date, method, what it establishes, what it does not establish, limitations, confidence, and one possible implication for a 2D pixel-art pirate game (fights, loot chests, reveals). Confidence is my judgement: High means a primary source was read or the finding is replicated; Medium means abstract or secondary-level only, or a single study; Low means a secondary summary I could not check.

Method labels: HUMAN-EXP = human experiment; ANIMAL = animal study; MODEL = computational model; THEORY; REVIEW; META = meta-analysis; SURVEY = cross-sectional survey.

Popular oversimplifications are flagged inline as **OVERSIMPLIFICATION FLAG**.

---

## 1. Dopamine and reward prediction error: what fires at the cue, what fires at the reward, and what happens when the reward is fully predicted

### Takeaway
Phasic dopamine signals the *difference* between what you got and what you expected. A fully predicted reward produces no phasic response, because the signal has moved back to the earliest cue that reliably predicts it. For a reveal, this means the brain's "news" moment is the first trustworthy signal of value (the chest's colour or tier), not the item card that appears after it. Dopamine is mainly about *wanting* and learning, not *liking*.

### Cited Findings

**F1.1 Prediction-error coding (the core result)**
- Claim: Dopamine neurons fire above baseline when a reward is better than predicted, stay at baseline when it is exactly as predicted, and dip below baseline when it is worse. The signal "can be described by the simple difference between obtained and predicted reward."
- Source: Schultz, "Dopamine reward prediction error coding," *Dialogues in Clinical Neuroscience* — [PMC4826767](https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767)
- Date: 2016 (review of work from 1990s on, e.g. Schultz, Dayan & Montague 1997)
- Method: REVIEW of ANIMAL single-neuron recordings (monkeys), with human imaging support
- Establishes: The phasic dopamine response tracks surprise *about value*, not value itself. "As much reward as expected induces no response."
- Does not establish: That the player *feels* more pleasure when dopamine fires. See F1.4.
- Limitations: Mostly monkeys with juice rewards in highly trained tasks. Human evidence is indirect (fMRI BOLD in dopamine target areas).
- Confidence: High (replicated for about 30 years)
- Game implication: Once players have learned exactly what a given chest gives, opening it is neurally "old news." Reveals keep their punch only if the outcome is still uncertain at the moment of reveal.

**F1.2 The response moves to the earliest reliable cue**
- Claim: "The dopamine response is transferred to the next preceding reward-predicting stimulus." Also: "The longer the time between the first stimulus and the final reward, the smaller the dopamine response."
- Source: Schultz 2016 — [PMC4826767](https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767)
- Date: 2016 (review)
- Method: REVIEW (ANIMAL)
- Establishes: Whatever first reliably signals the outcome (chest colour, a sound sting, a glow) carries the prediction-error burst. The later confirmation (the item card) carries little extra if the earlier cue was fully informative.
- Does not establish: An exact human time course for a multi-stage visual reveal.
- Limitations: The learning studies use simple cue-to-reward pairings, not multi-step sequences.
- Confidence: High
- Game implication: In a staged reveal (box tier, then rarity glow, then the item), each stage should carry *new* information. If the glow already gives away the exact item, the item card is redundant. If each stage narrows the outcome without settling it, every stage can produce its own small positive surprise.

**F1.3 Two components: a fast, unselective "something happened" response, then a value response**
- Claim: "An initial, unselective response component registers any environmental object. It subsides in a few tens to hundreds of milliseconds. Then a second, selective response component becomes identifiable, which reflects only the reward information." The first component "increases with sensory impact (physical salience), generalization to rewarded stimuli, reward context and novelty."
- Source: Schultz 2016 — [PMC4826767](https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767)
- Date: 2016
- Method: REVIEW (ANIMAL)
- Establishes: Bright, loud, novel, or reward-*resembling* stimuli trigger a brief dopamine burst *before* the brain has judged value.
- Does not establish: Exact millisecond latencies for each component (this review gives none).
- Limitations: Monkey data; human timing unknown.
- Confidence: Medium-High
- Game implication: A flash plus a sting on *every* reveal, including junk, will always produce a brief generic salience burst. That is the neural basis of why loud celebration on low-value outcomes "works" (see Section 4) and why it is an ethical risk. Reserve maximum sensory impact for outcomes that really are high value.

**F1.4 OVERSIMPLIFICATION FLAG: "dopamine = pleasure"**
- Claim: Dopamine systems mediate incentive salience, or "wanting," and are "necessary for 'wanting' incentives, but not for 'liking' them." In rats, sugar-taste "liking" reactions stayed normal after nearly all brain dopamine was depleted. A later review: dopamine "is neither necessary nor sufficient to mediate changes in hedonic 'liking'."
- Source: Berridge & Robinson 1998, *Brain Research Reviews* — [DrugBank summary](https://go.drugbank.com/articles/A1545); Berridge, Robinson & Aldridge 2009, "Dissecting components of reward" — [PMC2756052](https://pmc.ncbi.nlm.nih.gov/articles/PMC2756052); Robinson & Berridge 2024 retrospective — [PMC11773642](https://pmc.ncbi.nlm.nih.gov/articles/PMC11773642)
- Date: 1998, 2009, 2024
- Method: THEORY plus ANIMAL experiments (dopamine depletion, taste-reactivity)
- Establishes: Wanting and liking are separable. Dopamine-heavy designs can raise the urge to open more without raising enjoyment. In addiction, "wanting" can grow while "liking" does not.
- Does not establish: That dopamine plays *no* part in human enjoyment. In ordinary conditions wanting and liking usually go together.
- Limitations: Core dissociation evidence is from rodents. There is debate about how cleanly the two separate in humans.
- Confidence: High that "dopamine = pleasure" is wrong. Medium on the exact human mapping.
- Game implication: Measure success by whether players *enjoy* and *remember* reveals, not just whether they open more. A reveal that leaves players compelled but flat (high want, low like) is the pattern to avoid. It is also the ethically worrying one.

**F1.5 Adaptive coding: the response is scaled to the expected range**
- Claim: Dopamine responses shift relative to the expected reward value, and their gain adapts to the *range* (variance) of possible rewards. The neurons keep their sensitivity across a wide span of reward sizes.
- Source: Tobler, Fiorillo & Schultz, "Adaptive Coding of Reward Value by Dopamine Neurons," *Science* 307:1642–1645 — [PDF](https://www.pdn.cam.ac.uk/system/files/documents/2005-tobler-science.pdf)
- Date: 2005
- Method: ANIMAL (monkey single neurons)
- Establishes: The same physical reward produces a different dopamine response depending on what the cue said was possible. The value signal is relative.
- Does not establish: Human subjective feelings directly.
- Limitations: Small number of animals; liquid rewards; trained cue sets.
- Confidence: High (Science, consistent with later work)
- Game implication: The size of a "win" feeling depends on the range the player was primed to expect. A legendary inside a chest that is *known* to be legendary-tier gives a smaller surprise than a legendary inside a chest where it was a long shot. Tier-specific contexts (for example, a high-tier chest) re-centre the scale, so its mid-results will feel ordinary.

**F1.6 Unpredictability boosts the human reward-region response**
- Claim: In humans, nucleus accumbens and medial orbitofrontal activity to juice or water squirts was greatest when the delivery sequence was unpredictable. Stated preference for juice or water did not track reward-region activity.
- Source: Berns, McClure, Pagnoni & Montague, *J Neurosci* 21(8):2793–2798 — [PubMed 11306631](https://pubmed.ncbi.nlm.nih.gov/11306631/); [PMC6762527](https://pmc.ncbi.nlm.nih.gov/articles/PMC6762527)
- Date: 2001
- Method: HUMAN-EXP (fMRI)
- Establishes: Human reward circuitry responds more to unpredictable than to predictable delivery of the same rewards.
- Does not establish: That unpredictability raises enjoyment. Preference was dissociated from the response.
- Limitations: Small fMRI sample, 1.5T scanner, primary liquid rewards. One figure caption appears to describe the contrast in the opposite direction; check the full text before quoting the direction.
- Confidence: Medium
- Game implication: Fixed, predictable drop sequences waste the neural response. Unpredictable *timing* and unpredictable *content* both matter.

### Inferences
- The "news" in a reveal sits at the earliest cue that reliably narrows the outcome. A designer controls *where* the surprise lands by controlling *which stage gives away how much*.
- Because dopamine is mostly "wanting," a reveal tuned only for prediction-error spikes can raise opening urges without raising satisfaction. Enjoyment and memory (Sections 5 and 6) have to be designed separately.
- Context sets the scale (F1.5). Showing a player the full range ("this chest *could* hold a Kraken-tier item") widens the scale, so a big result feels big and a small result feels small. Hiding the range compresses everything.

### Gaps
- No human millisecond-level timing for the two-component dopamine response to complex visual reveals. The human time course of BOLD is too slow to resolve it.
- I did not find direct human evidence on whether the *item card* after a fully informative colour cue adds any measurable reward response. This follows from the theory but was not tested directly in anything I found.

---

## 2. Anticipation and uncertainty: the Fiorillo 2003 ramp, later debates, how long a delay helps or hurts, and savoring

### Takeaway
Under uncertainty, a separate slow dopamine signal builds during the wait and peaks at the moment of potential reward. It is maximal when the outcome is most uncertain (p = 0.5 for win/no-win) and larger when the possible gap between outcomes is larger. Whether this ramp is a real single-trial signal is contested. Behavioural economics separately shows that people get value from anticipation ("savoring") and from create-then-resolve uncertainty ("teasing"), but delay also discounts value. That gives a sweet spot, not "longer is better."

### Cited Findings

**F2.1 The uncertainty ramp (Fiorillo, Tobler & Schultz)**
- Claim: In monkeys, distinct visual cues predicted juice with p = 0, 0.25, 0.5, 0.75, or 1.0, after a 2-second delay. (a) The phasic response to the *cue* rose with probability (r² = 0.80 and 0.69 in two data sets). (b) The phasic response to the *reward* rose as probability fell. (c) A new, *sustained* activation "grew from the onset of the conditioned stimulus to the expected time of reward." At p = 0.5, 29% of 188 neurons showed significant sustained increases and 3% showed decreases. At p = 1.0, 9% increased and 5% decreased. The population ramp was "maximal at P = 0.5, less pronounced at P = 0.25 and 0.75, and absent at P = 0.0 and 1.0," and "the peak of the sustained activation occurs at the time of potential reward, which corresponds to the moment of greatest uncertainty." In one population, mean firing went from 2.5 impulses/s at baseline to 3.9 impulses/s in the last 500 ms before potential reward (about +56%).
- Source: Fiorillo, Tobler & Schultz, "Discrete coding of reward probability and uncertainty by dopamine neurons," *Science* 299:1898–1902 — [PubMed 12649484](https://pubmed.ncbi.nlm.nih.gov/12649484/); [full PDF](https://www.pdn.cam.ac.uk/system/files/documents/2003-fiorillo-science.pdf) (read directly)
- Date: 2003
- Method: ANIMAL (2 monkeys, single-unit recording)
- Establishes: In this paradigm, dopamine neurons carry two separable signals: a phasic value or prediction-error signal and a slower uncertainty signal that builds during the wait.
- Does not establish: That the ramp is pleasurable, that it exists in humans with visual reveals, or that it scales to multi-tier loot.
- Limitations: Two monkeys; a 2-second delay only; extensively trained; liquid reward. Interpretation is contested (F2.3).
- Confidence: High that the data pattern exists in averaged recordings. Medium on what it means.
- Game implication: Suspense peaks *right before* the reveal, when a high outcome is still live. The beat just before the lid opens deserves the most staging (rumble, held breath, a sound swell), not the time after.

**F2.2 The ramp scales with the size of the possible gap, not the reward size alone**
- Claim: Using cues that predicted different reward *magnitudes* at p = 0.5, "the sustained activation of dopamine neurons increased with increasing reward magnitude." When reward always came but varied between two sizes, "the sustained activation was maximal after the stimulus predicting the largest variation (small versus large reward) (P < 0.01)." The authors suggest "dopamine is elevated during gambling in a manner that is dependent on both the probability and magnitude of potential reward," and that this "could act to reinforce risk-taking behavior." They also note that animals prefer variable over fixed reward schedules.
- Source: Fiorillo et al. 2003 — [PDF](https://www.pdn.cam.ac.uk/system/files/documents/2003-fiorillo-science.pdf)
- Date: 2003
- Method: ANIMAL
- Establishes: The anticipatory signal tracks the *spread* of possible outcomes (variance), not just their average.
- Does not establish: A human dose-response curve for spread.
- Limitations: As F2.1.
- Confidence: Medium-High
- Game implication: The suspense window is strongest when the player knows the outcome could land anywhere from "ordinary" to "huge." A reveal where everyone knows the result is mid-tier has little spread and little suspense. This is also the mechanism that makes gambling compelling, so it carries ethical weight (Section 8).

**F2.3 CONTESTED: is the ramp an artifact?**
- Claim: Niv, Duff & Dayan argued the ramp could be an artifact of averaging trial-by-trial temporal-difference prediction errors, combined with asymmetric coding of positive and negative errors (dopamine's low baseline limits how far it can dip). Fiorillo and colleagues replied that there is strong, sustained activation within *single* trials, and a later review notes that the uncertainty responses are robust in single-trial data.
- Source: Niv, Duff & Dayan, *Behavioral and Brain Functions* 1:6 — [doi:10.1186/1744-9081-1-6](https://doi.org/10.1186/1744-9081-1-6); Fiorillo, Tobler & Schultz reply, *BBF* 1:7 — [doi:10.1186/1744-9081-1-7](https://dx.doi.org/10.1186/1744-9081-1-7); summary of the debate via the first search's results and [Nature Reviews Neuroscience research highlight](https://www.nature.com/articles/nrn1127)
- Date: 2005
- Method: MODEL (Niv et al.) versus ANIMAL re-analysis (Fiorillo et al.)
- Establishes: There is an unresolved debate about whether the ramp is a distinct uncertainty code.
- Does not establish: A winner. I read only abstract- and summary-level material on both sides.
- Limitations: I could not open the full texts (paywall redirect).
- Confidence: High that the debate exists. Unresolved on substance.
- Game implication: Do not build a design rule on "p = 0.5 is magic." The robust part is behavioural and replicated elsewhere: uncertainty plus a short wait builds anticipation (F2.4, F2.7–F2.9).

**F2.4 Human evidence: expected value is signalled at once, risk is signalled later**
- Claim: In human fMRI, dopamine-receiving subcortical activity correlated with expected reward and with risk (variance). "The activation related to expected reward was immediate, while the activation related to risk was delayed." In the task, the first ~1 s after the first card related to expected reward, and the following ~6 s before the second card related to risk.
- Source: Preuschoff, Bossaerts & Quartz, *Neuron* 51(3):381–390 — [EPFL record](https://infoscience.epfl.ch/entities/publication/327e8c32-07e7-49a4-aaf9-99f6982809ce); [press release](https://eurekalert.org/news-releases/575119)
- Date: 2006
- Method: HUMAN-EXP (fMRI, card-guessing task)
- Establishes: A human analogue of the two signals: fast value, then a slower risk or uncertainty signal during the wait.
- Does not establish: The exact optimal wait. The ~6 s was the task's structure, not a tested optimum.
- Limitations: fMRI is slow. Timing comes from the abstract and press release, not the full text.
- Confidence: Medium
- Game implication: Give the "what tier is this?" information early and fast, then hold a short risk window where the top outcome is still possible before resolving it. Seconds, not tens of seconds.

**F2.5 Delay discounts value at the cue**
- Claim: Monkeys discounted reward value hyperbolically over delays of seconds, and dopamine responses to reward-predicting *cues* fell with delay at a rate similar to behavioural discounting. Dopamine responses to the reward itself *increased* with longer delays, possibly reflecting timing uncertainty. Cue responses also rose with reward magnitude.
- Source: Kobayashi & Schultz, "Influence of Reward Delays on Responses of Dopamine Neurons," *J Neurosci* 28(31):7837–7846 — [PMC2562672](https://pmc.ncbi.nlm.nih.gov/articles/PMC2562672)
- Date: 2008
- Method: ANIMAL
- Establishes: Within the seconds range, extra delay lowers how valuable a promised reward feels at the moment it is promised.
- Does not establish: How savoring (F2.6) and discounting trade off in humans watching an animation.
- Limitations: Abstract- and secondary-level reading. Exact delay values not verified here.
- Confidence: Medium-High
- Game implication: Padding a reveal is not free. Each added second discounts the value of the promise. Long reveals need to *add* information or spectacle during the wait, or they cost value.

**F2.6 Savoring: people sometimes prefer a short delay before a pleasurable, fleeting experience**
- Claim: Asked the most they would pay for a kiss from their favourite movie star delivered immediately, in 3 hours, 24 hours, 3 days, 1 year, or 10 years, respondents on average paid most for the kiss delayed by 3 days, more than for an immediate one. Money amounts in the same survey were discounted normally. Loewenstein called this utility from anticipation, or "savouring" (with "dread" as its counterpart).
- Source: Loewenstein, "Anticipation and the Valuation of Delayed Consumption," *Economic Journal* 97:666–684 — [PDF](https://www.cmu.edu/dietrich/sds/docs/loewenstein/AnticipationDelayed.pdf)
- Date: 1987
- Method: HUMAN-EXP (hypothetical survey)
- Establishes: For vivid, fleeting, positive experiences, anticipation can add value that outweighs discounting over short-to-moderate delays.
- Does not establish: The effect at seconds-long timescales, or for uncertain rewards.
- Limitations: Hypothetical choices; small student sample; old study.
- Confidence: Medium (classic, widely cited, conceptually replicated)
- Game implication: Anticipation works best when the reward is *imaginable and vivid*. Show the silhouette, the aura, the tier colour, so the player can picture what they might get during the wait. A wait over an unimaginable blank adds less.

**F2.7 Unexpected good news boosts anticipation, and people prefer advance information more when they must wait longer**
- Claim: Subjects preferred advance information about upcoming rewards more strongly when the wait was longer. The model: a cue's value = discounted reward + a discounted anticipation term, and prediction errors at the cue *boost* anticipation. The authors suggest that boosted anticipation drives risk-seeking, "most pertinently in gambling." A reviewer noted that the model's predicted preference reversal at long delays was not clearly supported by the data.
- Source: Iigaya, Story, Kurth-Nelson, Dolan & Dayan, "The modulation of savouring by prediction error and its effects on choice," *eLife* 5:e13747 — [eLife](https://elifesciences.org/articles/13747); [PMC4866828](https://pmc.ncbi.nlm.nih.gov/articles/PMC4866828)
- Date: 2016
- Method: HUMAN-EXP plus MODEL
- Establishes: Surprise at the cue raises the value of the waiting period that follows.
- Does not establish: The neural basis (authors call for more work), or an optimal delay.
- Limitations: Lab task with modest rewards and delays.
- Confidence: Medium
- Game implication: A *positive surprise at the first stage* (the chest upgrades its tier, a gold crack appears) makes the following wait more enjoyable. Put upgrades early in the sequence so the remaining seconds are spent savoring, not waiting.

**F2.8 Teasing (create, then resolve, an uncertainty) improves the experience, but people do not choose it**
- Claim: Across seven studies, people reported better hedonic experiences when first teased with missing information and then given it than when given everything at once. Yet when given a choice, they preferred to get everything at once. Adding a create-then-resolve structure to an ad improved attitudes and willingness to try the product.
- Source: Ruan, Hsee & Lu, "The Teasing Effect," *Journal of Marketing Research* 55(4):556–570 — [Univ. of Iowa record](https://iro.uiowa.edu/esploro/outputs/journalArticle/The-Teasing-Effect-An-Underappreciated-Benefit/9984380448802771); [Chicago Booth Review](https://www.chicagobooth.edu/review/how-hook-customers-first-tease-them)
- Date: 2018
- Method: HUMAN-EXP (7 studies)
- Establishes: A brief engineered uncertainty, then resolution, can yield a net positive experience that people underpredict.
- Does not establish: How long the tease should be, or behaviour after many repetitions.
- Limitations: Trivia, picture and ad contexts. Full-text effect sizes not verified.
- Confidence: Medium
- Game implication: Players may say they want skip buttons, and they may also enjoy a short tease more than an instant result. Do both: tease by default and allow a skip (respecting autonomy, Section 8). Watch for whether skipping rises with repetition (Section 5).

**F2.9 Uncertainty motivates effort and prolongs good moods**
- Claim (a): People invested more effort, time, and money to qualify for an uncertain reward (50% chance of $2 or $1) than for a certain $2, but only when attention was on the *process* of pursuit. In one study, more people finished drinking 1.4 L of water in 2 minutes when the reward was uncertain. Four studies used real rewards.
- Source (a): Shen, Fishbach & Hsee, "The Motivating-Uncertainty Effect," *Journal of Consumer Research* 41(5):1301–1315 — [EconPapers](https://econpapers.repec.org/RePEc:oup:jconrs:doi:10.1086/679418); [Chicago Booth Review](https://www.chicagobooth.edu/review/uncertainty-can-improve-motivation)
- Claim (b): Uncertainty *after* a positive event (for example, not quite knowing why one received an unexpected dollar coin) made positive moods last longer. Forecasters predicted the reverse and preferred certainty. A follow-up proposed that uncertainty intensifies reactions to both pleasant and unpleasant events.
- Source (b): Wilson, Centerbar, Kermer & Gilbert, "The Pleasures of Uncertainty," *JPSP* 88:5–21 — [Harvard DASH](https://dash.harvard.edu/handle/1/3153298); Bar-Anan, Wilson & Gilbert, "The Feeling of Uncertainty Intensifies Affective Reactions," *Emotion* 9:123–127 — [PDF](https://scholar.harvard.edu/files/danielgilbert/files/gilbert_feelinguncertaintyintensifies.pdf)
- Dates: 2015 (a); 2005 and 2009 (b)
- Method: HUMAN-EXP
- Establishes: Uncertainty is not only a cost. It can energise pursuit and stretch positive feelings.
- Does not establish: Effects over dozens of repetitions, or in children.
- Limitations: Social-psychology lab studies of the 2005–2015 era. Some effects in this field have replicated poorly in general. I found no failed replications of these specific ones, but did not search for them.
- Confidence: Medium
- Game implication: Leaving a small open question after a great drop ("this weapon has a hidden awakened form...") may extend the glow. The uncertainty-intensifies-everything result also warns that mystery makes *bad* outcomes feel worse.

**F2.10 Dopamine ramps as a reward gets closer (navigation)**
- Claim: In rats running mazes, striatal dopamine rose gradually as they approached distant rewards. The ramps "scaled flexibly with both the distance and size of the rewards" and changed when reward value changed.
- Source: Howe, Tierney, Sandberg, Phillips & Graybiel, *Nature* 500:575–579 — [Nature](https://www.nature.com/articles/nature12475)
- Date: 2013
- Method: ANIMAL (fast-scan cyclic voltammetry)
- Establishes: A slow, approach-related dopamine signal exists alongside phasic bursts.
- Does not establish: The same ramp during passive watching of an animation.
- Limitations: Rodents navigating physically. Later work debates whether ramps are value or prediction-error signals (not researched here).
- Confidence: Medium-High for the data. Medium for applicability.
- Game implication: Visible *progress toward* a reward (a key bar filling, the ship closing on a treasure island, a boss HP bar nearing zero) is itself a motivating signal. Fights can carry this ramp before any chest appears.

### Inferences
- **Two windows, two jobs.** A reveal has (1) a fast value cue ("what kind of chest or tier is this?") that carries most of the prediction-error punch, and (2) a short uncertainty window where the top outcome is still live, which carries suspense. The evidence points to seconds for window 2: 2 s in Fiorillo, ~6 s in Preuschoff's task. Overwatch's loot box, as described in Larche et al. (Section 4), shakes ~2 s and reveals fully at ~5 s.
- **Delay helps only if it is filled.** Bare delay is discounted (F2.5). Delay filled with vivid, imaginable possibility (F2.6), early upgrades (F2.7), or a tease that resolves (F2.8) can add value.
- **Spread creates suspense.** Suspense is largest when the possible outcomes are far apart (F2.2). A reveal where the result could be "common" or "mythic" builds more than one where the result must be "rare" or "epic."
- **OVERSIMPLIFICATION FLAG: "longer anticipation = more dopamine = better."** Cue-value discounting (F2.5), the contested status of the ramp (F2.3), and habituation (Section 5) argue against it. Short, information-rich waits are the defensible rule.

### Gaps
- No study I found tested the *optimal* seconds-long suspense duration for a visual reward reveal in humans. Specific numbers (for example "2–6 s") are extrapolations from different paradigms.
- I could not verify the full Niv et al. (2005) argument or later single-trial ramp studies in full text.
- How savoring changes over 30–40 repetitions per hour is untested in what I found.

---

## 3. Variable-ratio versus fixed schedules: partial reinforcement and resistance to extinction

### Takeaway
Behaviour rewarded intermittently and unpredictably persists longer after rewards stop than behaviour rewarded every time (the partial reinforcement extinction effect, PREE). Animals prefer variable over fixed schedules. Popular claims that variable-ratio schedules alone *cause* compulsive gambling go beyond the evidence. Variable schedules are also the core structure regulators point to when likening loot boxes to gambling.

### Cited Findings

**F3.1 Partial reinforcement extinction effect**
- Claim: Behaviour trained on intermittent reinforcement is more resistant to extinction than behaviour trained on continuous reinforcement. Educational summaries describe variable-ratio as the most extinction-resistant of the four classic schedules.
- Source: Learning-psychology course chapter on resistance to extinction — [Univ. of Louisiana](https://userweb.ucs.louisiana.edu/~cgc2646/LRN/Chap6.html); [Lumen/UCF reinforcement schedules](https://pressbooks.online.ucf.edu/lumenpsychology/chapter/reading-reinforcement-schedules/)
- Date: Classic finding (Humphreys 1939, Skinner 1950s); sources undated teaching texts
- Method: REVIEW (textbook-level summary of ANIMAL and HUMAN-EXP literature)
- Establishes: The direction of the PREE is textbook-standard.
- Does not establish: Size of the effect for game rewards, or that VR is uniquely "addictive."
- Limitations: Secondary teaching sources, not a modern meta-analysis.
- Confidence: High for the existence of the PREE. Low-Medium for "VR is the most resistant."
- Game implication: Variable drops make the opening habit persist after rewards dry up. That keeps players engaged, and it is the same property that makes such systems hard to walk away from.

**F3.2 Nuance: reinforcement rate and alternatives matter**
- Claim: In behavioural-momentum research, resistance to extinction *increases* with reinforcement rate in multiple schedules. The PREE is explained by the large disruptive effect of stopping continuous reinforcement. One human study found the PREE can be negative when the alternative option is relatively attractive.
- Source: Hochman & Erev, "The partial-reinforcement extinction effect and the contingent-sampling hypothesis" — [PubMed 23595350](https://pubmed.ncbi.nlm.nih.gov/23595350/); behavioural-momentum literature surfaced in the same search (e.g. [PMC1397788](https://pmc.ncbi.nlm.nih.gov/articles/PMC1397788))
- Date: 2013 (Hochman & Erev); momentum work from the 1980s–2000s
- Method: HUMAN-EXP (Hochman & Erev); ANIMAL (momentum)
- Establishes: The PREE is not one simple law. It depends on reward rate and available alternatives.
- Does not establish: How it plays out for game loot.
- Limitations: Abstract- and summary-level reading. I am not certain which momentum paper each snippet came from.
- Confidence: Medium-Low
- Game implication: A good alternative activity (crew play, story, building) lowers the pull of the variable-reward loop. That supports a game where chests are one reward stream among several, not the only one.

**F3.3 Animals prefer variable over fixed schedules, and uncertainty may itself be reinforcing**
- Claim: "Animals display a potentially related behavior, preferring variable over fixed reward schedules." Fiorillo et al. propose that the uncertainty-induced dopamine increase "could contribute to the rewarding properties of gambling, which are not readily explained by overall monetary gain."
- Source: Fiorillo et al. 2003 — [PDF](https://www.pdn.cam.ac.uk/system/files/documents/2003-fiorillo-science.pdf)
- Date: 2003
- Method: ANIMAL plus THEORY
- Establishes: A plausible neural route by which variability itself is attractive.
- Does not establish: Causation in humans.
- Confidence: Medium
- Game implication: Variability in drop *content* adds draw beyond average value. Use it deliberately, and with limits.

**F3.4 Loot boxes meet structural criteria for gambling**
- Claim: Applying five established characteristics of gambling to 22 console games released in 2016–2017 that contained loot boxes, almost half met all criteria. The authors tie the design to variable-ratio reinforcement.
- Source: Drummond & Sauer, "Video game loot boxes are psychologically akin to gambling," *Nature Human Behaviour* 2:530–532 — [doi:10.1038/s41562-018-0360-1](https://dx.doi.org/10.1038/s41562-018-0360-1); [Massey University release](https://www.massey.ac.nz/about/news/videogame-loot-boxes-similar-to-gambling/)
- Date: 2018
- Method: THEORY / structural content analysis
- Establishes: Structural similarity, not harm.
- Does not establish: That loot boxes cause gambling problems.
- Limitations: Criteria-based classification; small game sample. I did not see the five criteria listed.
- Confidence: Medium-High
- Game implication: Chests bought with real money, opened at random, with cash-equivalent value tick gambling-like boxes. Earned chests with no real-money purchase path are far from that line.

### Inferences
- Variable rewards are the engine of persistence. Their ethical weight rises sharply when the player pays real money per roll, and when players are minors (Section 8).
- **OVERSIMPLIFICATION FLAG: "Variable-ratio schedules are what make gambling addictive."** The PREE is real, but rate, alternatives, and individual vulnerability all matter (F3.2). A secondary summary also claimed that rat work (Laskowski et al., 2019) failed to support VR training alone causing pathological-gambling-like behaviour. I could not verify that, so it is listed under Gaps.

### Gaps
- No modern meta-analysis on PREE effect sizes for human, game-like rewards was found.
- Laskowski et al. (2019) was seen only in a secondary summary and is unverified.
- No data found on how pity timers or guaranteed-drop mechanics change extinction resistance or enjoyment.

---

## 4. Near-misses, losses disguised as wins, and audiovisual celebration (including mismatched celebration)

### Takeaway
Near-misses recruit win-related brain circuitry and can raise the desire to keep playing while feeling *less* pleasant, mainly when the player feels in control. The behavioural persistence effect is contested. Celebratory sounds and lights reliably make net losses feel and register like wins, and inflate memory of how often one won. Matching the sound to the true value reverses the misperception. In real loot boxes, rarer outcomes produce larger arousal and urge, and arousal rises during the box's shake before the reveal.

### Cited Findings

**F4.1 Near-misses recruit win circuitry and raise the urge to play (Clark et al.)**
- Claim: Two-reel slot task; wins (£0.50) on 1/6 of trials, near-misses on 2/6, full-misses on 3/6. Behavioural experiment (n = 40): near-misses were rated *less pleasant* than full-misses (t39 = −2.75, p = .009) but *more motivating* to continue (t39 = 2.66, p = .011), only on trials where the participant chose the play icon (personal control). The effect was driven by near-misses that passed through the payline before stopping. fMRI (n = 15): near-misses versus full-misses activated bilateral ventral striatum (putamen) and right anterior insula, regions that also responded to wins. Insula response correlated with gambling-related cognitions. The authors favour an "illusion of control" account over a pure prediction-error one.
- Source: Clark, Lawrence, Astley-Jones & Gray, "Gambling near-misses enhance motivation to gamble and recruit win-related brain circuitry," *Neuron* 61(3):481–490 — [PMC2658737](https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737) (read directly)
- Date: 2009
- Method: HUMAN-EXP (behavioural plus fMRI)
- Establishes: Near-misses are processed partly like wins and can raise motivation while lowering pleasure, a wanting-versus-liking split.
- Does not establish: That near-misses make people play longer in real settings.
- Limitations: Small fMRI sample (15); healthy volunteers; no real losses; simplified slot.
- Confidence: Medium-High for the brain and rating results.
- Game implication: A "you almost got the legendary!" reveal (a reel that stops one slot short, a glow that flickers gold then fades) raises the urge to retry while making the moment feel *worse*. It is a compulsion lever, not an enjoyment lever.

**F4.2 Gambling severity predicts larger midbrain responses to near-misses**
- Claim: In regular gamblers, near-misses engaged the ventral striatum, and gambling severity predicted a larger midbrain response to near-misses.
- Source: Chase & Clark, *J Neurosci* — [PMC2929454](https://pmc.ncbi.nlm.nih.gov/articles/PMC2929454)
- Date: 2010
- Method: HUMAN-EXP (fMRI)
- Establishes: Near-miss reactivity is stronger in people with more gambling problems.
- Does not establish: Direction of causation.
- Limitations: Correlational; abstract-level reading.
- Confidence: Medium
- Game implication: Near-miss staging hits hardest on the most vulnerable players.

**F4.3 CONTESTED: does the near-miss effect on persistence replicate?**
- Claim: A review "over half a century later" plus two experiments failed to support the near-miss effect on persistence, and argued that a near-miss is no more informative about an upcoming win than any other miss. A 2017 systematic review found near-misses motivate continued play but have varying effects on emotion and betting, and that their power comes from the near-miss itself rather than the machine's audiovisual feedback.
- Source: Pisklak, Yong & Spetch, *J Gambling Studies* — [PMC7214505](https://pmc.ncbi.nlm.nih.gov/articles/PMC7214505); [University of Alberta release](https://www.ualberta.ca/science/science-news/2019/september/gambling-behaviour-near-misses); 2017 systematic review in *J Gambling Studies* — [PMC5663799](https://pmc.ncbi.nlm.nih.gov/articles/PMC5663799)
- Date: 2019; 2017
- Method: REVIEW plus HUMAN-EXP (2019); systematic REVIEW (2017)
- Establishes: The behavioural near-miss effect is less robust than its popularity suggests.
- Does not establish: That near-misses are harmless. The brain and rating effects (F4.1, F4.2) stand.
- Limitations: The 2019 authors call for replication in problem-gambler populations. I did not verify the 2017 review's full text, or that PMC5663799 is that review.
- Confidence: Medium
- Game implication: Faking near-misses is a weak lever with real ethical cost. Leave it out.

**F4.4 Losses disguised as wins (LDWs) produce win-like arousal**
- Claim: On multi-line slots, an LDW pays back less than the bet but is still celebrated with winning lights and sounds. In 40 novice players, skin conductance responses after LDWs were equivalent to those after real wins, and both were larger than after regular losses.
- Source: Dixon, Harrigan, Sandhu, Collins & Fugelsang, *Addiction* — [doi:10.1111/j.1360-0443.2010.03050.x](https://doi.org/10.1111/j.1360-0443.2010.03050.x); [University of Waterloo news](https://uwaterloo.ca/news/news/music-gamblers-ears)
- Date: 2010
- Method: HUMAN-EXP (psychophysiology)
- Establishes: Celebrating a net loss makes the body respond as if it were a win.
- Does not establish: Long-term harm.
- Limitations: Novices; lab setting; abstract-level reading.
- Confidence: Medium-High (replicated pattern, F4.5 and F4.6)
- Game implication: Celebrating a duplicate or junk drop with "win" effects disguises a loss. In a free game this matters most when the player spent something (premium currency, a rare key) on the roll.

**F4.5 Sound inflates win estimates and preference**
- Claim: 96 gamblers played two 200-spin sessions (144 losses, 28 LDWs, 28 wins each), one with sound and one without; visuals identical. Skin conductance was higher with sound (F(1,84) = 4.60, p = .035). Players overestimated wins by about 24% with sound versus about 15% without (estimates of 36 versus 33, against a true 28; F(1,88) = 5.60, p = .020). 72.5% (66 of 91) preferred the sound-on session. The authors: "sounds may be an integral part of the disguise in the losses disguised as wins."
- Source: Dixon, Harrigan, Santesso, Graydon, Fugelsang & Collins, "The Impact of Sound in Modern Multiline Video Slot Machine Play," *J Gambling Studies* — [PMC4225056](https://pmc.ncbi.nlm.nih.gov/articles/PMC4225056) (read directly)
- Date: 2013 online / 2014 issue
- Method: HUMAN-EXP
- Establishes: Celebration sounds raise arousal, preference, and *memory distortion* of how often one won.
- Does not establish: Pleasantness changes (none found on that measure).
- Limitations: Lab room, simulator.
- Confidence: Medium-High
- Game implication: Audio is one of the strongest, cheapest levers in a reveal, and the one most likely to mislead. Tie sound intensity strictly to true value.

**F4.6 Matching sound to true value unmasks the disguise**
- Claim: 157 participants played 300 spins in three conditions: LDWs with standard winning sounds, LDWs in silence, or LDWs and losses both followed by a negative sound. With standard sounds, most participants categorised LDWs as wins and overestimated winning spins. With the negative sound, most categorised LDWs correctly as losses and gave "high-fidelity" win estimates. "Sound can be used to effectively prevent this misconception."
- Source: Dixon, Collins, Harrigan, Graydon & Fugelsang, "Using sound to unmask losses disguised as wins in multiline slot machines," *J Gambling Studies* — [SpringerMedicine abstract](https://www.springermedicine.com/using-sound-to-unmask-losses-disguised-as-wins-in-multiline-slot/21662046)
- Date: 2015
- Method: HUMAN-EXP
- Establishes: When celebration does not match value, players misperceive. When it matches, perception is accurate.
- Does not establish: Whether honest audio lowers enjoyment.
- Limitations: Abstract only; per-condition numbers not seen.
- Confidence: Medium
- Game implication: An "honest celebration" rule is cheap and evidence-based: a common item gets a modest sound, a duplicate gets a neutral or compensating sound, and only genuinely rare items get the big fanfare.

**F4.7 Real loot boxes: rarity drives arousal, urge, and post-reward pause; arousal builds during the shake**
- Claim: Players watched 15-second videos of real Overwatch loot-box openings. Structure: the box shakes for ~2 s, releases four coloured "coins" for ~2 s (the coin colour signals rarity *before* the item shows), and items are fully revealed at ~5 s. Experiment 1 (n = 47) subjective arousal on a 1–5 scale: legendary 3.39, epic 2.21, rare 1.46 (ηp² = .73). Urge (0–100): 44, 33, 25. Experiment 2 (n = 40): skin conductance largest for legendary (0.77 versus ~0.55; ηp² = .23). Urge 56 versus 40 versus 33 (ηp² = .38). Disappointment: rare 76, epic 53, legendary 18 (ηp² = .79). Post-reinforcement pause before opening the next box rose with rarity: 4.9 s, 5.4 s, 5.7 s (ηp² = .35). Skin conductance slopes rose during the shake period compared with baseline (t(39) = −3.88, p ≤ .001). Subjective value tracked objective value closely (r = .96).
- Source: Larche et al. (Dixon co-author), "Rare Loot Box Rewards Trigger Larger Arousal and Reward Responses, and Greater Urge to Open More Loot Boxes," *J Gambling Studies* — [PMC7882574](https://pmc.ncbi.nlm.nih.gov/articles/PMC7882574) (read directly)
- Date: 2019 online / 2021 issue
- Method: HUMAN-EXP (psychophysiology, students who play Overwatch)
- Establishes: For real game loot, arousal and urge scale with rarity; anticipatory arousal builds during the pre-reveal shake; and players take a slightly longer pause after bigger rewards.
- Does not establish: Effects in children; effects when the player opens the box themselves (videos were watched); effects on at-risk players specifically.
- Limitations: One game; videos; young adults.
- Confidence: Medium-High
- Game implication: (1) A ~2 s shake already produces measurable anticipation. (2) Pre-signalling rarity by colour *before* the item appears is industry-standard and fits the dopamine model (the news lands at the colour). (3) Common results produce strong *disappointment* (76/100). An all-common chest needs a consolation design (progress, fragments, crafting value), not a fake celebration. (4) Players naturally pause ~5–6 s after a reveal, longer for bigger ones. That is a natural "let it land" window before prompting the next open.

### Inferences
- **Honest-signal rule.** Celebration intensity should be a monotonic function of true value. The research shows mismatched celebration works on arousal *and* distorts memory and categorisation (F4.4–F4.6). That makes it a trust and ethics problem, not just an aesthetic one.
- **Near-misses split wanting from liking** (F4.1). The behavioural payoff is contested (F4.3), and the effect is stronger in vulnerable players (F4.2). Not worth it.
- **OVERSIMPLIFICATION FLAG: "near-misses always make people play more."** Contested (F4.3).
- **OVERSIMPLIFICATION FLAG: "the sounds and lights are just decoration."** They measurably change arousal, preference, and remembered win rate (F4.5).

### Gaps
- No study found on *children's* responses to celebratory audiovisual feedback in loot reveals.
- No study found that directly compared honest versus inflated celebration on long-term enjoyment or retention in a game. Dixon et al. measured perception, not enjoyment over time.
- I did not find the exact full-text numbers for Dixon et al. (2010) or (2015).

---

## 5. Habituation and hedonic adaptation: why the 30th identical reveal feels flat, and what restores response

### Takeaway
Repetition kills prediction error. Once an outcome is predicted, phasic dopamine falls silent. Enjoyment also adapts within a session. Evidence-backed restorers: genuine novelty (never-seen stimuli, which is different from rare ones), short breaks that interrupt adaptation, finer subcategorisation of what is being consumed, unpredictability, and uncertainty.

### Cited Findings

**F5.1 Repetition removes the prediction error**
- Claim: "Any reward we receive automatically updates the prediction," so "the next same reward starts from the higher prediction and hence induces less or no prediction error response."
- Source: Schultz 2016 — [PMC4826767](https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767)
- Date: 2016
- Method: REVIEW (ANIMAL)
- Establishes: Identical repeated rewards lose their phasic dopamine signal.
- Does not establish: The exact number of repetitions to flatten (task-dependent).
- Confidence: High
- Game implication: An identical 6-second reveal shown 40 times an hour will be neurally flat by mid-session. Common reveals should be short and varied. Long cinematic treatment should be reserved for outcomes that are actually rare.

**F5.2 Novelty, not rarity, drives the human midbrain novelty response**
- Claim: In two fMRI studies, human substantia nigra/VTA activity was driven by *stimulus novelty*, not by other forms of salience such as rarity (oddball frequency) or negative emotional content. It scaled with *absolute* novelty: only completely new images activated it, not merely less familiar ones. Novelty also improved learning. The authors framed novelty as a motivating signal for exploration, not as a reward in itself. Follow-up: *anticipating* novelty engaged the reward system and hippocampus and raised SN/VTA connectivity with nucleus accumbens.
- Source: Bunzeck & Düzel, "Absolute coding of stimulus novelty in the human substantia nigra/VTA," *Neuron* — [Univ. of Lübeck record](https://research.uni-luebeck.de/en/publications/absolute-coding-of-stimulus-novelty-in-the-human-substantia-nigra/); [UCL news](https://ucl.ac.uk/news/2006/aug/novelty-aids-learning); Wittmann et al. 2007, *NeuroImage* — [UCL repository PDF](https://discovery.ucl.ac.uk/5898/1/5898.pdf)
- Date: 2006; 2007
- Method: HUMAN-EXP (fMRI)
- Establishes: A *never-seen-before* stimulus engages the dopaminergic midbrain. A rare but familiar stimulus does not, in this paradigm.
- Does not establish: That novelty is pleasurable, or how fast novelty responses habituate across a play session.
- Limitations: Picture-viewing paradigm; abstract- and press-level reading.
- Confidence: Medium-High
- Game implication: **OVERSIMPLIFICATION FLAG: "rare = exciting to the brain."** A rare drop the player has already seen ten times is not novel. The strongest midbrain response goes to *first-ever* sights: a new item silhouette, a new reveal animation, a never-seen aura. First-time-collected moments ("NEW!" plus a unique first-reveal sequence) and periodic new reveal variants should outperform simply making the same reveal rarer.

**F5.3 Breaks restore enjoyment (interrupted consumption)**
- Claim: Across six studies, TV programmes interrupted by commercial breaks were enjoyed *more*, although people preferred to avoid interruptions. The effect disappeared for people less prone to adaptation and for programmes that did not produce adaptation. In related work, a 3-minute massage interrupted by a 20-second break was rated more favourably, and people would pay more to repeat it. Breaks also make unpleasant experiences *more* irritating.
- Source: Nelson, Meyvis & Galak, "Enhancing the Television-Viewing Experience through Commercial Interruptions," *J Consumer Research* — [IDEAS/RePEc](https://ideas.repec.org/a/oup/jconrs/doi10.1086-597030.html); [PDF](https://interruptions.net/literature/Nelson-JConsumRes09.pdf); Nelson & Meyvis 2008 (massage), summarised in Quoidbach & Dunn — [PDF](https://dunn.psych.ubc.ca/wp-content/uploads/2015/05/combatting_hedonic_adaptation.pdf)
- Date: 2009; 2008
- Method: HUMAN-EXP
- Establishes: Hedonic adaptation happens within minutes, and a short break partly resets it.
- Does not establish: Optimal break length or frequency for games.
- Limitations: Consumer-behaviour lab studies; replication status not checked.
- Confidence: Medium
- Game implication: Spacing reveals between fights, sailing, and story beats, rather than chain-opening 30 chests back to back, should keep each reveal fresher. A "batch open" button that dumps everything at once is the enemy of per-reveal impact (useful as a convenience, but expect each reveal in a batch to feel smaller).

**F5.4 Finer categorisation slows satiation**
- Claim: Enjoyment fell more slowly with repetition when people categorised episodes specifically (for example "cherry," "orange") rather than generally ("jelly bean"). Finer labels direct attention to what is different about each episode, making repetition feel less repetitive. This held for sensory and cognitive experiences.
- Source: Redden, "Reducing Satiation: The Role of Categorization Level," *J Consumer Research* 34(5):624–634 — [IDEAS/RePEc](https://ideas.repec.org/a/oup/jconrs/v34y2008i5p624-634.html); [ScienceDaily](https://www.sciencedaily.com/releases/2008/01/080108133326.htm)
- Date: 2008
- Method: HUMAN-EXP (3–4 studies; sources disagree on count)
- Establishes: How an outcome is *framed and named* changes how fast it gets boring.
- Does not establish: Size of the effect in games.
- Confidence: Medium
- Game implication: Rather than "Common Sword #14," name and visually differentiate drops ("Barnacle Cutlass — Tide-Worn," "Gull-Feather Rapier"). Show what is distinctive about each (a stat roll, a variant, a set it belongs to). Sub-categories slow the flattening of 30–40 reveals per hour.

**F5.5 Unpredictability and uncertainty restore and prolong response**
- Claim: Human reward-region activity is higher for unpredictable reward sequences (F1.6, [Berns et al. 2001](https://pubmed.ncbi.nlm.nih.gov/11306631/)). Uncertainty after a positive event prolongs positive mood (F2.9b, [Wilson et al. 2005](https://dash.harvard.edu/handle/1/3153298)).
- Date / Method / Confidence: see F1.6 and F2.9.
- Game implication: Vary *which* reveal plays (and when special reveals occur) rather than tying one animation to one tier forever.

### Inferences
- **The habituation budget.** At 30–40 reveals per hour, most reveals should be fast (about 1–2 s) and varied. Long, cinematic treatment should be rare enough to stay surprising: tied to genuinely rare outcomes *and* first-time-ever moments. This follows from F5.1 and F5.2. The exact numbers are my extrapolation, not from a study.
- **Novelty and rarity are different levers.** Rarity raises value-surprise (Section 1). First-ever novelty engages the midbrain novelty response (F5.2). The biggest moments should combine both: a rare item the player has never seen, shown with a reveal sequence the player has never seen.
- **Interruptions are cheap.** A short gap between reveals (sailing, a fight) is likely to restore more enjoyment than a fancier effect on the 30th identical reveal.

### Gaps
- No study found that measured enjoyment across dozens of loot reveals within one session (a habituation curve for loot reveals specifically).
- I did not find work on how quickly novelty responses to *reveal animations* habituate, or how many variants are needed to keep freshness.
- Galak, Kruger & Loewenstein's work on consumption rate and variety was not retrieved in this session.

---

## 6. The peak-end rule and duration neglect: how a sequence is remembered

### Takeaway
Remembered evaluations of an episode are dominated by its most intense moment and its final moment. Duration has little effect. A 2022 meta-analysis confirms a large peak-end effect (r ≈ .58) and near-zero duration effect, but finds that the *overall average* predicts memory equally well. The rule weakens for long, multi-episode experiences. For a multi-stage reveal, the peak and the ending decide how the reveal is remembered.

### Cited Findings

**F6.1 Adding a milder ending makes a longer painful episode preferred (cold-water study)**
- Claim: 32 male students immersed one hand in 14 °C water for 60 s (short trial). The other hand did 60 s at 14 °C, then 30 s more while the water warmed from a mean of 14.1 °C to 15.2 °C (long trial). Real-time discomfort at 60 s was essentially identical (8.44 versus 8.34). Asked which to repeat, 22 of 32 (69%) chose the *longer* trial (p < .05). Among the 21 who felt a drop of at least 2 points at the end, 17 (81%) chose it. Choice correlated .80 with remembered overall discomfort and only .16 with remembered duration. The paper reports earlier work in which an unweighted combination of peak and end discomfort accounted for 94% of the variance in global evaluations, with duration adding only 3%. In colonoscopy, durations of 4 to 69 minutes did not significantly affect retrospective judgments.
- Source: Kahneman, Fredrickson, Schreiber & Redelmeier, "When More Pain Is Preferred to Less: Adding a Better End," *Psychological Science* 4(6):401–405 — [PDF](https://mrbartonmaths.com/resourcesnew/8.%20Research/Cognitive%20Psychology/When%20more%20pain%20is%20preferred%20to%20less.pdf) (read directly via text extraction)
- Date: 1993
- Method: HUMAN-EXP
- Establishes: Memory and choice follow peak and end, not total experienced utility.
- Does not establish: The same weighting for *pleasant* experiences (tested elsewhere; F6.2).
- Limitations: Small, all-male sample; pain, not pleasure.
- Confidence: High (classic, consistent with meta-analysis)
- Game implication: The final beat of a reveal (the hero shot of the item, its name, a satisfying "equip" or "add to crew" moment) carries disproportionate weight in memory. A reveal that peaks and then fizzles into a cluttered inventory screen is remembered worse.

**F6.2 Meta-analysis: peak-end is large and duration is nil, but the average is equally predictive**
- Claim: Across 174 effect sizes or samples, the peak-end effect on retrospective evaluations was large (r = 0.581, 95% CI 0.487–0.661) and robust across boundary conditions. It was comparable to the effect of the overall average, and stronger than trend, variability, beginning, trough, and duration effects. Duration's effect was essentially nil.
- Source: Alaybek et al., "All's well that ends (and peaks) well? A meta-analysis of the peak-end rule and duration neglect," *Organizational Behavior and Human Decision Processes* 170:104149 — [IDEAS/RePEc](https://ideas.repec.org/a/eee/jobhdp/v170y2022ics0749597822000334.html); [OSF data](https://osf.io/74tph)
- Date: 2022
- Method: META
- Establishes: Peak-end and duration neglect are robust across many settings, pleasant and unpleasant.
- Does not establish: That the peak and end are *better* predictors than the average.
- Limitations: Abstract-level reading; heterogeneity details not seen.
- Confidence: High
- Game implication: **OVERSIMPLIFICATION FLAG: "only the peak and end matter."** The average also predicts memory equally well, so a sagging middle still hurts. But extra *length* adds almost nothing to the memory. Longer reveals do not become better memories by being longer.

**F6.3 Limits: long, multi-episode experiences; most memorable moment; changing weights**
- Claim: Evaluations of multi-episode, day-long experiences did not follow the rule (Miron-Shatz 2009). Kemp et al. (2008) found the rule "not an outstandingly good predictor" of remembered value of a holiday; the *most memorable* moment predicted better. Peak effects may fade faster over time. In a randomised trial, colonoscopy patients whose procedure was extended by 3 minutes of milder discomfort rated it less unpleasant and were more likely to return (Redelmeier, Katz & Kahneman 2003). For binary sequences of events, a "streak-end rule" has been proposed (Kang, Daniels & Schweitzer 2022).
- Source: Summarised in [Wikipedia: Peak–end rule](https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule) (secondary); Redelmeier et al. 2003 — [PDF](https://sparq.stanford.edu/sites/g/files/sbiybj19021/files/media/file/redelmeier_et_al._2003_-_memories_of_colonoscopy.pdf)
- Date: 2003–2022
- Method: HUMAN-EXP (various); one randomised clinical trial
- Establishes: The rule is strongest for single, bounded episodes. For long sessions, other memory rules (most memorable moment, streaks) also apply.
- Does not establish: Which rule governs memory of a 1-hour play session.
- Limitations: Secondary summary for most claims.
- Confidence: Medium
- Game implication: Each reveal is a bounded episode, where peak-end applies well. A whole session is remembered more by its most memorable moment and streaks (for example, "three epics in a row"). Session design should create one standout moment, not many medium ones.

### Inferences
- **Peak placement in a multi-stage reveal.** The peak should be the true value revelation (the first moment the player *knows* they got something great). The end should be a clean, satisfying landing on the item itself (name, stats, the character holding it), not an abrupt cut to a menu.
- **Duration neglect plus habituation (Section 5) together argue against long reveals for ordinary results.** Extra seconds add little memory value and cost discounting and habituation.
- **Session level.** Peak-end at session scale is weaker (F6.3). Ending a session on a strong note (a guaranteed decent reward at the last voyage, a "best of session" recap) is plausible but unproven for games.

### Gaps
- No study found that tested peak-end on *game reward reveals* or *sequences of loot openings*.
- I did not verify the Miron-Shatz or Kemp papers directly.

---

## 7. Contrast and reference points: the value of a result depends on what came before and what was expected

### Takeaway
Feelings about an outcome come from comparing it with what could have happened and what was expected. Surprise multiplies these feelings: a surprising small win can feel better than an expected large one. The brain's value signal is itself range-relative. Adolescents show an exaggerated contrast (bigger responses to big rewards, smaller to small ones).

### Cited Findings

**F7.1 Decision affect theory: surprise amplifies elation and disappointment**
- Claim: Emotional reaction to an outcome depends on its utility, comparison with the foregone (counterfactual) outcome, and surprise. Surprise has a *multiplicative* effect on the elation or disappointment term, often modelled as (1 − subjective probability). Surprising wins were more pleasurable than expected wins, and surprising losses more painful. Reported example: a surprising $9 win can feel better than an expected $17 win. The same framework explains why Olympic bronze medallists can be happier than silver medallists (bronze compares to "no medal," silver to "gold").
- Source: Mellers, Schwartz, Ho & Ritov, "Decision Affect Theory," *Psychological Science* — [PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2015/07/1997---decision-affect-theory,-how-we-feel-about-risky-options.pdf); McGraw, Mellers & Tetlock 2005 — [PDF](https://leeds-faculty.colorado.edu/mcgrawp/pdf/mcgraw.mellers.tetlock.2005.pdf)
- Date: 1997; 2005
- Method: HUMAN-EXP plus THEORY (formal model)
- Establishes: Felt value = outcome × counterfactual comparison × surprise.
- Does not establish: The specific "$9 vs $17" figures. Those come from a secondary summary, not checked against the original tables.
- Limitations: Lab gambles with small stakes.
- Confidence: Medium-High for the model. Medium for specific numbers.
- Game implication: (1) Showing what *else* was possible (the other rewards in the chest's table) makes good results feel better *and* bad results feel worse. (2) A surprising upgrade ("this was a Wood chest... it's cracking gold!") can beat a bigger but expected reward. (3) Avoid displaying the item that was "almost" won next to a poor result. It turns the player into the silver medallist.

**F7.2 The brain's value signal is range-relative**
- Claim: Dopamine responses adapt to the expected range and variance of rewards signalled by a cue (F1.5).
- Source: Tobler et al. 2005 — [PDF](https://www.pdn.cam.ac.uk/system/files/documents/2005-tobler-science.pdf)
- Date / Method / Confidence: 2005 / ANIMAL / High
- Game implication: High-tier chests re-anchor expectations. A mid result from a Kraken chest will feel worse than the same mid result from a Driftwood chest. Each chest tier needs its own floor that feels appropriate to that tier.

**F7.3 Adolescents: exaggerated contrast between large and small rewards**
- Claim: Children 7–11, adolescents 13–17, and adults 23–29 (fMRI). Adolescent nucleus accumbens activity showed an exaggerated response to *large* rewards relative to children and adults, and *decreased* activity for *small* rewards compared with other groups. Adolescents responded faster on large-reward trials.
- Source: Galván et al., "Earlier development of the accumbens relative to orbitofrontal cortex might underlie risk-taking behavior in adolescents," *J Neurosci* 26(25):6885–6892 — [PMC6673830](https://pmc.ncbi.nlm.nih.gov/articles/PMC6673830)
- Date: 2006
- Method: HUMAN-EXP (fMRI, cross-sectional)
- Establishes: In this task, teen reward responses were more contrastive: big rewards loomed larger and small ones smaller.
- Does not establish: Generality across tasks. A separate study found gain-magnitude tracking elevated in *early* adolescence then declining ([PMC6123516](https://pmc.ncbi.nlm.nih.gov/articles/PMC6123516)).
- Limitations: Small groups (about 12–16 per group); cross-sectional.
- Confidence: Medium
- Game implication: For a young audience, small rewards are likely to feel especially flat and big ones especially intense. This raises both the appeal of rare-drop chasing and the duty to avoid exploiting it (Section 8).

### Inferences
- **Context engineering is a strong, cheap lever.** What the player saw just before (the chest tier, the possible table, the last few drops) changes how the result feels as much as the result itself.
- **Counterfactual display is double-edged.** Showing the full prize table raises the peak for good results and the sting for bad ones (F7.1). An honest version shows odds up front and does not stage the "almost" item at the moment of a bad result.

### Gaps
- Loss aversion figures (for example, losses weighted about twice gains) and successive-contrast effects (Crespi-style) are relevant but were not researched or verified in this session.
- No study found on reference-point shifts across a streak of chest openings within a session.

---

## 8. Children and teens (about ages 9–17): reward sensitivity and loot-box risk

### Takeaway
Reward-region responsiveness rises through adolescence and, in one longitudinal study, peaks around age 16. Puberty and peers both increase it. Teens respond especially strongly to large rewards and to being watched by peers. Loot-box spending correlates with problem-gambling symptoms (pooled r ≈ .26), including in 16–18-year-olds. A quarter of UK 11–16-year-olds reported paying to open loot boxes in 2022. All the evidence is correlational. The direction of cause is unknown.

### Cited Findings

**F8.1 Adolescent peak in reward-region responding**
- Claim: A longitudinal study places the peak of ventral-striatum response to reward feedback around age 16. A three-wave study (ages 8–29) reported an adolescent peak in nucleus accumbens reward activity linked to rising reward drive in early to mid adolescence. Meta-analyses show adolescents use the same striatal hub as adults, with greater concordance in ventral and dorsal striatum. Pubertal development is theorised to contribute.
- Source: Braams, van Duijvenvoorde, Peper & Crone, *J Neurosci* 35(18) — [doi:10.1523/JNEUROSCI.4764-14.2015](https://doi.org/10.1523/JNEUROSCI.4764-14.2015) (cited via later reviews; not opened); Schreuders et al. 2018 (cited in review); ALE meta-analysis — [PMC4618189](https://pmc.ncbi.nlm.nih.gov/articles/PMC4618189); review citing Silverman et al. 2015 — [PMC7469823](https://pmc.ncbi.nlm.nih.gov/articles/PMC7469823); puberty review — [PMC10904160](https://pmc.ncbi.nlm.nih.gov/articles/PMC10904160)
- Date: 2015–2024
- Method: HUMAN-EXP (longitudinal fMRI), META, REVIEW
- Establishes: Mid-adolescence is a period of heightened neural reward responsiveness on average.
- Does not establish: A single "peak age" that holds for every reward signal. Magnitude tracking may peak earlier (F7.3 note).
- Limitations: Task-dependent; I found no age-based meta-analysis pinning the peak.
- Confidence: Medium
- Game implication: A 9–17 audience spans the rise and peak of reward sensitivity. Reward intensity that is fine for adults may be stronger for this group.

**F8.2 Peers amplify adolescent reward responses and risk-taking**
- Claim: In a driving-simulation "stoplight" task, the presence of peers increased risk-taking in adolescents but not adults. During peer observation, adolescents showed greater activity in ventral striatum and orbitofrontal cortex, and this activity predicted later risk-taking. Merely believing a peer was watching from another room was enough.
- Source: Chein, Albert, O'Brien, Uckert & Steinberg, "Peers increase adolescent risk taking by enhancing activity in the brain's reward circuitry," *Developmental Science* 14(2):F1–F10 — [PMC3075496](https://pmc.ncbi.nlm.nih.gov/articles/PMC3075496)
- Date: 2011
- Method: HUMAN-EXP (fMRI)
- Establishes: Social observation boosts teen reward-circuit responses.
- Does not establish: Effects for game reveals. A later review suggested the task may be especially sensitive to sensation seeking.
- Limitations: Single task; modest sample.
- Confidence: Medium
- Game implication: Shared or broadcast reveals (crew watching, server-wide announcements of legendary pulls) likely amplify teen reward responses and the drive to chase. Social reveals are strong for fun and need limits around anything purchasable.

**F8.3 Loot-box spending correlates with problem gambling, including in older teens**
- Claim: (a) In 1,155 UK 16–18-year-olds, the link between loot-box spending and problem gambling was "moderate to large" (η² = 0.120). Only three studies had looked at adolescents at that time. (b) Meta-analysis: pooled r = 0.26 between loot-box spending and problem-gambling symptoms (0.37 after trim-and-fill for publication bias), from 15 studies, and r = 0.25 with excessive gaming. (c) A separate meta-synthesis: pooled r ≈ .27. All studies are cross-sectional.
- Source: (a) Zendle, Meyer & Over, "Adolescents and loot boxes," *Royal Society Open Science* — [PMC6599795](https://pmc.ncbi.nlm.nih.gov/articles/PMC6599795); (b) Garea et al., *International Gambling Studies* 21(3):460–479 — [IDEAS/RePEc](https://ideas.repec.org/a/taf/intgms/v21y2021i3p460-479.html); (c) Spicer et al. — [PDF](https://www.open-access.bcu.ac.uk/14466/1/Spicer_Loot_Boxes_Problem_Gambling_2021.pdf)
- Date: 2019; 2021; 2021
- Method: SURVEY; META; META-synthesis
- Establishes: A replicated, small-to-moderate association.
- Does not establish: That loot boxes *cause* problem gambling. The reverse (people prone to gambling buy loot boxes) or a third factor could explain it.
- Limitations: Self-report; cross-sectional; mostly older teens and adults.
- Confidence: High for the association. Unknown for causation.
- Game implication: Paid random chests are the specific risk factor in the literature. Earned, non-purchasable chests sit outside it.

**F8.4 How many children pay to open loot boxes (UK)**
- Claim: In 2022, 24% of UK 11–16-year-olds (base 2,299) reported having paid to open loot boxes, packs, or chests. Of those, 74% had done so in the last 12 months. Boys 37% versus girls 11%. In 2019, of the 52% aware of in-game items, 44% reported paying to open loot boxes. Among those who paid and recalled the money source, 49% used birthday or Christmas money.
- Source: UK Gambling Commission, *Young People and Gambling 2022* — [report page](https://www.gamblingcommission.gov.uk/report/young-people-and-gambling-2022/ypg-2022-online-gambling-awareness-and-use-of-in-game-items-in-video-games); 2019 release — [news](https://www.gamblingcommission.gov.uk/news/article/gambling-commission-publishes-the-2019-young-people-and-gambling-report)
- Date: 2019; 2022
- Method: SURVEY (school-based, Ipsos)
- Establishes: Paying to open loot boxes is common among UK 11–16-year-olds, especially boys.
- Does not establish: Harm, or rates outside the UK.
- Limitations: Self-report. The 2019 page was partly garbled in the search snippet.
- Confidence: Medium-High (2022). Medium (2019).
- Game implication: A pirate game aimed at 9–17 should assume a large share of players are minors who would pay if offered, and design chest economics to be safe for that audience.

### Inferences
- **The same features that make reveals thrilling (large-reward contrast, peers watching, variable rewards, celebratory sensory feedback) are amplified in this age band.** The ethical line the literature supports: keep the *thrill* on earned rewards. Do not attach real-money purchase to random outcomes. Do not use near-miss staging or loss-disguising celebration. Show odds.
- **OVERSIMPLIFICATION FLAG: "teen brains have no brakes / teens are just more reward-hungry."** Galván et al. found teens *less* responsive to small rewards (F7.3), the peer effect depends on context (F8.2), and the peak age differs by which signal is measured (F8.1). "Contrast-hungry and socially amplified" is closer to the data than "uniformly more reward-hungry."
- **OVERSIMPLIFICATION FLAG: "loot boxes cause gambling addiction."** The association is robust but correlational (F8.3).

### Gaps
- I found little direct neuroimaging on ages 9–12 for game-like reward reveals specifically. Most data are 13+ or ages pooled.
- No study found on children's physiological responses to loot-box *animations*. Larche et al. used university students.
- The dual-systems model debate (Steinberg versus critics) was not researched in depth here.
- No data on non-UK child loot-box participation were retrieved.

---

### Cross-cutting design rules suggested by the evidence (inferences, not findings)
1. **Put the news early.** The first trustworthy cue (tier colour, crack, glow) carries the dopamine prediction-error burst (F1.2, F4.7). Make it clear and well staged.
2. **Then a short live window.** Hold a seconds-long window where the top outcome is still possible (F2.1, F2.4, F4.7). Fill it with imaginable possibility, not blank waiting (F2.5, F2.6).
3. **Upgrades early, landing clean.** Positive surprises early boost the remaining anticipation (F2.7). End on a strong, clear hero beat (F6.1).
4. **Scale length and spectacle to true value and to novelty.** Common = fast and varied; rare = longer; first-ever = unique (F5.1, F5.2, F6.2).
5. **Honest celebration.** Sensory intensity rises monotonically with true value. No win fanfare on duplicates or losses, no fake near-misses (F4.1–F4.6).
6. **Fight habituation with novelty, subcategories, and spacing,** not with more of the same (F5.2–F5.4).
7. **Leave ~5–6 s after a big reveal** before prompting the next open (F4.7 post-reinforcement pauses).
8. **Protect minors.** Earned rather than purchased random rewards, visible odds, skip options, no pressure loops around peers (F8.2–F8.4).
