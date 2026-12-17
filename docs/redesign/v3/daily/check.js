// Plays the Daily board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Daily2.dc.html', 'utf8');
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
console.log('start:', v.streakText, '|', v.todayText, '|', v.walText, v.rollText, v.xpText, '|', v.resetText, '|', v.playText);
console.log('   days:', v.days.map(d => d.name + ' ' + d.pay + ' ' + d.rolls + (d.tag ? ' [' + d.tag + ']' : '')).join(' | '));
console.log('   tasks:', v.tasks.map(k => k.name + ' ' + k.count + ' (' + k.pay + ') [' + k.btnText + ']').join(' | '));
console.log('   play:', v.plays.map(p => p.time + ' ' + p.beli + ' ' + p.rolls + ' [' + p.footText + ']').join(' | '));
const g = c.gift(c.day); c.tapAt(g.x, c.FY - 30); run(0.3); console.log('1) tapped the gift -> opening', c.openAt >= 0, '| sprite rot', c.state3d().crew[c.day - 1].rot.toFixed(3)); run(1.5); v = check('pop');
console.log('   popped ->', v.walText, v.rollText, v.xpText, '|', v.todayText, '|', v.tipText, '| tags:', v.days.map(d => d.tag).join(',')); c.tapAt(g.x, c.FY - 30); console.log('   again ->', check('again').tipText);
c.tapAt(c.gift(6).x, c.FY - 30); console.log('   a later day ->', check('later').tipText);
c.onTask[0](null); c.onTask[1](null); run(1); v = check('task'); console.log('2) claimed task 1, tried task 2 ->', v.tasks[0].btnText, '/', v.tasks[1].btnText, '|', v.rollText, v.xpText, '|', v.tipText);
c.onPlay[1](null); c.onPlay[2](null); run(1); v = check('play'); console.log('3) playtime 45 claimed, 90 tried ->', v.plays.map(p => p.footText).join(','), '|', v.walText, '|', v.tipText);
c.onDemoPlay(null); c.onDemoPlay(null); c.onDemoPlay(null); c.onDemoPlay(null); for (let i = 0; i < 5; i++) c.onTask[i](null); for (let i = 0; i < 4; i++) c.onPlay[i](null); run(1.5); v = check('all'); console.log('4) played on and claimed everything ->', v.todayText, '|', v.playText, '|', v.tipText, '|', v.walText, v.rollText, v.xpText);
for (let d = 0; d < 4; d++) { c.onDemoDay(null); run(0.5); const gg = c.gift(c.day); c.tapAt(gg.x, c.FY - 30); run(1.2); } v = check('d7'); console.log('5) four days on (day', c.day + ') ->', v.streakText, '|', v.walText, v.rollText, '|', v.tipText, '| sprites', c.state3d().crew.length);
c.onDemoDay(null); run(0.5); v = check('wrap'); console.log('6) the week wraps ->', v.streakText, '| tags:', v.days.map(d => d.tag).join(','), '| sprites', c.state3d().crew.length);
