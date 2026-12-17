// Plays the Fishing board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Fishing2.dc.html', 'utf8');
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
  const c = new Component(); c.props = Object.assign({ nextCatch: 'by the odds' }, props || {}); c.state = {}; c.setState = (x) => { c.state = x; }; c.forceUpdate = () => {};
  const check = (tag) => { const v = c.renderVals(); for (const k of Object.keys(v)) { if (badv(v[k])) throw new Error(tag + ': bad ' + k + ' = ' + v[k]); if (Array.isArray(v[k])) for (const o of v[k]) for (const kk of Object.keys(o)) if (badv(o[kk])) throw new Error(tag + ': bad ' + k + '.' + kk + ' = ' + o[kk]); }
    for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error(tag + ': list ' + lst + ' lacks ' + miss); } }
    deep(tag + ': S', c.state3d()); return v; };
  let v = check('before'); c.componentDidMount(); const T = TICK; c.cv = { isConnected: true }; c.glOk = false;
  const run = (secs) => { for (let i = 0; i < secs * 62.5; i++) { NOW += 16; T(); if (i % 7 === 0) check('run'); } };
  return { c, check, run, v };
}
let { c, check, run, v } = mk();
console.log('missing holes:', NEED.filter(k => !(k in v)), '| unused:', Object.keys(v).filter(k => !NEED.includes(k)));
console.log('new player:', v.actText, '/', v.actSub, '| streak', v.stNum, v.stBonus, '| tip:', v.tipText);
console.log('what is biting:', v.tiles.map(t => t.name + ' ' + t.odds + ' (' + t.pay + ')').join(' | '));
// one cast by hand: cast, wait for the bite, hook inside the green part of the ring
const castOne = (how) => { c.onAct(null); let seen = [c.stage], shadow = 0; const stepTo = (stg) => { for (let i = 0; i < 4000 && c.stage !== stg; i++) { NOW += 16; TICK(); if (i % 5 === 0) check(c.stage); if (c.stage === 'wait') shadow = Math.max(shadow, c.state3d().sh[3]); if (seen[seen.length - 1] !== c.stage) seen.push(c.stage); } };
  stepTo('bite'); if (how === 'perfect') { for (let i = 0; i < 44; i++) { NOW += 16; TICK(); } c.onAct(null); } else if (how === 'early') { for (let i = 0; i < 6; i++) { NOW += 16; TICK(); } c.onAct(null); }
  stepTo('show'); const vv = check('show'); for (let i = 0; i < 30; i++) { NOW += 16; TICK(); check('show'); } const mid = check('show2');
  stepTo('idle'); for (let i = 0; i < 400 && !c.canCast(); i++) { NOW += 16; TICK(); }
  return c.CATCH[c.res].name + ' [' + ['late', 'hooked', 'PERFECT'][c.q] + '] ' + mid.gainText + ' | streak ' + c.streak + ' | shadow seen ' + shadow.toFixed(2) + ' | ' + seen.join('>'); };
const t0 = NOW; console.log('1)', castOne('perfect'), '| one cast took', ((NOW - t0) / 1000).toFixed(1) + 's | Beli', c.fmt(c.wallet));
console.log('2)', castOne('early')); console.log('3)', castOne('none')); console.log('4)', castOne('perfect'), '<- a boot, hooked perfect'); console.log('5)', castOne('none'));
for (let i = 0; i < 4; i++) console.log((6 + i) + ')', castOne(i % 2 ? 'perfect' : 'early'));
v = check('after'); console.log('after 9 casts: Beli', v.walText, '| streak', v.stNum, v.stBonus, '| last catches', c.hist.join(''), '| small fish now pays', v.tiles[1].pay);
c.onAuto(null); const w0 = c.wallet, n0 = c.casts; run(40); v = check('auto'); console.log('auto for 40 s: casts', c.casts - n0, '| +' + c.fmt(c.wallet - w0), '| streak', c.streak, '| perfect hooks', 0, '| button:', v.autoText, v.autoSub); c.onAuto(null);
({ c, check, run, v } = mk({ start: 'a few bosses in' })); console.log('a few bosses in:', v.tiles.map(t => t.odds + ' ' + t.pay).join(' | '), '| streak', v.stNum, v.stBonus);
for (const nm of ['Treasure Chest', 'Devil Fruit', 'Supply Crate']) { c.props.nextCatch = nm; c.onAct(null); for (let i = 0; i < 4000 && c.stage !== 'show'; i++) { NOW += 16; TICK(); } for (let i = 0; i < 30; i++) { NOW += 16; TICK(); } v = check(nm); console.log('  ', v.pillText, v.nameText, '->', v.gainText); for (let i = 0; i < 600 && !c.canCast(); i++) { NOW += 16; TICK(); } }
