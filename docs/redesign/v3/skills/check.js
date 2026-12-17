// Plays the Skills board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Skills2.dc.html', 'utf8');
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
const by = {}; c.M.forEach((m, i) => by[m[0]] = i);
const seal = () => check('s').socks.map(k => k.name + (k.num ? '(' + k.num + ')' : '')).join(', ');
console.log('start: seal:', seal(), '| total', c.rh.total);
console.log('   shelves:', v.rows.map(r => r.name + ' / ' + r.kind).join(' ; '));
console.log('   tokens:', v.ars.map(m => m.name + ' ' + m.num + (m.tag ? ' [' + m.tag + ']' : '')).join(', '));
console.log('   scroll:', v.dName, '|', v.dMeta, '|', v.dLine, '[' + v.dBtn + ']', '| text box', v.dLineStyle);
console.log('   the ten turns:', c.rh.ev.map(e => (e.i >= 0 ? c.M[e.i][0] : 'punch') + ' ' + e.dmg + (e.met ? ' +' + e.pct + '% ' + e.met : '')).join(' | '));
run(4.2); v = check('mid'); console.log('1) 4 s in:', v.turnText, '|', v.totalText, v.bestText, '| on the dummy:', v.stats.filter(a => !/display:none/.test(a.style)).map(a => a.t + ' ' + a.n).join(', ') || '-', '| pips lit', v.pips.filter(p => /box-shadow/.test(p.style)).length);
c.onScroll(null); run(0.3); v = check('held'); console.log('2) ADD INFERNO with the seal full ->', v.dName, '|', v.dLine, '[' + v.dBtn + ']'); c.onSock[0](null); run(1.4); v = check('placed'); console.log('   tapped the first place ->', seal(), '| total', c.rh.total, '| links', v.links.length, '|', v.dName, '[' + v.dBtn + ']');
let stops = 0, lastAt = c.rh.at; for (let i = 0; i < 600; i++) { run(0.016); if (c.rh.at !== lastAt) { stops++; lastAt = c.rh.at; } } v = check('combo'); console.log('   through its rehearsal: hit-stop frames', stops, '|', v.totalText, v.bestText);
c.focus = -1; c.sel = -1; v = check('adv'); console.log('   the master now:', v.dLine, '[' + v.dBtn + ']');
c.onMove[by['Cursed Edge']](null); v = check('m'); console.log('3) tapped Cursed Edge ->', v.dName, '/', v.dRole, '/', v.dMeta, '/', v.dLine, '[' + v.dBtn + ']'); c.onSock[4](null); run(0.5); console.log('   tapped the fifth place ->', seal(), '| total', c.rh.total);
c.onSock[4](null); v = check('sel'); console.log('   tapped it ->', v.dName, '[' + v.dBtn + ']'); c.onScroll(null); run(0.5); console.log('   TAKE IT OFF ->', seal()); c.onSock[4](null); v = check('empty'); console.log('   tapped the empty place ->', v.dName, ':', v.dLine, '[' + v.dBtn + ']');
c.onSock[5](null); v = check('lock'); console.log('4) the locked sixth ->', v.dName, ':', v.dLine);
c.onBest(null); run(1); v = check('best'); c.focus = -1; console.log('5) PICK FOR ME ->', seal(), '| total', c.rh.total, '|', v.pickText, '|', check('b2').dLine);
console.log('6) longest scroll text:', Math.max(...c.M.map(m => c.words(m).length)), 'characters');
