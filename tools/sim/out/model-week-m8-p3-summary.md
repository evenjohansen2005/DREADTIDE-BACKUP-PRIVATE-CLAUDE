# Paper model summary: week-m8-p3

## Stamp

- commit `e569783c93cd5b6a3c11d1e5e4e8e068d82bb96d` (clean tree)
- date 2026-10-26T05:41:13Z, Lune 0.10.5
- solved training.k = 0.07961 (anchor passes 2, converged true)
- overrides: bands = [{"arcs":[1,3],"wallMax":{"min":5}},{"arcs":[4,9],"wallMax":{"min":20}},{"arcs":[10,13],"wallMax":{"sessions":1}},{"arcs":[14,18],"wallMax":{"days":0.5}}], rebirth.momentum = 8, rebirth.mult = 1.3, rebirth.prestige = 3, sources.afkPay = 1, sources.offlineCapH = {"free":4,"vip":8,"vipPlus":12}, sources.offlineRate = {"free":0.5,"vip":0.6,"vipPlus":0.75}, sources.spenderCapKey = vip, targets.arc13.active = {"about":2}, targets.arc13.casual = {"about":12}, targets.arc13.idler = {"about":4}, targets.arc13.regular = {"about":4}, targets.arc3.active = {"max":{"sessions":1}}, targets.arc3.casual = {"max":{"sessions":1}}, targets.arc3.idler = {"max":{"sessions":1}}, targets.arc3.regular = {"max":{"sessions":1}}, targets.final.active = {"hi":4,"lo":3}, targets.final.casual = {"about":21}, targets.final.idler = {"about":7}, targets.final.regular = {"about":7}, targets.firstRebirth.active = {"about":1}, targets.firstRebirth.casual = {"hi":4,"lo":3}, targets.firstRebirth.idler = {"hi":2,"lo":1}, targets.firstRebirth.regular = {"hi":2,"lo":1}, targets.paradise.active = {"about":2.5}, targets.paradise.casual = {"about":15}, targets.paradise.idler = {"about":5}, targets.paradise.regular = {"about":5}, types.active = {"activeH":3,"afkH":0,"gaps":2}, types.casual = {"activeH":0.5,"afkH":0,"gaps":1}, types.idler = {"activeH":1,"afkH":10,"gaps":1}, types.regular = {"activeH":1.25,"afkH":0.25,"gaps":2} (--owner-override)
- the full knob table is `stamp.knobs` in `model-week-m8-p3.json`

## Milestones per type

| milestone | type | target | predicted | status |
|---|---|---|---|---|
| arc3_cleared | active | at most 1.5 online h | 0.3333 online h | PASS |
| arc3_cleared | regular | at most 0.75 online h | 0.3 online h | PASS |
| arc3_cleared | idler | at most 11 online h | 0.3 online h | PASS |
| arc3_cleared | casual | at most 0.5 online h | 0.3 online h | PASS |
| first_rebirth | active | about day 1 (+-15%) | 10 day | FAIL |
| first_rebirth | regular | day 1-2 | 0.6667 day | FAIL |
| first_rebirth | idler | day 1-2 | never day | FAIL |
| first_rebirth | casual | day 3-4 | 1.5 day | FAIL |
| arc13_cleared | active | about day 2 (+-15%) | 2.444 day | FAIL |
| arc13_cleared | regular | about day 4 (+-15%) | 3.578 day | PASS |
| arc13_cleared | idler | about day 4 (+-15%) | 5.023 day | FAIL |
| arc13_cleared | casual | about day 12 (+-15%) | 5.733 day | FAIL |
| prestige5_paradise | active | about day 2.5 (+-15%) | 2.444 day | PASS |
| prestige5_paradise | regular | about day 5 (+-15%) | 4.733 day | PASS |
| prestige5_paradise | idler | about day 5 (+-15%) | 5.023 day | PASS |
| prestige5_paradise | casual | about day 15 (+-15%) | 13.4 day | PASS |
| final_arc | active | day 3-4 | 3.789 day | PASS |
| final_arc | regular | about day 7 (+-15%) | 5.556 day | FAIL |
| final_arc | idler | about day 7 (+-15%) | 5.061 day | FAIL |
| final_arc | casual | about day 21 (+-15%) | 15.17 day | FAIL |

## Walls (the regular)

The model exports the wall rows, not every stage's wall. Mean arrival: the band rows and the training-only row. p90 arrival (the p10 build): the Determination row and the training-only p90 row.

