# Paper model summary: week-default

## Stamp

- commit `e569783c93cd5b6a3c11d1e5e4e8e068d82bb96d` (clean tree)
- date 2026-10-26T05:39:53Z, Lune 0.10.5
- solved training.k = 0.0811 (anchor passes 6, converged true)
- overrides: bands = [{"arcs":[1,3],"wallMax":{"min":5}},{"arcs":[4,9],"wallMax":{"min":20}},{"arcs":[10,13],"wallMax":{"sessions":1}},{"arcs":[14,18],"wallMax":{"days":0.5}}], rebirth.momentum = 6, rebirth.mult = 1.3, rebirth.prestige = 5, sources.afkPay = 1, sources.offlineCapH = {"free":4,"vip":8,"vipPlus":12}, sources.offlineRate = {"free":0.5,"vip":0.6,"vipPlus":0.75}, sources.spenderCapKey = vip, targets.arc13.active = {"about":2}, targets.arc13.casual = {"about":12}, targets.arc13.idler = {"about":4}, targets.arc13.regular = {"about":4}, targets.arc3.active = {"max":{"sessions":1}}, targets.arc3.casual = {"max":{"sessions":1}}, targets.arc3.idler = {"max":{"sessions":1}}, targets.arc3.regular = {"max":{"sessions":1}}, targets.final.active = {"hi":4,"lo":3}, targets.final.casual = {"about":21}, targets.final.idler = {"about":7}, targets.final.regular = {"about":7}, targets.firstRebirth.active = {"about":1}, targets.firstRebirth.casual = {"hi":4,"lo":3}, targets.firstRebirth.idler = {"hi":2,"lo":1}, targets.firstRebirth.regular = {"hi":2,"lo":1}, targets.paradise.active = {"about":2.5}, targets.paradise.casual = {"about":15}, targets.paradise.idler = {"about":5}, targets.paradise.regular = {"about":5}, types.active = {"activeH":3,"afkH":0,"gaps":2}, types.casual = {"activeH":0.5,"afkH":0,"gaps":1}, types.idler = {"activeH":1,"afkH":10,"gaps":1}, types.regular = {"activeH":1.25,"afkH":0.25,"gaps":2} (--owner-override)
- the full knob table is `stamp.knobs` in `model-week-default.json`

## Milestones per type

| milestone | type | target | predicted | status |
|---|---|---|---|---|
| arc3_cleared | active | at most 1.5 online h | 0.3333 online h | PASS |
| arc3_cleared | regular | at most 0.75 online h | 0.3 online h | PASS |
| arc3_cleared | idler | at most 11 online h | 0.3 online h | PASS |
| arc3_cleared | casual | at most 0.5 online h | 0.3 online h | PASS |
| first_rebirth | active | about day 1 (+-15%) | 10 day | FAIL |
| first_rebirth | regular | day 1-2 | 13 day | FAIL |
| first_rebirth | idler | day 1-2 | never day | FAIL |
| first_rebirth | casual | day 3-4 | 1.5 day | FAIL |
| arc13_cleared | active | about day 2 (+-15%) | 2.483 day | FAIL |
| arc13_cleared | regular | about day 4 (+-15%) | 4.711 day | FAIL |
| arc13_cleared | idler | about day 4 (+-15%) | 6.014 day | FAIL |
| arc13_cleared | casual | about day 12 (+-15%) | 5.733 day | FAIL |
| prestige5_paradise | active | about day 2.5 (+-15%) | 2.861 day | PASS |
| prestige5_paradise | regular | about day 5 (+-15%) | 5.622 day | PASS |
| prestige5_paradise | idler | about day 5 (+-15%) | 7.026 day | FAIL |
| prestige5_paradise | casual | about day 15 (+-15%) | 14.93 day | PASS |
| final_arc | active | day 3-4 | 3.683 day | PASS |
| final_arc | regular | about day 7 (+-15%) | 6.056 day | PASS |
| final_arc | idler | about day 7 (+-15%) | 7.064 day | PASS |
| final_arc | casual | about day 21 (+-15%) | 16 day | FAIL |

