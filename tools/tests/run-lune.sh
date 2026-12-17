# usage: bash tools/tests/run-lune.sh [--only name1,name2] [--changed]   (from anywhere: it changes to the repo root first, because rt.runFile resolves paths against the working directory)
# Runs every Lune-side check of the paper model (phase 2) and prints one line per entry, in table order:
#   PASS name                  the run exited 0 and the LAST non-empty output line is ALL PASSED
#   FAIL name: <last line>     anything else (the last line, or "no output (exit N)")
#   XFAIL name                 (entries run with `pinned`) the LAST non-empty output line equals the pinned line: a known failure, counted as a pass
#   FAIL name: <line> (expected: <pin>)   a pinned entry whose last line differs from the pin
# run.luau exits 0 even when tests fail, so the verdict is the last line (ALL PASSED / N FAILED: <names> / ERROR: <message>).
# LUNE=<path> overrides the Lune binary (default /c/Users/silje/Tools/lune/lune.exe, v0.10.5).
# LUNE_LOGDIR=<existing dir> keeps each suite's full output as <name>.log there (the console shows only the last line).
# Exit code 1 if any entry is FAIL, else 0. A summary "<N> PASS, <M> FAIL" goes to stderr.
#
# PARALLEL: suites run concurrently, LUNE_JOBS at a time (default: CPU count). Output is still printed in table order.
#   Shared files: phase3_out, model_out and progression_out all write AND delete tools/sim/out/*-test* files (phase3_out deletes every
#   file with "-test" in its name, which hits the other two's model-test* and baseline-sim-test* files). They are therefore chained
#   one after another inside ONE job (SEQ_GROUP below). mutate also runs phase3_out and progression_out (on mutants) and so touches the
#   same files, so when mutate runs together with any SEQ_GROUP suite it runs in its own throw-away checkout (git worktree of HEAD plus
#   your uncommitted changes) with its own tools/sim/out; mutants/ lives there. Only if that checkout fails does mutate wait for the chain.
#   A new suite that writes shared files must be added to SEQ_GROUP.
# QUICK MODES:
#   --only a,b     run only the named suites (unknown name = error, exit 2)
#   --changed      pick suites from the files changed vs HEAD (tracked diff + untracked) using CHANGED_TABLE below.
#                  A changed file that matches no row (src/, tools/sim/lune/, stubs, anything new) runs EVERYTHING, and so does an
#                  empty change set. A changed tools/tests/<suite>.* or tools/sim/lune/mutate.luau maps to its own suite.
#   CHANGED_TABLE: regex on the repo-relative path | suites to run (first matching row wins; "-" = no suite needed). See the variable below.
#
# Each entry is added by the task that creates it: model_math (P2.1), mutate (P2.2), model_out (P2.12), fight_sim (P3.1),
# fightmodel_math (P3.2), itempower_math (P3.5), phase3_out (P3.7), phase3_parity (P3.8), sim_runtime, sim_smoke, servertick, timestep and parity (P4.1),
# ledger_math (P4.3), progression_core (P4.4), behavior_rules (P4.5), progression_smoke (P4.6), metrics_math (P4.7), baseline_math (P4.8), progression_out (P4.9),
# power_rules (5.2a).
# mutate, model_out and parity run directly, because they create their own Rbx.runtime().
cd "$(dirname "$0")/../.." || exit 2
LUNE="${LUNE:-$(command -v lune || echo /c/Users/silje/Tools/lune/lune.exe)}"  # PORTABLE (brief 314-T): lune on PATH first. OLD: Roblox-era tests
JOBS="${LUNE_JOBS:-$(nproc 2>/dev/null || echo 2)}"
export GIT_OPTIONAL_LOCKS=0 # concurrent suites call git status; keep them off .git/index.lock

SEQ_GROUP="model_out phase3_out progression_out"

CHANGED_TABLE='^docs/ => -
^tools/sim/model(_run)?\. => model_math mutate model_out
^tools/sim/(fight|fightmodel|combat)(_run)?\. => fight_sim fightmodel_math phase3_out phase3_parity mutate
^tools/sim/itempower(_run)?\. => itempower_math phase3_out mutate
^tools/sim/ledger\. => ledger_math progression_core
^tools/sim/behavior\. => behavior_rules progression_smoke
^tools/sim/metrics\. => metrics_math
^tools/sim/baseline\. => baseline_math
^tools/sim/progression(_run)?\. => progression_core progression_smoke progression_out'
# (src/ReplicatedStorage/Shared/Economy.lua has no row on purpose: an unmatched file runs everything)

