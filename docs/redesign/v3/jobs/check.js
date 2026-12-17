// Plays the Jobs board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Jobs2.dc.html', 'utf8');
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
console.log('new player:', v.signTop, '/', v.signName, '|', v.walText, v.rateText, '| button:', v.startText, '/', v.startSub, '| hold:', v.holdVal, '(' + v.holdNote + ') | VIP button:', v.vipText, v.vipSub);
c.onStart(null); run(25); v = check('odd');
console.log('1) started', v.signName, '| after 25 s: Beli', v.walText, '|', v.rateText, '| pays', c.done, '| coins lying', c.coins.filter(k => k.st === 'rest').length, '| tip:', v.tipText);
console.log('   pay rows:', v.rows.map(r => r.label + ' ' + r.val).join(' | '), '| pass row:', v.passLabel, v.passVal, '| total', v.totVal, 'a minute', v.minVal);
c.onBoss(null); v = check('boss'); console.log('2) demo boss ->', v.tipText, '| ladder:', v.ladTitle, '| selected:', v.selName, v.selPay, '/', v.selNote, '| button:', v.startText);
c.onStart(null); run(12); v = check('promo'); console.log('   promotion ->', v.signName, v.signPay, '|', v.rateText, '| Beli', v.walText);
c.onSel[5](null); v = check('locked'); console.log('   a locked job:', v.selName, '/', v.selNote, '| button:', v.startText); c.onStart(null); console.log('   tapping it ->', check('l2').tipText); c.onSel[1](null);
c.onAway(null); v = check('away'); console.log('3) back after 3 h ->', v.holdTitle, '|', v.holdVal, '|', v.holdNote, '| collect shown', v.showCollect, '| coins lying', c.coins.filter(k => k.st === 'rest').length);
const w0 = c.wallet; c.onCollect(null); run(3); v = check('col'); console.log('   COLLECT -> +' + c.fmt(c.wallet - w0), '| Beli', v.walText, '| hold now:', v.holdVal, '| coins left', c.coins.length);
run(12); const tipCoin = c.coins.find(k => k.tip && k.st === 'rest'); const w1 = c.wallet; if (tipCoin) c.pick(tipCoin.x + 5, tipCoin.y - 4); console.log('   spilled coins on the pier:', c.coins.filter(k => k.tip).length, '| picking one up -> +' + (c.wallet - w1));
c.onRush(null); run(11); v = check('rush'); console.log('4) Beli Rush ->', v.ruLabel, v.ruVal, '|', v.ruOdds, '|', v.rateText, '| sign', v.signPay);
c.onPass(null); v = check('pass'); console.log('5) 2x pass ->', v.passVal, '| total', v.totVal, '|', v.rateText); c.onPass(null);
c.onVip(null); v = check('vip'); console.log('6) VIP ->', v.holdVal, '|', v.holdNote, '| next:', v.vipText, v.vipSub);
for (let i = 0; i < 20; i++) c.onBoss(null); v = check('end'); console.log('7) every boss beaten:', v.ladTitle, '|', v.demoBossText, '| best job pays', c.fmt(c.payOf(c.best())), 'every 10 s');
({ c, check, run, v } = mk({ start: 'a few bosses in' })); console.log('8) a few bosses in:', v.signName, v.signPay, '|', v.walText, v.rateText, '| button:', v.startText, '/', v.selNote);
