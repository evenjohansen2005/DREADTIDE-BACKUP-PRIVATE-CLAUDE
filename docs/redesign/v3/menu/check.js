// Plays the Menu board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Menu2.dc.html', 'utf8');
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
const show = (tag) => { const v = check(tag); return v.stageText + ' | on ' + v.pageName + ' | bar: ' + v.bar.map(b => b.name + (b.badge ? '(' + b.badge + ')' : '')).join(' ') + ' | MENU badge ' + (v.menuBadge || '-') + ' | guide: ' + (v.guideStyle === 'display:none' ? '-' : v.guideText) + ' | ' + v.forTitle + ': ' + (v.foryou.map(f => f.name + ' (' + f.why + ')').join('; ') || v.caughtText) + (v.showTip ? ' | says: ' + v.tipText : ''); };
console.log('start:', show('s'));
console.log('   tiles:', check('t').tiles.map(t => t.name + ' [' + t.line + (t.badge ? ' #' + t.badge : '') + (t.tag ? ' ' + t.tag : '') + ']').join(' | '));
c.onMenu(null); run(0.6); v = check('open'); console.log('1) menu opened: sheet', v.sheetStyle.slice(0, 40), '| label', v.menuLabel, '| guide hidden', v.guideStyle === 'display:none');
c.onPage.crew(null); run(1); console.log('2) went to CREW ->', show('crew'));
c.onPage.daily(null); c.onPage.pass(null); c.onPage.upg(null); run(1); console.log('3) visited the rest ->', show('rest'));
c.onNew(null); run(0.5); console.log('4) NEW PLAYER ->', show('n0')); c.onPage.jobs(null); run(0.3); console.log('   tapped JOBS (locked) ->', check('lk').tipText);
c.onMenu(null); run(0.5); console.log('   menu tiles:', check('t0').tiles.map(t => t.name + ' [' + t.line + (t.tag ? ' ' + t.tag : '') + ']').slice(0, 4).join(' | '), '...'); c.onPage.crew(null); run(0.2); console.log('   tapped CREW (locked): still open', c.open, '| no toast', !check('x').showTip); c.onClose(null);
c.onGuide(null); run(2.2); console.log('5) followed the guide (fight) ->', show('n1'));
c.onGuide(null); run(2.2); console.log('   again (upgrade) ->', show('n2')); c.onGuide(null); run(2.2); console.log('   again (job) ->', show('n3')); c.onGuide(null); run(2.2); console.log('   again (roll) ->', show('n4'));
c.onGuide(null); run(0.5); console.log('6) guide now opens the menu:', c.open, '|', check('g').tiles.filter(t => t.tag).map(t => t.name + ' ' + t.tag).join(', ')); c.onPage.daily(null); run(1); console.log('   daily ->', show('n5'));
c.onNext(null); run(1); console.log('7) NEXT STEP ->', show('b1')); c.onNext(null); run(1); console.log('   NEXT STEP ->', show('b3')); c.onNext(null); c.onNext(null); run(4); console.log('   NEXT x2 ->', show('b6'));