# timestep must fail exactly like Studio: the Server pin of known-failures.txt (a different line is a parity gap, not a new pin)
timestep_line=$(grep '^timestep@Server | ' tools/tests/known-failures.txt | tr -d '\r')
timestep_pin="${timestep_line#* | }"; timestep_pin="${timestep_pin%% | *}"

# The suites in output order: name|kind|pin|lune arguments   (kind: check | pinned)
SUITES="model_math|check||run tools/sim/lune/run.luau tools/tests/model_math.lua
fight_sim|check||run tools/sim/lune/run.luau tools/tests/fight_sim.luau
fightmodel_math|check||run tools/sim/lune/run.luau tools/tests/fightmodel_math.luau
itempower_math|check||run tools/sim/lune/run.luau tools/tests/itempower_math.luau
phase3_out|check||run tools/sim/lune/run.luau tools/tests/phase3_out.luau
phase3_parity|check||run tools/sim/lune/run.luau tools/sim/lune/phase3_parity.lua check
mutate|check||run tools/sim/lune/mutate.luau
model_out|check||run tools/tests/model_out.luau
sim_runtime|check||run tools/sim/lune/run.luau tools/tests/sim_runtime.luau
sim_smoke|check||run tools/sim/lune/run.luau tools/tests/sim_smoke.lua
servertick|check||run tools/sim/lune/run.luau tools/tests/servertick.lua
timestep|pinned|$timestep_pin|run tools/sim/lune/run.luau tools/tests/timestep.lua
parity|check||run tools/sim/lune/parity.luau
ledger_math|check||run tools/sim/lune/run.luau tools/tests/ledger_math.luau
progression_core|check||run tools/sim/lune/run.luau tools/tests/progression_core.luau
behavior_rules|check||run tools/sim/lune/run.luau tools/tests/behavior_rules.luau
progression_smoke|check||run tools/sim/lune/run.luau tools/tests/progression_smoke.luau
metrics_math|check||run tools/sim/lune/run.luau tools/tests/metrics_math.luau
baseline_math|check||run tools/sim/lune/run.luau tools/tests/baseline_math.luau
progression_out|check||run tools/sim/lune/run.luau tools/tests/progression_out.luau
rewards_guard|check||run tools/sim/lune/run.luau tools/tests/rewards_guard.luau
economy_rules|check||run tools/sim/lune/run.luau tools/tests/economy_rules.luau
leaderboard|check||run tools/sim/lune/run.luau tools/tests/leaderboard.luau
power_rules|check||run tools/sim/lune/run.luau tools/tests/power_rules.luau"
ALL=$(printf '%s\n' "$SUITES" | cut -d'|' -f1 | tr '\n' ' ')

# ---- choose the suites ----
only="" changed=0
while [ $# -gt 0 ]; do
  case "$1" in
    --only) only="$2"; shift 2 ;;
    --only=*) only="${1#--only=}"; shift ;;
    --changed) changed=1; shift ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done
if [ -n "$only" ]; then
  sel=" $(echo "$only" | tr ',' ' ') "
  for n in $sel; do case " $ALL " in *" $n "*) ;; *) echo "unknown suite: $n" >&2; exit 2 ;; esac; done
