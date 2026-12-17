# Paper model summary: week-m1-p5

## Stamp

- commit `e569783c93cd5b6a3c11d1e5e4e8e068d82bb96d` (clean tree)
- date 2026-10-26T05:40:08Z, Lune 0.10.5
- solved training.k = 0.08164 (anchor passes 6, converged true)
- overrides: bands = [{"arcs":[1,3],"wallMax":{"min":5}},{"arcs":[4,9],"wallMax":{"min":20}},{"arcs":[10,13],"wallMax":{"sessions":1}},{"arcs":[14,18],"wallMax":{"days":0.5}}], rebirth.momentum = 1, rebirth.mult = 1.3, rebirth.prestige = 5, sources.afkPay = 1, sources.offlineCapH = {"free":4,"vip":8,"vipPlus":12}, sources.offlineRate = {"free":0.5,"vip":0.6,"vipPlus":0.75}, sources.spenderCapKey = vip, targets.arc13.active = {"about":2}, targets.arc13.casual = {"about":12}, targets.arc13.idler = {"about":4}, targets.arc13.regular = {"about":4}, targets.arc3.active = {"max":{"sessions":1}}, targets.arc3.casual = {"max":{"sessions":1}}, targets.arc3.idler = {"max":{"sessions":1}}, targets.arc3.regular = {"max":{"sessions":1}}, targets.final.active = {"hi":4,"lo":3}, targets.final.casual = {"about":21}, targets.final.idler = {"about":7}, targets.final.regular = {"about":7}, targets.firstRebirth.active = {"about":1}, targets.firstRebirth.casual = {"hi":4,"lo":3}, targets.firstRebirth.idler = {"hi":2,"lo":1}, targets.firstRebirth.regular = {"hi":2,"lo":1}, targets.paradise.active = {"about":2.5}, targets.paradise.casual = {"about":15}, targets.paradise.idler = {"about":5}, targets.paradise.regular = {"about":5}, types.active = {"activeH":3,"afkH":0,"gaps":2}, types.casual = {"activeH":0.5,"afkH":0,"gaps":1}, types.idler = {"activeH":1,"afkH":10,"gaps":1}, types.regular = {"activeH":1.25,"afkH":0.25,"gaps":2} (--owner-override)
- the full knob table is `stamp.knobs` in `model-week-m1-p5.json`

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
| first_rebirth | casual | day 3-4 | 27.5 day | FAIL |
| arc13_cleared | active | about day 2 (+-15%) | 3.606 day | FAIL |
| arc13_cleared | regular | about day 4 (+-15%) | 5.544 day | FAIL |
| arc13_cleared | idler | about day 4 (+-15%) | 6.088 day | FAIL |
| arc13_cleared | casual | about day 12 (+-15%) | 8.033 day | FAIL |
| prestige5_paradise | active | about day 2.5 (+-15%) | 3.983 day | FAIL |
| prestige5_paradise | regular | about day 5 (+-15%) | 6.378 day | FAIL |
| prestige5_paradise | idler | about day 5 (+-15%) | 8.009 day | FAIL |
| prestige5_paradise | casual | about day 15 (+-15%) | 14.93 day | PASS |
| final_arc | active | day 3-4 | 5.528 day | FAIL |
| final_arc | regular | about day 7 (+-15%) | 8.056 day | FAIL |
| final_arc | idler | about day 7 (+-15%) | 8.047 day | PASS |
| final_arc | casual | about day 21 (+-15%) | 17.47 day | FAIL |

## Walls (the regular)

The model exports the wall rows, not every stage's wall. Mean arrival: the band rows and the training-only row. p90 arrival (the p10 build): the Determination row and the training-only p90 row.

| row | target | predicted | status | note |
|---|---|---|---|---|
| walls.band1 | at most 0.08333 h | 0.05 h | PASS | longest: stage 10 |
| walls.band2 | at most 0.3333 h | 0.1667 h | PASS | longest: stage 16 |
| walls.band3 | at most 0.75 h | 0.2167 h | PASS | longest: stage 55 |
| walls.band4 | at most 0.75 h | 0.65 h | PASS | longest: stage 76 |
| training_only_clearability | at most 2x | 3.66 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 3.66x at stage 22; 6 stages over 2x: 18, 22, 23, 24, 25, 76; 0 never clear |
| training_only_clearability_p90 | at most 2x | never x | INFO | never. OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 9.766x at stage 64; 79 stages over 2x: 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 45, 46, 47, 48, 50, 51, 52, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67, 70, 71, 72, 74, 76, 77, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93; 30 never clear: 11, 12, 23, 24, 25, 32, 33, 34, 35, 36, 44, 45, 46, 47, 48, 56, 57, 59, 60, 61, 62, 63, 70, 71, 72, 76, 77, 89, 91, 92 |
| walls_determination | at most 2x | 4.561 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 4.561x at stage 22; over 2x at stages 10, 16, 22, 26; exactly on the limit (a pass, by <=) at stages 13, 83, 88 |
| walls.spender | 0.35-0.65 of the regular's walls (about half) | 0.07692 x | FAIL | judged on band 3; band 1 0.333 (0.01667 h over 0.05 h), band 2 0.800 (0.1333 h over 0.1667 h), band 3 0.077 (0.01667 h over 0.2167 h), band 4 0.205 (0.1333 h over 0.65 h) |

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

