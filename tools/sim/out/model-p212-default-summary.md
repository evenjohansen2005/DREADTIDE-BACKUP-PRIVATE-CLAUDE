# Paper model summary: p212-default

## Stamp

- commit `0745bfb45191efcb99dc58b38a77f5a3c5d9f114` (dirty tree: src or tools differ from the commit)
- date 2026-10-26T03:54:21Z, Lune 0.10.5
- solved training.k = 0.06812 (anchor passes 6, converged true)
- overrides: none
- the full knob table is `stamp.knobs` in `model-p212-default.json`

## Milestones per type

| milestone | type | target | predicted | status |
|---|---|---|---|---|
| arc3_cleared | active | at most 1 online h | 0.3833 online h | PASS |
| arc3_cleared | regular | at most 1 online h | 0.3 online h | PASS |
| arc3_cleared | idler | at most 8.5 online h | 0.3 online h | PASS |
| arc3_cleared | casual | at most 0.6667 online h | 0.3 online h | PASS |
| first_rebirth | active | day 1-2 | 8.8 day | FAIL |
| first_rebirth | regular | day 3-5 | 14 day | FAIL |
| first_rebirth | idler | about day 5 (+-15%) | 25 day | FAIL |
| first_rebirth | casual | day 8-14 | 35.25 day | FAIL |
| arc13_cleared | active | about day 4 (+-15%) | 10.02 day | FAIL |
| arc13_cleared | regular | day 12-16 | 13 day | PASS |
| arc13_cleared | idler | about day 20 (+-15%) | 13.05 day | FAIL |
| arc13_cleared | casual | day 36-56 | 32.2 day | FAIL |
| prestige5_paradise | active | about day 5 (+-15%) | 10.96 day | FAIL |
| prestige5_paradise | regular | day 18-20 | 17.04 day | FAIL |
| prestige5_paradise | idler | about day 28 (+-15%) | 26.02 day | PASS |
| prestige5_paradise | casual | no target | 59.25 day | NO-TARGET |
| final_arc | active | about day 7 (+-15%) | 15.5 day | FAIL |
| final_arc | regular | day 21-28 | 24.5 day | PASS |
| final_arc | idler | about day 35 (+-15%) | 31 day | PASS |
| final_arc | casual | about day 90 (+-15%) | 77 day | PASS |

## Walls (the regular)

The model exports the wall rows, not every stage's wall. Mean arrival: the band rows and the training-only row. p90 arrival (the p10 build): the Determination row and the training-only p90 row.

| row | target | predicted | status | note |
|---|---|---|---|---|
| walls.band1 | at most 0.08333 h | 0.05 h | PASS | longest: stage 10 |
| walls.band2 | at most 1 h | 0.5 h | PASS | longest: stage 22 |
| walls.band3 | at most 2 h | 1 h | PASS | longest: stage 55 |
| walls.band4 | at most 6 h | 3.933 h | PASS | longest: stage 69 |
| training_only_clearability | at most 2x | 2.826 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 2.826x at stage 26; 3 stages over 2x: 16, 20, 26; 0 never clear |
| training_only_clearability_p90 | at most 2x | never x | INFO | never. OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 9.909x at stage 41; 76 stages over 2x: 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 48, 49, 50, 51, 52, 53, 54, 56, 57, 59, 60, 61, 63, 64, 65, 70, 71, 72, 74, 75, 76, 77, 79, 80, 81, 82, 84, 85, 86, 87, 89, 90, 91, 92; 22 never clear: 9, 11, 12, 70, 71, 72, 74, 75, 76, 77, 79, 80, 81, 82, 84, 85, 86, 87, 89, 90, 91, 92 |
| walls_determination | at most 2x | 2.826 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 2.826x at stage 26; over 2x at stages 10, 13, 16, 26; exactly on the limit (a pass, by <=) at stages 43, 49 |
| walls.spender | 0.35-0.65 of the regular's walls (about half) | 1.367 x | FAIL | judged on band 2; band 1 0.333 (0.01667 h over 0.05 h), band 2 1.367 (0.6833 h over 0.5 h), band 3 0.933 (0.9333 h over 1 h), band 4 0.314 (1.233 h over 3.933 h) |

## Gacha

Tier-or-better wait per category, in rolls and in days at each type's rolls per category per day. Rate = tier-or-better pulls per day over the 4 categories.

