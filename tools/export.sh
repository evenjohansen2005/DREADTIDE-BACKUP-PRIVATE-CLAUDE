# usage: tools/export.sh [outdir=src] [name-filter]
# e.g. tools/export.sh src 'ServerScriptService.Server.Actions.ActionUpgrades'  (shell glob on the full name)
# Pulls every script in the open place into <outdir>/<Service>/<path>, Rojo-style names:
# Script -> .server.lua, LocalScript -> .client.lua, ModuleScript -> .lua,
# a script with script children -> <name>/init(.server|.client).lua
cd "$(dirname "$0")"
out=$(realpath -m "../${1:-src}")
cat > list.lua <<'LUA'
local skip={CoreGui=true,CorePackages=true,PluginGuiService=true,PluginDebugService=true,RobloxPluginGuiService=true}
local o={}
for _,s in ipairs(game:GetDescendants()) do
  if s:IsA('LuaSourceContainer') and not skip[s:GetFullName():match('^[^.]+')] then
    local kids=false
    for _,d in ipairs(s:GetDescendants()) do if d:IsA('LuaSourceContainer') then kids=true break end end
    table.insert(o, s:GetFullName()..'|'..s.ClassName..'|'..#s.Source..'|'..tostring(kids))
  end
end
return table.concat(o,'\n')
LUA
bash run.sh execute_luau list.lua > list.txt || { echo "listing failed"; exit 1; }
n=0
while IFS='|' read -r path cls len kids; do
  [ -z "$cls" ] && continue
  [ -n "$2" ] && [[ $path != $2 ]] && continue
  case $cls in Script) ext=.server.lua;; LocalScript) ext=.client.lua;; *) ext=.lua;; esac
  rel=${path//.//}
  [ "$kids" = true ] && file="$out/$rel/init$ext" || file="$out/$rel$ext"
  mkdir -p "$(dirname "$file")"; : > "$file"
  # address the instance by walking names, so names with odd characters still resolve
  lua_path="game$(echo "$path" | sed -E 's/([^.]+)/:FindFirstChild("\1")/g; s/\.//g')"
  # ~50KB chunks (tool output is capped), cut after a newline so no multi-byte character is split
  off=1
  while [ "$off" -le "$len" ]; do
    echo "local src=${lua_path}.Source local e=math.min($off+49999,#src) if e<#src then e=src:sub($off,e):match('.*()\n')+$off-1 end return game:GetService('HttpService'):JSONEncode({s=src:sub($off,e),next=e+1})" > chunk.lua
    off=$(bash run.sh execute_luau chunk.lua | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const r=JSON.parse(s.slice(s.indexOf('{')));require('fs').appendFileSync(process.argv[1],r.s);console.log(r.next)})" "$file") || { echo "FAILED $path"; exit 1; }
  done
  got=$(wc -c < "$file"); [ "$got" -eq "$len" ] || { echo "SIZE MISMATCH $path want=$len got=$got"; exit 1; }
  n=$((n+1))
done < list.txt
echo "exported $n scripts to $out"
