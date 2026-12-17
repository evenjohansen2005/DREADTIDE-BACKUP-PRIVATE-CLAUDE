/* D3 THE HAND: the MODEL (honest odds, from tools/seal-sim.py) and the BEAT SHEETS (every path is data built from the same blocks).
   window.D3PLAN = { TYPES, PRESETS, roll(type, seed), build(opts, waits) -> plan, oneIn(tier, grade), power(tier, grade) }
   opts = { type, seals: [delta per seal: 0 | 1 | 2], grade: 'F'..'S', event: null | 'thunder', tutorial }
   waits = { 'w<k>': ms } the real wait before seal k when the player tapped (rebuilds keep every frame a pure function of (plan, t)). */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U;
  /* ---------------------------------------------------------------- the model (fitted per-seal chances: python3 tools/seal-sim.py, run 2026-12-16 17:35 UTC) */
  var TYPES = ['REGULAR', 'GOLD', 'DIAMOND', 'RUBY', 'DEEP-SEA', "KRAKEN'S"];
  var MODEL = {
    REGULAR: { seals: 3, up: [0.173, 0.289, 0.210, 0.061, 0.669, 0.300], dbl: [0.0081, 0.0100, 0.0122, 0.0100, 0.0508, 0], table: [54.99, 30, 13, 1.9, 0.1, 0.01, 0.0005] },
    GOLD: { seals: 4, up: [0.321, 0.373, 0.382, 0.461, 0.876, 0.006], dbl: [0.0100, 0, 0.0100, 0, 0.0061, 0], table: [20, 35, 30, 12, 2.7, 0.28, 0.002] },
    DIAMOND: { seals: 4, up: [0.963, 0.465, 0.453, 0.453, 0.870, 0.175], dbl: [0, 0.0100, 0.0054, 0.0593, 0, 0], table: [0, 15, 40, 33, 10, 1.9, 0.01] },
    RUBY: { seals: 5, up: [0.960, 0.957, 0.378, 0.303, 0.235, 0], dbl: [0, 0, 0, 0.0392, 0.0051, 0], table: [0, 0, 25, 45, 24, 5.8, 0.05] },
    'DEEP-SEA': { seals: 5, up: [0.742, 0.569, 0.832, 0.193, 0.014, 0], dbl: [0.2564, 0.4298, 0.1668, 0.0724, 0.0082, 0], table: [0, 0, 0, 40.2, 45.2, 14.1, 0.5] },
    "KRAKEN'S": { seals: 6, up: [0.735, 0.854, 0.922, 0.815, 0.188, 0.075], dbl: [0.2638, 0.1452, 0.0760, 0.1839, 0, 0], table: [0, 0, 0, 0, 50, 45, 5] }
  };
  /* how often each chest type drops (tools/chain-sim.py: per 36 chests) -> the global rarity of a result, for the "1 in N" trophy (his 184) */
  var MIXW = { REGULAR: 22, GOLD: 9, DIAMOND: 3, RUBY: 1, 'DEEP-SEA': 1 / 3, "KRAKEN'S": 36 / 1008 };
  var GODDS = { F: 15, E: 20, D: 22, C: 20, B: 13, A: 7.5, S: 2.5 }, GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  var GMUL = { F: 0.8, E: 0.9, D: 1, C: 1.1, B: 1.25, A: 1.4, S: 1.7 }, DMG = [60, 90, 160, 420, 1100, 2900, 8400], MINE = 640;
  var POOL = [['rustcut', 'belaypin', 'boathook', 'cleaver', 'oar', 'mop'], ['rustcut', 'belaypin', 'boathook', 'cleaver', 'oar', 'mop'], ['spyglass', 'lantern', 'tideglass', 'compass', 'coral', 'boardaxe'],
    ['fanfold', 'piston', 'lodestone', 'clamshell', 'skysail', 'quill'], ['lighthouse', 'starglass', 'belltoll', 'helm', 'figurehead', 'hourglass'], ['watcher', 'serpent', 'comet', 'shadowspear', 'aurora', 'starforge'],
    ['mainmast', 'worldanchor', 'whale', 'horizon', 'mimic', 'frameblade']];
  function rarityP(tier) { var s = 0, w = 0; TYPES.forEach(function (ty) { s += MIXW[ty] * MODEL[ty].table[tier] / 100; w += MIXW[ty]; }); return s / w; }
  function oneIn(tier, grade) { return Math.max(2, Math.round(1 / (rarityP(tier) * GODDS[grade] / 100))); }
  function power(tier, grade) { return Math.round(DMG[tier] * GMUL[grade] / 10) * 10; }
  /* a random honest chest: each seal climbs +1 / +2 by the fitted chances of its CURRENT tier only (no position bias, no fake near-miss) */
  function roll(type, seed) {
    var m = MODEL[type], r = U.rng(seed || ((Date.now() & 0xffffff) + 1)), t = 0, out = [];
    for (var i = 0; i < m.seals; i++) { var x = r(), d = 0; if (t < 6) { if (t < 5 && x < m.dbl[t]) d = 2; else if (x < m.dbl[t] + m.up[t]) d = 1; } t = Math.min(6, t + d); out.push(d); }
    var g = r() * 100, acc = 0, grade = 'D'; for (var j = 0; j < 7; j++) { acc += GODDS[GRADES[j]]; if (g < acc) { grade = GRADES[j]; break; } }
    return { seals: out, grade: grade };
  }
  /* ---------------------------------------------------------------- the seven paths (+ the first-chest tutorial) */
  var PRESETS = [
    null,
    { name: 'REGULAR, all seals hold: COMMON', type: 'REGULAR', seals: [0, 0, 0], grade: 'C' },
    { name: 'GOLD, climbs at S2 and S4: RARE', type: 'GOLD', seals: [0, 1, 0, 1], grade: 'B' },
    { name: 'DIAMOND, S1-S3 climb: EPIC (rests, then opens)', type: 'DIAMOND', seals: [1, 1, 1, 0], grade: 'A' },
    { name: 'GOLD + THUNDERSTRUCK, DOUBLE at S3: LEGENDARY', type: 'GOLD', seals: [1, 1, 2, 0], grade: 'A', event: 'thunder' },
    { name: "KRAKEN'S: MYTHICAL (the honest false ending)", type: "KRAKEN'S", seals: [2, 1, 1, 0, 1, 0], grade: 'A' },
    { name: "KRAKEN'S, first-ever CALAMITY", type: "KRAKEN'S", seals: [2, 1, 1, 0, 1, 1], grade: 'S' },
    { name: 'REGULAR to MYTHICAL (the 1-in-10,000 legend)', type: 'REGULAR', seals: [2, 2, 1], grade: 'B' },
    { name: 'FIRST CHEST EVER (the tutorial)', type: 'GOLD', seals: [1, 0, 1, 0], grade: 'C', tutorial: true }
  ];
  var LUCK = { REGULAR: 1, GOLD: 4, DIAMOND: 20, RUBY: 60, 'DEEP-SEA': 400, "KRAKEN'S": 10000 };
  var ARRIVE = { REGULAR: 1300, GOLD: 1600, DIAMOND: 2100, RUBY: 2300, 'DEEP-SEA': 2600, "KRAKEN'S": 6000 };
  var LAND = { REGULAR: 520, GOLD: 700, DIAMOND: 1300, RUBY: 1650, 'DEEP-SEA': 1900, "KRAKEN'S": 4115 };
  var CREW = ['tide', 'wren'];

  /* the strain of a seal depends ONLY on the tier it starts from, on whether it is the last seal, and on the chest (fast rungs on a better chest):
     NEVER on its outcome (symmetric suspense) */
  function strainMs(from, last, fast) { var b = [340, 360, 440, 560, 820, 1150, 1150][from]; if (fast && from < 4) b = 280; return b + (last ? 360 : 0); }

  /* THE OMENS as their own CUT-AWAY shots (army round 1, a12: omens never in the deck's thin sea strip): gold flying fish crossing the sun
     (LEGENDARY), under our own hull the red shoal balls up in fear and the kraken's shadow passes beneath, two red eyes open (MYTHICAL),
     the fish flee past the lens and the water goes empty (CALAMITY). The ratchet: they are only placed when that step is CERTAIN. */
  function omen(B, kind, d, promise, o) {
    var t0 = o.at !== undefined ? o.at : B.now();
    B.add('actors', kind === 'flee' ? 'flee' : 'shoal', d, { kind: kind, promise: promise }, { at: t0, keep: true });
    B.add('scene', 'cut', 66, {}, { at: t0, keep: true });
    B.add('scene', 'omen', d, { kind: kind }, { at: t0 + 66, keep: true });
    B.add('scene', 'cut', 66, {}, { at: t0 + 66 + d, keep: true });
    B.add('scene', 'deck', 1, {}, { at: t0 + 132 + d, keep: true });
    if (o.at === undefined) B.at(t0 + 132 + d);
  }
  function build(opts, waits) {
    waits = waits || {}; opts = opts || {};
    var type = opts.type || 'REGULAR', M = MODEL[type], seals = (opts.seals || roll(type).seals).slice(0, M.seals);
    while (seals.length < M.seals) seals.push(0);
    var tutorial = !!opts.tutorial, grade = opts.grade || 'C';
    var tiers = [0]; seals.forEach(function (d) { tiers.push(Math.min(6, tiers[tiers.length - 1] + d)); });
    var final = tiers[tiers.length - 1];
    var fastLow = type === "KRAKEN'S" || type === 'DEEP-SEA';
    var B = RK.TL.builder(), luck = LUCK[type];
    var qual = RK.SEALS.QUAL[type];
    var meta = { type: type, seals: seals, tiers: tiers, final: final, grade: grade, qual: qual, tutorial: tutorial, sealN: M.seals, event: opts.event || null, crewI: 0 };

    /* ================= 0. THE ARRIVAL (each type has its own verb: dropped, streaked, born, descended, given by the sea, given by the kraken) */
    B.add('scene', 'deck', 1, {}, { keep: true });
    B.add('cam', 'zoom', 1, { S: 2, fx: 320, fy: 180 }, { keep: true });
    B.add('cam', 'bars', 300, { to: type === "KRAKEN'S" ? 0.1 : 0.06 }, { keep: true });
    if (type === "KRAKEN'S") B.add('zone', 'set', 900, { z: 'night' }, { keep: true });
    var ad = ARRIVE[type], land = LAND[type];
    B.add('chest', 'arrive', ad, { type: type, land: land }, { keep: true });
    B.add('cam', 'shake', 380, { amp: type === "KRAKEN'S" ? 4 : type === 'REGULAR' ? 10 : 8, dx: 0.4, dy: 1 }, { at: land, keep: true });
    if (type === 'REGULAR' || type === 'GOLD') B.add('impact', 'frame', 66, { A: type === 'GOLD' ? '#8A4A08' : '#3A2414', B: type === 'GOLD' ? '#FFE680' : '#140C1C' }, { at: land, keep: true });
    if (type === "KRAKEN'S") { B.add('actors', 'tealEye', 4000, {}, { at: 1030, keep: true }); B.add('cap', 'anim', 900, { anim: 'stagger', back: 1 }, { at: 2060, keep: true }); B.add('zone', 'set', 600, { z: 'dusk' }, { at: 5300, keep: true }); B.add('cam', 'bars', 400, { to: 0.06 }, { at: 5300, keep: true }); }
    /* REGULAR: the crew's honest boredom (a tiny panel on every REGULAR chest; no promise either way) */
    if (type === 'REGULAR') B.add('cutin', 'panel', 1100, { who: 'brakka', expr: 'bored', x: 1000, y: 470, w: 230, h: 150, from: 'right', slant: 24, lines: '#3A4660', edge: '#9AA4B4' }, { at: 700, keep: true });
    B.add('words', 'banner', 1500, { text: type + ' CHEST', tier: { REGULAR: 0, GOLD: 4, DIAMOND: 2, RUBY: 5, 'DEEP-SEA': 2, "KRAKEN'S": 4 }[type] }, { at: land + 150, keep: true });
    B.at(Math.max(ad - 300, land + 250));

    /* ================= 1. THE LUCK PHASE (the counter drops in; the chest type is its first cause; events strike) */
    B.add('counter', 'enter', 400, { v: 1 });
    if (luck > 1) B.add('counter', 'pop', 900, { v: luck, cause: 'x' + U.fmt(luck) + ' ' + type, from: [640, 470], big: luck >= 10000 }, { after: luck >= 10000 ? 100 : -200 });
    else B.add('counter', 'nod', 300, {});
    if (opts.event === 'thunder') {
      var e0 = B.now(); B.add('event', 'thunder', 3600, {}, { keep: true });
      [900, 1900, 2600].forEach(function (s, i) {
        luck *= 3; B.add('impact', 'frame', 50, { A: '#1E1A4A', B: '#CDE8FF' }, { at: e0 + s, keep: true });
        B.add('cam', 'shake', 260, { amp: 6 + i * 3 }, { at: e0 + s, keep: true }); B.add('cam', 'hitstop', 80, {}, { at: e0 + s, keep: true });
        B.add('counter', 'pop', 900, { v: luck, cause: 'x3 THUNDERSTRUCK', from: [640, 470] }, { at: e0 + s + 60, keep: true });
      });
      B.at(e0 + 3600);
    }
    meta.luck = luck;
    B.gap(150);

    /* ================= 2. THE SEALS (the player's hand) */
    B.add('counter', 'mode', 400, { to: 'small' }, { keep: true });
    B.add('cam', 'zoom', 1, { S: 4, fx: 270, fy: 252 }, { keep: true }); B.add('scene', 'cut', 66, {}, { keep: true });   /* the close shot: one pixel size per shot, changed only under a cut */
    B.add('impact', 'rim', 80, { col: '#FFF6C8' }, { keep: true });
    B.gap(250);
    var cur = 0, climbed = false;
    for (var k = 0; k < seals.length; k++) {
      var last = k === seals.length - 1, d = seals[k], to = Math.min(6, cur + d);
      /* THE FALSE ENDING (D3's best): after a seal that held at EPIC+, the chest SETTLES as if it were done, the captain steps up to it...
         and ONLY because this seal will really climb, it JOLTS back and he jumps. Only between two real climbs. The true end looks different: the lid opens. */
      var settled = false;
      if (k > 0 && seals[k - 1] === 0 && d > 0 && cur >= 3 && climbed) {
        var s0 = B.now(); settled = true;
        /* the omen crosses WHILE the chest rests and the captain walks up to it: the sea knows before he does */
        if (cur < 5 && to >= 5) omen(B, 'red', 2200, 5, { at: s0 + 500 });
        else if (cur < 4 && to === 4) omen(B, 'gold', 1700, 4, { at: s0 + 500 });
        var sd = (cur < 5 && to >= 5) ? 2900 : (cur < 4 && to === 4) ? 2400 : 1500;
        B.add('chest', 'settle', sd, {}); B.add('cap', 'anim', sd, { anim: 'walkin', fwd: 1 }, { at: s0, keep: true });
        B.add('cam', 'pan', 1000, { fx: 290, fy: 236 }, { at: s0, keep: true });
        var j0 = B.now(); B.add('chest', 'jolt', 460, {});
        B.add('impact', 'rim', 70, { col: '#FFFFFF' }, { at: j0, keep: true }); B.add('cam', 'zoom', 1, { S: 4, fx: 270, fy: 252 }, { at: j0, keep: true });
        B.add('cam', 'shake', 320, { amp: 10, dx: 0.3, dy: 1 }, { at: j0, keep: true }); B.add('cap', 'anim', 700, { anim: 'stagger', back: 1, jump: 1 }, { at: j0, keep: true });
        B.add('counter', 'cheer', 420, {}, { at: j0 + 60, keep: true });
      }
      /* OMENS (the ratchet: they cross only when the step is CERTAIN; they promise a floor, never the top) */
      if (settled) { }
      else if (cur < 4 && to === 4) omen(B, 'gold', 1700, 4, {});
      else if (cur < 5 && to >= 5) omen(B, 'red', 2200, 5, {});
      if (to === 6 && cur === 5) omen(B, 'flee', 1700, 6, {});
      /* the wait for the player's tap (the TAP prompt; auto after 1.2 s; the tutorial waits for the first touch; a better chest's sure rungs come fast) */
      var wid = 'w' + k, auto = tutorial && k === 0 ? 4200 : k === 0 ? 1200 : (fastLow && cur < 3 ? 520 : (last ? 900 : 650));   /* the first seal invites the hand (auto after 1.2 s); after that the hand is already there: momentum */
      var wms = waits[wid] !== undefined ? waits[wid] : auto;
      B.add('seal', 'wait', wms, { k: k, auto: auto, last: last }, { id: wid });
      /* THE STRAIN: identical for a climb and a hold (it carries no outcome; plan.check() enforces it) */
      var sm = strainMs(cur, last, fastLow), cs = B.now();
      B.add('seal', 'charge', sm, { k: k, last: last, from: cur, qual: qual }, { id: 'c' + k });
      if (last) B.add('cutin', 'panel', sm + 260, { who: 'captain', expr: 'wow', x: 36, y: 456, w: 250, h: 176, from: 'left', slant: 26, lines: '#F4ECD8', edge: '#F4ECD8' }, { at: cs, keep: true });
      if (tutorial && k === 0) B.add('cutin', 'panel', sm + 900, { who: 'brakka', expr: 'wow', x: 1010, y: 456, w: 240, h: 170, from: 'right', slant: 26, lines: '#5CE06A', edge: '#D8FFB8' }, { at: cs - 1500, keep: true });
      /* THE RESOLVE: a snap that EXHALES, or a snap that SURGES */
      B.add('seal', 'snap', 1400, { k: k, dbl: d === 2 }, { keep: true });
      B.add('cam', 'shake', 220, { amp: d === 2 ? 14 : 6 }, { keep: true });
      B.add('cam', 'hitstop', d === 2 ? 90 : 50, {}, { keep: true });
      if (d === 0) {
        B.add('chest', 'exhale', last ? 480 : 400, { from: cur });
      } else {
        if (d === 2) {   /* DOUBLE!: the seal explodes, the skipped tier flashes for 3 frames, then the target hits at full power */
          B.add('impact', 'frame', 100, { A: RK.TIERS[cur + 1].c, B: RK.TIERS[cur + 1].d }, { keep: true });
          B.add('words', 'sticker', 2000, { text: 'DOUBLE!', col: '#FFE680' }, { at: B.now() + 120, keep: true });
          B.add('chest', 'rung', 1, { r: cur + 1 }, { keep: true });
          B.gap(160);
        }
        tierPiece(B, cur, to, meta, { fast: fastLow && to <= 3, last: last, next: seals.slice(k + 1).some(function (x) { return x > 0; }) });
        climbed = true;
      }
      cur = to;
    }

    /* ================= 3. THE OPEN (the TRUE end always looks different: the lid opens) and THE WEAPON (silhouette first, then it ignites) */
    var opd = [1000, 1250, 1450, 1900, 2800, 3200, 3400][final];
    B.add('scene', 'deck', 1, {}, { keep: true });
    B.add('cam', 'zoom', 1, { S: final >= 4 ? 3 : 4, fx: final >= 4 ? 300 : 270, fy: final >= 4 ? 222 : 252 }, { keep: true }); if (final < 4) B.add('scene', 'cut', 66, {}, { keep: true });
    if (final >= 4 && final < 6) B.add('impact', 'frame', 66, { A: RK.IMPACT.PAIRS[final][0], B: RK.IMPACT.PAIRS[final][1] }, { keep: true });
    else B.add('impact', 'rim', 70, { col: RK.TIERS[final].c }, { keep: true });
    B.add('cam', 'tilt', 1, { deg: 0 }, { keep: true });
    if (final === 5) B.add('cam', 'bars', 400, { to: 0.08 }, { keep: true });
    var o0 = B.now();
    if (final === 5) { B.add('fx', 'calm', 1200, {}, { at: o0, keep: true }); }   /* the storm thins, the eye closes, the arms sink: only now (never before the last seal: symmetric) */
    B.add('chest', 'open', opd, { tier: final });
    var catchAt = o0 + opd - 260;
    B.add('cam', 'shake', 400, { amp: [6, 6, 8, 10, 14, 16, 16][final] }, { at: catchAt, keep: true });
    B.add('impact', 'frame', 66, { A: RK.IMPACT.PAIRS[Math.max(1, final)][0], B: RK.IMPACT.PAIRS[Math.max(1, final)][1] }, { at: catchAt, keep: true });
    B.add('cap', 'anim', 900, { anim: 'land', catch: 1 }, { at: catchAt, keep: true });
    B.add('weapon', 'name', final <= 1 ? 200 : final <= 3 ? 450 : 600, { tier: final });

    /* ================= 4. THE TEMPER (his pick, v5: the blade itself fills F -> S, slowing near the top; grander after MYTHICAL/CALAMITY) */
    var gi = GRADES.indexOf(grade), grand = final >= 5, quick = final <= 1;
    var st = grand ? [0, 260, 260, 280, 320, 480, 820, 1150] : quick ? [0, 150, 160, 170, 190, 280, 480, 760] : [0, 200, 200, 220, 250, 360, 620, 900];
    var steps = [quick ? 300 : 450]; for (var j = 1; j <= 6; j++) steps.push(steps[j - 1] + st[j]);
    var tmp = steps[gi] + (gi === 6 ? 1500 : 950) + (grand ? 200 : 0);
    B.add('scene', 'temper', tmp, { grade: grade, gi: gi, grand: grand, steps: steps, tier: final });
    if (gi === 6) B.add('cam', 'shake', 600, { amp: 12 }, { at: B.now() - tmp + steps[6], keep: true });

    /* ================= 5. THE END: the hero pose and the card; NOTHING on a timer */
    B.mark('end');
    B.add('scene', 'end', 3600000, { tier: final, grade: grade }, { keep: true });
    B.add('counter', 'gone', 1, {}, { keep: true });
    var plan = B.done(); plan.meta = meta;
    meta.tEnd = plan.marks.end; meta.dur = plan.marks.end + 3400;   // the card is fully built by ~3.4 s: the film's length counts to there
    meta.problems = plan.check().concat(RK.IMPACT.guard(plan).map(function (t) { return 'FLASH GUARD: > 3 impact frames in 1 s from ' + t; }));
    return plan;
  }

  /* ---------------------------------------------------------------- the tier set pieces: each tier unlocks a NEW dimension and keeps those below */
  function tierPiece(B, from, to, meta, o) {
    var t0 = B.now(), fast = o.fast, P = RK.IMPACT.PAIRS;
    B.add('tier', 'step', 1, { from: from, to: to }, { keep: true });   /* a marker: the ratchet and false-ending checks read it */
    if (to === 1) {   /* UNCOMMON: colour ON the object (green veins fill the bands) */
      var d = fast ? 820 : 1300;
      B.add('chest', 'surge', 220, { tier: 1 }, { keep: true });
      B.add('chest', 'rung', 1, { r: 1 }, { at: t0 + 200, keep: true });
      B.add('fx', 'pop', 600, { tier: 1 }, { at: t0 + 200, keep: true });
      B.add('chest', 'bounce', 380, {}, { at: t0 + 260, keep: true });
      B.add('cap', 'anim', 500, { anim: 'land' }, { at: t0 + 300, keep: true });
      B.add('words', 'stamp', Math.max(900, d - 300 + 300), { tier: 1, isNew: meta.tutorial }, { at: t0 + 380, keep: true });
      B.add('counter', 'cheer', 420, {}, { at: t0 + 400, keep: true });
      B.at(t0 + (fast ? 600 : 760));   /* the next seal may glow while the word still holds (>= 900 ms): the hand keeps the rhythm */
    } else if (to === 2) {   /* RARE: light in the SPACE (the ring wave across the deck and up the mast, the first shake) */
      var d2 = fast ? 1000 : 1750, h = fast ? 120 : 300;
      B.add('chest', 'glow', h, { tier: 2 }, { keep: true });
      B.add('impact', 'frame', 50, { A: P[2][0], B: P[2][1] }, { at: t0 + h, keep: true });
      B.add('cam', 'hitstop', 80, {}, { at: t0 + h, keep: true });
      B.add('cam', 'shake', 300, { amp: 8 }, { at: t0 + h, keep: true });
      B.add('chest', 'rung', 1, { r: 2 }, { at: t0 + h, keep: true });
      B.add('fx', 'ring', 560, { tier: 2 }, { at: t0 + h + 30, keep: true });
      B.add('fx', 'tint', 300, { col: '#4AA0FF' }, { at: t0 + h + 30, keep: true });
      B.add('cap', 'anim', 600, { anim: 'jump' }, { at: t0 + h + 60, keep: true });
      B.add('words', 'stamp', Math.max(900, d2 - h - 200 + 300), { tier: 2, isNew: meta.tutorial }, { at: t0 + h + 200, keep: true });
      B.add('counter', 'cheer', 420, {}, { at: t0 + h + 200, keep: true });
      B.at(t0 + h + (fast ? 520 : 780));
    } else if (to === 3) {   /* EPIC: gravity and the CAMERA (the face first, the chest floats; the first punch-in with speed lines) */
      var f = fast ? 0.6 : 1, rf = function (x) { return Math.round(x * f); };
      if (!fast) B.add('cutin', 'panel', 700, { who: 'captain', expr: 'wow', light: 'tierLow', x: 70, y: 420, w: 300, h: 210, from: 'left', slant: 30, lines: '#B060FF', edge: '#E0C0FF' }, { at: t0, keep: true });
      B.add('chest', 'arcs', rf(2600), { tier: 3 }, { at: t0, keep: true });
      B.add('chest', 'lift', rf(500), { h: 16 }, { at: t0 + rf(450), keep: true });
      var he = t0 + rf(900);
      B.add('impact', 'frame', 66, { A: P[3][0], B: P[3][1] }, { at: he, keep: true });
      B.add('cam', 'zoom', 1, { S: 6, fx: 320, fy: 258 }, { at: he, keep: true });
      B.add('cam', 'hitstop', 120, {}, { at: he, keep: true });
      B.add('chest', 'rung', 1, { r: 3 }, { at: he, keep: true });
      B.add('fx', 'speed', rf(800), { col: '#E0C0FF', col2: '#B060FF' }, { at: he, keep: true });
      B.add('cam', 'shake', 300, { amp: 10 }, { at: he, keep: true });
      B.add('words', 'stamp', Math.max(900, rf(1500)) + 300, { tier: 3 }, { at: he + 200, keep: true });
      B.add('counter', 'cheer', 420, {}, { at: he + 200, keep: true });
      B.add('cap', 'anim', 700, { anim: 'stagger', back: 1 }, { at: he + 50, keep: true });
      B.add('cam', 'zoom', 1, { S: 4, fx: 270, fy: 252 }, { at: t0 + rf(2150), keep: true }); B.add('scene', 'cut', 66, {}, { at: t0 + rf(2150), keep: true });
      B.add('impact', 'rim', 66, { col: '#E0C0FF' }, { at: t0 + rf(2150), keep: true });
      B.at(t0 + rf(2250));
    } else if (to === 4) {   /* LEGENDARY: the whole FRAME and the PEOPLE (reaction FIRST, light from ABOVE, the white-gold sunburst, coin rain, the comic page) */
      B.add('cutin', 'panel', 1050, { who: 'captain', expr: 'wow', light: 'goldLow', x: 290, y: 150, w: 700, h: 420, from: 'left', slant: 50, lines: '#FFD23C', edge: '#FFE680' }, { at: t0, keep: true });
      B.add('chest', 'build', 1700, { tier: 4 }, { at: t0 + 150, keep: true });
      B.add('fx', 'godrays', 4600, {}, { at: t0 + 600, keep: true });
      B.add('cam', 'pan', 1300, { fx: 320, fy: 214 }, { at: t0 + 400, keep: true });
      B.add('cam', 'hitstop', 300, {}, { at: t0 + 1500, keep: true });
      var hit = t0 + 1850;
      B.add('impact', 'frame', 66, { A: P[4][0], B: P[4][1] }, { at: hit, keep: true });
      B.add('chest', 'rung', 1, { r: 4 }, { at: hit, keep: true });
      B.add('cam', 'zoom', 1, { S: 4, fx: 320, fy: 236 }, { at: hit, keep: true });
      B.add('fx', 'sunburst', 1800, {}, { at: hit + 100, keep: true });
      B.add('cam', 'bars', 200, { to: 0.08 }, { at: hit + 100, keep: true });
      B.add('cam', 'shake', 500, { amp: 12 }, { at: hit, keep: true });
      B.add('fx', 'coins', 2800, {}, { at: hit + 200, keep: true });
      B.add('words', 'stamp', 2400, { tier: 4 }, { at: hit + 250, keep: true });
      B.add('cutin', 'panel', 1350, { who: 'captain', expr: 'joy', light: 'goldLow', x: 30, y: 300, w: 390, h: 300, from: 'left', slant: 40, lines: '#FFD23C', edge: '#FFE680' }, { at: hit + 450, keep: true });
      B.add('cutin', 'panel', 1100, { who: 'brakka', expr: 'joy', light: 'goldLow', x: 860, y: 280, w: 390, h: 300, from: 'right', slant: 40, lines: '#FFD23C', edge: '#FFE680' }, { at: hit + 700, keep: true });
      B.add('cutin', 'panel', 850, { who: CREW[meta.crewI++ % 2], expr: 'stunned', light: 'goldLow', x: 440, y: 476, w: 400, h: 214, from: 'bottom', slant: 30, lines: '#FFD23C', edge: '#FFE680' }, { at: hit + 950, keep: true });
      B.add('zone', 'set', 300, { z: 'gold' }, { at: hit + 1800, keep: true });
      B.add('counter', 'mood', 1, { m: 'gold' }, { at: hit + 1800, keep: true });
      B.add('counter', 'cheer', 420, {}, { at: hit + 1850, keep: true });
      B.add('cap', 'anim', 1400, { anim: 'victory' }, { at: hit + 1800, keep: true });
      B.add('cam', 'pan', 600, { fx: 270, fy: 248 }, { at: hit + 1900, keep: true });   /* the same scale: a pan, no cut */
      B.add('impact', 'rim', 66, { col: '#FFE680' }, { at: hit + 1900, keep: true });
      B.at(hit + 2500);
    } else if (to === 5) {   /* MYTHICAL: NATURE (the celebration dies; red light from ABOVE; the sky, moon and sea answer; lightning DOWN; the ship tilts; the kraken WITNESSES) */
      B.add('cutin', 'panel', 1150, { who: 'captain', expr: 'terror', light: 'redHigh', x: 150, y: 60, w: 980, h: 600, from: 'top', slant: 60, lines: '#FF2E63', edge: '#FF8AA8', shake: 4, full: true }, { at: t0, keep: true });
      B.add('cam', 'zoom', 1, { S: 2, fx: 320, fy: 180 }, { at: t0 + 600, keep: true });   /* the cut to WIDE hides under the full-frame face */
      B.add('zone', 'set', 420, { z: 'drain' }, { at: t0 + 100, keep: true });
      B.add('counter', 'mood', 1, { m: 'scared' }, { at: t0 + 100, keep: true });
      B.add('chest', 'build', 2300, { tier: 5 }, { at: t0 + 250, keep: true });
      B.add('fx', 'wind', 5800, {}, { at: t0 + 600, keep: true });
      B.add('fx', 'storm', 7000, {}, { at: t0 + 900, keep: true });
      B.add('fx', 'moon', 6800, {}, { at: t0 + 1300, keep: true });
      B.add('fx', 'seawall', 6200, {}, { at: t0 + 1700, keep: true });
      B.add('cam', 'pan', 1600, { fx: 320, fy: 204 }, { at: t0 + 700, keep: true });
      B.add('cam', 'hitstop', 220, {}, { at: t0 + 2350, keep: true });
      var hm = t0 + 2550;
      B.add('impact', 'frame', 66, { A: P[5][0], B: P[5][1] }, { at: hm, keep: true });
      B.add('zone', 'set', 1, { z: 'blood' }, { at: hm, keep: true });
      B.add('cam', 'tilt', 1, { deg: -6 }, { at: hm, keep: true });
      B.add('cam', 'zoom', 1, { S: 3, fx: 340, fy: 184 }, { at: hm, keep: true });
      B.add('chest', 'rung', 1, { r: 5 }, { at: hm, keep: true });
      B.add('fx', 'lightning', 1000, {}, { at: hm + 70, keep: true });
      B.add('fx', 'silhouette', 1700, {}, { at: hm, keep: true });   /* THE ONE PICTURE: the world black, rimmed in red; the eye and the chest the only colour (a07's lesson) */
      B.add('cam', 'shake', 700, { amp: 20 }, { at: hm, keep: true });
      B.add('actors', 'redEye', 30000, {}, { at: hm + 100, keep: true });
      B.add('actors', 'arms', 30000, {}, { at: hm + 150, keep: true });
      B.add('cam', 'bars', 220, { to: 0.08 }, { at: hm + 100, keep: true });
      B.add('counter', 'mood', 1, { m: 'fire' }, { at: hm + 100, keep: true });
      B.add('words', 'stamp', 2700, { tier: 5 }, { at: hm + 300, keep: true });
      B.add('cutin', 'panel', 1350, { who: 'captain', expr: 'terror', light: 'redHigh', x: 24, y: 320, w: 380, h: 290, from: 'left', slant: 40, lines: '#FF2E63', edge: '#FF8AA8', tilt: -0.06, shake: 6 }, { at: hm + 1700, keep: true });
      B.add('cutin', 'panel', 1150, { who: 'brakka', expr: 'terror', light: 'redHigh', x: 876, y: 300, w: 380, h: 290, from: 'right', slant: 40, lines: '#FF2E63', edge: '#FF8AA8', tilt: 0.07, shake: 6 }, { at: hm + 1950, keep: true });
      B.add('cutin', 'panel', 900, { who: 'tide', expr: 'terror', light: 'redHigh', x: 450, y: 484, w: 380, h: 206, from: 'bottom', slant: 30, lines: '#FF2E63', edge: '#FF8AA8', tilt: -0.04, shake: 5 }, { at: hm + 2200, keep: true });
      B.add('cap', 'anim', 2400, { anim: 'stagger', brace: 1 }, { at: hm, keep: true });
      B.at(hm + 3900);
    } else if (to === 6) {   /* CALAMITY: the SCREEN itself (the counter strains and SHATTERS, the eyelids SLAM, black, the lamp, the line, the eye opens on the maelstrom) */
      var c0 = t0;
      B.add('counter', 'mode', 300, { to: 'big' }, { at: c0, keep: true });
      B.add('counter', 'strain', 950, {}, { at: c0 + 200, keep: true });
      B.add('cam', 'shake', 950, { amp: 6, hz: 40 }, { at: c0 + 200, keep: true });
      B.add('counter', 'shatter', 700, {}, { at: c0 + 1150, keep: true });
      B.add('cam', 'shake', 200, { amp: 16 }, { at: c0 + 1150, keep: true });
      B.add('cam', 'bars', 150, { to: 0.5 }, { at: c0 + 1250, keep: true });
      var bk = c0 + 1400;
      B.add('scene', 'black', 1250, {}, { at: bk, keep: true });
      B.add('input', 'freeze', 1250 + 900, {}, { at: bk, keep: true });
      B.add('counter', 'gone', 1, {}, { at: bk, keep: true });
      B.add('scene', 'lamp', 300, {}, { at: bk + 1250, keep: true });
      B.add('scene', 'line', 200, {}, { at: bk + 1550, keep: true });
      var mo = bk + 1750;
      B.add('scene', 'maelstrom', 3700 + 2600, {}, { at: mo, keep: true });
      B.add('scene', 'eyelid', 340, {}, { at: mo, keep: true });
      B.add('cam', 'bars', 1, { to: 0 }, { at: mo, keep: true });
      B.add('cam', 'tilt', 1, { deg: 0 }, { at: mo, keep: true });
      B.add('cam', 'zoom', 1, { S: 2, fx: 320, fy: 180 }, { at: mo, keep: true });
      [1300, 2300, 3200].forEach(function (s, i) { B.add('fx', 'foamPass', 360, { i: i }, { at: mo + s - 180, keep: true }); });
      B.add('chest', 'rung', 1, { r: 6 }, { at: mo + 3200, keep: true });
      var wd = mo + 3700;
      B.add('impact', 'frame', 100, { A: P[6][0], B: P[6][1], swap: 66 }, { at: wd, keep: true });
      B.add('cam', 'zoom', 1, { S: 4, fx: 320, fy: 178 }, { at: wd, keep: true });   /* the cut to the close shot hides under the word's impact */
      B.add('cam', 'shake', 700, { amp: 14 }, { at: wd, keep: true });
      B.add('words', 'stamp', 2500, { tier: 6 }, { at: wd + 100, keep: true });
      B.add('counter', 'mode', 1, { to: 'small' }, { at: wd, keep: true });
      var er = wd + 2600;
      B.add('scene', 'deck', 1, {}, { at: er, keep: true });
      B.add('zone', 'set', 1, { z: 'teal' }, { at: er, keep: true });
      B.add('chest', 'erupt', 1900, {}, { at: er, keep: true });
      B.add('counter', 'back', 1, { v: meta.luck }, { at: er + 1700, keep: true });   /* it returns transformed when the chest lands on the deck */
      B.add('cam', 'shake', 500, { amp: 14 }, { at: er + 1600, keep: true });
      B.add('impact', 'frame', 66, { A: P[6][0], B: P[6][1] }, { at: er + 1600, keep: true });
      B.add('cap', 'anim', 900, { anim: 'stagger', back: 1 }, { at: er + 1600, keep: true });
      B.at(er + 2000);
    }
  }
  window.D3PLAN = { TYPES: TYPES, MODEL: MODEL, PRESETS: PRESETS, POOL: POOL, GRADES: GRADES, GODDS: GODDS, LUCK: LUCK, roll: roll, build: build, oneIn: oneIn, power: power, MINE: MINE, rarityP: rarityP };
})();
