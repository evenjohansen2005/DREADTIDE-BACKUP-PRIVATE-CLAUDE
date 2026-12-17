// usage: node bundle-lua.js <file.lua> <datamodel> <out.json>      (called by tools/run.sh for every .lua it sends)
// Writes {datamodel_type, code} for execute_luau. Studio runs one chunk and cannot read files from disk, so a relative
// string require in that chunk, require("./x") or require("../sim/stubs"), is inlined here:
//   - a .lua/.luau file (the extension may be omitted, as in Lune) becomes a module, run once on first require and cached;
//     modules may require further relative paths, resolved from their own folder
//   - any other file (e.g. require("./golden/replay.txt")), or any file with "?raw" after its path
//     (require("../sim/replay.lua?raw")), becomes its contents as a string (Studio only: Lune has no ?raw)
// A require after "--" on its line (a comment) is left alone. Files without relative string requires are sent unchanged.
// In a bundled file the entry's line numbers are kept (the wrapper sits on its first line); errors inside an inlined
// module report lines of the bundled chunk.
// The same require("../x") paths work natively in Lune, so shared tool modules load the same way in both.
const fs = require('fs'), path = require('path');
const [entry, datamodel, outFile] = process.argv.slice(2);
const REQ = /\brequire\s*\(\s*(["'])(\.\.?\/[^"']+)\1\s*\)/g;
const mods = new Map(); // absolute path (+ "?raw") -> {id, code}

function resolve(fromFile, rel) {
  const base = path.resolve(path.dirname(fromFile), rel);
  for (const c of [base, base + '.lua', base + '.luau']) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  throw new Error(`${fromFile}: require("${rel}") not found (tried ${base}[.lua|.luau])`);
}

function longString(text) {
  let eq = '';
  while (text.includes(']' + eq + ']')) eq += '=';
  return '[' + eq + '[\n' + text + ']' + eq + ']'; // the newline after the opening bracket is dropped by Lua
}

function rewrite(file, src) {
  return src.replace(REQ, (match, _q, rel, offset) => {
    const lineStart = src.lastIndexOf('\n', offset - 1) + 1;
    if (src.slice(lineStart, offset).includes('--')) return match; // in a -- comment: leave it alone
    const raw = rel.endsWith('?raw');
    const abs = resolve(file, raw ? rel.slice(0, -4) : rel);
    const key = abs + (raw ? '?raw' : '');
    if (!mods.has(key)) {
      const m = {id: mods.size + 1, code: null};
      mods.set(key, m);
      const text = fs.readFileSync(abs, 'utf8');
      m.code = (!raw && /\.luau?$/.test(abs)) ? rewrite(abs, text) : 'return ' + longString(text);
      m.name = path.relative(path.dirname(path.resolve(entry)), abs).split(path.sep).join('/') + (raw ? ' (raw text)' : '');
    }
    return `__bundle_require(${mods.get(key).id})`;
  });
}

const entryAbs = path.resolve(entry);
let code = fs.readFileSync(entryAbs, 'utf8');
let body;
try { body = rewrite(entryAbs, code); } catch (e) { console.error('bundle-lua: ' + e.message); process.exit(1); }
if (mods.size > 0) {
  const defs = [...mods.values()].map(m =>
    `__bundle_mods[${m.id}] = function(...) -- bundled: ${m.name}\n${m.code}\nend`).join('\n');
  code = 'local __bundle_require; local __bundle_main = function(...) ' + body +
    '\nend\nlocal __bundle_mods, __bundle_cache = {}, {}\n' + defs +
    '\n__bundle_require = function(id) local c = __bundle_cache[id]; if c == nil then c = {__bundle_mods[id]()}; __bundle_cache[id] = c end; return c[1] end' +
    '\nreturn __bundle_main(...)\n';
}
fs.writeFileSync(outFile, JSON.stringify({datamodel_type: datamodel, code}));
