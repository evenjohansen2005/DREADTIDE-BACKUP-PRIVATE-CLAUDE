// usage: node tools/apply-edits.js <spec.js>
// Applies a spec of string edits to src/ (each old string must occur exactly once) and writes
// tools/edits/<Name>.json, ready for: bash tools/run.sh multi_edit edits/<Name>.json
// spec.js exports [{file: 'ServerScriptService/Server/X.lua', path: 'game.ServerScriptService.Server.X', edits: [[old, new], ...]}]
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const spec = require(path.resolve(process.argv[2]));
fs.mkdirSync(path.join(__dirname, 'edits'), { recursive: true });
for (const { file, path: dotPath, edits } of spec) {
  const full = path.join(root, 'src', file);
  let src = fs.readFileSync(full, 'utf8');
  for (const [oldStr, newStr] of edits) {
    const n = src.split(oldStr).length - 1;
    if (n !== 1) throw new Error(`${file}: old text found ${n} times: ${JSON.stringify(oldStr.slice(0, 80))}`);
    src = src.replace(oldStr, () => newStr);
  }
  fs.writeFileSync(full, src);
  const name = path.basename(file).replace(/\..*$/, '');
  fs.writeFileSync(path.join(__dirname, 'edits', name + '.json'), JSON.stringify({
    datamodel_type: 'Edit', file_path: dotPath,
    edits: edits.map(([old_string, new_string]) => ({ old_string, new_string })),
  }));
  console.log(`${name}: ${edits.length} edit(s)`);
}
