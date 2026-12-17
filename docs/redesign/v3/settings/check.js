// Plays the Settings board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Settings2.dc.html', 'utf8');
const js = s.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
const tpl = s.split('<script type="text/x-dc"')[0];
const loops = [...tpl.matchAll(/list="\{\{(\w+)\}\}" as="(\w+)"/g)].map(m => [m[1], m[2]]);
const loopvars = new Set(loops.map(l => l[1]));
if (loopvars.size !== loops.length) throw new Error('a loop variable is used twice: ' + JSON.stringify(loops));
const NEED = [...new Set([...tpl.matchAll(/\{\{\s*([a-zA-Z$][\w$]*)(?:\.[\w$.]+)?\s*\}\}/g)].map(m => m[1]))].filter(h => !loopvars.has(h) && h !== 'true' && h !== 'false');
const SUB = {}; for (const [lst, v] of loops) SUB[lst] = [...new Set([...tpl.matchAll(new RegExp('\\{\\{\\s*' + v + '\\.(\\w+)\\s*\\}\\}', 'g'))].map(m => m[1]))];
const count = (t) => (tpl.match(new RegExp('<' + t + '[\\s>]', 'g')) || []).length + '/' + (tpl.split('</' + t + '>').length - 1);
console.log(s.length, 'chars;', ['sc-if', 'sc-for', 'div', 'span', 'button', 'canvas', 'nav'].map(t => t + ' ' + count(t)).join(' '));
let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {};
class DCLogic {}
const Component = eval('(' + js.trim() + ')');
const badv = (x) => x === undefined || x === null || (typeof x === 'number' && !isFinite(x)) || (typeof x === 'string' && /NaN|undefined|Infinity/.test(x));
const deep = (tag, x) => { if (typeof x === 'number') { if (!isFinite(x)) throw new Error(tag + ' = ' + x); } else if (x && typeof x === 'object') for (const k of Object.keys(x)) deep(tag + '.' + k, x[k]); };
function mk(props) {
  const c = new Component(); c.props = props || {}; c.state = {}; c.setState = (x) => { c.state = x; }; c.forceUpdate = () => {};
  const check = (tag) => { const v = c.renderVals(); for (const k of Object.keys(v)) { if (badv(v[k])) throw new Error(tag + ': bad ' + k + ' = ' + v[k]); if (Array.isArray(v[k])) for (const o of v[k]) for (const kk of Object.keys(o)) if (badv(o[kk])) throw new Error(tag + ': bad ' + k + '.' + kk + ' = ' + o[kk]); }
    for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error(tag + ': list ' + lst + ' lacks ' + miss); } }
    deep(tag + ': S', c.state3d()); return v; };
  let v = check('before'); c.componentDidMount(); const T = TICK; c.cv = { isConnected: true }; c.glOk = false;
  const run = (secs) => { for (let i = 0; i < secs * 62.5; i++) { NOW += 16; T(); if (i % 7 === 0) check('run'); } };
  return { c, check, run, v };
}
let { c, check, run, v } = mk();
console.log('missing holes:', NEED.filter(k => !(k in v)), '| unused:', Object.keys(v).filter(k => !NEED.includes(k)));
console.log('start:', v.slides.map(s => s.name + ' ' + s.val).join(', '), '|', v.rebName, ':', v.rebSay, '|', v.dialName, ':', v.dialSay, '|', v.saveName, '|', v.version);
c.setVol(0, 0); c.setVol(1, 356); v = check('vol'); console.log('1) slides to the ends ->', v.slides.map(s => s.name + ' ' + s.val + ' ' + s.knob.split(';')[0]).join(', '), '| music level', c.MUSIC);
c.onReb(null); v = check('reb'); console.log('2) lever ->', v.rebName, ':', v.rebSay);
for (let i = 0; i < 6; i++) { c.onGem[i](null); v = check('g' + i); console.log('   dial ' + i + ':', v.dialName, '|', v.dialSay, '|', v.needle.split(';')[0]); }
const box = { value: '' }; c.box = () => box; c.onCode(null); console.log('3) empty ->', check('c0').codeSay); box.value = 'sea dog'; c.onCode(null); console.log('   a wrong one ->', check('c1').codeSay); c.onCodeDemo(null); c.onCode(null); console.log('   the demo code ->', check('c2').codeSay, '| box now', JSON.stringify(box.value)); box.value = 'try me'; c.onCode(null); console.log('   again ->', check('c3').codeSay);
run(50); v = check('save'); console.log('4) later ->', v.saveName);

// the slider must let go: the handler that ends a drag has to exist in the built code
if (!/up = function \(\) \{ self\.dragging = -1; \}/.test(js)) throw new Error('let-go handler missing: a slider would follow the pointer forever'); console.log('let-go handler present');