| tier | type | rolls/day | mean rolls | p10 | p90 | mean days | p10 days | p90 days | rate/day |
|---|---|---|---|---|---|---|---|---|---|
| Legendary | active | 30.5 | 24.89 | 4 | 50 | 0.8161 | 0.1311 | 1.639 | 4.902 |
| Legendary | regular | 25.5 | 24.89 | 4 | 50 | 0.9761 | 0.1569 | 1.961 | 4.098 |
| Legendary | idler | 10.38 | 24.89 | 4 | 50 | 2.399 | 0.3855 | 4.819 | 1.667 |
| Legendary | casual | 7.583 | 24.89 | 4 | 50 | 3.282 | 0.5275 | 6.593 | 1.219 |
| Mythical | active | 30.5 | 127.8 | 21 | 260 | 4.191 | 0.6885 | 8.525 | 0.9544 |
| Mythical | regular | 25.5 | 127.8 | 21 | 260 | 5.013 | 0.8235 | 10.2 | 0.7979 |
| Mythical | idler | 10.38 | 127.8 | 21 | 260 | 12.32 | 2.024 | 25.06 | 0.3246 |
| Mythical | casual | 7.583 | 127.8 | 21 | 260 | 16.86 | 2.769 | 34.29 | 0.2373 |
| Secret | active | 30.5 | 1368 | 210 | 2864 | 44.86 | 6.885 | 93.9 | 0.08916 |
| Secret | regular | 25.5 | 1368 | 210 | 2864 | 53.66 | 8.235 | 112.3 | 0.07454 |
| Secret | idler | 10.38 | 1368 | 210 | 2864 | 131.9 | 20.24 | 276 | 0.03033 |
| Secret | casual | 7.583 | 1368 | 210 | 2864 | 180.4 | 27.69 | 377.7 | 0.02217 |