## Walls (the regular)

The model exports the wall rows, not every stage's wall. Mean arrival: the band rows and the training-only row. p90 arrival (the p10 build): the Determination row and the training-only p90 row.

| row | target | predicted | status | note |
|---|---|---|---|---|
| walls.band1 | at most 0.08333 h | 0.05 h | PASS | longest: stage 10 |
| walls.band2 | at most 0.3333 h | 0.1667 h | PASS | longest: stage 22 |
| walls.band3 | at most 0.75 h | 0.01667 h | PASS | longest: stage 63 |
| walls.band4 | at most 0.75 h | 0.2 h | PASS | longest: stage 88 |
| training_only_clearability | at most 2x | 5.31 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 5.31x at stage 19; 4 stages over 2x: 19, 20, 21, 76; 0 never clear |
| training_only_clearability_p90 | at most 2x | never x | INFO | never. OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 9.954x at stage 56; 73 stages over 2x: 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19, 20, 21, 22, 23, 24, 25, 28, 29, 30, 31, 32, 33, 34, 35, 38, 39, 40, 41, 42, 46, 47, 48, 51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 67, 70, 71, 72, 74, 76, 77, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93; 17 never clear: 11, 12, 19, 20, 28, 46, 47, 67, 70, 71, 72, 76, 77, 89, 90, 91, 92 |
| walls_determination | at most 2x | 3.183 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 3.183x at stage 22; over 2x at stages 10, 22; exactly on the limit (a pass, by <=) at stages 13, 83, 88 |
| walls.spender | 0.35-0.65 of the regular's walls (about half) | 1 x | FAIL | judged on band 3; band 1 0.333 (0.01667 h over 0.05 h), band 2 0.800 (0.1333 h over 0.1667 h), band 3 1.000 (0.01667 h over 0.01667 h), band 4 0.083 (0.01667 h over 0.2 h) |

## Gacha

Tier-or-better wait per category, in rolls and in days at each type's rolls per category per day. Rate = tier-or-better pulls per day over the 4 categories.

| tier | type | rolls/day | mean rolls | p10 | p90 | mean days | p10 days | p90 days | rate/day |
|---|---|---|---|---|---|---|---|---|---|
| Legendary | active | 28.5 | 24.89 | 4 | 50 | 0.8733 | 0.1404 | 1.754 | 4.58 |
| Legendary | regular | 17.5 | 24.89 | 4 | 50 | 1.422 | 0.2286 | 2.857 | 2.812 |
| Legendary | idler | 15.75 | 24.89 | 4 | 50 | 1.58 | 0.254 | 3.175 | 2.531 |
| Legendary | casual | 9.375 | 24.89 | 4 | 50 | 2.655 | 0.4267 | 5.333 | 1.507 |
| Mythical | active | 28.5 | 127.8 | 21 | 260 | 4.485 | 0.7368 | 9.123 | 0.8918 |
| Mythical | regular | 17.5 | 127.8 | 21 | 260 | 7.305 | 1.2 | 14.86 | 0.5476 |
| Mythical | idler | 15.75 | 127.8 | 21 | 260 | 8.116 | 1.333 | 16.51 | 0.4928 |
| Mythical | casual | 9.375 | 127.8 | 21 | 260 | 13.64 | 2.24 | 27.73 | 0.2934 |
| Secret | active | 28.5 | 1368 | 210 | 2864 | 48.01 | 7.368 | 100.5 | 0.08331 |
| Secret | regular | 17.5 | 1368 | 210 | 2864 | 78.19 | 12 | 163.7 | 0.05116 |
| Secret | idler | 15.75 | 1368 | 210 | 2864 | 86.88 | 13.33 | 181.8 | 0.04604 |
| Secret | casual | 9.375 | 1368 | 210 | 2864 | 146 | 22.4 | 305.5 | 0.02741 |