- schedule (taken): #1 day 2 (u 3.25 h), #2 day 2 (u 5.783 h), #3 day 3 (u 7.033 h), #4 day 4 (u 9.2 h), #5 day 4 (u 10.82 h)
- due at u (h): 3, 3.9, 4.8, 5.7, 6.6
- replay ratio per rebirth: 0.5179, never, 0.3733, 0.6692, 0.4433

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 10 | 13 | 0.008781 | 0.00191 | 0.01094 | 3 |  |
| 2 | at | 11 | 13 | 0.009325 | 0.001897 | 0.01144 | 3 |  |
| 3 | never | - | - | - | - | - | - |  |
| 4 | never | - | - | - | - | - | - |  |
| 5 | never | - | - | - | - | - | - |  |
| 6 | never | - | - | - | - | - | - |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.3924 | 0.066 | 3.82 |
| 2 | 0.2624 | 0 | 0.3924 | 0.01414 | 4.135 |
| 3 | 0.2624 | 0.04879 | 0.3139 | 0.0135 | 4.205 |
| 4 | 0.2624 | 0.009901 | 0.4709 | 0.01269 | 4.423 |
| 5 | 0.2624 | -6.939e-18 | 0.3924 | 0.01215 | 4.618 |

### regular

- schedule (taken): #1 day 2 (u 2.25 h), #2 day 3 (u 4.133 h), #3 day 4 (u 5.367 h), #4 day 5 (u 6.95 h), #5 day 6 (u 8.317 h)
- due at u (h): 2.25, 3.3, 4.35, 5.4, 6.45
- replay ratio per rebirth: 0.7965, 0.5929, 0.5135, 0.6105, 0.5

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 13 | 13 | 0.01476 | 0.01405 | 0.02269 | 1.5 |  |
| 2 | at | 15 | 13 | 0.01601 | 0.002699 | 0.01869 | 1.5 |  |
| 3 | at | 15 | 13 | 0.01478 | 0.007491 | 0.01772 | 1.5 |  |
| 4 | at | 16 | 13 | 0.01783 | 0.002211 | 0.02047 | 1.5 |  |
| 5 | at | 16 | 13 | 0.02726 | 0.004286 | 0.03 | 1.5 |  |
| 6 | at | 17 | 18 | 0.003342 | 0.002189 | 0.00598 | 1.5 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4709 | 0.07994 | 4 |
| 2 | 0.2624 | 0 | 0.3924 | 0.01439 | 4.135 |
| 3 | 0.2624 | 0.04879 | 0.3924 | 0.01367 | 4.135 |
| 4 | 0.2624 | 0.009901 | 0.4709 | 0.0129 | 4.423 |
| 5 | 0.2624 | -6.939e-18 | 0.4709 | 0.01222 | 4.547 |

### idler

- schedule (taken): #1 day 2 (u 22 h), #2 day 4 (u 33.53 h), #3 day 5 (u 44.72 h), #4 day 6 (u 55.83 h), #5 day 7 (u 66.97 h)
- due at u (h): 16.5, 24.2, 31.9, 39.6, 47.3
- replay ratio per rebirth: 0.5, 0.9075, 0.9195, 0.9145, 0.9012

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | never | - | - | - | - | - | - |  |
| 2 | never | - | - | - | - | - | - |  |
| 3 | at | 16 | 13 | 0.002361 | 0.003137 | 0.003281 | 11 |  |
| 4 | at | 16 | 13 | 0.002562 | 0.0007368 | 0.002893 | 11 |  |
| 5 | at | 16 | 13 | 0.004107 | 0.0017 | 0.00442 | 11 |  |
| 6 | at | 21 | 18 | 0.0003416 | 0.0001038 | 0.0006563 | 11 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.5493 | 0.06608 | 4.007 |
| 2 | 0.2624 | 0 | 0.4709 | 0.01411 | 4.141 |
| 3 | 0.2624 | 0.04879 | 0.4709 | 0.0133 | 4.141 |
| 4 | 0.2624 | 0.009901 | 0.4709 | 0.01258 | 4.423 |
| 5 | 0.2624 | -6.939e-18 | 0.4709 | 0.01182 | 4.547 |

