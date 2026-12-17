// A private, local look at a board: fills page.html with what logic.js gives at one moment and writes <folder>/preview.html.
// No canvas, no publish. Art is read from local files named in <folder>/preview_assets.json (same keys as the board's assets).
// usage: node preview.js <folder> ["js to run first, with c (the page) and run(seconds) in reach"] [out name]
//   then open http://localhost:8765/<folder>/preview.html (python -m http.server 8765 in this directory) at 1280x720.
const fs = require('fs'), path = require('path');
const dir = process.argv[2], steps = process.argv[3] || '', outName = process.argv[4] || 'preview.html';
const tpl0 = fs.readFileSync(path.join(dir, 'page.html'), 'utf8');
let js = fs.readFileSync(path.join(dir, 'logic.js'), 'utf8');
const assets = JSON.parse(fs.readFileSync(path.join(dir, 'preview_assets.json'), 'utf8'));
js = js.replace('__ASSETS__', JSON.stringify(assets)).replace('/*__ENGINE__*/', '').replace('/*__AUDIO__*/', 'auInit() {} snd() {} loop() {} auMeter() {}');
let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {};
class DCLogic {}
const Component = eval('(' + js.trim() + ')');
const c = new Component(); c.props = {}; c.state = {}; c.setState = (x) => { c.state = x; }; c.forceUpdate = () => {};
c.renderVals(); c.componentDidMount();
const run = (secs) => { for (let i = 0; i < secs * 62.5; i++) { NOW += 16; TICK(); } };
run(2); if (steps) eval(steps);
const v = c.renderVals();
const esc = (x) => String(x === undefined || x === null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let head = '', body = tpl0.replace(/<helmet>([\s\S]*?)<\/helmet>/, (m, h) => { head = h; return ''; });
body = body.replace(/\s+onClick="\{\{[^}]*\}\}"/g, '');
body = body.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (m, list, as, inner) => (v[list] || []).map(item => inner.replace(new RegExp('\\{\\{\\s*' + as + '\\.(\\w+)\\s*\\}\\}', 'g'), (m2, k) => esc(item[k]))).join(''));
body = body.replace(/<sc-if value="\{\{(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (m, k, inner) => (v[k] ? inner : ''));
const missing = new Set();
body = body.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => { if (!(k in v)) missing.add(k); return esc(v[k]); });
// the game's bottom bar is added by the real build; here a plain strip keeps its place
body += '<div style="position:absolute;left:0;top:664px;width:1280px;height:56px;background:#0A0F22;border-top:1px solid rgba(255,214,130,.25)"></div></div>';
// a board whose list is a real scrolling box says where it stands (c.lbTop)
if (typeof c.lbTop === 'number') body += '<script>var e=document.getElementById("lb"); if(e) e.scrollTop=' + Math.round(c.lbTop) + ';<' + '/script>';
fs.writeFileSync(path.join(dir, outName), '<!DOCTYPE html><html><head><meta charset="utf-8">' + head + '</head><body style="margin:0;background:#000">' + body + '</body></html>');
console.log('wrote', path.join(dir, outName), body.length, 'chars', missing.size ? '| MISSING: ' + [...missing].join(', ') : '');
