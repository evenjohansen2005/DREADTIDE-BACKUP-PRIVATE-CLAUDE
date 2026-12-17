/* MODEL4: the honest numbers of reveal 4 (brief 135). Tables are the proposals of tools/chain-sim.py + tools/climb-sim.py (docs/atlas/CLIMB.md 3b).
   A rarity is told as a CLIMB of steps; step k has the exact chance P(final > k) / P(final >= k), so the chance printed before each step is the truth
   and the final odds equal one roll of the table. A better chest makes its low steps CERTAIN. Luck events (THUNDERSTRUCK x3 per strike) change the
   chances of the steps that come AFTER them, never a result already shown. The grade is told the same way (F up to S), after the weapon is out.
   window.MODEL4 = { RAR, TYPES, GRADES, plan(opts), stepLabel(p), ... } */
(function () {
  'use strict';
  var RAR = [
    { n: 'COMMON', c: '#C8D0DC', f: ['#141A28', '#2C3648', '#5A6880', '#C8D0DC'], hi: '#FFFFFF' },
    { n: 'UNCOMMON', c: '#5CE06A', f: ['#04200F', '#0C4A22', '#1E9A44', '#5CE06A'], hi: '#D8FFDC' },
    { n: 'RARE', c: '#4AA0FF', f: ['#061434', '#103474', '#2470D8', '#4AA0FF'], hi: '#DCEEFF' },
    { n: 'EPIC', c: '#B060FF', f: ['#14062C', '#34145E', '#7434C8', '#B060FF'], hi: '#F0E0FF' },
    { n: 'LEGENDARY', c: '#FFD23C', f: ['#2E1602', '#7A4206', '#E09A10', '#FFD23C'], hi: '#FFFBD0' },
    { n: 'MYTHICAL', c: '#FF2E63', f: ['#22030C', '#5E0820', '#C81444', '#FF2E63'], hi: '#FFD0DC' },
    { n: 'CALAMITY', c: '#19D3C5', f: ['#04060F', '#0B1026', '#0E6C7C', '#19D3C5'], hi: '#E8FFF9' }];
  var TYPES = [
    { id: 'regular', n: 'REGULAR CHEST', luck: 1, p: 0.62, haz: [0.45, 0.33, 0.13, 0.055, 0.095, 0.048], c: '#C8A070' },
    { id: 'gold', n: 'GOLD CHEST', luck: 4, p: 0.25, haz: [0.80, 0.56, 0.33, 0.20, 0.095, 0.007], c: '#FFD23C' },
    { id: 'diamond', n: 'DIAMOND CHEST', luck: 20, p: 0.09, haz: [1, 0.85, 0.53, 0.27, 0.16, 0.005], c: '#A8D8FF' },
    { id: 'ruby', n: 'RUBY CHEST', luck: 100, p: 0.03, haz: [1, 1, 0.75, 0.40, 0.20, 0.009], c: '#FF5A78' },
    { id: 'deepsea', n: 'DEEP-SEA CHEST', luck: 1000, p: 0.009, haz: [1, 1, 1, 0.60, 0.24, 0.034], c: '#3CC8B0' },
    { id: 'kraken', n: "KRAKEN'S CHEST", luck: 10000, p: 0.001, haz: [1, 1, 1, 1, 0.50, 0.10], c: '#DC58A6' }];
  var GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GODDS = [0.15, 0.20, 0.22, 0.20, 0.13, 0.075, 0.025], GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7];
  var GHAZ = []; (function () { var rest = 1; for (var i = 0; i < 6; i++) { GHAZ.push((rest - GODDS[i]) / rest); rest -= GODDS[i]; } })();      // F->E, E->D ... A->S
  var DMG = [60, 90, 160, 420, 1100, 2900, 8400], MINE = { name: 'BRASS CUTLASS', power: 640 };
  var POOL = [['rustcut', 'belaypin', 'mop'], ['boathook', 'cleaver', 'oar'], ['spyglass', 'tideglass', 'compass', 'boardaxe', 'coral'], ['fanfold', 'piston', 'lodestone', 'clamshell', 'skysail'],
    ['lighthouse', 'starglass', 'belltoll', 'figurehead', 'helm'], ['watcher', 'starforge', 'aurora', 'shadowspear'], ['worldanchor', 'mainmast']];
  var NAMES = { rustcut: 'RUSTED CUTLASS', belaypin: 'BELAYING PIN', boathook: 'BOAT HOOK', cleaver: 'GALLEY CLEAVER', oar: "SHIP'S OAR", mop: 'DECK MOP', spyglass: 'SPYGLASS BLADE', lantern: 'LANTERN FLAIL', tideglass: 'TIDE-GLASS SABRE', compass: 'COMPASS RAPIER', coral: 'CORAL CLUB', boardaxe: 'BOARDING AXE',
    fanfold: 'FANFOLD CUTLASS', piston: 'POWDER-PISTON SWORD', lodestone: 'LODESTONE MAUL', clamshell: 'CLAMSHELL BLADE', skysail: 'SKYSAIL GLAIVE', quill: 'INK QUILL', lighthouse: 'LIGHTHOUSE LANCE', starglass: 'STARGLASS SABRE', belltoll: 'BELLTOLL HAMMER', helm: 'HELM DISC', figurehead: 'FIGUREHEAD SPEAR', hourglass: 'HOURGLASS DIRK',
    watcher: 'WATCHING BLADE', serpent: 'SERPENT WHIP', comet: 'COMET FLAIL', shadowspear: 'SHADOW SPEAR', aurora: 'AURORA GLAIVE', starforge: 'STARFORGE BLADE', mainmast: 'THE MAINMAST', worldanchor: 'THE WORLD ANCHOR', whale: 'THE WHALE', horizon: 'THE HORIZON', mimic: 'THE MIMIC CHEST', frameblade: 'THE FRAME' };
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function boost(p, m) { return p >= 1 ? 1 : Math.min(0.97, 1 - Math.pow(1 - p, m)); }                // luck xm on a step: m tries at it
  function finalDist(haz) { var out = [], reach = 1; for (var k = 0; k < 7; k++) { var h = k < 6 ? haz[k] : 0; out.push(reach * (1 - h)); reach *= h; } return out; }
  var GLOBAL = (function () { var g = [0, 0, 0, 0, 0, 0, 0]; TYPES.forEach(function (T) { finalDist(T.haz).forEach(function (p, k) { g[k] += T.p * p; }); }); return g; })();   // P(rarity) over all chests
  function stepLabel(p) { if (p >= 0.995) return 'CERTAIN'; if (p >= 0.095) return Math.round(p * 100) + '%'; return '1 in ' + Math.round(1 / p); }
  function oneIn(p) { var n = 1 / p; return n < 10 ? (Math.round(n * 10) / 10) : Math.round(n); }
  /* opts = { type: 0..5 | id | undefined (rolled), rarity: 0..6 | undefined (rolled), grade: 0..6 | 'F'..'S' | undefined, event: 'none' | 'thunder' | undefined (rolled 12%), strikes: 1..3, weapon, seed } */
  function plan(opts) { opts = opts || {}; var R = rng(opts.seed === undefined ? 20261216 : opts.seed), i, k;
    var ti = opts.type; if (typeof ti === 'string') ti = TYPES.findIndex(function (t) { return t.id === ti; });
    if (ti === undefined || ti === null || ti < 0) { var x = R(), acc = 0; ti = 0; for (i = 0; i < 6; i++) { acc += TYPES[i].p; if (x < acc) { ti = i; break; } } }
    var T = TYPES[ti], strikes = 0, ev = opts.event; if (ev === undefined) ev = (ti < 5 && R() < 0.12) ? 'thunder' : 'none';
    if (ev === 'thunder') strikes = opts.strikes || (1 + Math.floor(R() * 3));
    var luck = T.luck * Math.pow(3, strikes), haz = T.haz.map(function (p) { return boost(p, Math.pow(3, strikes)); }), haz0 = T.haz.slice();
    var floor = 0; while (floor < 6 && haz[floor] >= 1) floor++;
    var want = opts.rarity; if (want !== undefined && want !== null) want = Math.max(floor, Math.min(6, want));
    var steps = [], r = 0; for (k = 0; k < 6; k++) { var up = (want !== undefined && want !== null) ? (want > k) : (R() < haz[k]); steps.push({ from: k, to: k + 1, p: haz[k], p0: haz0[k], up: up, certain: haz[k] >= 1 }); if (!up) break; r = k + 1; }
    var gi = opts.grade; if (typeof gi === 'string') gi = GRADES.indexOf(gi); var gsteps = [], g = 0;
    for (k = 0; k < 6; k++) { var gu = (gi !== undefined && gi !== null && gi >= 0) ? (gi > k) : (R() < GHAZ[k]); gsteps.push({ from: k, to: k + 1, p: GHAZ[k], up: gu }); if (!gu) break; g = k + 1; }
    var pool = POOL[r], wid = opts.weapon && NAMES[opts.weapon] ? opts.weapon : pool[Math.floor(R() * pool.length)];
    var pr = GLOBAL[r], power = Math.round(DMG[r] * GMUL[g]), base = DMG[r];
    return { type: ti, T: T, event: ev, strikes: strikes, luck0: T.luck, luck: luck, haz: haz, floor: floor, steps: steps, rarity: r, grade: g, gsteps: gsteps, weapon: wid, name: NAMES[wid], base: base, power: power, powerF: Math.round(base * GMUL[0]), powerS: Math.round(base * GMUL[6]),
      oneInRar: oneIn(pr), oneIn: Math.round(1 / (pr * GODDS[g])), mine: MINE, vs: Math.round((power / MINE.power - 1) * 100), serial: 1 + Math.floor(R() * 9000) };
  }
  window.MODEL4 = { RAR: RAR, TYPES: TYPES, GRADES: GRADES, GODDS: GODDS, GMUL: GMUL, GHAZ: GHAZ, DMG: DMG, MINE: MINE, POOL: POOL, NAMES: NAMES, GLOBAL: GLOBAL, plan: plan, stepLabel: stepLabel, finalDist: finalDist, boost: boost, rng: rng };
})();
