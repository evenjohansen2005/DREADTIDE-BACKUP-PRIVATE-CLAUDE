// Plays the Rolls v5 page through in node: holes, no NaN in the page or in what the 3D picture is given, every path.
// WebGL itself cannot run here: that is looked at live. usage: node check_page.js   (after python build_page.py)
const fs = require('fs');
const s = fs.readFileSync('../project/Rolls5.dc.html', 'utf8');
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
const bad = (x) => x === undefined || x === null || (typeof x === 'number' && !isFinite(x)) || (typeof x === 'string' && /NaN|undefined|Infinity/.test(x));
function mk(props) {
  const c = new Component(); c.props = Object.assign({ nextRoll: 'by the odds' }, props || {}); c.state = {}; c.setState = (x) => { c.state = x; }; c.forceUpdate = () => {};
  const check = (tag) => { const v = c.renderVals(); for (const k of Object.keys(v)) { if (bad(v[k])) throw new Error(tag + ': bad ' + k + ' = ' + v[k]); if (Array.isArray(v[k])) for (const o of v[k]) for (const kk of Object.keys(o)) if (bad(o[kk])) throw new Error(tag + ': bad ' + k + '.' + kk + ' = ' + o[kk]); }
    for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error(tag + ': list ' + lst + ' lacks ' + miss); } }
    const S = c.state3d(); for (const k of Object.keys(S)) { const x = S[k]; if (typeof x === 'number' && !isFinite(x)) throw new Error(tag + ': S.' + k + ' = ' + x); if (x && x.length !== undefined) for (const y of x) { if (y && typeof y === 'object') { for (const kk of Object.keys(y)) { const z = y[kk]; if (typeof z === 'number' ? !isFinite(z) : [...z].some(w => !isFinite(w))) throw new Error(tag + ': S.' + k + '.' + kk + ' = ' + z); } } else if (!isFinite(y)) throw new Error(tag + ': S.' + k + ' has ' + y); } }
    return v; };
  let v = check('before'); c.componentDidMount(); const T = TICK; c.cv = { isConnected: true }; c.glOk = false;
  const until = (cond, max) => { let i = 0; while (!cond() && i++ < (max || 9000)) { NOW += 16; T(); if (i % 5 === 0) check('in ' + c.stage); } if (!max && i >= 9000) throw new Error('stuck in ' + c.stage); return i * 0.016; };
  return { c, check, until, v };
}
let { c, check, until, v } = mk();
console.log('missing holes:', NEED.filter(k => !(k in v)), '| unused:', Object.keys(v).filter(k => !NEED.includes(k)));
until(() => false, 60);
const names = () => c.slots.map(i => i < 0 ? '-' : c.items[i].name).join(' | ');
console.log('start:', names(), '| luck', c.luck(), '| server luck:', check('s').slVal);
// 1) the Secret: the page steps back, comes forward, server luck starts; put it in stash 1 (replaces an Uncommon: one tap)
c.props.nextRoll = 'Secret'; const q0 = c.cues.length, k0 = c.clock; c.onRoll(null); c.props.nextRoll = 'by the odds'; let maxAway = 0, hushT = 0; const t1 = until(() => { maxAway = Math.max(maxAway, c.away); if (c.stage === 'hush') hushT += 0.016; return c.stage === 'show'; });
until(() => c.live()); v = check('secret');
console.log('1) ' + c.res.name + ' shown after ' + t1.toFixed(2) + 's (dark and ignition ' + hushT.toFixed(2) + 's) | page stepped back up to', maxAway.toFixed(2), 'now', c.away.toFixed(2), '| server luck:', v.slVal, '| new:', v.showNew, '| hit', v.oldDmg, v.newDmg, v.delta);
console.log('   sound cues, seconds from ROLL: ' + c.cues.slice(q0).sort((a, b) => a[0] - b[0]).map(q => q[1] + ' ' + ((q[0] - k0) / 1000).toFixed(2)).join(', '));
console.log('   buttons: [' + v.useText + ': ' + v.useSub + '] [' + v.st1Text + ': ' + v.st1Sub + '] [' + v.st2Text + ': ' + v.st2Sub + '] [' + v.goText + ': ' + v.goSub + ']');
c.onStashTo[1](); v = check('lock'); console.log('   STASH 2 while locked ->', v.tipText, '| pass2', c.pass2, '| stage', c.stage, '| now:', check('x').st2Sub);
c.onTap[0](); v = check('arm'); console.log('   USE IT (replaces a Rare) ->', v.useText, '/', v.useSub); c.onTap[0](); console.log('   again ->', c.stage); until(() => c.stage === 'idle'); console.log('   now:', names(), '| undo:', check('u').undoText);
const S = c.state3d(); console.log('   idle with the Sun God: 3D fruit', S.fruit, 'morph', S.morph, 'cloud', S.cloud, 'sun', S.sun.toFixed(2), '| rates with server luck', c.rates().map(x => x.toFixed(2)).join(' '), '| sum', c.rates().reduce((x, y) => x + y, 0).toFixed(1));
// 2) buy server luck
c.onLuck(null); v = check('luck'); console.log('2) +15 MIN ->', v.slVal, '| buyers', c.srvBuyers, '|', v.tipText);
// 3) the set rolls: Epic, a weak one, Legendary; then ten
for (let i = 0; i < 3; i++) { c.onRoll(null); const tt = until(() => c.stage === 'show' || c.stage === 'pop'); const stg = c.stage; let line = '3) ' + c.res.name + ' in ' + tt.toFixed(2) + 's -> ' + stg; if (stg === 'show') { until(() => c.live()); v = check('r' + i); line += ' | ' + v.verdict; c.onGo(); if (c.stage === 'show') c.onGo(); } until(() => c.stage === 'idle'); console.log(line); }
c.onN[3](); c.onRoll(null); until(() => c.stage === 'climb'); let So = c.state3d(), seen = [So.orb.length]; const tb = until(() => { const o = c.state3d().orb; if (o && o.length !== seen[seen.length - 1]) seen.push(o.length); return c.stage === 'show' || c.stage === 'pop'; }); v = check('ten');
console.log('4) roll 10: ' + tb.toFixed(2) + 's, best', c.res.name, '| circling, as they drop out:', seen.join(' > '), '| big fruit hidden at first:', So.fruit === 0, '| tray', v.tray.length, '| last rolls', c.hist.join('')); if (c.stage === 'show') { until(() => c.live()); c.onGo(); if (c.stage === 'show') c.onGo(); } until(() => c.stage === 'idle');
// 4) every rarity forced, then out of rolls, then a new player
c.onN[0]();
for (const fate of ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret']) { c.props.nextRoll = fate; const q1 = c.cues.length; c.onRoll(null); const tt = until(() => c.stage === 'show' || c.stage === 'pop'); const stg = c.stage; if (stg === 'show') { until(() => c.live()); check(fate); c.onGo(); if (c.stage === 'show') c.onGo(); } until(() => c.stage === 'idle'); console.log('   ' + fate.padEnd(10) + tt.toFixed(2) + 's -> ' + stg + ' | ' + [...new Set(c.cues.slice(q1).map(q => q[1]))].join(' ')); }
c.props.nextRoll = 'by the odds'; c.tokens = 0; v = check('empty'); console.log('5) out of rolls: roll button', v.showRoll, '| offer', v.showOffer, '|', v.offerLine, '| luck box:', v.slLabel, v.slVal, v.slOdds, '| pity:', v.pityLine); c.onBuy[0](null); console.log('   after buying 5:', c.tokens, check('e').tipText);
({ c, check, until, v } = mk({ newPlayer: true })); console.log('6) new player:', v.c0_name, '|', v.rollText, v.rollSub, '| server luck', v.slVal); c.onRoll(null); until(() => c.stage === 'show'); until(() => c.live()); v = check('np'); console.log('   first roll:', c.res.name, '|', v.useText, '/', v.useSub); c.onTap[0](); until(() => c.stage === 'idle'); console.log('   uses:', c.items[c.slots[0]].name);
c.tokens = 300; c.onAuto(null); const ta = until(() => !c.auto, 30000); v = check('auto'); console.log('7) auto: rolled', c.autoN, 'in', ta.toFixed(1) + 's, stopped in', c.stage, 'on', c.res.name, '| pity:', v.pityLine, '| last rolls', c.hist.join(''));