| row | target | predicted | status | note |
|---|---|---|---|---|
| walls.band1 | at most 0.08333 h | 0.05 h | PASS | longest: stage 10 |
| walls.band2 | at most 0.3333 h | 0.1667 h | PASS | longest: stage 16 |
| walls.band3 | at most 0.75 h | 0.7333 h | PASS | longest: stage 55 |
| walls.band4 | at most 0.75 h | 0.6833 h | PASS | longest: stage 88 |
| training_only_clearability | at most 2x | 5.134 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 5.134x at stage 19; 7 stages over 2x: 19, 20, 21, 22, 47, 76, 83; 0 never clear |
| training_only_clearability_p90 | at most 2x | never x | INFO | never. OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 9.911x at stage 39; 74 stages over 2x: 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19, 20, 21, 22, 23, 24, 25, 29, 30, 31, 32, 33, 34, 35, 36, 38, 39, 40, 41, 42, 43, 44, 45, 47, 48, 50, 51, 52, 55, 56, 57, 59, 60, 61, 62, 63, 66, 67, 70, 71, 72, 74, 76, 77, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93; 22 never clear: 11, 12, 19, 20, 21, 29, 38, 47, 48, 66, 67, 70, 71, 72, 76, 77, 86, 87, 89, 90, 91, 92 |
| walls_determination | at most 2x | 2.913 x | FAIL | OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 2.913x at stage 22; over 2x at stages 10, 13, 22; exactly on the limit (a pass, by <=) at stages none |
| walls.spender | 0.35-0.65 of the regular's walls (about half) | 0.02273 x | FAIL | judged on band 3; band 1 0.333 (0.01667 h over 0.05 h), band 2 0.800 (0.1333 h over 0.1667 h), band 3 0.023 (0.01667 h over 0.7333 h), band 4 0.024 (0.01667 h over 0.6833 h) |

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

- schedule (taken): #1 day 2 (u 3.217 h), #2 day 2 (u 4.783 h), #3 day 3 (u 6.2 h)
- due at u (h): 3, 4.5, 6
- replay ratio per rebirth: 0.1036, 0.3511, 0.4235

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | at | 10 | 13 | 0.008781 | 0.00191 | 0.01094 | 3 |  |
| 2 | at | 10 | 13 | 0.01167 | 0.01149 | 0.01413 | 3 |  |
| 3 | at | 10 | 13 | 0.01903 | 0.001914 | 0.02118 | 3 |  |
| 4 | at | 10 | 18 | 0.00207 | 0.002924 | 0.004222 | 3 |  |
| 5 | never | - | - | - | - | - | - | rebirth 4 is not taken, so no run leads to rebirth 5 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.383 | 0.06652 | 3.441 |
| 2 | 0.2624 | 0 | 0.4596 | 0.05074 | 3.97 |
| 3 | 0.2624 | 0.04879 | 0.4596 | 0.01373 | 4.254 |

### regular

- schedule (taken): #1 day 2 (u 2.25 h), #2 day 3 (u 4 h), #3 day 4 (u 5.75 h)
- due at u (h): 2.25, 4, 5.75
- replay ratio per rebirth: 0.2049, 0.3429, 0.3293

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | immediately | 1 | 5 | 0.3384 | 1.362 | 1.701 | 1.5 |  |
| 2 | at | 15 | 13 | 0.01601 | 0.002699 | 0.01869 | 1.5 |  |
| 3 | at | 15 | 13 | 0.0262 | 0.002227 | 0.02881 | 1.5 |  |
| 4 | at | 14 | 18 | 0.003175 | 0.002154 | 0.005757 | 1.5 |  |
| 5 | never | - | - | - | - | - | - | rebirth 4 is not taken, so no run leads to rebirth 5 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4596 | 0.07994 | 3.575 |
| 2 | 0.2624 | 0 | 0.4596 | 0.01965 | 4.056 |
| 3 | 0.2624 | 0.04879 | 0.5362 | 0.01353 | 4.247 |

### idler

- schedule (taken): #1 day 2 (u 22 h), #2 day 3 (u 33 h), #3 day 5 (u 44.12 h)
- due at u (h): 16.5, 29.33, 42.17
- replay ratio per rebirth: 0.04545, 0.06364, 0.05247

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | never | - | - | - | - | - | - |  |
| 2 | never | - | - | - | - | - | - |  |
| 3 | at | 4 | 13 | 0.1316 | 0.1348 | 0.1918 | 11 |  |
| 4 | at | 21 | 18 | 0.0002692 | 0.0003479 | 0.0005779 | 11 |  |
| 5 | never | - | - | - | - | - | - | rebirth 4 is not taken, so no run leads to rebirth 5 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.5362 | 0.06608 | 3.911 |
| 2 | 0.2624 | 0 | 0.6894 | 0.01434 | 3.849 |
| 3 | 0.2624 | 0.04879 | 0.5362 | 0.01351 | 4.186 |

