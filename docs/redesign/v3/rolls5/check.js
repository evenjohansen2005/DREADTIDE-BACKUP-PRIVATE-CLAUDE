// Checks the v5 board in node: template holes, the timeline's numbers (no NaN in what the picture is given), and the meshes.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/RollSecret.dc.html', 'utf8');
const js = s.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
const tpl = s.split('<script type="text/x-dc"')[0];
const loopvars = new Set([...tpl.matchAll(/list="\{\{(\w+)\}\}" as="(\w+)"/g)].map(m => m[2]));
const NEED = [...new Set([...tpl.matchAll(/\{\{\s*([a-zA-Z$][\w$]*)(?:\.[\w$.]+)?\s*\}\}/g)].map(m => m[1]))].filter(h => !loopvars.has(h) && h !== 'true' && h !== 'false');
const count = (t) => (tpl.match(new RegExp('<' + t + '[\\s>]', 'g')) || []).length + '/' + (tpl.split('</' + t + '>').length - 1);
console.log(s.length, 'chars;', ['sc-if', 'sc-for', 'div', 'button', 'canvas'].map(t => t + ' ' + count(t)).join(' '));
let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {};
class DCLogic {}
const Component = eval('(' + js.trim() + ')');
const c = new Component(); c.props = { sound: false }; c.state = {}; c.setState = (x) => { c.state = x; }; c.forceUpdate = () => {};
const bad = (x) => x === undefined || x === null || (typeof x === 'number' && !isFinite(x)) || (typeof x === 'string' && /NaN|undefined|Infinity/.test(x));
const check = (tag) => { const v = c.renderVals(); for (const k of Object.keys(v)) { if (bad(v[k])) throw new Error(tag + ': bad ' + k + ' = ' + v[k]); if (Array.isArray(v[k])) for (const o of v[k]) for (const kk of Object.keys(o)) if (bad(o[kk])) throw new Error(tag + ': bad ' + k + '.' + kk); } return v; };
let v = check('before'); console.log('missing holes:', NEED.filter(k => !(k in v)), '| unused:', Object.keys(v).filter(k => !NEED.includes(k)));
// the meshes
for (const [name, m] of [['fruit', c.makeFruit(72)], ['stalk', c.makeStalk()], ['cloud', c.makePuffs()]]) {
  const arrs = Object.entries(m); let nan = 0; for (const [, a] of arrs) for (let i = 0; i < a.length; i++) if (!isFinite(a[i])) nan++;
  console.log(name + ':', arrs.map(([k, a]) => k + ' ' + a.length).join(', '), '| max index', Math.max(...m.idx.subarray ? [m.idx.reduce((x, y) => Math.max(x, y), 0)] : [0]), '| NaN', nan);
}
// the matrices: a point in front of the camera must land inside the picture
const VP = c.m4mul(c.m4persp(0.5, 1280 / 720, 0.5, 80), c.m4look([0, 0.55, 11.5], [0, 0.2, 0]));
const pr = (p) => { const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13], w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; return [(x / w * 0.5 + 0.5) * 1280, (1 - (y / w * 0.5 + 0.5)) * 720].map(q => Math.round(q)); };
console.log('on screen: centre', pr([0, 0, 0]), 'top of fruit', pr([0, 1, 0]), 'right edge', pr([1, 0, 0]), 'dial edge', pr([3.3, -1.18, 0]));
// the timeline
c.componentDidMount(); c.cv = { isConnected: true }; c.glOk = false;
for (let i = 0; i < 60; i++) { NOW += 16; TICK(); } check('idle');
const chk = (S, tag) => { for (const k of Object.keys(S)) { const x = S[k]; if (typeof x === 'number' && !isFinite(x)) throw new Error(tag + ': S.' + k + ' = ' + x); if (x && x.length !== undefined) for (const y of x) if (!isFinite(y)) throw new Error(tag + ': S.' + k + ' has ' + y); } };
chk(c.state3d(-1), 'idle'); c.onRoll(null); let maxP = 0; const log = [];
for (let i = 0; i < 800; i++) {
  NOW += 16; TICK(); const sec = c.clock - c.t0, S = c.state3d(sec); chk(S, 't=' + sec.toFixed(2)); maxP = Math.max(maxP, c.gp.length); if (i % 4 === 0) v = check('t' + i);
  if ([0.5, 2.0, 3.0, 4.2, 6.0, 7.5, 8.75, 8.85, 9.6, 11.0].some(x => Math.abs(sec - x) < 0.009)) log.push(sec.toFixed(2) + 's: lit=' + S.lit + ' take=' + S.take.toFixed(2) + ' morph=' + S.morph.toFixed(2) + ' cloud=' + S.cloud.toFixed(2) + ' sun=' + S.sun.toFixed(2) + ' dark=' + S.dark.toFixed(2) + ' sil=' + S.sil.toFixed(2) + ' impact=' + S.impact + ' flash=' + S.flash.toFixed(2) + ' dist=' + S.dist.toFixed(1) + ' parts=' + c.gp.length + ' tier=' + (v.tierStyle === 'display:none' ? '-' : v.tierWord) + ' name=' + v.letters.filter(l => l.style !== 'opacity:0').length);
}
console.log(log.join('\n')); console.log('max particles', maxP);
