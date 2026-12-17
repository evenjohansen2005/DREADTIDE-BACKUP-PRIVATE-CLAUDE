/* D2 THE BOLD: the PLAN. Turns a reveal spec into a beat sheet (RK.TL), block by block (loop 5 section B: arrival, counter, event, seals, tier set pieces,
   omens, settle, break-to-black + CALAMITY, open, weapon, temper, end). Pure data: every timing is a knob here.
   spec = { type 0..5, seals: [tier after each seal], event: null|'thunder', grade 0..6, W (ms a seal waits for a tap), premium: {whale, wink, dawn, skull},
            blk: 'shatter'|'eyelid', myth: 'wood'|'blood', omen: true, first }
   D2PLAN.build(spec) -> sheet (with sheet.spec, sheet.info) ; D2PLAN.PATHS (the seven presets) ; D2PLAN.sample(type, seed) (honest seal rolls from tools/seal-sim.py) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, ART = RK.ART;
  var CX = 640, CY = 600;
  /* fitted per-seal chances (tools/seal-sim.py, 2026-12-16): +1 and +2 by current tier, per chest type */
  var SEALP = {
    0: { u: [0.173, 0.289, 0.210, 0.061, 0.669, 0.300], d: [0.0081, 0.0100, 0.0122, 0.0100, 0.0508, 0] },
    1: { u: [0.321, 0.373, 0.382, 0.461, 0.876, 0.006], d: [0.0100, 0.0000, 0.0100, 0.0000, 0.0061, 0] },
    2: { u: [0.963, 0.465, 0.453, 0.453, 0.870, 0.175], d: [0.0000, 0.0100, 0.0054, 0.0593, 0.0000, 0] },
    3: { u: [0.960, 0.957, 0.378, 0.303, 0.235, 0.000], d: [0.0000, 0.0000, 0.0000, 0.0392, 0.0051, 0] },
    4: { u: [0.742, 0.569, 0.832, 0.193, 0.014, 0.000], d: [0.2564, 0.4298, 0.1668, 0.0724, 0.0082, 0] },
    5: { u: [0.735, 0.854, 0.922, 0.815, 0.188, 0.075], d: [0.2638, 0.1452, 0.0760, 0.1839, 0.0000, 0] } };
  function sample(type, seed) { var r = U.rng(seed || 1), n = ART.TYPES[type].seals, cur = 0, out = [], P = SEALP[type];
    for (var i = 0; i < n; i++) { var x = r(); if (cur < 6) { if (cur < 5 && x < P.d[cur]) cur += 2; else if (x < P.d[cur] + P.u[cur]) cur += 1; } cur = Math.min(6, cur); out.push(cur); } return out; }
  /* the seven paths (loop 5 section B) */
  var PATHS = {
    1: { name: 'REGULAR, all seals hold: COMMON', type: 0, seals: [0, 0, 0], grade: 2 },
    2: { name: 'GOLD: UNCOMMON at S2, RARE at S4', type: 1, seals: [0, 1, 1, 2], grade: 3 },
    3: { name: 'DIAMOND: S1 S2 S3 climb to EPIC, then the honest rest', type: 2, seals: [1, 2, 3, 3], grade: 4 },
    4: { name: 'GOLD + THUNDERSTRUCK, DOUBLE at S3: LEGENDARY', type: 1, event: 'thunder', seals: [1, 1, 4, 4], grade: 5 },
    5: { name: "KRAKEN'S to MYTHICAL", type: 5, seals: [2, 3, 4, 4, 5, 5], grade: 5 },
    6: { name: "KRAKEN'S, the first-ever CALAMITY", type: 5, seals: [2, 3, 4, 4, 5, 6], grade: 6, first: 1 },
    7: { name: 'REGULAR to MYTHICAL (the 1-in-10,000 legend)', type: 0, seals: [1, 3, 5], grade: 4 } };

  function build(spec) {
    var T = ART.TYPES[spec.type], B = RK.TL.builder(), W = spec.W === undefined ? 320 : spec.W, prem = spec.premium || {}, info = { holds: [], stamps: [], cuts: [], tiers: [] };
    var seals = spec.seals.slice(0, T.seals); while (seals.length < T.seals) seals.push(seals.length ? seals[seals.length - 1] : 0);
    for (var i = 1; i < seals.length; i++) if (seals[i] < seals[i - 1]) seals[i] = seals[i - 1];
    var final = seals[seals.length - 1], grade = spec.grade === undefined ? 3 : spec.grade, wpn = RK.WEAPON.WPN[final];
    var hold = function (name, t0, d) { info.holds.push([name, Math.round(t0), Math.round(d)]); };
    B.add('mode', 'deck', 0, 0, {});
    B.add('cam', 'zoom', 0, 0, { z: 2, cx: 640, cy: 460 });
    B.add('cam', 'lb', 0, 300, { h: 0 });
    /* ---------------------------------------------------------------- 1. THE ARRIVAL (the chest TYPE's own verb) */
    var ARR = [900, 1200, 1700, 1900, 2300, 5000][spec.type];
    B.add('arr', 'go', 0, ARR, { type: spec.type });
    B.add('cam', 'lb', 0, 400, { h: spec.type >= 5 ? 60 : 24 });
    if (spec.type === 0) { B.add('fx', 'dust', 500, 600, { x: CX, y: CY }); B.add('cam', 'shake', 500, 260, { amp: 6, dir: 90 }); B.add('imp', 'two', 500, 66, { a: '#5A3A20', b: '#140C1C', frames: 2 }); }
    if (spec.type === 1) { B.add('fx', 'ring', 600, 500, { x: CX, y: CY, col: '#FFD23C', r: 420, sy: 0.22 }); B.add('fx', 'burst', 600, 700, { x: CX, y: CY - 60, n: 18, cols: ['#FFD23C', '#FFF4B0', '#C87A10'], sp: 420 }); B.add('cam', 'shake', 600, 260, { amp: 6, dir: 90 }); }
    if (spec.type === 2) { B.add('fx', 'burst', 1350, 700, { x: CX, y: CY - 100, n: 30, cols: ['#9EE8FF', '#FFFFFF', '#3A9EE8'], sp: 600, gr: 500 }); B.add('cam', 'shake', 1350, 200, { amp: 4 }); }
    if (spec.type === 3) { B.add('fx', 'ring', 1750, 600, { x: CX, y: CY, col: '#FF4A6A', col2: '#FFD23C', r: 520, sy: 0.22 }); }
    if (spec.type === 4) { B.add('act', 'spout', 0, 2300, { x: 900 }); B.add('fx', 'splash', 0, 900, { x: 900, y: RK.ZONE.RAIL + 40 }); B.add('fx', 'splash', 1900, 900, { x: CX, y: CY - 20, col: '#3CC8B8' }); B.add('cam', 'shake', 1900, 220, { amp: 4, dir: 90 }); }
    if (spec.type === 5) { B.add('cam', 'zoom', 0, 0, { z: 1.5, cx: 720, cy: 400 }); B.add('cam', 'zoom', 3400, 0, { z: 2, cx: 640, cy: 460 }); B.add('zone', 'set', 0, 600, { z: 'abyss' }); B.add('cam', 'lb', 0, 600, { h: 72 }); B.add('act', 'eye', 500, 4300, { col: 'gold', x: 940, y: 334, r: 40 }); B.add('act', 'deliver', 1500, 3200, {}); B.add('fx', 'splash', 3400, 900, { x: CX, y: CY - 10, col: '#8AF0E4' }); B.add('fx', 'ring', 3400, 700, { x: CX, y: CY, col: '#19D3C5', r: 520, sy: 0.22 }); B.add('chest', 'bounce', 3400, 400, {}); B.add('zone', 'set', 4300, 600, { z: 'dusk' }); B.add('cam', 'lb', 4300, 500, { h: 24 }); }
    var stampT = [650, 800, 1300, 1600, 1900, 4200][spec.type];
    B.add('word', 'type', stampT, ARR - stampT + 900, { text: T.word, col: T.col });
    B.add('chest', 'show', ARR, 0, {});
    B.wait(ARR - 250);
    /* ---------------------------------------------------------------- 2. THE LUCK (the counter enters; the chest type's luck flies up into it) */
    B.add('cnt', 'enter', 0, 0, {}); var luck = T.luck;
    B.add('cnt', 'pop', 600, 0, { v: luck, cause: 'x' + U.R(luck).toLocaleString('en-US') + ' ' + T.id, nod: luck === 1 });
    B.wait(luck === 1 ? 560 : 1150);
    if (spec.event === 'thunder') {
      B.add('zone', 'set', 0, 600, { z: 'storm' });
      var st = [700, 1450, 2000], vals = [luck * 3, luck * 9, luck * 27];
      st.forEach(function (s, k) { B.add('zone', 'bolt', s - 40, 260, { x: CX, seed: 40 + k }); B.add('fx', 'arcs', s, 3300 - s, { x: CX, y: CY - 110, col: '#7AC8FF', r: 170, n: 2 + k }); B.add('imp', 'two', s, 33, { a: '#0E1A3A', b: '#9ED8FF', frames: 1, big: 1 }); B.add('hitstop', 'hs', s, 80, {}); B.add('cam', 'shake', s, 300, { amp: 6 + k * 3, dir: 90 });
        B.add('fx', 'burst', s, 600, { x: CX, y: CY - 120, n: 20, cols: ['#9ED8FF', '#FFFFFF', '#4AA0FF'], sp: 520 }); B.add('cnt', 'pop', s + 420, 0, { v: vals[k], cause: 'x3 THUNDERSTRUCK' }); });
      B.add('chest', 'aura', 2000, 0, { kind: 'thunder' });
      B.wait(2800); B.add('zone', 'set', 0, 500, { z: 'dusk' }); B.wait(300);
    }
    B.add('cnt', 'small', 0, 0, {}); B.wait(250);
    /* ---------------------------------------------------------------- 3. THE SEALS */
    var cur = 0, settled = false, rseed = (spec.seed || 7);
    for (var s = 0; s < seals.length; s++) {
      var to = seals[s], last = s === seals.length - 1, climb = to > cur, dbl = to - cur >= 2;
      /* OMENS (the ratchet: only before a seal that WILL reach this tier; not always, so their absence never means "no") */
      var wantOmen = spec.omen !== false && climb && to >= 4 && (spec.forceOmen || U.hash(rseed + to * 13, s) < 0.6);
      if (wantOmen) {
        if (to === 4) { B.add('act', 'shoal', 0, 1900, { kind: prem.whale ? 'whale' : 'gold', dir: 1 }); B.add('omen', 'gold', 0, 1900, { promise: 4 }); B.wait(900); }
        else if (to === 5) { B.add('act', 'shoal', 0, 2000, { kind: 'red', dir: -1 }); B.add('act', 'shadow', 300, 2000, {}); B.add('omen', 'red', 0, 2000, { promise: 5 }); B.wait(1100); }
        else if (to === 6) { B.add('act', 'shoal', 0, 1100, { kind: 'flee', dir: 1 }); B.add('omen', 'flee', 0, 1600, { promise: 6 }); B.add('zone', 'calm', 0, 1600, {}); B.wait(1200); }
      }
      /* the wait: the seal glows NEXT, a TAP hand bobs (auto after W) */
      B.add('seal', 'wait', 0, W, { i: s }); B.wait(W);
      /* the STRAIN: identical whether or not it climbs (symmetric suspense): its length depends only on the current tier and on the last seal */
      var SL = (last ? 520 : 320) + cur * 70;
      B.add('seal', 'strain', 0, SL, { i: s, key: cur + '|' + (last ? 1 : 0) }); B.add('cnt', 'stream', 0, SL, {}); B.add('chest', 'strain', 0, SL, { tier: cur }); if (last) B.add('cnt', 'lean', 0, SL, {});
      B.wait(SL);
      /* the RESOLVE frame */
      B.add('seal', 'snap', 0, 0, { i: s, from: cur, to: to, dbl: dbl ? 1 : 0 }); B.add('imp', 'outline', 0, 160, { col: '#FFFFFF' });
      if (last) B.add('seal', 'allfall', 0, 0, {});
      if (!climb) { B.add('chest', 'exhale', 0, 420, { tier: cur }); B.add('fx', 'burst', 0, 500, { x: CX, y: CY - 90, n: 8, cols: [RK.TIERS[cur].c, '#F4ECD8'], sp: 240, gr: 300, sz: 4 }); B.wait(last ? 260 : 330); continue; }
      if (dbl) { B.add('flashskip', 'f', 0, 100, { tier: to - 1 }); B.add('sticker', 'double', 100, 1400, { text: 'DOUBLE!' }); B.add('cam', 'shake', 0, 300, { amp: 10 }); B.add('fx', 'burst', 0, 700, { x: CX, y: CY - 100, n: 30, cols: [RK.TIERS[to - 1].c, RK.TIERS[to].c, '#FFFFFF'], sp: 700 }); B.wait(140); }
      if (settled) { B.add('chest', 'jolt', 0, 260, {}); B.add('cam', 'shake', 0, 200, { amp: 6, dir: -90 }); }
      piece(B, to, cur, spec, info, last, s, seals);
      cur = to; info.tiers.push([to, B.now]);
      settled = false;
      if (!last && cur >= 3 && cur < 6) { B.add('chest', 'settle', 0, 500, {}); settled = true; B.wait(120); }
    }
    /* ---------------------------------------------------------------- 4. THE OPEN, the weapon rises, it slams into his hand */
    var OPEN = [1000, 1400, 1500, 1700, 2900, 3300, 3900][final];
    if (final === 5) { B.add('zone', 'rise', 0, 0, { h: 1 }); B.add('chest', 'land', 0, 400, {}); B.add('cam', 'lb', 0, 500, { h: 24 }); }
    B.add('open', 'go', 0, OPEN, { tier: final, id: wpn });
    B.add('word', 'out', 450, 0, {});
    var slam = [600, 900, 1000, 1100, 2200, 2500, 3000][final];
    if (final >= 1) B.add('fx', 'pillar', 120, OPEN - 200, { x: CX, y: CY - 40, col: RK.TIERS[final].c, col2: RK.TIERS[final].l, w: 80 + final * 30 });
    if (final >= 4) { B.add('imp', 'two', 140, 66, { a: RK.IMPACT.PAIRS[Math.min(6, final)][0], b: RK.IMPACT.PAIRS[Math.min(6, final)][1], frames: 2, big: 1 }); B.add('cam', 'shake', 140, 400, { amp: 8 }); }
    if (final === 4) B.add('fx', 'coins', 200, 1800, { n: 26, screen: 1, q: 1 });
    if (final === 5) { B.add('zone', 'bolt', 1700, 260, { x: 520, seed: 91 }); B.add('imp', 'two', 1720, 33, { a: '#120408', b: '#FF2E63', frames: 1, big: 1 }); }
    B.add('imp', 'two', slam, 33, { a: RK.TIERS[final].d, b: RK.TIERS[final].c, frames: final >= 2 ? 1 : 0, big: final >= 2 ? 1 : 0 }); B.add('hitstop', 'hs', slam, final >= 4 ? 120 : 60, {}); B.add('cam', 'shake', slam, 300, { amp: 4 + final * 2, dir: 90 }); B.add('fx', 'ring', slam, 600, { x: 430, y: 606, col: RK.TIERS[final].c, r: 360, sy: 0.22 });
    B.add('wname', 'go', slam, OPEN - slam + 400, { id: wpn, tier: final });
    hold('the weapon in his hand', B.now + slam, OPEN - slam + 400);
    B.wait(OPEN + 300);
    /* ---------------------------------------------------------------- 5. THE TEMPER (his pick: the blade fills F -> S; slower and grander after MYTHICAL/CALAMITY) */
    var TP = RK.WEAPON.tplan(final, grade, final >= 5 ? 1.25 : final === 4 ? 1.1 : 1);
    B.add('mode', 'temper', 0, 0, {}); B.add('temper', 'go', 0, TP.T, { tier: final, gi: grade, id: wpn, P: TP }); B.add('cam', 'lb', 0, 200, { h: 0 });
    if (final >= 5 && grade === 6) B.add('fx', 'ring', TP.tStamp, 900, { x: 640, y: 560, col: final === 6 ? '#19D3C5' : '#FF2E63', r: 900, sy: 0.3, screen: 1 });
    hold('the temper result', B.now + TP.tStamp, TP.T - TP.tStamp);
    B.wait(TP.T);
    /* ---------------------------------------------------------------- 6. THE END (the hero pose, the card, EQUIP NOW / COLLECT; nothing on a timer) */
    B.add('mode', 'end', 0, 0, {}); B.add('end', 'go', 0, 0, { tier: final, gi: grade, id: wpn, type: spec.type });
    B.add('cnt', 'big', 0, 0, {}); B.add('cnt', 'gone', 0, 0, {});
    B.mark('end'); B.wait(2600); B.mark('settled');
    var S = B.sheet(); S.guard(); S.spec = spec; S.info = info; S.final = final; S.grade = grade; S.wpn = wpn; S.seals = seals; S.type = spec.type;
    return S;
  }

  /* ================================================================ THE TIER SET PIECES (t = 0 at the resolve frame) */
  function piece(B, to, from, spec, info, last, si, seals) {
    var fast = spec.type >= 4 && to <= 3, w0 = B.wait; if (fast) { var B1 = Object.create(B); B1.wait = function (ms) { return w0(Math.round(ms * 0.72)); }; B = B1; }
    var T = RK.TIERS[to], prem = spec.premium || {}, hold = function (name, t0, d) { info.holds.push([name, Math.round(B.now + t0), Math.round(d)]); };
    var stamp = function (dt, d) { B.add('word', 'stamp', dt, d, { tier: to }); info.stamps.push([to, Math.round(B.now + dt), d]); hold(T.n + ' word', dt, d); };
    var climbsAfter = seals.slice(si + 1).some(function (x) { return x > to; });
    if (to === 1) { B.add('fx', 'veins', 0, 420, { col: T.c }); B.add('dress', 'd', 150, 0, { tier: 1 }); B.add('fx', 'burst', 180, 600, { x: CX, y: CY - 100, n: 16, cols: [T.c, T.l, '#FFFFFF'], sp: 380, q: 1 }); B.add('chest', 'bounce', 260, 420, {}); B.add('cnt', 'cheer', 220, 0, {});
      stamp(380, 1000); B.wait(1050); return; }
    if (to === 2) { B.add('chest', 'glow', 0, 300, { col: T.c }); B.add('imp', 'two', 300, 33, { a: '#1E3E7A', b: '#C8E4FF', frames: 1, big: 1 }); B.add('hitstop', 'hs', 300, 80, {}); B.add('cam', 'shake', 300, 300, { amp: 4 }); B.add('dress', 'd', 300, 0, { tier: 2 });
      B.add('fx', 'ring', 330, 520, { x: CX, y: CY, col: T.c, col2: T.l, r: 900, sy: 0.22, w: 8 }); B.add('tint', 't', 330, 360, { col: T.c, a: 0.25 }); B.add('fx', 'burst', 330, 700, { x: CX, y: CY - 100, n: 20, cols: [T.c, T.l], sp: 520, q: 1 }); B.add('cnt', 'cheer', 360, 0, {});
      stamp(520, 1100); B.wait(1350); return; }
    if (to === 3) { B.add('fx', 'arcs', 0, 2400, { x: CX, y: CY - 120, col: T.c, r: 190, n: 3, q: 1 }); B.add('fx', 'runes', 0, 2400, { x: CX, y: CY - 30, r: 230, col: '#E8CCFF', q: 1 }); B.add('chest', 'lift', 450, 450, { h: 56 }); B.add('chest', 'glow', 0, 900, { col: T.c });
      B.add('imp', 'two', 900, 66, { a: '#B060FF', b: '#140C1C', frames: 2, big: 1, lines: 1 }); B.add('hitstop', 'hs', 900, 120, {}); B.add('dress', 'd', 900, 0, { tier: 3 }); B.add('cam', 'zoom', 900, 0, { z: 3, cx: CX, cy: CY - 110 }); B.add('fx', 'speed', 960, 600, { x: 640, y: 380, col: U.rgba('#E8CCFF', 0.8), screen: 1 });
      B.add('cnt', 'cheer', 1000, 0, {}); stamp(1100, 1300); B.add('cut', 'panel', 1350, 800, { who: 'captain', expr: 'wow', from: 'r', box: RK.CUTIN.BOX.one[0] }); info.cuts.push(['EPIC zoom', Math.round(B.now + 900)]);
      B.add('cam', 'zoom', 2000, 0, { z: 2, cx: 640, cy: 460 }); B.add('fx', 'burst', 2000, 400, { x: CX, y: CY - 160, n: 12, cols: [T.c, '#FFFFFF'], sp: 400, screen: 0 }); info.cuts.push(['EPIC back', Math.round(B.now + 2000)]); B.wait(2150); return; }
    if (to === 4) { var gold = prem.dawn ? 'dawn' : 'golden';
      /* REACTION FIRST: his face lit gold from below before we see the chest go gold */
      B.add('cut', 'panel', 0, 1640, { who: 'captain', expr: 'wow', light: 'goldlow', from: 'r', box: [880, 150, 328, 248] });
      /* the MATCH-CUT (army a08): the gold speed lines behind his lit face stretch out across the whole screen and become the sunburst's rays */
      B.add('fx', 'rays', 1380, 340, { x: 1044, y: 274, col: '#FFD23C', col2: '#FFF4B0', n: 28, len: 1600, w: 0.035, spin: 0.4, screen: 1, grow: 1 });
      B.add('chest', 'cracks', 200, 1500, { col: '#FFD23C' }); B.add('chest', 'glow', 200, 1400, { col: T.c }); B.add('cam', 'push', 200, 1300, { to: 1 }); B.add('zone', 'set', 600, 500, { z: gold }); B.add('fx', 'motes', 400, 1100, { x: CX, y: CY - 110, col: '#FFD23C', n: 30 });
      B.add('quiet', 'q', 1300, 300, {});
      B.add('imp', 'two', 1600, 100, { a: '#FFD23C', b: '#FFF4B0', frames: 3, rev: 1, big: 1 }); B.add('word', 'out', 1600, 0, {}); B.add('hitstop', 'hs', 1600, 100, {}); B.add('dress', 'd', 1600, 0, { tier: 4 }); B.add('cam', 'shake', 1600, 500, { amp: 8 }); B.add('cam', 'push', 1600, 0, { to: 0 });
      B.add('fx', 'sunburst', 1700, 1750, { x: 640, y: 470, c1: '#FFD23C', c2: '#FFE890', c3: '#FFF8D8', screen: 1, big: 1 }); B.add('cam', 'lb', 1700, 200, { h: 56 }); B.add('fx', 'coins', 1800, 2600, { n: 46, screen: 1, q: 1 });
      stamp(2000, 2400);
      var bx = RK.CUTIN.BOX.page3; B.add('cut', 'panel', 2050, 1450, { who: 'captain', expr: 'joy', light: 'goldlow', from: 'l', box: bx[0], tilt: -3 }); B.add('cut', 'panel', 2300, 1200, { who: 'brakka', expr: 'joy', light: 'goldlow', from: 'r', box: bx[1], tilt: 2 }); B.add('cut', 'panel', 2550, 950, { who: 'tide', expr: 'wow', light: 'goldlow', from: 'b', box: bx[2], tilt: -1 });
      B.add('cnt', 'cheer', 2100, 0, {}); B.add('chest', 'land', 3500, 400, {}); B.add('fx', 'burst', 3450, 700, { x: CX, y: CY - 120, n: 26, cols: ['#FFD23C', '#FFF4B0', '#FFFFFF'], sp: 560, q: 1 });
      B.add('cam', 'lb', 3700, 400, { h: 24 }); B.add('cam', 'zoom', 3450, 0, { z: 1.5, cx: 640, cy: 380 });   /* out of the sunburst into the wide golden-hour shot: the god-rays and the gold sea are the new world */
      B.wait(3950); return; }
    if (to === 5) { var wood = spec.myth !== 'blood';
      B.add('zone', 'set', 0, 300, { z: 'storm' }); B.add('cam', 'zoom', 0, 0, { z: 2, cx: 640, cy: 460 }); B.add('chest', 'glow', 300, 2100, { col: T.c }); B.add('chest', 'eye', 300, 0, {}); B.add('fx', 'wind', 600, 2000, {});
      B.add('zone', 'set', 900, 600, { z: 'blood' }); B.add('zone', 'moon', 1300, 0, { size: 72 }); B.add('zone', 'rise', 1700, 900, { h: 3 }); B.add('cnt', 'fire', 2000, 0, {}); B.add('cnt', 'scared', 2000, 0, {}); B.add('chest', 'lift', 800, 900, { h: 70 }); B.add('chest', 'shake', 900, 1500, { amp: 4 });
      B.add('cam', 'lb', 1500, 300, { h: 60 });
      B.add('quiet', 'q', 2200, 220, {});
      /* THE HIT: the 6-frame BLACK FLASH (dark on average: one flip in, one out), then the picture lands in its new MEDIUM */
      B.add('imp', 'black', 2420, 200, { big: 1 }); B.add('word', 'out', 2420, 0, {}); B.add('zone', 'moon', 2420, 0, { size: 104 }); B.add('hitstop', 'hs', 2420, 200, {}); B.add('dress', 'd', 2420, 0, { tier: 5 });
      if (wood) B.add('medium', 'wood', 2620, 2400, {});
      B.add('zone', 'tilt', 2620, 0, { on: 1 }); B.add('cam', 'zoom', 2620, 0, { z: 2, cx: 640, cy: 300 }); B.add('chest', 'lift', 2420, 200, { h: 230 }); B.add('cam', 'shake', 2620, 700, { amp: 12 });
      [0, 90, 170].forEach(function (d, k) { B.add('zone', 'bolt', 2640 + d, 260, { x: [200, 1040, 560][k], seed: 70 + k }); });
      B.add('cam', 'lb', 2620, 200, { h: 86 });
      B.add('act', 'eye', 2700, 3500, { col: wood ? 'wood' : 'red', x: 820, y: 196, r: 104, wave: 1, wink: !!prem.wink }); B.add('act', 'arms', 2750, 3400, { wood: wood, xl: 400, xr: 880, yb: 640 });
      stamp(2950, 2600);
      var bx3 = RK.CUTIN.BOX.page3; B.add('cut', 'panel', 3300, 1300, { who: 'captain', expr: 'terror', light: 'redhigh', from: 'l', box: bx3[0], tilt: -6, shake: 4, wood: wood }); B.add('cut', 'panel', 3500, 1100, { who: 'brakka', expr: 'terror', light: 'redhigh', from: 'r', box: bx3[1], tilt: 5, shake: 4, wood: wood }); B.add('cut', 'panel', 3700, 900, { who: 'wren', expr: 'terror', light: 'redhigh', from: 'b', box: bx3[2], tilt: -4, shake: 4, wood: wood });
      
      B.add('zone', 'tilt', 5020, 0, { on: 0 }); B.add('cam', 'zoom', 5020, 0, { z: 2, cx: 640, cy: 460 }); B.add('chest', 'lift', 5020, 300, { h: 70 });
      /* nothing here may depend on what the NEXT seal does (symmetric suspense): the storm calms only after the last seal, at the open */
      B.wait(5100); return; }
    if (to === 6) { var eyelid = spec.blk === 'eyelid';
      B.add('fx', 'rays', 0, 1000, { x: CX, y: CY - 160, col: '#FF2E63', col2: '#FFC0CE', n: 18, len: 1300, w: 0.05, spin: 0.6 }); B.add('word', 'out', 0, 0, {}); B.add('cnt', 'big', 0, 0, {}); B.add('cnt', 'strain', 120, 800, {}); B.add('cam', 'shake', 0, 920, { amp: 8 });
      /* the counter breaks its limit: the frame freezes WITH it mid-crack, and the glass cracks spread from the counter (it caused the black) */
      if (eyelid) { B.add('cnt', 'shatter', 920, 0, {}); B.add('cam', 'lb', 1000, 150, { h: 362, slam: 1 }); B.add('trans', 'black', 1150, 1250, {}); B.add('freeze', 'f', 1000, 1400, {}); }
      else { B.add('trans', 'shatter', 920, 1480, { seed: 5, cx: 640, cy: 130 }); B.add('trans', 'black', 2400, 1250, {}); B.add('freeze', 'f', 920, 2730, {}); B.add('cnt', 'gone', 920, 0, {}); }
      var o0 = eyelid ? 2400 : 3650;
      hold('THE BLACK', o0 - 1250, 1250);
      B.add('trans', 'open', o0, 1050, { style: eyelid ? 'eyelid' : 'shatter', seed: 9 });
      B.add('mode', 'mael', o0, 0, {}); B.add('cam', 'lb', o0, 0, { h: 0 }); B.add('cam', 'tilt', o0, 0, { deg: 0 });
      B.add('mael', 'show', o0, 3300, { skull: !!prem.skull });
      /* the camera FALLS toward the eye in stages (the artist's natively redrawn closer views), each cut hidden by foam passing over the lens */
      [[o0 + 1250, 1.5], [o0 + 2050, 2], [o0 + 2800, 3]].forEach(function (q) { B.add('mael', 'wipe', q[0] - 140, 280, {}); B.add('mael', 'zoom', q[0], 0, { z: q[1] }); });
      B.add('dress', 'd', o0 + 2800, 0, { tier: 6 }); B.add('fx', 'motes', o0 + 2400, 800, { x: 640, y: 368, col: '#19D3C5', n: 30, screen: 1 });
      /* THE NEW WORLD (D2): we come up out of the eye and the SEA HAS STOOD UP: the maelstrom is a wall of turning water filling the whole sky behind the ship,
         the deck in navy with teal rims, the chest hanging huge in the teal light. The word is BUILT from waves. Nothing like the dusk deck we left. */
      var w0 = o0 + 3300;
      B.add('imp', 'two', w0, 66, { a: '#0B1026', b: '#19D3C5', frames: 2, big: 1 }); B.add('hitstop', 'hs', w0, 100, {}); B.add('cam', 'shake', w0, 700, { amp: 12 });
      B.add('mode', 'deck', w0, 0, {}); B.add('zone', 'set', w0, 0, { z: 'vortex' }); B.add('zone', 'rise', w0, 0, { h: 0 }); B.add('zone', 'tilt', w0, 0, { on: 0 }); B.add('cam', 'zoom', w0, 0, { z: 2, cx: 640, cy: 360 }); B.add('cam', 'zoom', w0 + 4300, 0, { z: 2, cx: 640, cy: 460 });
      B.add('chest', 'lift', w0, 300, { h: 150 }); B.add('fx', 'splash', w0, 900, { x: CX, y: CY - 20, col: '#19D3C5' }); B.add('chest', 'glow', w0, 4300, { col: '#19D3C5' });
      B.add('calword', 'build', w0 - 100, 5600, {}); info.stamps.push([6, Math.round(B.now + w0 - 100), 5600]); hold('CALAMITY word', w0 - 100, 5600);
      B.add('cnt', 'ret', w0 + 1000, 0, {}); B.add('cnt', 'small', w0 + 1000, 0, {});
      hold('CALAMITY peak hold', w0 + 800, 2500);
      /* the sea lies back down: the standing vortex sinks into the horizon, the chest comes down onto the deck in a crash of water; the world stays changed (teal sea, ringed moon) */
      B.add('zone', 'vsink', w0 + 3600, 900, {}); B.add('zone', 'set', w0 + 4500, 300, { z: 'abyss' }); B.add('chest', 'land', w0 + 4300, 500, {});
      B.add('fx', 'splash', w0 + 4700, 900, { x: CX, y: CY - 10, col: '#19D3C5' }); B.add('fx', 'ring', w0 + 4700, 700, { x: CX, y: CY, col: '#19D3C5', col2: '#E8FFF9', r: 700, sy: 0.22 }); B.add('cam', 'shake', w0 + 4700, 400, { amp: 8, dir: 90 }); B.add('cnt', 'gone', w0 + 4700, 0, {});
      info.cuts.push(['to the maelstrom', Math.round(B.now + o0 + 520)], ['to the standing sea', Math.round(B.now + w0)]);
      B.wait(w0 + 5200); return; }
  }
  window.D2PLAN = { build: build, PATHS: PATHS, sample: sample, SEALP: SEALP, CX: CX, CY: CY };
})();
