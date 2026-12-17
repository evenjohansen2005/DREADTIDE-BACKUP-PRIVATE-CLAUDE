# Reward science (dopamine, anticipation, loot) and Roblox rules for paid random items

Researched 2026-12-15. Strength tags: **SOLID** = replicated, mainstream, or primary official text; **MODERATE** = peer-reviewed but small, contested, or single-lab; **WEAK** = analogy, opinion, journalism, forum posts, or single small study. "Background" = from the researcher's prior knowledge of a well-known paper, not re-fetched this session; check before quoting.

## 1. Reward prediction error, the cue taking over, uncertainty (Fiorillo), wanting vs liking (Berridge)

### Takeaway
That dopamine neurons signal reward prediction error, and that the burst moves from the reward to the earliest reliable cue, is solid. That they also ramp up under uncertainty (peaking at 50% odds) is real data but its reading is debated. "Wanting" and "liking" being separable is well supported in animals. The pop version ("dopamine = pleasure") is wrong.

### Cited Findings
- **SOLID (Background).** Schultz, Dayan & Montague, *Science* 1997 (275:1593). Dopamine neurons fire to an unexpected reward. After learning they fire to the predicting cue and not to the reward. They dip below baseline when an expected reward is left out. This is the basis of reward prediction error (RPE) and temporal-difference models, and it has been replicated across species and methods for about 25 years. — [Schultz et al. 1997, doi](https://doi.org/10.1126/science.275.5306.1593)
- **MODERATE.** Fiorillo, Tobler & Schultz, *Science* 2003. Besides the phasic RPE response, they found "a gradual increase in activity until the potential time of reward" that tracked uncertainty and peaked at p = 0.5. — [PubMed 12649484 (2003)](https://pubmed.ncbi.nlm.nih.gov/12649484/); [PDF](https://www.pdn.cam.ac.uk/system/files/documents/2003-fiorillo-science.pdf)
- **Contested.** Niv, Duff & Dayan (2005) argued that the ramp could be an artifact of averaging over trials, with standard TD learning explaining it and no single-trial ramp. Fiorillo et al. replied that sustained activation does show up within single trials. — [Niv et al. commentary, Behav Brain Funct 2005](https://dx.doi.org/10.1186/1744-9081-1-7); [PMC6671259](https://pmc.ncbi.nlm.nih.gov/articles/PMC6671259)
- **SOLID for the core distinction, debated in the details.** Berridge & Robinson's incentive salience: dopamine turns a "liked" thing into a "wanted" one. Dopamine drives wanting (motivation, cue pull) more than liking (hedonic pleasure). — [Berridge & Robinson, TINS (2003)](https://www.d.umn.edu/~rlloyd/MySite/Mind-Body/Dopamine%20&%20Drug%20Abuse/Incentive%20Motivation%20TINs.pdf)
- **Unification.** Other work argues that RPE and incentive salience fit into one computational model, so they are not strictly rival theories. — [PMC3229637](https://pmc.ncbi.nlm.nih.gov/articles/PMC3229637)

### Inferences
- In a loot reveal, the motivational peak sits on the cue that predicts the outcome (a chest glow or rarity colour), not on the item. An escalating signal that reliably predicts rarity will become the exciting moment, and the item becomes the confirmation.
- Odds near 50/50 within a reveal step create the most suspense, for example "will this one upgrade?". Treat this as a design heuristic. Do not tell players "50% maximises dopamine": the neuroscience is about monkeys and juice, and the ramp's meaning is disputed.
- Wanting is not liking. A loop can drive compulsive "one more open" without anyone enjoying it. Track enjoyment (sentiment, voluntary return) separately from opens per session.

### Gaps
- I did not fetch Berridge's own recent critiques. Reported revisions to the "hedonic hotspot" findings were not checked.
- No direct human-game study ties dopamine timing to loot reveal length.

## 2. Variable vs fixed schedules; habituation

### Takeaway
"Variable ratio is the most compelling schedule" comes from animal operant work and gambling analogies. Direct evidence that it is the active ingredient in game loot is thin. Predictability does dull reward signals (RPE logic), but I found no game study that puts a number on habituation.

### Cited Findings
- **MODERATE (the analogy).** Drummond & Sauer argue that loot boxes rest on variable-ratio reinforcement, the same schedule that underpins gambling. — [Nature Hum Behav 2018](https://dx.doi.org/10.1038/s41562-018-0360-1)
- **WEAK as a distinguishing claim.** One study notes that nearly every gambling activity and every loot box purchase "relies on and feeds into operant conditioning and variable reinforcement schedules." That makes the label too broad to test. The same study found "moderate to strong evidence for a null effect" of loot-box exposure on risk-taking, and says there are "no direct experimental tests" of the gateway hypothesis. — [Sci Rep 2022](https://link.springer.com/10.1038/s41598-022-21222-3)
- **MODERATE.** In a lab study, post-reinforcement pauses (a measure of reward reactivity) were longer after boxes with rarer items. — [Larche et al., J Gambl Stud 2019/2021](https://link.springer.com/article/10.1007/s10899-019-09913-5)
- **WEAK.** An Australian Senate report repeats the variable-ratio argument from submitters. It is a policy document. — [APH Senate report ch.3 (2018)](https://aph.gov.au/Parliamentary_Business/Committees/Senate/Environment_and_Communications/Gamingmicro-transactions/Report/c03)
- **SOLID (in principle).** RPE theory: a fully predicted reward produces no phasic response at delivery (see §1, Schultz 1997).

### Inferences
- A good schedule mixes the two: a fixed, guaranteed floor (every chest gives something useful) with a variable top. The floor protects fairness. The variable top supplies surprise.
- Constant identical rewards will lose their punch. Vary the kind of reward (a cosmetic, a material, a crew member), not only the odds. This is a heuristic from prediction-error logic, not a measured game result.

### Gaps
- I found no controlled study comparing fixed and variable loot schedules on long-term retention or enjoyment in real games.

## 3. Near misses

### Takeaway
Near misses raise the urge to keep playing even though players find them unpleasant, mainly when the player feels in control. This is solid in gambling labs. Building fake near misses into paid random items is ethically indefensible, and regulators treat it that way in gambling.

### Cited Findings
- **SOLID-to-MODERATE.** Clark, Lawrence, Astley-Jones & Gray, *Neuron* 61:481–490 (Feb 2009), fMRI with n = 15. Near misses recruited striatum and insula, the same circuitry as wins. They were rated unpleasant but raised the desire to continue. The effect appeared only when participants had personal control over the gamble. Insula response correlated with gambling propensity. — [PMC2658737](https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737)
- **MODERATE.** In a follow-up, gambling severity predicted a larger midbrain (dopaminergic) response to near misses. — [PMC2929454](https://pmc.ncbi.nlm.nih.gov/articles/PMC2929454)
- Roblox requires that "all possible outcomes of a Paid Random Item must provide some benefit" (no pure losing outcomes). — [Roblox DevForum, 26 May 2026](https://devforum.roblox.com/t/clarifying-requirements-for-paid-random-items/4654622)

### Inferences
- In paid reveals, do not fake near misses, such as a spinner slowing on the legendary and then ticking off. It exploits the control-illusion effect, hits vulnerable players hardest, and fits poorly with Roblox's spirit of disclosure.
- Honest suspense is acceptable: the true outcome is decided first and the reveal stages it. On free, earned rewards the ethical bar is lower, but showing a "so close!" that never really happened is still deceptive.
- Do not give players fake "skill" or timing controls over a paid random outcome. Clark's finding says perceived control is what amplifies near-miss motivation.

### Gaps
- No study of near misses in kids' game loot specifically.

## 4. Pity / guaranteed systems

### Takeaway
I found no rigorous peer-reviewed study measuring how soft or hard pity changes satisfaction, spending, or perceived fairness. The evidence is industry practice, journalism, and one small modelling paper. Roblox treats pity as a probability modifier that must be shown numerically.

### Cited Findings
- **WEAK (single game, modelling).** An MDPI *Information* paper analysing Genshin Impact pull data argues the system becomes gambling-like past a point. It also warns that saving up toward pity can waste resources. — [MDPI Information 16(10):890 (2025)](https://www.mdpi.com/2078-2489/16/10/890)
- **WEAK (journalism).** Counting every failed pull, guaranteeing a specific Genshin character through pity costs about $444. Interviewed big spenders planned their spending around pity and waited months for targets. — [Kotaku (2022)](https://kotaku.com/genshin-impact-whales-hoyoverse-gacha-gambling-spending-1849734889)
- **WEAK (design blog).** A player near the pity threshold has a reason to keep pulling: the sunk-cost "pity carryover" effect. — [Substack: how to design gacha systems (undated)](https://kausthub.substack.com/p/how-to-design-gacha-systems)
- **SOLID (rule).** On Roblox, "items that modify odds (luck boosts, pity systems, rate-up scrolls) must have their effects numerically disclosed", and displayed odds must update while the item is active. If an outcome can only be won once, the remaining odds must update for that user. — [DevForum 26 May 2026](https://devforum.roblox.com/t/clarifying-requirements-for-paid-random-items/4654622); [Creator Hub paid random items (accessed 2026)](https://create.roblox.com/docs/production/monetization/paid-random-items)

### Inferences
- Pity has two edges. It caps bad-luck streaks, which is good for fairness. It also creates a "don't stop now" pull near the threshold. For a kid-heavy audience, a hard pity counter shown in plain view is the fair choice ("Legendary guaranteed within 3 more"). Pity that carries over between banners or expires adds pressure and should be avoided.
- For free or earned chests, a bad-luck protection counter is low-risk and improves perceived fairness. This is an inference: the counter is not tied to spending.

### Gaps
- No controlled study on pity and satisfaction or fairness. No public industry data on soft vs hard pity effects.

## 5. Loot boxes and young players

### Takeaway
The link between loot box spending and problem gambling severity is replicated but small and correlational. Direction of causality is unknown. Good-practice guidance centres on keeping paid loot boxes away from under-18s without parental consent, on odds transparency, and on refunds.

### Cited Findings
- **SOLID (replicated correlation).** Zendle & Cairns, PLOS ONE, 21 Nov 2018, n = 7,422. Loot box spending was linked to problem gambling severity (η² = 0.054). The study could not say whether loot boxes are a gateway or whether problem gamblers are drawn to them. — [PLOS ONE 2018](https://eprints.whiterose.ac.uk/139116/1/journal.pone.0206767.pdf)
- **SOLID.** A 2019 replication found η² = 0.051. — [PLOS ONE 2019](https://eprints.whiterose.ac.uk/143229/3/journal.pone.0213194.pdf)
- **MODERATE.** Drummond & Sauer, *Nature Human Behaviour* 2018 (Comment). Of 22 loot-box games released 2016–17, nearly half met five structural criteria for gambling. Many of these games were rated for minors. — [Nature Hum Behav 2(8):530 (2018)](https://dx.doi.org/10.1038/s41562-018-0360-1)
- **MODERATE.** A 2020 follow-up: problem gamblers spent about USD 25/month on loot boxes versus about USD 2.50 for people without symptoms (correlational). — [PMC7089530](https://pmc.ncbi.nlm.nih.gov/articles/PMC7089530)
- **MODERATE (null).** No experimental evidence that loot box exposure increases risk-taking. — [Sci Rep 2022](https://link.springer.com/10.1038/s41598-022-21222-3)
- **Good practice (SOLID as a description of the guidance).** UK Ukie / DCMS industry principles (18 July 2023): technical controls so under-18s cannot buy loot boxes without parent or guardian consent or knowledge; promotion of parental controls; an age-assurance panel; fair refunds; clear probability disclosure. Earned-only loot boxes are out of scope. A 2024–25 government review found the guidance "not fully effective". — [GOV.UK update](https://www.gov.uk/guidance/loot-boxes-in-video-games-update-on-improvements-to-industry-led-protections); [GOV.UK independent research](https://www.gov.uk/guidance/loot-boxes-independent-research-into-industry-led-principles)

### Inferences
- Roblox's audience skews young, so the safest default is that random rewards come from play (free, earned chests) and Robux buys known items or cosmetics. This is also the most portable option across regions.

### Gaps
- I did not retrieve Zendle's adolescent-specific papers (e.g. 2019, 16–18 year olds) or longitudinal studies.

## 6. Reveal design: build-up length, escalation, skip, "juice"

### Takeaway
There is no research-backed "ideal reveal length". Evidence on juice says moderate, legible feedback beats both none and extreme. One study found that amplified feedback reduced motivation, possibly by weakening the player's sense of agency.

### Cited Findings
- **MODERATE.** Kao (CHI 2024), "How does juicy game feedback motivate?": both no juice and extreme juice significantly lowered player experience. The relation is non-linear. — [Imperial Spiral (2024)](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)
- **MODERATE.** A study at KIT that varied feedback volume found that amplification unexpectedly reduced players' motives, possibly through reduced agency and competence. — [KIT publication (c. 2024)](https://publikationen.bibliothek.kit.edu/1000171104/152952099)
- **WEAK (preliminary poster).** Juul & Begy: players rated the juicy version higher but performed worse. — [Good Feedback for Bad Players? (2016)](https://adk.elsevierpure.com/en/publications/good-feedback-for-bad-players-a-preliminary-study-of-juicy-interf)
- **MODERATE.** Vibrotactile juice, both low and high, improved player experience compared with none. — [Waterloo Haptic Experience Lab](https://uwaterloo.ca/haptic-experience-lab/projects/juicy-haptic-design-vibrotactile-embellishments-can-improve)
- **MODERATE.** Too much juice hides which feedback actually matters mechanically. — [Lin et al. 2022](https://faculty.washington.edu/zkwen/articles/lin22features.pdf)
- **MODERATE.** Post-reinforcement pauses lengthen after rarer items (see §2), so rare outcomes naturally hold attention longer.

### Inferences (design heuristics, not proven numbers)
- Scale the build-up to rarity: common items get a short reveal, rare items get one extra beat, legendary gets the full sequence. Escalating signals (colour tier, shake, sound pitch) should be honest predictors of rarity, because per §1 the cue becomes the thrill. Never escalate and then deliver common on a paid item (see §3).
- Offer skip or fast-open after the first view of each tier, plus batch open. Repeated forced animations turn into friction as prediction error shrinks.
- Keep it legible: one clear rarity colour language, with screen shake reserved for the top tiers. Do not max out every channel.

### Gaps
- No peer-reviewed data on optimal reveal duration in seconds, or on skip-button effects on satisfaction.

## 7. Roblox platform rules and regional laws

### Takeaway
Roblox has required numerical odds disclosure for Robux-bought random items since 2019. It restricts paid random items per user through PolicyService, by region and age: UK under-18 in 2024, Australia in 2024, Brazil in 2026, plus Belgium and the Netherlands. It tightened the rules on 26 May 2026 (bundles, no losing outcomes, pity and luck disclosure, separate trading check).

### Cited Findings
- **SOLID (official).** 9 July 2019 announcement: developers "must indicate the actual numerical odds" for random items bought with Robux, directly or indirectly (for example, purchased coins). Rewards that are not paid are exempt. Compliance deadline: 8 Aug 2019, with moderation for non-compliance. — [DevForum, Roblox, 9 Jul 2019](https://devforum.roblox.com/t/guidelines-around-users-paying-for-random-virtual-items/307189)
- **SOLID (official, current docs).** Creator Hub, "Paid random items":
  - Scope covers capsules (wheels, eggs, chests), enhancements, combinations, and probability modifiers (luck boosts, pity).
  - Show all outcomes and their numerical odds before purchase. A bare (i) icon is not sufficient.
  - Percentages must sum to exactly 100%.
  - Shared odds can be stated once in a header.
  - Indirect currencies (keys, re-roll tokens, spin tickets) need disclosure before the currency is spent.
  - Odds must update dynamically under boosts.
  - Randomized rewards from non-paid actions need no disclosure.
  - `PolicyService:GetPolicyInfoForPlayerAsync()` returns `ArePaidRandomItemsRestricted` and `IsPaidItemTradingAllowed`.
  - Allowed treatments for restricted users: an earnable free path, a predetermined disclosed order, direct purchase at expected value (e.g. a 10 R$ box with 5% odds of a sword → sell the sword for 200 R$), hide the item, block with an error, or move the user away.
  - Restricted users must not trade random outcomes or other paid items.
  - [Creator Hub (accessed 2026-12)](https://create.roblox.com/docs/production/monetization/paid-random-items); [Randomized virtual items policy page](https://create.roblox.com/docs/production/monetization/randomized-virtual-items-policy)
- **SOLID (official).** 26 May 2026, "Clarifying Requirements for Paid Random Items" (live the same day):
  - A bundle containing a random item makes the whole bundle a paid random item.
  - Nested outcomes need odds.
  - "All possible outcomes … must provide some benefit."
  - Pity, luck and rate-up effects must be numerically disclosed.
  - "Eligibility for acquiring a Paid Random Item and eligibility for trading it are separate checks."
  - The Content Maturity questionnaire must reflect paid random items.
  - The named regulated markets for Player Emulator testing are Australia, Belgium, the Netherlands, the UK and Brazil. The list is set centrally and can change.
  - Confirmed violations mean the game is removed and the account suspended. Appeals go to human review.
  - [DevForum, 26 May 2026](https://devforum.roblox.com/t/clarifying-requirements-for-paid-random-items/4654622)
- **SOLID (official announcements; details from search summaries).**
  - UK users under 18 (Aug 2024): experiences that declared paid random items without using the API became unavailable to them. Accounts that are unverified or verified as under 18 count as restricted. — [DevForum UK update (2024)](https://devforum.roblox.com/t/update-on-paid-random-items-restriction-for-uk-users-under-18/3072183)
  - Australian users (Sep 2024). — [DevForum Australia update (2024)](https://devforum.roblox.com/t/update-on-paid-random-items-restriction-for-australian-users/3153602)
  - Brazil: under-18 from 17 Mar 2026, unverified adults from 31 Mar 2026 (from search summary; not opened directly).
- **WEAK.** A forum claim that paid random items are restricted by default for all users under 18 worldwide was not confirmed in official docs. Treat it as unverified. Design as if age-restricted users anywhere may be flagged.
- **Regional law (SOLID for the facts, MODERATE for enforcement).**
  - Belgium treats paid loot boxes as illegal gambling (2018 Gaming Commission position). Xiao's 2023 study found the ban weakly enforced: 82 of the top 100 grossing Belgian iPhone games still had loot boxes. — [Xiao, Stanford TTLF WP 110 (2023)](https://law.stanford.edu/wp-content/uploads/2023/12/TTLF-WP-110-Xiao.pdf); [Game Developer report](https://www.gamedeveloper.com/business/researcher-claims-belgium-s-loot-box-ban-is-ineffective-)
  - Netherlands: on 9 Mar 2022 the Council of State ruled that FIFA loot boxes are not a standalone game of chance under Dutch law, overturning the regulator's fine against EA. Roblox still lists the Netherlands as a regulated market. — [SCL (2022)](https://www.scl.org/12540-loot-boxes-are-not-gambling-under-dutch-law/)
  - UK: self-regulation through the 2023 Ukie principles (§5).
- **Roblox Community Standards / trading.** Beyond the trading rules above (outcomes of paid random items cannot be traded by ineligible users; trading eligibility is a separate check), I did not fetch the Community Standards text on gambling or real-money trading this session.

### Inferences
- Concrete compliance checklist for a loot chest sold for Robux, or for currency bought with Robux:
  1. An odds table with all items, numeric percentages summing to 100%, and a visible "Odds" label (not just an icon).
  2. Pity and luck boosts shown numerically and updated live.
  3. No outcome that gives nothing.
  4. A PolicyService check on every open, with a fallback (direct purchase at expected value, or the earned path).
  5. A separate trading check.
  6. Content Maturity questionnaire updated.
  7. Testing with the Player Emulator for AU/BE/NL/UK/BR.
- The simplest route is to keep random chests earned-only, which needs no disclosure and no restriction, and sell deterministic items for Robux. A paid "random" option is the higher-risk choice.

### Gaps
- The exact age rules worldwide (whether under-18 is a global default) are unconfirmed in official docs.
- I did not open the Brazil announcement directly. Belgium's legal basis was taken from the general record, not the regulator's own page.
- Community Standards wording on gambling and real-money trading was not fetched.