### casual

- schedule (taken): #1 day 4 (u 1.75 h), #2 day 6 (u 2.9 h), #3 day 9 (u 4.05 h), #4 day 11 (u 5.2 h), #5 day 13 (u 6.35 h)
- due at u (h): 1.75, 2.9, 4.05, 5.2, 6.35
- replay ratio per rebirth: 0.3023, 0.1509, 0.597, 0.3134, 0.1343

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 28 | 13 | 0.02093 | 0.003241 | 0.02519 | 0.5 |  |
| 2 | at | 27 | 13 | 0.02242 | 0.01586 | 0.02762 | 0.5 |  |
| 3 | at | 29 | 13 | 0.02134 | 0.02037 | 0.02699 | 0.5 |  |
| 4 | at | 32 | 13 | 0.02377 | 0.01746 | 0.0291 | 0.5 |  |
| 5 | at | 33 | 13 | 0.04088 | 0.009644 | 0.04548 | 0.5 |  |
| 6 | at | 34 | 18 | 0.001073 | 0.004289 | 0.005153 | 0.5 |  |
| 7 | never | - | - | - | - | - | - | rebirth 6 is not taken, so no run leads to rebirth 7 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4709 | 0.06741 | 4 |
| 2 | 0.2624 | 0 | 0.3924 | 0.01407 | 4.135 |
| 3 | 0.2624 | 0.04879 | 0.4709 | 0.01315 | 4.42 |
| 4 | 0.2624 | 0.009901 | 0.4709 | 0.01243 | 4.485 |
| 5 | 0.2624 | -6.939e-18 | 0.4709 | 0.01155 | 4.547 |

## Flags

### impossible (0)

### conflict (43)

- **active_speed** (targets: arc13_cleared.active, arc13_cleared.regular)
  - the active clears arc 13 at 1.54x the regular's speed (target 2x) on 1.3x its daily income-hours and 1.63x its rolls; multiplying the active-only sources (the fishing share of active play, fishing and dungeon rolls) by 6.12 brings its arc 13 to day 2, which puts active play at 5.89x the job, outside section 3's 1.5-2x. Section 5's suspicion: active speed needs active-only roll and gear sources
  - numbers: activeArc13Day = 3.606, incomeHoursRatio = 1.303, ratioPredicted = 1.538, ratioTarget = 2, regularArc13Day = 5.544, rollsRatio = 1.629, x = 6.116, xLimit = 50
  - proposal: active-only sources x6.12 (sources.fishCastSec = 24.46, supply.activeDrops.perActiveH = 6.116)

- **idler_vs_regular** (targets: arc13_cleared.idler, arc13_cleared.regular) [owner-fixed knob: reported, not proposed]
  - the idler clears arc 13 on day 6.09 against about day 4 (the regular: day 5.54); AFK pay of 1.15x the job would put it there, but AFK pay is owner-fixed at 1x (section 3), so this is reported, not proposed
  - numbers: afkPay = 1, afkPayNeeded = 1.145, idlerArc13Day = 6.088, regularArc13Day = 5.544, targetDay = 4

- **rebirth_mvt** (targets: first_rebirth.active, first_rebirth.regular, first_rebirth.idler, first_rebirth.casual)
  - the regular's first rebirth is worth it on day 13 at arc 13 (target day 1-2) with a full per-rebirth value V = 4.81 ln m (legacy, shop, kept T1, rolls, re-paid first clears; an upper bound: the re-paid clears count as invested at once). The rule is (a) r_cycle > r_now and (b) a gain over not rebirthing at the same time. A pure power law (ln F = alpha ln t, alpha = 1.56) has no time scale: r_now = alpha / t and a rebirth's r_cycle = V / t, so (a) says yes at every t (V >= alpha) or at none. A finite day comes from a time scale the law lacks: every line reaches the level cap on day 13.00 of a run without rebirth, after which r_now falls to the rolls alone and the rebirth pays; first-rebirth targets missed by: active, regular, idler, casual
  - numbers: alpha = 1.56, arc = 13, day = 13, mvtDays = {"active":10,"casual":27.5,"idler":"never","regular":13}, regularTargetDays = [1,2], trainingMaxOutDay = 13, value = 4.813, verdict = at

