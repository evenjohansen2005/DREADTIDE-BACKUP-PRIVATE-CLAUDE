// Plays the Gear board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Gear2.dc.html', 'utf8');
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
const wear = (tag) => { const v = check(tag); return v.sockets.map(s => s.cap + ': ' + s.name + ' (' + s.bonus + ')' + (s.tagStyle !== 'display:none' ? ' [BETTER OWNED]' : '')).join(' | ') + ' || ' + v.stats.map(s => s.cap + ' ' + s.num + ' (' + s.say + ')').join(' | ') + ' || ' + v.bestText + ': ' + v.bestSub; };
const slot = (tag) => { const v = check(tag); return v.slotName + ' | ' + v.ownCap + ': ' + v.own.map(o => o.name + ' ' + o.bonus + ' [' + o.tag + ']').join(' / ') + ' | NEXT: ' + v.next.map(n => n.name + ' ' + n.bonus + ' <- ' + n.where).join(' / '); };
const shop = (tag) => { const v = check(tag); return v.wares.map(w => w.rar + ' ' + w.name + ' ' + w.bonusA + ' ' + w.bonusB + ' ' + w.price + (w.flagStyle !== 'display:none' ? ' [BETTER]' : '')).join(' | ') + ' || LOOK: ' + v.lookRar + ' ' + v.lookName + ' ' + v.lookBonus + ' | ' + v.lookSay + ' | ' + v.lookYou + ' | ' + v.ifHit + ' / ' + v.ifHealth + ' | button: ' + v.buyText + ' / ' + v.buySub; };
run(1); console.log('start:', wear('s')); console.log('   found:', v.foundText, '|', v.sources.map(s => s.name + ' ' + s.count).join(', '), '| beli', v.beliText);
for (const s of c.SLOTS) { c.onSlot[s](null); run(0.2); console.log('   slot', slot('sl')); }
c.onSlot.Hat(null); run(0.2); v = check('h'); v.own[0].tap(null); run(1); console.log('1) wear the best hat ->', wear('w1'));
c.onBest(null); run(1.5); console.log('2) WEAR MY BEST ->', wear('w2'));
c.onPage[1](null); run(0.5); console.log('3) the shop:', shop('sh')); v = check('sh2'); console.log('   stock', v.stockClock, '|', v.restockText, v.restockSub, '|', v.gates.map(g => g.name + ' ' + g.price).join(', '));
c.onBuy(null); run(0.6); console.log('4) buy the first ->', shop('b1'), '| beli', check('b').beliText);
c.onBuy(null); run(1); console.log('5) put it on -> page', c.page, '|', wear('w3'));
c.onPage[1](null); run(0.3); c.onWare[1](null); run(0.2); console.log('6) look at the second:', shop('l2')); c.onBuy(null); run(0.5); c.onWare[2](null); run(0.2); console.log('   third:', shop('l3'));
c.onRestock(null); run(0.6); v = check('rs'); console.log('7) pay for new stock ->', v.restockText, '| beli', v.beliText, '|', v.wares.map(w => w.name).join(', '));
run(320); v = check('late'); console.log('8) five minutes later ->', v.stockClock, v.wares.map(w => w.name).join(', '));
c.onPage[0](null); c.onSlot.Accessory(null); run(0.3); v = check('n'); if (v.next[0]) { v.next[0].tap(null); run(0.2); console.log('9) tap a piece to find ->', check('t').tipText); }
c.onSlot.Hat(null); run(0.2); c.onOff(null); run(1); console.log('10) take the hat off ->', wear('off'));
const all = []; const walk = (o) => { for (const k in o) { const x = o[k]; if (typeof x === 'string' && !/[:;]/.test(x)) all.push(x); else if (Array.isArray(x)) x.forEach(walk); } }; walk(check('z')); console.log('longest text:', all.sort((a, b) => b.length - a.length)[0]);