- fold bracket, Legendary-or-better mean: 22.01 to 26.18 rolls (higher tiers at luck x1 and at the full luck; the chain's own mean 24.89). A bracket, not a bound: it leaves out pity spikes.
- fold bracket, Mythical-or-better mean: 119.3 to 130.6 rolls (higher tiers at luck x1 and at the full luck; the chain's own mean 127.8). A bracket, not a bound: it leaves out pity spikes.
- Monte Carlo agreement (the independent review's joint run, 3M rolls): L+ 24.99 and M+ 128.28 against the folded 24.89 and 127.8, so the fold error is about 0.5%. Phase 4 measures the joint process.
- legendary_per_day: 3.3 per day against 2-5 a day across all categories (PASS)
- mythical_wait: 5.53 days against a Mythical every 5-9 days per category (PASS)
- secret_pity: 117.6 days against at least 90 days (PASS)

## Rebirth

replayRewards is an upper bound: every re-paid first clear is invested at once into the kept training (printed only; no row or verdict reads it)

### active

- schedule (taken): #1 day 3 (u 12.55 h), #2 day 5 (u 22.73 h), #3 day 7 (u 32.53 h), #4 day 9 (u 42.57 h), #5 day 11 (u 50.08 h)
- due at u (h): 7.5, 11, 14.5, 18, 21.5
- replay ratio per rebirth: 0.6375, 0.7136, 0.7619, 0.7409, 0.6186

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 9 | 13 | 0.006542 | 0.006209 | 0.008009 | 5 |  |
| 2 | at | 11 | 13 | 0.007478 | 0.004649 | 0.008905 | 5 |  |
| 3 | at | 13 | 13 | 0.006907 | 0.006291 | 0.008322 | 5 |  |
| 4 | at | 15 | 13 | 0.007748 | 0.001166 | 0.009031 | 5 |  |
| 5 | at | 17 | 13 | 0.01199 | 0.001147 | 0.01326 | 5 |  |
| 6 | at | 18 | 18 | 0.001502 | 0.001135 | 0.002769 | 5 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4613 | 0.01353 | 2.99 |
| 2 | 0.2624 | 0.04879 | 0.4613 | 0.01144 | 3.17 |
| 3 | 0.2624 | 0 | 0.4613 | 0.008583 | 3.503 |
| 4 | 0.2624 | 0.009901 | 0.4613 | 0.001175 | 3.655 |
| 5 | 0.2624 | -6.939e-18 | 0.4613 | 0.001152 | 3.759 |

### regular

- schedule (taken): #1 day 4 (u 8 h), #2 day 7 (u 14 h), #3 day 10 (u 20 h), #4 day 13 (u 26 h), #5 day 16 (u 32 h)
- due at u (h): 8, 14, 20, 26, 32
- replay ratio per rebirth: 0.4362, 0.5639, 0.5028, 0.5, 0.6486

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 14 | 13 | 0.009407 | 0.009428 | 0.0124 | 2 |  |
| 2 | at | 17 | 13 | 0.0119 | 0.006272 | 0.01473 | 2 |  |
| 3 | at | 20 | 13 | 0.01013 | 0.006206 | 0.01288 | 2 |  |
| 4 | at | 23 | 13 | 0.01093 | 0.002902 | 0.01354 | 2 |  |
| 5 | at | 25 | 13 | 0.0168 | 0.002224 | 0.01932 | 2 |  |
| 6 | at | 27 | 18 | 0.0002716 | 0.002187 | 0.002725 | 2 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4613 | 0.01281 | 2.99 |
| 2 | 0.2624 | 0.04879 | 0.4613 | 0.009805 | 3.17 |
| 3 | 0.2624 | 0 | 0.4613 | 0.001181 | 3.503 |
| 4 | 0.2624 | 0.009901 | 0.4613 | 0.001144 | 3.707 |
| 5 | 0.2624 | -6.939e-18 | 0.4613 | 0.001112 | 3.759 |

### idler

- schedule (taken): #1 day 5 (u 42.5 h), #2 day 10 (u 85 h), #3 day 15 (u 127.5 h), #4 day 19 (u 161.5 h), #5 day 24 (u 204 h)
- due at u (h): 42.5, 81.6, 120.7, 159.8, 198.9
- replay ratio per rebirth: 0.6, 0.6024, 0.9833, 0.6645, 0.5092

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 25 | 13 | 0.001355 | 0.001284 | 0.00163 | 8.5 |  |
| 2 | at | 25 | 13 | 0.001837 | 0.001282 | 0.002113 | 8.5 |  |
| 3 | at | 25 | 13 | 0.002405 | 0.000657 | 0.00269 | 8.5 |  |
| 4 | at | 25 | 13 | 0.003647 | 0.001277 | 0.003934 | 8.5 |  |
| 5 | at | 28 | 13 | 0.005133 | 0.006436 | 0.007242 | 8.5 |  |
| 6 | never | - | - | - | - | - | - |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.5272 | 0.01423 | 3.223 |
| 2 | 0.2624 | 0.04879 | 0.5272 | 0.01249 | 3.446 |
| 3 | 0.2624 | 0 | 0.5272 | 0.01057 | 3.596 |
| 4 | 0.2624 | 0.009901 | 0.5272 | 0.008454 | 3.65 |
| 5 | 0.2624 | -6.939e-18 | 0.5272 | 0.001177 | 3.702 |

### casual

- schedule (taken): #1 day 11 (u 3.667 h), #2 day 23 (u 7.397 h), #3 day 34 (u 11.13 h), #4 day 45 (u 14.86 h), #5 day 56 (u 18.59 h)
- due at u (h): 3.667, 7.397, 11.13, 14.86, 18.59
- replay ratio per rebirth: 0.5556, 0.7524, 0.6613, 0.601, 0.7568

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 36 | 13 | 0.02415 | 0.01008 | 0.0297 | 0.3333 |  |
| 2 | at | 44 | 13 | 0.0246 | 0.0244 | 0.03143 | 0.3333 |  |
| 3 | at | 56 | 13 | 0.02394 | 0.01034 | 0.02931 | 0.3333 |  |
| 4 | at | 66 | 13 | 0.02883 | 0.005554 | 0.03367 | 0.3333 |  |
| 5 | at | 75 | 13 | 0.04031 | 0.01804 | 0.04636 | 0.3333 |  |
| 6 | at | 85 | 18 | 0.004362 | 0.004073 | 0.008891 | 0.3333 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4613 | 0.01338 | 3.022 |
| 2 | 0.2624 | 0.04879 | 0.5272 | 0.0103 | 3.391 |
| 3 | 0.2624 | 0 | 0.5272 | 0.001179 | 3.596 |
| 4 | 0.2624 | 0.009901 | 0.5272 | 0.001142 | 3.65 |
| 5 | 0.2624 | -6.939e-18 | 0.5272 | 0.001105 | 3.702 |

## Flags

### impossible (0)

### conflict (18)

- **active_speed** (targets: arc13_cleared.active, arc13_cleared.regular)
  - the active clears arc 13 at 1.3x the regular's speed (target 3.5x) on 1.62x its daily income-hours and 1.2x its rolls; multiplying the active-only sources (the fishing share of active play, fishing and dungeon rolls) by 7.76 brings its arc 13 to day 4, which puts active play at 7.21x the job, outside section 3's 1.5-2x. Section 5's suspicion: active speed needs active-only roll and gear sources
  - numbers: activeArc13Day = 10.02, incomeHoursRatio = 1.623, ratioPredicted = 1.298, ratioTarget = 3.5, regularArc13Day = 13, rollsRatio = 1.196, x = 7.765, xLimit = 50
  - proposal: active-only sources x7.76 (sources.fishCastSec = 31.06, supply.activeDrops.perActiveH = 7.765)

- **idler_vs_regular** (targets: arc13_cleared.idler, arc13_cleared.regular) [owner-fixed knob: reported, not proposed]
  - the idler clears arc 13 on day 13.05 against about day 20 (the regular: day 13.00); AFK pay of 0.595x the job would put it there, but AFK pay is owner-fixed at 1x (section 3), so this is reported, not proposed
  - numbers: afkPay = 1, afkPayNeeded = 0.595, idlerArc13Day = 13.05, regularArc13Day = 13, targetDay = 20

- **rebirth_mvt** (targets: first_rebirth.active, first_rebirth.regular, first_rebirth.idler, first_rebirth.casual)
  - the regular's first rebirth is worth it on day 14 at arc 13 (target day 3-5) with a full per-rebirth value V = 3.73 ln m (legacy, shop, kept T1, rolls, re-paid first clears; an upper bound: the re-paid clears count as invested at once). The rule is (a) r_cycle > r_now and (b) a gain over not rebirthing at the same time. A pure power law (ln F = alpha ln t, alpha = 1.31) has no time scale: r_now = alpha / t and a rebirth's r_cycle = V / t, so (a) says yes at every t (V >= alpha) or at none. A finite day comes from a time scale the law lacks: every line reaches the level cap on day 14.50 of a run without rebirth, after which r_now falls to the rolls alone and the rebirth pays; first-rebirth targets missed by: active, regular, idler, casual
  - numbers: alpha = 1.31, arc = 13, day = 14, mvtDays = {"active":8.8,"casual":35.25,"idler":25,"regular":14}, regularTargetDays = [3,5], trainingMaxOutDay = 14.5, value = 3.726, verdict = at

- **rebirth_net_negative** (targets: arc13_cleared.active, arc13_no_rebirth.active, arc13_cleared.regular, arc13_no_rebirth.regular, arc13_cleared.idler, arc13_no_rebirth.idler, arc13_cleared.casual, arc13_no_rebirth.casual)
  - rebirth is net-negative until arc 13 for every type: active day 10.02 with, 4.81 without; regular day 13.00 with, 7.09 without; idler day 13.05 with, 7.01 without; casual day 32.20 with, 19.25 without. The scheduled rebirths cost more arc-13 time than they give back, so §7's early first rebirth and its arc-13 days cannot both hold
  - numbers: active = {"withRebirths":10.016666666666667,"withoutRebirths":4.806666666666667}, casual = {"withRebirths":32.20000000000001,"withoutRebirths":19.250000000000004}, idler = {"withRebirths":13.050980392156863,"withoutRebirths":7.009803921568627}, regular = {"withRebirths":13,"withoutRebirths":7.091666666666669}

- **active_gate_bound** (targets: first_rebirth.active, arc13_cleared.active, prestige5_paradise.active, final_arc.active)
  - the active is gate-bound: 5 of its scheduled rebirths wait for their gate (the regular's frontier at that rebirth), not for its own schedule (rebirth 1 due day 1.50, gate stage 40 reached day 2.51; rebirth 2 due day 2.20, gate stage 48 reached day 4.55; rebirth 3 due day 2.90, gate stage 58 reached day 6.51; rebirth 4 due day 3.60, gate stage 67 reached day 8.51; rebirth 5 due day 4.30, gate stage 68 reached day 10.02), so its rebirth days and with them its arc-13 and Paradise days follow the regular's gates
  - numbers: late = 5, rebirths = [{"dueDay":1.5,"gateReachedDay":2.5100000000000007,"gateStage":40,"takenDay":2.5100000000000002},{"dueDay":2.2,"gateReachedDay":4.546666666666667,"gateStage":48,"takenDay":4.546666666666667},{"dueDay":2.9,"gateReachedDay":6.506666666666666,"gateStage":58,"takenDay":6.506666666666666},{"dueDay":3.6,"gateReachedDay":8.513333333333334,"gateStage":67,"takenDay":8.513333333333334},{"dueDay":4.3,"gateReachedDay":10.016666666666667,"gateStage":68,"takenDay":10.016666666666667}]

- **normal_stage_grind** (targets: reward_rhythm_median, arc13_cleared.regular)
  - the regular's longest normal stage stays 13.7/13.7 min (bands 2, 3) against the 3-min rhythm median: §7's arc-13 pace leaves the time between walls to normal stages. With 1-min normals and every boss at its band's maximum wall, arc 13 would come on day 6.59, against day 12-16
  - numbers: arc13Target = [12,16], bandsOver = [2,3], fastestArc13Day = 6.592, rhythmMedianMin = 3, stayByBandMin = [1.1,13.72213071477082,13.72213071477082,1]

- **secret_frequency** (targets: secret_pity)
  - 6.71 Secrets expected across 4 categories in the regular's first 90 days (25.5 rolls a day each, one in 1368) against at most 5 (section 2: a few times in a lifetime)
  - numbers: days = 90, expected = 6.709, max = 5, meanWait = 1368, rollsPerDay = 25.5

- **replay_ratio** (targets: replay_ratio, replay_cross_arc)
  - the replay after a rebirth takes up to 0.649 of the previous run (at most 0.25); after a single rebirth at any boss of arcs 2-13 it never falls to 0.25 (target arc 6-8)
  - numbers: byRebirth = [0.43617021276595747,0.5638629283489097,0.5027932960893856,0.5,0.6486486486486489], crossArc = never, crossArcTarget = [6,8], max = 0.25

- **train_only** (targets: training_only_clearability)
  - training alone does not clear every wall within 2x its target: OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 2.826x at stage 26; 3 stages over 2x: 16, 20, 26; 0 never clear
  - numbers: failing = [16,20,26], predicted = 2.826

- **jackpot** (targets: jackpot_rates)
  - a 10x catch comes less often than section 7 asks: 15 min at the 3 s floor
  - numbers: atCooldown = {"3":{"pass":true,"value":14.999999999999998},"5":{"pass":false,"value":25}}, predicted = 25

- **error_containment** (targets: error_containment)
  - a 10% knob change moves a milestone more than 20%: never. largest never at rebirth.mult at active.final; most influential: rebirth.mult never, training.k never, ladder.Mythical 0.550, ladder.Legendary 0.309, prices.upgradeMaxMin 0.249; 23 knobs move more than 10% (the fragile spots); over the limit: ladder.Legendary, ladder.Mythical, prices.upgradeMaxMin, rebirth.mult, training.k; knobs that move nothing (below the one-minute grid): nominal.g. "never" = beyond the 3x final-target horizon
  - numbers: over = ["ladder.Legendary","ladder.Mythical","prices.upgradeMaxMin","rebirth.mult","training.k"], predicted = never

- **graceful_failure** (targets: graceful_failure)
  - halved play stretches a milestone more than section 7 allows: largest after arc 3: 1.92x (arc 3 lies inside day 1 for a type that plays little: one missed active window then costs a whole day). active arc3 1.74 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), active arc13 1.42, active paradise 1.41, active final 1.42, regular arc3 2.00 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), regular arc13 1.58, regular paradise 1.32, regular final 1.31, idler arc3 28.56, idler arc13 1.92, idler paradise 1.15, idler final 1.16, casual arc3 1.67, casual arc13 1.29, casual paradise 1.05, casual final 1.04
  - numbers: largestAfterArc3 = 1.919, predicted = 28.56, ratios = {"active":{"arc13":1.4156405990016638,"arc3":1.7391304347826084,"final":1.4193548387096775,"paradise":1.4099756690997567},"casual":{"arc13":1.2888198757763973,"arc3":1.6666666666666665,"final":1.0389610389610389,"paradise":1.0542093630701281},"idler":{"arc13":1.9191706730769231,"arc3":28.555555555555554,"final":1.1612903225806452,"paradise":1.153556359252561},"regular":{"arc13":1.5833333333333333,"arc3":2,"final":1.3061224489795917,"paradise":1.324205378973105}}

- **fail.prestige5_paradise.regular** (targets: prestige5_paradise.regular)
  - prestige5_paradise.regular: 17.04 day against day 18-20
  - numbers: hi = 20, lo = 18, predicted = 17.04

- **fail.walls.spender** (targets: walls.spender)
  - walls.spender: 1.367 x against 0.35-0.65 of the regular's walls (about half) (judged on band 2; band 1 0.333 (0.01667 h over 0.05 h), band 2 1.367 (0.6833 h over 0.5 h), band 3 0.933 (0.9333 h over 1 h), band 4 0.314 (1.233 h over 3.933 h))
  - numbers: hi = 0.65, lo = 0.35, predicted = 1.367

- **fail.no_side_source_above_job** (targets: no_side_source_above_job)
  - no_side_source_above_job: 1.05 x job against at most 1x the job (fishing 0.8x at 5 s but 1.33x at the 3 s floor; a dungeon floor of 1 min pays 1.05x at floor 1 and more deeper (1 + 0.05 floor); play time per floor for 1x: floor 1: 1.05 min, floor 10: 1.5 min, floor 25: 2.25 min, floor 50: 3.5 min, floor 100: 6 min. One-off story and boss first-clear rewards are not side sources and are excluded)
  - numbers: hi = 1, predicted = 1.05

- **fail.reward_rhythm_p90** (targets: reward_rhythm_p90)
  - reward_rhythm_p90: 11.39 min against p90 gap at most 10 min (judged on the worst band (4); by band (min): band 1 0.46, band 2 6.22, band 3 5.66, band 4 11.39; pooled over the whole run 6.72)
  - numbers: hi = 10, predicted = 11.39

- **fail.efficiency_spread** (targets: efficiency_spread)
  - efficiency_spread: 19.18 x against at most 3x (arc3 19.2x (dead gear purchases: Common/Rare/Uncommon); arc13 1x (dead gear purchases: Common/Epic/Legendary/Mythical/Rare/Uncommon); paradise 1x (dead gear purchases: Common/Epic/Legendary/Mythical/Rare/Uncommon); final 1x (dead gear purchases: Common/Epic/Legendary/Mythical/Rare/Uncommon))
  - numbers: hi = 3, predicted = 19.18

- **fail.walls_determination** (targets: walls_determination)
  - walls_determination: 2.826 x against at most 2x (OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 2.826x at stage 26; over 2x at stages 10, 13, 16, 26; exactly on the limit (a pass, by <=) at stages 43, 49)
  - numbers: hi = 2, predicted = 2.826

### warning (4)

- **climb_split** (targets: final_arc.regular)
  - the climb at tau(93) is training x1999, build x8.01, legacy x4.27, gear x2.44 against section 14's x2000, x6, x4.3, x2; more than 25% off: build
  - numbers: at = {"build":8.009242821727339,"gear":2.44140625,"legacy":4.2698694999999995,"training":1999.1893063037173}, off = ["build"], want = {"build":6,"gear":2,"legacy":4.3,"training":2000}

- **final_boss_hp** (targets: fight_length)
  - the final boss at 10-20 turns of the anchor's damage at tau(93) (4.59e+06 a turn, crit included) has 4.59e+07-9.18e+07 HP against section 14's 4e+07-6e+07
  - numbers: damagePerTurn = 4.591e+06, hpHi = 9.182e+07, hpLo = 4.591e+07, turns = [10,20], want = [40000000,60000000]

- **spender_package** (targets: spender_mythical, spender_speed)
  - the spender's Mythical every 1-2 days is whale-only: 68.5 extra rolls per category per day = 54.8 Reroll x5 packs a day, 384 a week, 3.69x the regular's whole roll supply; with the 2x Beli pass the speed-up is 2.19x at arc 13
  - numbers: extraRollsPerDay = 68.5, incomeMult = 2, rerollX5PerDay = 54.8, rerollX5PerWeek = 383.6, solvedIncomeMult = 2.034, speedups = {"arc13":2.1879382889200554,"arc3":1.3846153846153846,"final":2.45,"paradise":2.449101796407176}, supplyMultiple = 3.686

- **rebirth_staircase** (targets: arc13_cleared.regular, error_containment, spender_speed)
  - a due rebirth is taken the instant it is due (an active minute, gate reached, saving held), even with the arc-13 boss minutes away, and the saving stops investing for the last 360 income-minutes before it. The regular's arc 13 (26 h) is cleared at the instant rebirth 4 is due, so a small change moves the clear across the rebirth: arc 13 is a staircase, not a slope (the shared sensitivity cliff: 15 knob-directions move arc 13 by exactly 0.157, the spender solve's jump, error_containment's FAIL). A policy interaction, not a bug; the rebirth policy is unchanged
  - numbers: arc13Day = 13, arc13U = 26, gapMin = 0, rebirth = 4, rebirthU = 26, sharedShift = 0.1571, sharedShiftKnobs = 15

## Deferred rows

| id | phase | measured by | target |
|---|---|---|---|
| first_fight_win | 3 | combat model | 90% win fight 1 in 3-4 turns |
| fight_length | 3 | combat model | normal fights 3-8 turns, bosses 10-20 |
| dominant_strategies | 4 | min-maxer bot | no strategy beats the regular by more than 1.5x |
| speed_budget | 6 | speed budget | spender 2-3x, no item most of it |
| onboarding_times | 4 | simulator times | first hit 10 s ... first boss 8-10 min (phases 4 and 5h) |
| return_hooks | 4 | simulator | 2 reasons to return within 24 h at every logout |

## Scenarios

### KeepT1Upgrades owned

- set: rebirth.keepT1Frac = 1; k = 0.06652; passes 3, converged true
- flags: active_speed, idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, secret_frequency, replay_ratio, climb_split, final_boss_hp, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.regular, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.reward_rhythm_p90, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 14 day (FAIL); arc13_cleared.regular 13 day (PASS); prestige5_paradise.regular 16.56 day (FAIL); final_arc.regular 24.5 day (PASS)

### JobEfficiency wired

- set: rebirthShop.CrewMaster.wired = true, rebirthShop.JobEfficiency1.wired = true, rebirthShop.JobEfficiency2.wired = true; k = 0.06808; passes 6, converged true
- flags: active_speed, idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, secret_frequency, replay_ratio, climb_split, final_boss_hp, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.regular, fail.walls.spender, fail.no_side_source_above_job, fail.reward_rhythm_p90, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 14 day (FAIL); arc13_cleared.regular 13 day (PASS); prestige5_paradise.regular 17.04 day (FAIL); final_arc.regular 24.5 day (PASS)

### no first-clear on replay

- set: rebirth.replayFirstClear = false; k = 0.06902; passes 4, converged true
- flags: active_speed, idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, secret_frequency, replay_ratio, climb_split, final_boss_hp, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.regular, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 14 day (FAIL); arc13_cleared.regular 13 day (PASS); prestige5_paradise.regular 17.46 day (FAIL); final_arc.regular 24.5 day (PASS)

### wallFill 1

- set: timeline.wallFill = 1; k = 0.06812; passes 4, converged true
- flags: active_speed, idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, secret_frequency, replay_ratio, climb_split, final_boss_hp, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.regular, fail.walls.spender, fail.no_side_source_above_job, fail.reward_rhythm_p90, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3833 online h (PASS); first_rebirth.regular 14 day (FAIL); arc13_cleared.regular 13 day (PASS); prestige5_paradise.regular 17 day (FAIL); final_arc.regular 24.5 day (PASS)

### tier unlocks

- set: training.tierUnlocks = true; k = 0.06763; passes 11, converged true
- flags: active_speed, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, secret_frequency, replay_ratio, climb_split, final_boss_hp, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.regular, fail.walls.spender, fail.no_side_source_above_job, fail.reward_rhythm_p90, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 10.25 day (FAIL); arc13_cleared.regular 13 day (PASS); prestige5_paradise.regular 16.73 day (FAIL); final_arc.regular 24.5 day (PASS)

### rebirth keeps training

- set: rebirth.keepTraining = 1; k = 0.06539; passes 2, converged true
- flags: active_speed, idler_vs_regular, rebirth_mvt, active_gate_bound, normal_stage_grind, secret_frequency, replay_ratio, training_saturation, climb_split, final_boss_hp, train_only, jackpot, graceful_failure, paradise_one_run, spender_package, rebirth_staircase, fail.prestige5_paradise.regular, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.beli_held, fail.reward_rhythm_p90, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 14.38 day (FAIL); arc13_cleared.regular 14 day (PASS); prestige5_paradise.regular 16.56 day (FAIL); final_arc.regular 17.77 day (FAIL)
