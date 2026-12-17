// Plays the Crew board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Crew2.dc.html', 'utf8');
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
const who = () => c.slots.map(i => i < 0 ? '-' : c.M[i].n).join(' | ');
console.log('start:', v.crewCount, '|', v.nextText, '| slots:', who(), '| picked:', v.selName, '/', v.selLine, '/', v.pasTitle, ':', v.pasText, '| button:', v.mainText, '/', v.mainSub);
console.log('   missions:', v.mis.map(m => m.name + ': ' + m.pay + ', ' + m.extra + ' [' + m.btnText + ' ' + m.cost + ']').join(' || '));
run(1); c.onSend[1](null); run(2); v = check('sent'); console.log('1) sent on MEDIUM ->', v.tipText, '| Beli', v.walText, '|', v.stTitle, v.stBig, '| tag:', v.tags.map(t => t.text).join(','), '| figure visible', c.fig[0].a.toFixed(2));
c.pick(1); v = check('nav'); console.log('2) picked', v.selName, '/', v.selLine, '| button:', v.mainText, '/', v.mainSub); c.onMain(null); console.log('   put in ->', check('n2').tipText, '| slots:', who());
c.onPass(null); c.onMain(null); run(1); v = check('pass'); console.log('3) fourth slot (pass) ->', who(), '|', v.selLine, '| rings:', v.rings.map(r => r.label || 'in use').join(' / '));
c.onSend[0](null); run(1); console.log('   Navigator sent SHORT ->', check('s2').stBig);
c.pick(1); console.log('   FINISH NOW shown', check('f0').showFinish); c.onFinish(null); run(1); console.log('   FINISH NOW ->', check('f1').tags.map(t => t.text).join(' , ')); c.pick(0);
c.onLater(null); run(1); v = check('later'); console.log('4) 3 hours later -> tags:', v.tags.map(t => t.text).join(' , '), '|', v.stTitle, '| collect shown', v.showCollect);
const w0 = c.wallet; c.onCollect(null); run(1); v = check('col'); console.log('   COLLECT -> +' + c.fmt(c.wallet - w0), '|', v.stTitle, '/', v.stBig, '/', v.stSmall);
c.tapAt(c.fig[0].x, c.fig[0].y - 100); run(1); v = check('col2'); console.log('   tapping the Swordsman who is back ->', v.stTitle, '/', v.stBig, '/', v.stSmall, '| slots:', who());
c.pick(6); v = check('lock'); console.log('5) a locked one:', v.selName, '/', v.selLine, '| button:', v.mainText, '/', v.mainSub); c.onMain(null); console.log('   ->', check('l2').tipText);
c.onBoss(null); c.onBoss(null); run(1); v = check('boss'); console.log('6) two bosses later:', v.crewCount, '|', v.nextText, '| picked:', v.selName, '|', v.tipText);
for (let i = 0; i < 14; i++) c.onBoss(null); v = check('all'); console.log('7) all bosses:', v.crewCount, '|', v.nextText);