elif [ "$changed" -eq 1 ]; then
  files=$( (git diff --name-only HEAD; git ls-files --others --exclude-standard) | sort -u)
  sel=" "; runall=0
  [ -n "$files" ] || runall=1
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    hit=""
    while IFS= read -r row; do re="${row%% => *}"; suites="${row##* => }"
      if printf '%s' "$f" | grep -Eq "$re"; then hit="$suites"; break; fi
    done <<< "$CHANGED_TABLE"
    if [ -z "$hit" ]; then # a test file or the mutate runner names its own suite
      b=$(basename "$f"); b="${b%.*}"
      case "$f" in tools/tests/*|tools/sim/lune/mutate.luau) case " $ALL " in *" $b "*) hit="$b" ;; esac ;; esac
    fi
    if [ -z "$hit" ]; then runall=1; break; fi
    [ "$hit" = "-" ] || sel="$sel$hit "
  done <<< "$files"
  [ "$runall" -eq 1 ] && sel=" $ALL "
  echo "--changed: running$sel" >&2
else
  sel=" $ALL "
fi

T=$(mktemp -d); SHADOW=""
cleanup() { [ -z "$SHADOW" ] || git worktree remove --force "$SHADOW" >/dev/null 2>&1; rm -rf "$T"; }
trap cleanup EXIT

make_shadow() { # a checkout of HEAD plus the working-tree changes, for mutate; sets SHADOW (empty on failure)
  local s="$T/shadow" f
  git worktree add --detach -q "$s" HEAD >/dev/null 2>&1 || return 1
  SHADOW="$s"
  (git diff --name-only HEAD; git ls-files --others --exclude-standard) | sort -u | while IFS= read -r f; do
    case "$f" in tools/sim/out/*) continue ;; esac
    if [ -f "$f" ]; then mkdir -p "$s/$(dirname "$f")" && cp "$f" "$s/$f"; else rm -f "$s/$f"; fi
  done
}

run_one() { # run_one <name>: writes $T/<name>.res (the output line) and $T/<name>.ok (when it counts as a pass)
  local name="$1" kind pin args out rc last
  IFS='|' read -r _ kind pin args <<< "$(printf '%s\n' "$SUITES" | grep "^$name|")"
  # shellcheck disable=SC2086
  out=$(cd "${RUN_DIR:-.}" && "$LUNE" $args 2>&1); rc=$?
  [ -z "$LUNE_LOGDIR" ] || printf '%s\n' "$out" > "$LUNE_LOGDIR/$name.log" # LUNE_LOGDIR=<dir>: keep each suite's full output
  last=$(printf '%s\n' "$out" | tr -d '\r' | grep -v '^[[:space:]]*$' | tail -n 1)
  [ -n "$last" ] || last="no output (exit $rc)"
  if [ "$kind" = pinned ]; then
    if [ "$last" = "$pin" ]; then echo "XFAIL $name" > "$T/$name.res"; : > "$T/$name.ok"
    else echo "FAIL $name: $last (expected: $pin)" > "$T/$name.res"; fi
  elif [ "$rc" -eq 0 ] && [ "$last" = "ALL PASSED" ]; then echo "PASS $name" > "$T/$name.res"; : > "$T/$name.ok"
  else echo "FAIL $name: $last" > "$T/$name.res"; fi
}

# ---- run: the long ones first; the SEQ_GROUP is a single chain job ----
mutjob() { RUN_DIR="$SHADOW" run_one mutate; }
seqjob() { for n in $SEQ_GROUP; do case "$sel" in *" $n "*) run_one "$n" ;; esac; done; }
launch() { # launch <command...> once a slot is free
  while [ "$(jobs -rp | wc -l)" -ge "$JOBS" ]; do wait -n; done
  "$@" &
}
chain=0 late_mutate=0
case "$sel" in *" model_out "*|*" phase3_out "*|*" progression_out "*) chain=1 ;; esac
case "$sel" in *" mutate "*)
  if [ "$chain" -eq 0 ]; then launch run_one mutate
  elif make_shadow; then launch mutjob
  else echo "warning: no throw-away checkout, mutate runs after the chain" >&2; late_mutate=1; fi ;;
esac
[ "$chain" -eq 1 ] && launch seqjob
for n in $ALL; do
  case "$sel" in *" $n "*) ;; *) continue ;; esac
  case " mutate $SEQ_GROUP " in *" $n "*) continue ;; esac
  launch run_one "$n"
done
wait
[ "$late_mutate" -eq 1 ] && run_one mutate

pass=0 fail=0
for n in $ALL; do
  case "$sel" in *" $n "*) ;; *) continue ;; esac
  cat "$T/$n.res"
  if [ -f "$T/$n.ok" ]; then pass=$((pass + 1)); else fail=$((fail + 1)); fi
done

echo "$pass PASS, $fail FAIL" >&2
[ "$fail" -eq 0 ]