- fold bracket, Legendary-or-better mean: 22.01 to 26.18 rolls (higher tiers at luck x1 and at the full luck; the chain's own mean 24.89). A bracket, not a bound: it leaves out pity spikes.
- fold bracket, Mythical-or-better mean: 119.3 to 130.6 rolls (higher tiers at luck x1 and at the full luck; the chain's own mean 127.8). A bracket, not a bound: it leaves out pity spikes.
- Monte Carlo agreement (the independent review's joint run, 3M rolls): L+ 24.99 and M+ 128.28 against the folded 24.89 and 127.8, so the fold error is about 0.5%. Phase 4 measures the joint process.
- legendary_per_day: 2.265 per day against 2-5 a day across all categories (PASS)
- mythical_wait: 8.057 days against a Mythical every 5-9 days per category (PASS)
- secret_pity: 171.4 days against at least 90 days (PASS)

## Rebirth

replayRewards is an upper bound: every re-paid first clear is invested at once into the kept training (printed only; no row or verdict reads it)

### active

- schedule (taken): #1 day 2 (u 3.217 h), #2 day 2 (u 4.3 h), #3 day 2 (u 5.2 h), #4 day 3 (u 6.317 h), #5 day 3 (u 7.45 h)
- due at u (h): 3, 3.9, 4.8, 5.7, 6.6
- replay ratio per rebirth: 0.1917, 0.1846, 0.4074, 0.5821, 0.2206

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 10 | 13 | 0.008781 | 0.00191 | 0.01094 | 3 |  |
| 2 | at | 11 | 13 | 0.01156 | 0.001905 | 0.01371 | 3 |  |
| 3 | at | 10 | 13 | 0.01286 | 0.002031 | 0.015 | 3 |  |
| 4 | at | 11 | 13 | 0.0124 | 0.001898 | 0.01452 | 3 |  |
| 5 | at | 10 | 13 | 0.01753 | 0.01979 | 0.02041 | 3 |  |
| 6 | at | 10 | 18 | 0.002477 | 0.001902 | 0.004611 | 3 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.3899 | 0.06652 | 3.503 |
| 2 | 0.2624 | 0 | 0.3899 | 0.1188 | 3.949 |
| 3 | 0.2624 | 0.04879 | 0.4679 | 0.01413 | 4.041 |
| 4 | 0.2624 | 0.009901 | 0.4679 | 0.01353 | 4.395 |
| 5 | 0.2624 | -6.939e-18 | 0.4679 | 0.01308 | 4.518 |

### regular

- schedule (taken): #1 day 2 (u 2.25 h), #2 day 3 (u 3.3 h), #3 day 3 (u 4.35 h), #4 day 4 (u 5.7 h), #5 day 5 (u 7.067 h)
- due at u (h): 2.25, 3.3, 4.35, 5.4, 6.45
- replay ratio per rebirth: 0.2609, 0.45, 0.4286, 0.2222, 0.3171

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 13 | 13 | 0.01476 | 0.01405 | 0.02269 | 1.5 |  |
| 2 | at | 15 | 13 | 0.01601 | 0.002699 | 0.01869 | 1.5 |  |
| 3 | at | 15 | 13 | 0.01735 | 0.002227 | 0.02 | 1.5 |  |
| 4 | at | 14 | 13 | 0.01879 | 0.002153 | 0.02137 | 1.5 |  |
| 5 | at | 14 | 13 | 0.02977 | 0.002461 | 0.03236 | 1.5 |  |
| 6 | at | 14 | 18 | 0.003901 | 0.005007 | 0.006678 | 1.5 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4679 | 0.07994 | 3.975 |
| 2 | 0.2624 | 0 | 0.4679 | 0.04718 | 4.041 |
| 3 | 0.2624 | 0.04879 | 0.4679 | 0.01411 | 4.144 |
| 4 | 0.2624 | 0.009901 | 0.5459 | 0.01339 | 4.326 |
| 5 | 0.2624 | -6.939e-18 | 0.5459 | 0.01272 | 4.449 |

### idler

- schedule (taken): #1 day 2 (u 22 h), #2 day 3 (u 33 h), #3 day 4 (u 33.9 h), #4 day 6 (u 55.02 h), #5 day 7 (u 66.15 h)
- due at u (h): 16.5, 24.2, 31.9, 39.6, 47.3
- replay ratio per rebirth: never, never, 11.22, 0.02841, 0.03743

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | never | - | - | - | - | - | - |  |
| 2 | never | - | - | - | - | - | - |  |
| 3 | never | - | - | - | - | - | - |  |
| 4 | at | 16 | 13 | 0.002348 | 0.0002752 | 0.002683 | 11 |  |
| 5 | at | 16 | 13 | 0.004079 | 0.001868 | 0.004413 | 11 |  |
| 6 | at | 21 | 18 | 0.0003399 | 0.0002657 | 0.0006547 | 11 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.5459 | 0.06608 | 3.982 |
| 2 | 0.2624 | 0 | 0.7018 | 0.01434 | 3.919 |
| 3 | 0.2624 | 0.04879 | 0.3899 | 0.01379 | 4.184 |
| 4 | 0.2624 | 0.009901 | 0.7018 | 0.01284 | 4.192 |
| 5 | 0.2624 | -6.939e-18 | 0.7018 | 0.01209 | 4.314 |

### casual

- schedule (taken): #1 day 4 (u 1.75 h), #2 day 6 (u 2.9 h), #3 day 9 (u 4.05 h), #4 day 11 (u 5.2 h), #5 day 13 (u 6.35 h)
- due at u (h): 1.75, 2.9, 4.05, 5.2, 6.35
- replay ratio per rebirth: 0.1685, 0.5373, 0.403, 0.2687, 0.1343

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | immediately | 2 | 5 | 0.2428 | 1.909 | 2.685 | 0.5 |  |
| 2 | at | 27 | 13 | 0.02657 | 0.003238 | 0.0307 | 0.5 |  |
| 3 | at | 27 | 13 | 0.0296 | 0.007648 | 0.03418 | 0.5 |  |
| 4 | at | 30 | 13 | 0.02938 | 0.006871 | 0.03387 | 0.5 |  |
| 5 | at | 31 | 13 | 0.04497 | 0.004576 | 0.04921 | 0.5 |  |
| 6 | at | 32 | 18 | 0.00569 | 0.005013 | 0.009922 | 0.5 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4679 | 0.06741 | 3.975 |
| 2 | 0.2624 | 0 | 0.4679 | 0.01407 | 4.392 |
| 3 | 0.2624 | 0.04879 | 0.5459 | 0.01315 | 4.323 |
| 4 | 0.2624 | 0.009901 | 0.5459 | 0.01243 | 4.387 |
| 5 | 0.2624 | -6.939e-18 | 0.5459 | 0.01155 | 4.449 |

## Flags

### impossible (0)

### conflict (40)

- **idler_vs_regular** (targets: arc13_cleared.idler, arc13_cleared.regular) [owner-fixed knob: reported, not proposed]
  - the idler clears arc 13 on day 6.01 against about day 4 (the regular: day 4.71); AFK pay of 1.33x the job would put it there, but AFK pay is owner-fixed at 1x (section 3), so this is reported, not proposed
  - numbers: afkPay = 1, afkPayNeeded = 1.326, idlerArc13Day = 6.014, regularArc13Day = 4.711, targetDay = 4

- **rebirth_mvt** (targets: first_rebirth.active, first_rebirth.regular, first_rebirth.idler, first_rebirth.casual)
  - the regular's first rebirth is worth it on day 13 at arc 13 (target day 1-2) with a full per-rebirth value V = 4.79 ln m (legacy, shop, kept T1, rolls, re-paid first clears; an upper bound: the re-paid clears count as invested at once). The rule is (a) r_cycle > r_now and (b) a gain over not rebirthing at the same time. A pure power law (ln F = alpha ln t, alpha = 1.55) has no time scale: r_now = alpha / t and a rebirth's r_cycle = V / t, so (a) says yes at every t (V >= alpha) or at none. A finite day comes from a time scale the law lacks: every line reaches the level cap on day 13.00 of a run without rebirth, after which r_now falls to the rolls alone and the rebirth pays; first-rebirth targets missed by: active, regular, idler, casual
  - numbers: alpha = 1.55, arc = 13, day = 13, mvtDays = {"active":10,"casual":1.5,"idler":"never","regular":13}, regularTargetDays = [1,2], trainingMaxOutDay = 13, value = 4.785, verdict = at

- **rebirth_net_negative** (targets: arc13_cleared.active, arc13_no_rebirth.active, arc13_cleared.regular, arc13_no_rebirth.regular, arc13_cleared.idler, arc13_no_rebirth.idler, arc13_cleared.casual, arc13_no_rebirth.casual)
  - rebirth is net-negative until arc 13 for every type: active day 2.48 with, 1.67 without; regular day 4.71 with, 2.40 without; idler day 6.01 with, 2.02 without; casual day 5.73 with, 4.83 without. The scheduled rebirths cost more arc-13 time than they give back, so §7's early first rebirth and its arc-13 days cannot both hold
  - numbers: active = {"withRebirths":2.4833333333333334,"withoutRebirths":1.6722222222222223}, casual = {"withRebirths":5.733333333333333,"withoutRebirths":4.833333333333333}, idler = {"withRebirths":6.013636363636365,"withoutRebirths":2.0196969696969695}, regular = {"withRebirths":4.711111111111111,"withoutRebirths":2.4}

- **active_gate_bound** (targets: first_rebirth.active, arc13_cleared.active, prestige5_paradise.active, final_arc.active)
  - the active is gate-bound: 5 of its scheduled rebirths wait for their gate (the regular's frontier at that rebirth), not for its own schedule (rebirth 1 due day 1.00, gate stage 36 reached day 1.07; rebirth 2 due day 1.30, gate stage 48 reached day 1.43; rebirth 3 due day 1.60, gate stage 54 reached day 1.73; rebirth 4 due day 1.90, gate stage 67 reached day 2.11; rebirth 5 due day 2.20, gate stage 68 reached day 2.48), so its rebirth days and with them its arc-13 and Paradise days follow the regular's gates
  - numbers: late = 5, rebirths = [{"dueDay":1,"gateReachedDay":1.0722222222222222,"gateStage":36,"takenDay":1.0722222222222222},{"dueDay":1.3,"gateReachedDay":1.4333333333333333,"gateStage":48,"takenDay":1.4333333333333333},{"dueDay":1.5999999999999999,"gateReachedDay":1.7333333333333334,"gateStage":54,"takenDay":1.7333333333333334},{"dueDay":1.9000000000000001,"gateReachedDay":2.1055555555555556,"gateStage":67,"takenDay":2.1055555555555556},{"dueDay":2.1999999999999997,"gateReachedDay":2.4833333333333334,"gateStage":68,"takenDay":2.4833333333333334}]

- **normal_stage_grind** (targets: reward_rhythm_median, arc13_cleared.regular)
  - the regular's longest normal stage stays 3.97/3.97/3.37 min (bands 2, 3, 4) against the 3-min rhythm median: §7's arc-13 pace leaves the time between walls to normal stages. With 1-min normals and every boss at its band's maximum wall, arc 13 would come on day 3.62, against about day 4
  - numbers: arc13Target = [4], bandsOver = [2,3,4], fastestArc13Day = 3.622, rhythmMedianMin = 3, stayByBandMin = [1.1,3.968644310782353,3.968644310782353,3.3749999999999973]

- **replay_ratio** (targets: replay_ratio, replay_cross_arc)
  - the replay after a rebirth takes up to 0.45 of the previous run (at most 0.25); the ratio first falls to 0.25 after a rebirth at arc 2 (target arc 6-8)
  - numbers: byRebirth = [0.2608695652173913,0.45,0.42857142857142866,0.22222222222222213,0.31707317073170743], crossArc = 2, crossArcTarget = [6,8], max = 0.25

- **wall_over_max** (targets: walls.band2)
  - idler: stage 14 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 14, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 15 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 15, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 17 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 17, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 18 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 18, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 19 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 19, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 20 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 20, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 21 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 21, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 23 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 23, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 24 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 24, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 25 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 25, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 27 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 27, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 28 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 28, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 29 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 29, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 31 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 31, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 32 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 32, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 33 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 33, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 34 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 34, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 35 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 35, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 36 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 36, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 38 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 38, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 39 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 39, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 40 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 40, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 41 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 41, type = idler

- **wall_over_max** (targets: walls.band2)
  - idler: stage 42 stays 0.582 h, over its band's wall of 0.333 h
  - numbers: stage = 42, type = idler

- **train_only** (targets: training_only_clearability)
  - training alone does not clear every wall within 2x its target: OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 5.31x at stage 19; 4 stages over 2x: 19, 20, 21, 76; 0 never clear
  - numbers: failing = [19,20,21,76], predicted = 5.31

- **jackpot** (targets: jackpot_rates)
  - a 10x catch comes less often than section 7 asks: 15 min at the 3 s floor
  - numbers: atCooldown = {"3":{"pass":true,"value":14.999999999999998},"5":{"pass":false,"value":25}}, predicted = 25

- **error_containment** (targets: error_containment)
  - a 10% knob change moves a milestone more than 20%: largest 0.821 at training.k at idler.arc13; most influential: training.k 0.821, ladder.Legendary 0.401, ladder.Mythical 0.401, prices.rebirthMin 0.401, prices.upgradeL1Min 0.401; 12 knobs move more than 10% (the fragile spots); over the limit: ladder.Legendary, ladder.Mythical, prices.rebirthMin, prices.upgradeL1Min, prices.upgradeMaxMin, rebirth.creditsPer, rebirth.mult, sources.bossFirstMin, sources.fishCastSec, sources.offlineRate, sources.storyFirstMin, training.k; knobs that move nothing (below the one-minute grid): nominal.g, supply.afkTrickle.full. "never" = beyond the 3x final-target horizon
  - numbers: over = ["ladder.Legendary","ladder.Mythical","prices.rebirthMin","prices.upgradeL1Min","prices.upgradeMaxMin","rebirth.creditsPer","rebirth.mult","sources.bossFirstMin","sources.fishCastSec","sources.offlineRate","sources.storyFirstMin","training.k"], predicted = 0.8214

- **graceful_failure** (targets: graceful_failure)
  - halved play stretches a milestone more than section 7 allows: largest after arc 3: 3.37x (arc 3 lies inside day 1 for a type that plays little: one missed active window then costs a whole day). active arc3 1.80 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), active arc13 1.62, active paradise 1.67, active final 1.62, regular arc3 2.00 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), regular arc13 1.63, regular paradise 1.69, regular final 1.67, idler arc3 2.00 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), idler arc13 1.66, idler paradise 1.71, idler final 1.84, casual arc3 1.89, casual arc13 3.37, casual paradise 1.60, casual final 1.59
  - numbers: largestAfterArc3 = 3.366, predicted = 3.366, ratios = {"active":{"arc13":1.6152125279642058,"arc3":1.8,"final":1.616892911010558,"paradise":1.6660194174757224},"casual":{"arc13":3.366279069767435,"arc3":1.8888888888888888,"final":1.5937499999999962,"paradise":1.5959821428571392},"idler":{"arc13":1.6649029982363315,"arc3":2,"final":1.8434148434148432,"paradise":1.7131766228164764},"regular":{"arc13":1.6297169811320753,"arc3":2,"final":1.6733944954128432,"paradise":1.689723320158101}}

- **fail.prestige5_paradise.idler** (targets: prestige5_paradise.idler)
  - prestige5_paradise.idler: 7.026 day against about day 5 (+-15%) (OWNER-OPEN: rolls assume AFK playtime is active-only (only the capped trickle counts))
  - numbers: hi = 5.75, lo = 4.25, predicted = 7.026

- **fail.final_arc.casual** (targets: final_arc.casual)
  - final_arc.casual: 16 day against about day 21 (+-15%) (OWNER-PROVISIONAL: the casual's rebirth spacing rests on its Paradise placement (the regular's relative position between arc 13 and the final arc))
  - numbers: hi = 24.15, lo = 17.85, predicted = 16