### casual

- schedule (taken): #1 day 4 (u 1.75 h), #2 day 8 (u 3.667 h), #3 day 12 (u 5.583 h)
- due at u (h): 1.75, 3.667, 5.583
- replay ratio per rebirth: 0.1613, 0.4776, 0.3731

| k | MVT verdict | day | arc | gain | rNow | rCycle | hold h | note |
|---|---|---|---|---|---|---|---|---|
| 1 | immediately | 2 | 5 | 0.4497 | 1.881 | 2.797 | 0.5 |  |
| 2 | at | 27 | 13 | 0.02657 | 0.003238 | 0.0307 | 0.5 |  |
| 3 | at | 10 | 13 | 0.09633 | 0.4761 | 0.629 | 0.5 |  |
| 4 | at | 32 | 18 | 0.004761 | 0.005032 | 0.008974 | 0.5 |  |
| 5 | never | - | - | - | - | - | - | rebirth 4 is not taken, so no run leads to rebirth 5 |

Value of each taken rebirth, per-axis ln m:

| k | legacy | shop | keptT1 | rolls | replayRewards (upper bound) |
|---|---|---|---|---|---|
| 1 | 0.2624 | 0 | 0.4596 | 0.06741 | 3.715 |
| 2 | 0.2624 | 0 | 0.5362 | 0.0135 | 4.247 |
| 3 | 0.2624 | 0.04879 | 0.5362 | 0.01231 | 4.247 |

## Flags

### impossible (1)

- **rebirth_mvt** (targets: first_rebirth.active, first_rebirth.regular, first_rebirth.idler, first_rebirth.casual)
  - the regular's first rebirth is worth it immediately with a full per-rebirth value V = 4.38 ln m (legacy, shop, kept T1, rolls, re-paid first clears; an upper bound: the re-paid clears count as invested at once). The rule is (a) r_cycle > r_now and (b) a gain over not rebirthing at the same time. A pure power law (ln F = alpha ln t, alpha = 1.52) has no time scale: r_now = alpha / t and a rebirth's r_cycle = V / t, so (a) says yes at every t (V >= alpha) or at none. A finite day comes from a time scale the law lacks: every line reaches the level cap on day 13.00 of a run without rebirth, after which r_now falls to the rolls alone and the rebirth pays; first-rebirth targets missed by: active, regular, idler, casual
  - numbers: alpha = 1.523, arc = 5, day = 1, mvtDays = {"active":10,"casual":1.5,"idler":"never","regular":0.6666666666666666}, regularTargetDays = [1,2], trainingMaxOutDay = 13, value = 4.377, verdict = immediately

### conflict (40)

- **active_speed** (targets: arc13_cleared.active, arc13_cleared.regular)
  - the active clears arc 13 at 1.46x the regular's speed (target 2x) on 1.3x its daily income-hours and 1.63x its rolls; multiplying the active-only sources (the fishing share of active play, fishing and dungeon rolls) by 1.1 brings its arc 13 to day 2, which puts active play at 1.88x the job, outside section 3's 1.5-2x. Section 5's suspicion: active speed needs active-only roll and gear sources
  - numbers: activeArc13Day = 2.444, incomeHoursRatio = 1.303, ratioPredicted = 1.464, ratioTarget = 2, regularArc13Day = 3.578, rollsRatio = 1.629, x = 1.104, xLimit = 50
  - proposal: active-only sources x1.1 (sources.fishCastSec = 4.418, supply.activeDrops.perActiveH = 1.104)

- **idler_vs_regular** (targets: arc13_cleared.idler, arc13_cleared.regular) [owner-fixed knob: reported, not proposed]
  - the idler clears arc 13 on day 5.02 against about day 4 (the regular: day 3.58); AFK pay of 1.79x the job would put it there, but AFK pay is owner-fixed at 1x (section 3), so this is reported, not proposed
  - numbers: afkPay = 1, afkPayNeeded = 1.793, idlerArc13Day = 5.023, regularArc13Day = 3.578, targetDay = 4

- **rebirth_net_negative** (targets: arc13_cleared.active, arc13_no_rebirth.active, arc13_cleared.regular, arc13_no_rebirth.regular, arc13_cleared.idler, arc13_no_rebirth.idler, arc13_cleared.casual, arc13_no_rebirth.casual)
  - rebirth is net-negative until arc 13 for every type: active day 2.44 with, 1.84 without; regular day 3.58 with, 2.64 without; idler day 5.02 with, 2.02 without; casual day 5.73 with, 5.43 without. The scheduled rebirths cost more arc-13 time than they give back, so §7's early first rebirth and its arc-13 days cannot both hold
  - numbers: active = {"withRebirths":2.444444444444444,"withoutRebirths":1.8388888888888888}, casual = {"withRebirths":5.733333333333333,"withoutRebirths":5.433333333333334}, idler = {"withRebirths":5.0227272727272725,"withoutRebirths":2.0196969696969695}, regular = {"withRebirths":3.5777777777777775,"withoutRebirths":2.6444444444444444}

