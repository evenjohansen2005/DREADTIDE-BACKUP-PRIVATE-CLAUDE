# usage: bash tools/tests/run-all.sh [Edit|Server|Client]     (default Edit; needs Roblox Studio open with MCP on)
# Runs every tools/tests/*.lua inside Studio through tools/run.sh and prints one line per file:
#   PASS name                           the call exited 0 and the LAST output line is ALL PASSED
#   XFAIL name                          did not pass, and its last line equals the pinned line in known-failures.txt for this mode
#   XPASS name                          passed although listed for this mode (a fixed defect: remove or update the entry)
#   FAIL name: <line> [(expected: <pinned>)]   anything else: not passing and not pinned, or the last line differs from the pin
#                                       (a Studio/tool error never equals a pin, so it shows up here)
# "Last line" = the last non-empty output line (stdout and stderr, proxy WARN lines dropped), CR and edge whitespace trimmed.
# Exit code is 1 if any file is FAIL, else 0 (2 for a malformed known-failures.txt). A summary goes to stderr.
# known-failures.txt: one `name@Mode | expected last line | reason` per line (name = file name without .lua, Mode = Edit or Server);
# blank lines and # comments ignored. The reason must not contain " | " (the expected line may).
here="$(cd "$(dirname "$0")" && pwd)"
mode="${1:-Edit}"

trim() { local s="${1//$'\r'/}"; s="${s#"${s%%[![:space:]]*}"}"; printf '%s' "${s%"${s##*[![:space:]]}"}"; }

kf_key=() kf_exp=()
if [ -f "$here/known-failures.txt" ]; then
  n=0
  while IFS= read -r line || [ -n "$line" ]; do
    n=$((n + 1))
    line="$(trim "$line")"
    case "$line" in ''|'#'*) continue ;; esac
    key="${line%% | *}"; rest="${line#* | }"
    if [ "$rest" = "$line" ] || [ "${rest/ | /}" = "$rest" ]; then
      echo "known-failures.txt line $n: expected 'name@Mode | expected last line | reason'" >&2; exit 2
    fi
    case "$key" in *@Edit|*@Server) ;; *) echo "known-failures.txt line $n: '$key' must be name@Edit or name@Server" >&2; exit 2 ;; esac
    kf_key+=("$(trim "$key")"); kf_exp+=("$(trim "${rest% | *}")")
  done < "$here/known-failures.txt"
fi

pass=0 xfail=0 xpass=0 fail=0
for f in "$here"/*.lua; do
  [ -e "$f" ] || continue
  name="$(basename "$f" .lua)"
  out=$(bash "$here/../run.sh" execute_luau "tests/$name.lua" "$mode" 2>&1)
  rc=$?
  last=$(printf '%s\n' "$out" | tr -d '\r' | grep -v ' WARN ' | grep -v '^[[:space:]]*$' | tail -n 1)
  last="$(trim "$last")"
  [ -n "$last" ] || last="no output (exit $rc)"

  listed=0 pinned=""
  for i in "${!kf_key[@]}"; do
    if [ "${kf_key[$i]}" = "$name@$mode" ]; then listed=1; pinned="${kf_exp[$i]}"; break; fi
  done
  ok=0
  [ "$rc" -eq 0 ] && [ "$last" = "ALL PASSED" ] && ok=1

  if [ "$ok" -eq 1 ] && [ "$listed" -eq 0 ]; then echo "PASS $name"; pass=$((pass + 1))
  elif [ "$ok" -eq 1 ]; then echo "XPASS $name"; xpass=$((xpass + 1))
  elif [ "$listed" -eq 1 ] && [ "$last" = "$pinned" ]; then echo "XFAIL $name"; xfail=$((xfail + 1))
  elif [ "$listed" -eq 1 ]; then echo "FAIL $name: $last (expected: $pinned)"; fail=$((fail + 1))
  else echo "FAIL $name: $last"; fail=$((fail + 1))
  fi
done

echo "[$mode] $pass PASS, $xfail XFAIL, $xpass XPASS, $fail FAIL" >&2
[ "$fail" -eq 0 ]
