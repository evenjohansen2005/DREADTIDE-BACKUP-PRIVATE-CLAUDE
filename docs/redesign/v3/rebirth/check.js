// Plays the Rebirth board through in node: every hole filled, no NaN in the page or in what the picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check.js   (after python build.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Rebirth2.dc.html', 'utf8');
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
const line = (v) => v.title + ' | ' + v.haveText + ' | gets ' + v.gets.map(g => g.label + ' ' + g.big + ' (' + g.sub + ')').join(', ') + ' | ' + v.reqSmall + ': ' + v.reqName + ' ' + v.reqCount + ' | button: ' + v.holdText + ' / ' + v.holdSub + ' | ' + v.trackText;
console.log('start:', line(v), '| fire', c.fire.toFixed(2));
c.holding = true; run(2); c.holding = false; v = check('h0'); console.log('1) holding while not ready -> hold', c.hold.toFixed(2), 'stage', c.stage); c.onHoldTap({ detail: 1 }); console.log('   a tap ->', check('h1').hint);
c.onGate(null); run(2); v = check('rdy'); console.log('2) boss beaten ->', v.holdText, '/', v.holdSub, '|', v.reqCount, '| fire', c.fire.toFixed(2), '|', v.hint);
c.holding = true; run(0.7); v = check('half'); console.log('3) held 0.7 s -> hold', c.hold.toFixed(2), v.holdText, '| zoom', c.state3d().zoom.toFixed(3)); c.holding = false; run(0.6); console.log('   let go -> hold', c.hold.toFixed(2), 'stage', c.stage);
for (let r = 0; r < 4; r++) {
  if (r) { c.onGate(null); run(1.5); }
  c.holding = true; run(1.7); const st0 = c.stage; run(1.2); const s1 = c.state3d(); run(1.2); const s2 = c.state3d(); v = check('erupt' + r);
  console.log((4 + r) + ') hold to the end -> stage after 1.7 s:', st0, '| mid pull twist', s1.twist.toFixed(2), 'zoom', s1.zoom.toFixed(2), 'dim', s1.dim.toFixed(3), '| then', c.stage, 'flash', s2.flash.toFixed(2), '|', v.seqSmall, '/', v.seqBig);
  run(2.2); v = check('st' + r); console.log('   stamps:', v.stamps.map(s => s.label + ' ' + s.big + ' (' + s.sub + ')').join(' | '));
  run(4); v = check('after' + r); console.log('   after:', line(v), '| points', c.points, '| stage', c.stage, '| fire', c.fire.toFixed(2));
}
c.onTabB(null); v = check('shop'); console.log('8) shop:', v.pointsText, '|', v.pointsSub, '|', v.cards.length, 'cards, first:', v.cards[0].name, v.cards[0].cost, '| a mastery:', v.cards[8].name, v.cards[8].cost, v.cards[8].count);
c.onBuy[0](null); c.onBuy[8](null); c.onBuy[8](null); c.onBuy[7](null); v = check('bought'); console.log('   bought Gem Pack, Eternal Strength x2, tried Auto-Upgrade ->', v.pointsText, '|', v.cards[0].cost, '|', v.cards[8].cost, v.cards[8].count, '|', v.cards[7].cost, '|', v.hint);