- **fail.walls.spender** (targets: walls.spender)
  - walls.spender: 1 x against 0.35-0.65 of the regular's walls (about half) (judged on band 3; band 1 0.333 (0.01667 h over 0.05 h), band 2 0.800 (0.1333 h over 0.1667 h), band 3 1.000 (0.01667 h over 0.01667 h), band 4 0.083 (0.01667 h over 0.2 h))
  - numbers: hi = 0.65, lo = 0.35, predicted = 1

- **fail.no_side_source_above_job** (targets: no_side_source_above_job)
  - no_side_source_above_job: 1.05 x job against at most 1x the job (fishing 0.8x at 5 s but 1.33x at the 3 s floor; a dungeon floor of 1 min pays 1.05x at floor 1 and more deeper (1 + 0.05 floor); play time per floor for 1x: floor 1: 1.05 min, floor 10: 1.5 min, floor 25: 2.25 min, floor 50: 3.5 min, floor 100: 6 min. One-off story and boss first-clear rewards are not side sources and are excluded)
  - numbers: hi = 1, predicted = 1.05

- **fail.efficiency_spread** (targets: efficiency_spread)
  - efficiency_spread: 22.7 x against at most 3x (arc3 22.7x (dead gear purchases: Common/Rare/Uncommon); arc13 13.3x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon); paradise 8.22x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon); final 6.68x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon))
  - numbers: hi = 3, predicted = 22.7

