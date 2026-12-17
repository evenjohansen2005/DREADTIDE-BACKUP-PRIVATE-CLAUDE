// usage: bash tools/run.sh execute_luau verify-sync.lua > sizes.txt && node tools/verify-sync.js sizes.txt
// Compares each script's byte size in Studio with its file in src/ (catches missing or differing scripts).
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'src');
const files = {};
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    const key = path.relative(src, p).split(path.sep).join('/').replace(/(\/init)?(\.server|\.client)?\.lua$/, '');
    files[key] = fs.statSync(p).size;
  }
})(src);
const lines = fs.readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).filter(l => l.includes('|'));
const seen = new Set(), bad = [];
for (const l of lines) {
  const [full, len] = l.split('|');
  const key = full.split('.').join('/');
  seen.add(key);
  if (files[key] !== +len) bad.push(`${full}: Studio ${len} bytes, file ${files[key] ?? 'missing'}`);
}
const missing = Object.keys(files).filter(k => !seen.has(k));
console.log(`Studio scripts: ${lines.length}, matching files: ${lines.length - bad.length}`);
if (bad.length) console.log('DIFFER:\n' + bad.join('\n'));
if (missing.length) console.log('In files but not in Studio: ' + missing.join(', '));
process.exit(bad.length || missing.length ? 1 : 0);
