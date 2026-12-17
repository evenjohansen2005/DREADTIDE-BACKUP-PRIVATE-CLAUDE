// Plays the Premium board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Premium2.dc.html', 'utf8');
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
const at = (tag) => { const v = check(tag); return 'passes: ' + v.goods.map(g => g.name + ' [' + g.price + ']').join(', ') + ' | items: ' + v.items.map(g => g.name + ' [' + g.price + ']').join(', ') + ' | featured ' + v.b0Name + ' ' + v.b0Price + (/FFFBE6/.test(v.b0BuyStyle) ? ' (gold shimmer)' : '') + ' | sides ' + v.sides.map(s => s.name + ' ' + s.price + (/200% 100%/.test(s.buyStyle) ? ' (rainbow)' : '')).join(', ') + ' | ' + v.giftHead; };
run(1); console.log('start:', at('s'));
c.onBuy(0, 2)(null); run(1); console.log('1) buy 2x Beli ->', at('b1'));
c.onBuyBundle[0](null); run(1.5); console.log('2) buy the Captain\'s Bundle ->', at('b2'));
c.onBuyBundle[2](null); run(1.5); console.log('3) buy Open Waters ->', at('b3'));
c.onPay[1](null); run(0.3); console.log('4) gems ->', at('g')); v = check('g2'); v.items[0].buy(null); run(0.5); console.log('   bought rerolls with gems ->', check('g3').pays.map(p => p.name).join(' / '), '|', check('g3').items[0].price);
const all = []; const walk = (o) => { for (const k in o) { const x = o[k]; if (typeof x === 'string' && !/[:;]/.test(x)) all.push(x); else if (Array.isArray(x)) x.forEach(walk); } }; walk(check('z')); console.log('longest text:', all.sort((a, b) => b.length - a.length)[0]);