- **active_gate_bound** (targets: first_rebirth.active, arc13_cleared.active, prestige5_paradise.active, final_arc.active)
  - the active is gate-bound: 3 of its scheduled rebirths wait for their gate (the regular's frontier at that rebirth), not for its own schedule (rebirth 1 due day 1.00, gate stage 36 reached day 1.07; rebirth 2 due day 1.50, gate stage 54 reached day 1.59; rebirth 3 due day 2.00, gate stage 67 reached day 2.07), so its rebirth days and with them its arc-13 and Paradise days follow the regular's gates
  - numbers: late = 3, rebirths = [{"dueDay":1,"gateReachedDay":1.0722222222222222,"gateStage":36,"takenDay":1.0722222222222222},{"dueDay":1.5,"gateReachedDay":1.5944444444444443,"gateStage":54,"takenDay":1.5944444444444443},{"dueDay":2,"gateReachedDay":2.066666666666667,"gateStage":67,"takenDay":2.066666666666667}]

- **normal_stage_grind** (targets: reward_rhythm_median, arc13_cleared.regular)
  - the regular's longest normal stage stays 3.74/3.74/3.38 min (bands 2, 3, 4) against the 3-min rhythm median: §7's arc-13 pace leaves the time between walls to normal stages. With 1-min normals and every boss at its band's maximum wall, arc 13 would come on day 3.62, against about day 4
  - numbers: arc13Target = [4], bandsOver = [2,3,4], fastestArc13Day = 3.622, rhythmMedianMin = 3, stayByBandMin = [1.1,3.7444444444444445,3.7444444444444445,3.375]

- **replay_ratio** (targets: replay_ratio, replay_cross_arc)
  - the replay after a rebirth takes up to 0.343 of the previous run (at most 0.25); the ratio first falls to 0.25 after a rebirth at arc 2 (target arc 6-8)
  - numbers: byRebirth = [0.20491803278688528,0.34285714285714286,0.32926829268292696], crossArc = 2, crossArcTarget = [6,8], max = 0.25

- **final_boss_hp** (targets: fight_length)
  - the final boss at 10-20 turns of the anchor's damage at tau(93) (1.84e+06 a turn, crit included) has 1.84e+07-3.67e+07 HP against section 14's 4e+07-6e+07
  - numbers: damagePerTurn = 1.837e+06, hpHi = 3.673e+07, hpLo = 1.837e+07, turns = [10,20], want = [40000000,60000000]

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
  - training alone does not clear every wall within 2x its target: OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest finite 5.134x at stage 19; 7 stages over 2x: 19, 20, 21, 22, 47, 76, 83; 0 never clear
  - numbers: failing = [19,20,21,22,47,76,83], predicted = 5.134

- **jackpot** (targets: jackpot_rates)
  - a 10x catch comes less often than section 7 asks: 15 min at the 3 s floor
  - numbers: atCooldown = {"3":{"pass":true,"value":14.999999999999998},"5":{"pass":false,"value":25}}, predicted = 25

- **graceful_failure** (targets: graceful_failure)
  - halved play stretches a milestone more than section 7 allows: largest after arc 3: 2.85x (arc 3 lies inside day 1 for a type that plays little: one missed active window then costs a whole day). active arc3 1.80 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), active arc13 1.46, active paradise 1.46, active final 1.31, regular arc3 2.00 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), regular arc13 1.78, regular paradise 1.35, regular final 1.28, idler arc3 2.00 (online-hour artefact: a sub-day milestone, the ratio is the halved day length, not slower play), idler arc13 1.60, idler paradise 1.60, idler final 1.78, casual arc3 1.89, casual arc13 2.85, casual paradise 1.22, casual final 1.19
  - numbers: largestAfterArc3 = 2.855, predicted = 2.855, ratios = {"active":{"arc13":1.4636363636363636,"arc3":1.8,"final":1.310850439882698,"paradise":1.4636363636363636},"casual":{"arc13":2.8546511627906948,"arc3":1.8888888888888888,"final":1.1890109890109875,"paradise":1.2213930348258693},"idler":{"arc13":1.5981900452488689,"arc3":2,"final":1.7808383233532936,"paradise":1.5981900452488689},"regular":{"arc13":1.7826086956521738,"arc3":2,"final":1.2799999999999994,"paradise":1.3474178403755868}}

