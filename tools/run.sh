# usage: tools/run.sh <tool> <luafile|jsonfile> [Edit|Server|Client]
# .lua files get wrapped for execute_luau (default datamodel Edit; use Server/Client during a playtest)
# relative string requires in them, e.g. require("../sim/stubs"), are inlined by bundle-lua.js (see its header)
cd "$(dirname "$0")"
if [[ $2 == *.lua ]]; then node bundle-lua.js "$2" "${3:-Edit}" a.json || exit 1; f=a.json; else f=$2; fi
# keep real errors, drop the proxy's routine WARN chatter
node rbx.mjs call $1 @$f 2> >(grep -Ev ' WARN |Connection reset without closing handshake' >&2)
