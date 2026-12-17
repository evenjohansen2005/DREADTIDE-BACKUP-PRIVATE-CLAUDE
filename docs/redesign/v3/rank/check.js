// Plays the Rankings board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Rank2.dc.html', 'utf8');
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
const at = (tag) => { const v = check(tag); return v.meRank + ' ' + v.meTier + ' ' + v.meVal + ' | ' + v.meNext + ' | posters: ' + v.posters.map(p => p.rankNo + ' ' + p.name + ' ' + p.num + ' [' + p.rankTitle + ']').join(' / ') + ' | list at ' + Math.round(c.lbTop) + ': ' + v.rows.map(r => r.rank + ' ' + r.name + ' ' + r.val + (r.passed !== 'display:none' ? ' [PASSED]' : '')).slice(2, 10).join(', ') + ' | pinned YOU bar: ' + (v.youBar === 'display:none' ? 'no' : v.youBarText); };
console.log('on open:', at('open')); run(4); console.log('after the glide:', at('s'));
c.onDemo(null); run(1); c.onDemo(null); run(0.5); console.log('1) two wins ->', at('w2')); run(3);
c.onDemo(null); run(1); c.onDemo(null); run(0.8); v = check('pr'); console.log('2) two more ->', at('w4'), '| title pill pulses', /scale\(1\.[1-9]/.test(v.meTierStyle)); run(3);
c.onPoster[0](null); run(3); console.log('3) tap the King\'s poster ->', at('top'));
c.onYou(null); run(3); console.log('4) tap the pinned YOU bar ->', at('back'));
c.onBoard[1](null); run(4); console.log('5) arcs ->', at('arcs')); c.onBoard[2](null); run(4); console.log('6) rebirths ->', at('reb'));
c.onBoard[0](null); run(3); for (let i = 0; i < 400; i++) { c.onDemo(null); run(0.05); } run(2); console.log('7) press until it stops ->', at('end'));
const all = []; const walk = (o) => { for (const k in o) { const x = o[k]; if (typeof x === 'string' && !/[:;]/.test(x)) all.push(x); else if (Array.isArray(x)) x.forEach(walk); } }; walk(check('z')); console.log('longest text:', all.sort((a, b) => b.length - a.length)[0]);