- **fail.final_arc.idler** (targets: final_arc.idler)
  - final_arc.idler: 5.061 day against about day 7 (+-15%) (OWNER-OPEN: rolls assume AFK playtime is active-only (only the capped trickle counts))
  - numbers: hi = 8.05, lo = 5.95, predicted = 5.061

- **fail.final_arc.casual** (targets: final_arc.casual)
  - final_arc.casual: 15.17 day against about day 21 (+-15%) (OWNER-PROVISIONAL: the casual's rebirth spacing rests on its Paradise placement (the regular's relative position between arc 13 and the final arc))
  - numbers: hi = 24.15, lo = 17.85, predicted = 15.17

- **fail.walls.spender** (targets: walls.spender)
  - walls.spender: 0.02273 x against 0.35-0.65 of the regular's walls (about half) (judged on band 3; band 1 0.333 (0.01667 h over 0.05 h), band 2 0.800 (0.1333 h over 0.1667 h), band 3 0.023 (0.01667 h over 0.7333 h), band 4 0.024 (0.01667 h over 0.6833 h))
  - numbers: hi = 0.65, lo = 0.35, predicted = 0.02273

- **fail.no_side_source_above_job** (targets: no_side_source_above_job)
  - no_side_source_above_job: 1.05 x job against at most 1x the job (fishing 0.8x at 5 s but 1.33x at the 3 s floor; a dungeon floor of 1 min pays 1.05x at floor 1 and more deeper (1 + 0.05 floor); play time per floor for 1x: floor 1: 1.05 min, floor 10: 1.5 min, floor 25: 2.25 min, floor 50: 3.5 min, floor 100: 6 min. One-off story and boss first-clear rewards are not side sources and are excluded)
  - numbers: hi = 1, predicted = 1.05

- **fail.efficiency_spread** (targets: efficiency_spread)
  - efficiency_spread: 22.3 x against at most 3x (arc3 22.3x (dead gear purchases: Common/Rare/Uncommon); arc13 8.97x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon); paradise 9.05x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon); final 6.42x (dead gear purchases: Common/Epic/Legendary/Rare/Uncommon))
  - numbers: hi = 3, predicted = 22.3

- **fail.walls_determination** (targets: walls_determination)
  - walls_determination: 2.913 x against at most 2x (OWNER-PROVISIONAL: the scripted first-session rolls (section 14) count in these walls; largest 2.913x at stage 22; over 2x at stages 10, 13, 22; exactly on the limit (a pass, by <=) at stages none)
  - numbers: hi = 2, predicted = 2.913

### warning (3)

- **climb_split** (targets: final_arc.regular)
  - the climb at tau(93) is training x2000, build x5.9, legacy x2.53, gear x2.26 against section 14's x2000, x6, x4.3, x2; more than 25% off: legacy
  - numbers: at = {"build":5.901635653561861,"gear":2.2614908268460368,"legacy":2.52655,"training":2000.0000000000139}, off = ["legacy"], want = {"build":6,"gear":2,"legacy":4.3,"training":2000}

- **spender_package** (targets: spender_mythical, spender_speed)
  - the spender's Mythical every 1-2 days is whale-only: 76.5 extra rolls per category per day = 61.2 Reroll x5 packs a day, 428 a week, 5.37x the regular's whole roll supply; with the 2x Beli pass the speed-up is 1.15x at arc 13
  - numbers: extraRollsPerDay = 76.5, incomeMult = 2, rerollX5PerDay = 61.2, rerollX5PerWeek = 428.4, solvedIncomeMult = 64, speedups = {"arc13":1.154121863799283,"arc3":1.3846153846153846,"final":1.6447368421052642,"paradise":1.5268817204301073}, supplyMultiple = 5.372

- **rebirth_staircase** (targets: arc13_cleared.regular, error_containment, spender_speed)
  - a due rebirth is taken the instant it is due (an active minute, gate reached, saving held), even with the arc-13 boss minutes away, and the saving stops investing for the last 360 income-minutes before it. The regular's arc 13 (5.367 h) comes 23 min from rebirth 3 (5.75 h), so a small change moves the clear across the rebirth: arc 13 is a staircase, not a slope (the shared sensitivity cliff, the spender solve's jump, error_containment's FAIL). A policy interaction, not a bug; the rebirth policy is unchanged
  - numbers: arc13Day = 3.578, arc13U = 5.367, gapMin = 23, rebirth = 3, rebirthU = 5.75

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