- **rebirth_net_negative** (targets: arc13_cleared.active, arc13_no_rebirth.active, arc13_cleared.regular, arc13_no_rebirth.regular, arc13_cleared.idler, arc13_no_rebirth.idler, arc13_cleared.casual, arc13_no_rebirth.casual)
  - rebirth is net-negative until arc 13 for every type: active day 3.61 with, 1.55 without; regular day 5.54 with, 2.14 without; idler day 6.09 with, 2.02 without; casual day 8.03 with, 4.43 without. The scheduled rebirths cost more arc-13 time than they give back, so §7's early first rebirth and its arc-13 days cannot both hold
  - numbers: active = {"withRebirths":3.605555555555559,"withoutRebirths":1.55}, casual = {"withRebirths":8.033333333333333,"withoutRebirths":4.433333333333334}, idler = {"withRebirths":6.087878787878788,"withoutRebirths":2.018181818181818}, regular = {"withRebirths":5.544444444444447,"withoutRebirths":2.1444444444444444}

- **active_gate_bound** (targets: first_rebirth.active, arc13_cleared.active, prestige5_paradise.active, final_arc.active)
  - the active is gate-bound: 5 of its scheduled rebirths wait for their gate (the regular's frontier at that rebirth), not for its own schedule (rebirth 1 due day 1.00, gate stage 43 reached day 1.08; rebirth 2 due day 1.30, gate stage 54 reached day 1.93; rebirth 3 due day 1.60, gate stage 54 reached day 2.34; rebirth 4 due day 1.90, gate stage 67 reached day 3.07; rebirth 5 due day 2.20, gate stage 68 reached day 3.61), so its rebirth days and with them its arc-13 and Paradise days follow the regular's gates
  - numbers: late = 5, rebirths = [{"dueDay":1,"gateReachedDay":1.0833333333333333,"gateStage":43,"takenDay":1.0833333333333333},{"dueDay":1.3,"gateReachedDay":1.9277777777777778,"gateStage":54,"takenDay":1.9277777777777778},{"dueDay":1.5999999999999999,"gateReachedDay":2.3444444444444446,"gateStage":54,"takenDay":2.3444444444444446},{"dueDay":1.9000000000000001,"gateReachedDay":3.06666666666667,"gateStage":67,"takenDay":3.0666666666666664},{"dueDay":2.1999999999999997,"gateReachedDay":3.605555555555559,"gateStage":68,"takenDay":3.6055555555555556}]

- **normal_stage_grind** (targets: reward_rhythm_median, arc13_cleared.regular)
  - the regular's longest normal stage stays 3.37 min (bands 4) against the 3-min rhythm median: §7's arc-13 pace leaves the time between walls to normal stages. With 1-min normals and every boss at its band's maximum wall, arc 13 would come on day 3.62, against about day 4
  - numbers: arc13Target = [4], bandsOver = [4], fastestArc13Day = 3.622, rhythmMedianMin = 3, stayByBandMin = [1.1,2.341248477912612,2.341248477912612,3.3749999999999973]

- **replay_ratio** (targets: replay_ratio, replay_cross_arc)
  - the replay after a rebirth takes up to 0.796 of the previous run (at most 0.25); after a single rebirth at any boss of arcs 2-13 it never falls to 0.25 (target arc 6-8)
  - numbers: byRebirth = [0.7964601769911505,0.5929203539823008,0.5135135135135138,0.6105263157894735,0.4999999999999989], crossArc = never, crossArcTarget = [6,8], max = 0.25

- **replay_not_regained** (targets: replay_ratio)
  - regular: the run after rebirth 2 never regains F(t_k-) before the next rebirth
  - numbers: type = regular

- **replay_not_regained** (targets: replay_ratio)
  - regular: the run after rebirth 4 never regains F(t_k-) before the next rebirth
  - numbers: type = regular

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
  - training alone does not clear every wall within 2x its target: OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 3.66x at stage 22; 6 stages over 2x: 18, 22, 23, 24, 25, 76; 0 never clear
  - numbers: failing = [18,22,23,24,25,76], predicted = 3.66

- **jackpot** (targets: jackpot_rates)
  - a 10x catch comes less often than section 7 asks: 15 min at the 3 s floor
  - numbers: atCooldown = {"3":{"pass":true,"value":14.999999999999998},"5":{"pass":false,"value":25}}, predicted = 25

- **fail.prestige5_paradise.regular** (targets: prestige5_paradise.regular)
  - prestige5_paradise.regular: 6.378 day against about day 5 (+-15%)
  - numbers: hi = 5.75, lo = 4.25, predicted = 6.378

- **fail.prestige5_paradise.idler** (targets: prestige5_paradise.idler)
  - prestige5_paradise.idler: 8.009 day against about day 5 (+-15%) (OWNER-OPEN: rolls assume AFK playtime is active-only (only the capped trickle counts))
  - numbers: hi = 5.75, lo = 4.25, predicted = 8.009

- **fail.final_arc.regular** (targets: final_arc.regular)
  - final_arc.regular: 8.056 day against about day 7 (+-15%)
  - numbers: hi = 8.05, lo = 5.95, predicted = 8.056

- **fail.final_arc.casual** (targets: final_arc.casual)
  - final_arc.casual: 17.47 day against about day 21 (+-15%) (OWNER-PROVISIONAL: the casual's rebirth spacing rests on its Paradise placement (the regular's relative position between arc 13 and the final arc))
  - numbers: hi = 24.15, lo = 17.85, predicted = 17.47

