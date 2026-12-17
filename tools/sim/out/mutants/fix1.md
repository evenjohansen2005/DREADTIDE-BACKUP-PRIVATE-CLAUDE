
## Fix round 1 (commit 38da9f4 "Paper model: wall arrivals after the replay is regained; first-session rolls in training-only walls")

This supersedes the earlier findings and tables.

**Important: arrival mid-replay (stage 59).**
- A lock-spanning stage now arrives at max(lock end, the first sample of run k with `current >= s-1` and lnm >= rebirthAt[k].F). `arr` is the last sample at or before that time.
- Stage 59 now arrives 1 min later (wall 10.2 min, M 1.019) and clears training-only in 1.02x, against 0.253x before.
- A.arrivalU (the arrival time) was added.
- New test `wall_arrival_back_at_frontier`: at every wall arrival, arr.lnm == arrivalLog (abs 1e-9) and arr.current >= s-1.
- The shortcut comment was updated.

**Minors.**
1. Lumps at the far end are now exclusive (`e.u >= u0 + d` breaks). A synthetic wall ending on a session start checks it.
2. `anchor` errors with the stage number when wallH <= 0. A synthetic zero-length wall checks it.
3. `stuckIncome` carries a comment that it is valid for the anchor only (AFK income invested at once).
4. The Determination epsilon carries a comment: stages 43 and 49 sit exactly on a step, so P2.10's row must use <= and the epsilon stays.

**Provisional ruling: scripted first-session rolls.**
- The training-only, P90 and Determination walls now add the scripted first-session rolls since arrival: 0.25 per category per minute until 10 min, with build and gear at the mean N, at E[ln] or at the p10 for P90.
- rTrain and trainCheck stay training-only.
- New test `train_only_scripted_rolls`: a frozen band-1 player meets 1 roll per category at exactly 4 min and all 2.5 at exactly 10 min, and never meets anything beyond.
- Stage 1's closed-form check includes the rolls.

**Test-strength fix found while probing.**
- `near()` treats inf as near any number (its tolerance scales with max(|a|, |b|)), so wall-time comparisons now use `absnear`.
- Five new probe mutants (no regain, inclusive far lump, no scripted rolls, rolls without an end, wallH guard dropped) are all killed. So are the re-run tie-guard and P90 probes.

**Tests.** model_math 116 ALL PASSED; mutate 72/72; `bash tools/tests/run-lune.sh` 2 PASS.

### Updated base findings (solved k)
- Training-only > 2x: **3**, stages 16 (2.20), 20 (2.56) and 26 (2.83), all from lump timing. Stages 1-8 now clear at 1.27-1.50x.
- trainCheck (rate rule) false: 9. It is unchanged because the rate is training-only.
- P90 > 2x: **76**.
- Boss Determination-P90 > 2x: **4**, stages 10 (2.38), 13 (2.19), 16 (2.31) and 26 (2.83). Stage 6 dropped to 1.75. Stages 43 and 49 sit at exactly 2.000.
- Walls over band max: 0.
- Worst 10 by training-only: 26 (2.83), 20 (2.56), 16 (2.20), 34 (1.96), 23 (1.84), 24 (1.80), 21 (1.79), 17 (1.78), 14 (1.78), 9 (1.54). Stages 9, 11 and 12 (1.54-1.65) are just below 14 (1.78).
- Scenarios (training-only > 2x / P90 > 2x / boss det-P90 > 2x):

| scenario | trainOnly > 2x | P90 > 2x | boss det-P90 > 2x |
|---|---|---|---|
| base | 3 | 76 | 4 |
| KeepT1 | 4 | 77 | 3 |
| JobEfficiency | 3 | 77 | 4 |
| no first-clear | 4 | 72 | 4 |
| wallFill 1 | 2 | 76 | 1 |
| tier unlocks | 16 | 80 | 6 |
| keeps training | 33 | 87 | 2 |

### Per-stage list after fix round 1 (base, solved k)

| s | arc | role | band | wall min | M | trainCheck | trainOnly | P90 | det | det P90 |
|---|---|---|---|---|---|---|---|---|---|---|