- **fail.walls_determination** (targets: walls_determination)
  - walls_determination: 3.183 x against at most 2x (OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 3.183x at stage 22; over 2x at stages 10, 22; exactly on the limit (a pass, by <=) at stages 13, 83, 88)
  - numbers: hi = 2, predicted = 3.183

### warning (3)

- **final_boss_hp** (targets: fight_length)
  - the final boss at 10-20 turns of the anchor's damage at tau(93) (3.21e+06 a turn, crit included) has 3.21e+07-6.41e+07 HP against section 14's 4e+07-6e+07
  - numbers: damagePerTurn = 3.207e+06, hpHi = 6.414e+07, hpLo = 3.207e+07, turns = [10,20], want = [40000000,60000000]

- **spender_package** (targets: spender_mythical, spender_speed)
  - the spender's Mythical every 1-2 days is whale-only: 76.5 extra rolls per category per day = 61.2 Reroll x5 packs a day, 428 a week, 5.37x the regular's whole roll supply; with the 2x Beli pass the speed-up is 1.27x at arc 13
  - numbers: extraRollsPerDay = 76.5, incomeMult = 2, rerollX5PerDay = 61.2, rerollX5PerWeek = 428.4, solvedIncomeMult = 64, speedups = {"arc13":1.2694610778443114,"arc3":1.3846153846153846,"final":1.2358276643990935,"paradise":1.216346153846155}, supplyMultiple = 5.372