- **fail.walls.spender** (targets: walls.spender)
  - walls.spender: 0.07692 x against 0.35-0.65 of the regular's walls (about half) (judged on band 3; band 1 0.333 (0.01667 h over 0.05 h), band 2 0.800 (0.1333 h over 0.1667 h), band 3 0.077 (0.01667 h over 0.2167 h), band 4 0.205 (0.1333 h over 0.65 h))
  - numbers: hi = 0.65, lo = 0.35, predicted = 0.07692

- **fail.no_side_source_above_job** (targets: no_side_source_above_job)
  - no_side_source_above_job: 1.05 x job against at most 1x the job (fishing 0.8x at 5 s but 1.33x at the 3 s floor; a dungeon floor of 1 min pays 1.05x at floor 1 and more deeper (1 + 0.05 floor); play time per floor for 1x: floor 1: 1.05 min, floor 10: 1.5 min, floor 25: 2.25 min, floor 50: 3.5 min, floor 100: 6 min. One-off story and boss first-clear rewards are not side sources and are excluded)
  - numbers: hi = 1, predicted = 1.05

- **fail.efficiency_spread** (targets: efficiency_spread)
  - efficiency_spread: 22.85 x against at most 3x (arc3 22.8x (dead gear purchases: Common/Rare/Uncommon); arc13 8.2x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon); paradise 7.01x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon); final 6.39x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon))
  - numbers: hi = 3, predicted = 22.85

- **fail.walls_determination** (targets: walls_determination)
  - walls_determination: 4.561 x against at most 2x (OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 4.561x at stage 22; over 2x at stages 10, 16, 22, 26; exactly on the limit (a pass, by <=) at stages 13, 83, 88)
  - numbers: hi = 2, predicted = 4.561

### warning (3)

- **final_boss_hp** (targets: fight_length)
  - the final boss at 10-20 turns of the anchor's damage at tau(93) (3.21e+06 a turn, crit included) has 3.21e+07-6.42e+07 HP against section 14's 4e+07-6e+07
  - numbers: damagePerTurn = 3.208e+06, hpHi = 6.415e+07, hpLo = 3.208e+07, turns = [10,20], want = [40000000,60000000]

- **spender_package** (targets: spender_mythical, spender_speed)
  - the spender's Mythical every 1-2 days is whale-only: 76.5 extra rolls per category per day = 61.2 Reroll x5 packs a day, 428 a week, 5.37x the regular's whole roll supply; with the 2x Beli pass the speed-up is 1.47x at arc 13
  - numbers: extraRollsPerDay = 76.5, incomeMult = 2, rerollX5PerDay = 61.2, rerollX5PerWeek = 428.4, solvedIncomeMult = 64, speedups = {"arc13":1.46764705882353,"arc3":1.3846153846153846,"final":1.596916299559472,"paradise":1.3601895734597196}, supplyMultiple = 5.372

- **rebirth_staircase** (targets: arc13_cleared.regular, error_containment, spender_speed)
  - a due rebirth is taken the instant it is due (an active minute, gate reached, saving held), even with the arc-13 boss minutes away, and the saving stops investing for the last 360 income-minutes before it. The regular's arc 13 (8.317 h) is cleared at the instant rebirth 5 is due, so a small change moves the clear across the rebirth: arc 13 is a staircase, not a slope (the shared sensitivity cliff, the spender solve's jump, error_containment's FAIL). A policy interaction, not a bug; the rebirth policy is unchanged
  - numbers: arc13Day = 5.544, arc13U = 8.317, gapMin = 2.132e-13, rebirth = 5, rebirthU = 8.317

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

not run (`--no-scenarios`)
