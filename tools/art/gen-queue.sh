# usage: gen-queue.sh <list file name|prompt> <prompt suffix> <x> <y> <z> <triangles>
# PORTABLE (brief 314-T): was cd "/c/Users/silje/Ny mappe/tools" and LIST under the Windows Temp folder. OLD (Roblox era: needs rbx.mjs + Studio MCP).
cd "$(dirname "$0")/.."
LIST="${DREADTIDE_SCRATCH:-${TMPDIR:-/tmp}/dreadtide}/rbxart/q/$1"; OUT=$LIST.results; : > $OUT
while IFS='|' read -r name prompt; do
  [ -z "$name" ] && continue
  for attempt in 1 2 3 4 5; do
    r=$(node rbx.mjs call generate_mesh "{\"async\":false,\"segmentation\":\"none\",\"maxTriangles\":$6,\"size\":{\"x\":$3,\"y\":$4,\"z\":$5},\"textPrompt\":\"$prompt$2\"}" 2>/dev/null | tail -1)
    if echo "$r" | grep -q "Too Many Requests"; then sleep 50; continue; fi
    if echo "$r" | grep -q "Moderation failed"; then echo "$name BLOCKED" >> $OUT; break; fi
    if echo "$r" | grep -q '"isError":true\|"Failed"'; then sleep 15; continue; fi
    echo "$name ok" >> $OUT; break
  done
  sleep 6
done < $LIST
echo DONE >> $OUT