- **rebirth_staircase** (targets: arc13_cleared.regular, error_containment, spender_speed)
  - a due rebirth is taken the instant it is due (an active minute, gate reached, saving held), even with the arc-13 boss minutes away, and the saving stops investing for the last 360 income-minutes before it. The regular's arc 13 (7.067 h) is cleared at the instant rebirth 5 is due, so a small change moves the clear across the rebirth: arc 13 is a staircase, not a slope (the shared sensitivity cliff: 12 knob-directions move arc 13 by exactly 0.401, the spender solve's jump, error_containment's FAIL). A policy interaction, not a bug; the rebirth policy is unchanged
  - numbers: arc13Day = 4.711, arc13U = 7.067, gapMin = 0, rebirth = 5, rebirthU = 7.067, sharedShift = 0.4012, sharedShiftKnobs = 12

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

- set: rebirth.keepT1Frac = 1; k = 0.07992; passes 3, converged true
- flags: idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, replay_ratio, final_boss_hp, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, train_only, jackpot, spender_package, rebirth_staircase, fail.prestige5_paradise.idler, fail.final_arc.regular, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 0.6667 day (FAIL); arc13_cleared.regular 4.678 day (FAIL); prestige5_paradise.regular 5.589 day (PASS); final_arc.regular 5.867 day (FAIL)

