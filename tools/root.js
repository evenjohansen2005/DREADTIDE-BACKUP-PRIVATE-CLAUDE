// tools/root.js: where the repo and the scratch folder are, on ANY machine (brief 314-T, 2026-12-17).
// ROOT = $DREADTIDE_ROOT, else the repo root found from this file (tools/root.js -> ..). SCRATCH = $DREADTIDE_SCRATCH, else <tmp>/dreadtide.
// Use: const { ROOT, SCRATCH, scratch, rel } = require('../root');   (path relative to the tool)
'use strict';
const path = require('path'), os = require('os'), fs = require('fs');
const ROOT = path.resolve(process.env.DREADTIDE_ROOT || path.join(__dirname, '..'));
const SCRATCH = path.resolve(process.env.DREADTIDE_SCRATCH || path.join(os.tmpdir(), 'dreadtide'));
function scratch(...p) { const f = path.join(SCRATCH, ...p); fs.mkdirSync(path.extname(f) ? path.dirname(f) : f, { recursive: true }); return f; }
function rel(...p) { return path.join(ROOT, ...p); }
module.exports = { ROOT, SCRATCH, scratch, rel };
if (require.main === module) { console.log('ROOT', ROOT); console.log('SCRATCH', SCRATCH); }
