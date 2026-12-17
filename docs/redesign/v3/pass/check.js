// Plays the Battle Pass board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Pass2.dc.html', 'utf8');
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
const col = (v, t) => { const o = v.cols.find(x => x.tier === String(t)); return o ? 'T' + t + ' free ' + o.fMain + ' ' + o.fSub + ' [' + o.fTag + '] gold ' + o.pMain + ' ' + o.pSub + ' [' + o.pTag + ']' : 'T' + t + ' not on screen'; };
console.log('start:', v.seasonText, '|', v.tierText, '|', v.xpText, '|', v.walText, v.rollText, '|', v.premTitle, ':', v.premHook, '|', v.allText, '| columns on screen', v.cols.map(x => x.tier).join(','));
console.log('  ', col(v, 4), '|', col(v, 5), '|', col(v, 7), '|', col(v, 8), '|', col(v, 10));
c.tapCard('f', 5); run(0.6); v = check('f5'); console.log('1) claimed free 5 ->', v.walText, v.rollText, '|', col(v, 5), '|', v.allText);
c.tapCard('p', 5); v = check('p5'); console.log('   tapped gold 5 without premium ->', v.tipText); c.tapCard('f', 12); console.log('   tapped tier 12 ->', check('f12').tipText);
c.onAll(null); run(1.5); v = check('all'); console.log('2) CLAIM ALL ->', v.walText, v.rollText, '|', v.allText, '|', col(v, 7));
c.onBuy(null); run(0.3); v = check('buy0'); console.log('3) GO PREMIUM -> right away:', col(v, 1), '|', v.premTitle); run(2.5); v = check('buy1'); console.log('   after the padlocks:', col(v, 1), '|', col(v, 7), '|', v.allText, '|', v.premHook);
c.onAll(null); run(2.5); v = check('all2'); console.log('   CLAIM ALL ->', v.walText, v.rollText, '|', v.allText);
c.onXp(null); v = check('xp'); console.log('4) +5,000 XP (premium +25%) ->', v.tierText, '|', v.xpText, '|', v.allText, '|', col(v, 8));
for (let i = 0; i < 60; i++) c.onXp(null); run(1); v = check('top'); console.log('5) lots of XP ->', v.tierText, '|', v.xpText, '|', v.allText, '| columns', v.cols.map(x => x.tier).join(','));
c.onAll(null); run(8); v = check('end'); console.log('   CLAIM ALL ->', v.walText, v.rollText, '|', v.allText, '| scroll', c.scroll.toFixed(0)); c.onLeft(null); c.onLeft(null); run(1); console.log('   two presses left -> columns', check('l').cols.map(x => x.tier).join(','));