### JobEfficiency wired

- set: rebirthShop.CrewMaster.wired = true, rebirthShop.JobEfficiency1.wired = true, rebirthShop.JobEfficiency2.wired = true; k = 0.08096; passes 6, converged true
- flags: idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, replay_ratio, final_boss_hp, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.idler, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 13 day (FAIL); arc13_cleared.regular 4.711 day (FAIL); prestige5_paradise.regular 5.622 day (PASS); final_arc.regular 6.1 day (PASS)

### no first-clear on replay

- set: rebirth.replayFirstClear = false; k = 0.08383; passes 13, converged false
- flags: active_speed, idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, replay_ratio, final_boss_hp, anchor_not_converged, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, train_only, jackpot, graceful_failure, spender_package, rebirth_staircase, fail.prestige5_paradise.idler, fail.final_arc.idler, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 13 day (FAIL); arc13_cleared.regular 4.711 day (FAIL); prestige5_paradise.regular 5.622 day (PASS); final_arc.regular 6.367 day (PASS)

### wallFill 1

- set: timeline.wallFill = 1; k = 0.08103; passes 6, converged true
- flags: idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, replay_ratio, final_boss_hp, train_only, jackpot, spender_package, rebirth_staircase, fail.prestige5_paradise.idler, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3833 online h (PASS); first_rebirth.regular 13 day (FAIL); arc13_cleared.regular 4.711 day (FAIL); prestige5_paradise.regular 5.622 day (PASS); final_arc.regular 6.1 day (PASS)

### tier unlocks

- set: training.tierUnlocks = true; k = 0.08093; passes 6, converged true
- flags: idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, replay_ratio, final_boss_hp, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, train_only, jackpot, spender_package, rebirth_staircase, fail.prestige5_paradise.idler, fail.final_arc.casual, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 8.5 day (FAIL); arc13_cleared.regular 4.689 day (FAIL); prestige5_paradise.regular 5.6 day (PASS); final_arc.regular 6.222 day (PASS)

### rebirth keeps training

- set: rebirth.keepTraining = 1; k = 0.07167; passes 2, converged true
- flags: idler_vs_regular, rebirth_mvt, rebirth_net_negative, active_gate_bound, normal_stage_grind, replay_ratio, final_boss_hp, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, wall_over_max, train_only, jackpot, spender_package, rebirth_staircase, fail.prestige5_paradise.idler, fail.final_arc.regular, fail.walls.spender, fail.no_side_source_above_job, fail.efficiency_spread, fail.walls_determination
- regular: arc3_cleared.regular 0.3 online h (PASS); first_rebirth.regular 0.6667 day (FAIL); arc13_cleared.regular 4.667 day (FAIL); prestige5_paradise.regular 5.578 day (PASS); final_arc.regular 5.856 day (FAIL)
