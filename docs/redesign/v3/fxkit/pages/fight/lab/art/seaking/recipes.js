/* RECIPES for the sculpt kit (brief 085). The REEF CRAB is a KIT TEST, not a game decision (not an enemy, not a drop).
   window.RECIPES = { crab: { recipe, poses, views, ways }, maw: { ways } } */
(function () {
  'use strict';
  var K = window.KIT, P = K.parts, q = K.q, T = K.tex, fbm = window.SCULPT.fbm, hash = window.SCULPT.hash;
  function lerp(a, b, u) { return a + (b - a) * u; }

  /* ---------- materials ("deep" = as made). Ramps dark -> light, hue shifts violet -> teal like the Maw's skin ---------- */
  var M = {
    shell: { ramp: ['#040309', '#0A0916', '#121124', '#1B1B34', '#252946', '#303958', '#3C4C68', '#506676', '#6C8888'], ink: '#020106', spec: 0.15, hi: '#BDEFEA' },
    plate: { ramp: ['#040309', '#0A0916', '#121124', '#1B1B34', '#252946', '#303958', '#3C4C68', '#506676', '#6C8888'], ink: '#020106', spec: 0.15, hi: '#D8FFF6' },
    belly: { ramp: ['#040309', '#08070F', '#0D0C16', '#13121E', '#1A1A28'], ink: '#020106', shadow: false },
    tip: { shadow: false, ramp: ['#020203', '#060609', '#0C0C12', '#15151D', '#202029', '#2E2E38'], ink: '#010102', spec: 0.7, hi: '#E8FFFA' },
    tooth: { ramp: ['#141A22', '#2C3642', '#4E5E6C', '#7A8E9C', '#AAC0CA', '#D6E8EE'], ink: '#05070A', spec: 0.5, hi: '#FFFFFF' },
    bump: { ramp: ['#0C0A0A', '#1A1716', '#2C2824', '#423C34', '#5A5246', '#766C5C', '#948A74', '#B4AA90'], ink: '#040303' },
    sclera: { ramp: ['#1E1206', '#5A2608', '#9A4A0C', '#D88418', '#FFC23A', '#FFF0A8'], ink: '#0A0602', noInk: true, glow: true },
    iris: { ramp: ['#1A0100', '#420500', '#781000', '#B02404', '#E04A14', '#FF8A3A'], ink: '#100100', noInk: true, glow: true },
    pupil: { ramp: ['#040002'], ink: '#040002', noInk: true, glow: true, emis: function () { return 0; } },
    mouth: { ramp: ['#030104', '#0C0208', '#1A040E', '#2E0814', '#4A0E1A'], ink: '#010002', shadow: false }
  };
  /* textures: everything in part-local coords (KIT.q), so the pattern sticks to the shell in every pose and view */
  M.shell.tex = function (c) { var Q = q(c); return -0.06 + (fbm(Q.x / 8, Q.z / 8 + Q.y / 8, 30) - 0.5) * 0.2 + (fbm(Q.x / 2.5, Q.z / 2.5, 32) > 0.72 ? -0.14 : 0) + (hash(Math.floor(Q.x / 2), Math.floor(Q.z / 2), 33) > 0.95 ? 0.12 : 0); };
  M.plate.tex = function (c) { var Q = q(c); return (fbm(Q.x / 6, Q.z / 6, 35) - 0.5) * 0.2 + (fbm(Q.x / 2.2, Q.z / 2.2, 36) > 0.76 ? -0.14 : 0) + (hash(Math.floor(Q.x / 2), Math.floor(Q.z / 2), 34) > 0.96 ? 0.1 : 0); };
  M.belly.tex = function (c) { var Q = q(c); return (fbm(Q.x / 9, Q.z / 9, 37) - 0.5) * 0.12; };   // flat dark underside, no marks
  M.tip.tex = function (c) { return (fbm(c.u / 3, c.v * 3, 38) - 0.5) * 0.25; };
  M.tooth.tex = function (c) { return (fbm(c.x / 2, c.y / 4, 5) - 0.5) * 0.2; };
  M.bump.tex = P.bumpTex;
  M.sclera.emis = P.eyeEmis.sclera(true); M.iris.emis = P.eyeEmis.iris;
  /* the legs and arms: segment bands + granules */
  M.leg = { ramp: M.shell.ramp, ink: M.shell.ink, spec: 0.08, hi: M.shell.hi, tex: function (c) { var Q = q(c); return T.rings(c.u, 13) * 0.7 + T.pebble(Q.x, Q.y + Q.z, 3, 0.6) + (fbm(c.u / 6, c.v * 2, 39) - 0.5) * 0.2; } };
  M.palm = { shadow: false, ramp: M.shell.ramp, ink: M.shell.ink, spec: 0.08, hi: M.shell.hi, tex: function (c) { var Q = q(c); return T.pebble(Q.x, Q.y + Q.z * 0.5, 4.2, 0.5) + (fbm(Q.x / 10, Q.y / 10, 41) - 0.5) * 0.2 + (fbm(Q.x / 3, Q.y / 3, 42) > 0.73 ? -0.15 : 0); } };
  var MATS = [M.shell, M.plate, M.belly, M.tip, M.tooth, M.bump, M.sclera, M.iris, M.pupil, M.mouth, M.leg, M.palm];
  var SH = 0, PL = 1, BE = 2, TIP = 3, TO = 4, BU = 5, SCL = 6, IR = 7, PU = 8, MO = 9, LEG = 10, PALM = 11;
  /* light from the upper left, like the serpent and the turtle, with a cold rim */
  var LIGHT = { light: [-0.7, -0.62, 0.42], amb: 0.11, wrap: 0.1, shadowLen: 22, inkThr: 4 };   // no sculpt rim: KIT edgeRim puts it on the outer silhouette only

  /* ---------- the crab: shell 150 x 90, about 220 x 150 with legs and claws ---------- */
  var RS = [72, 30, 56];   // carapace radii
  function body(w) {
    w.ell([0, 14, 4], [58, 20, 44], { m: BE });   // the underside
    /* 6 plates: gastric (front centre), cardiac (back centre), hepatic (front sides), branchial (back sides) */
    P.shell(w, { r: RS, cells: [[0, -0.9, 0.55], [0, -0.95, -0.45], [0.62, -0.62, 0.62], [-0.62, -0.62, 0.62], [0.8, -0.55, -0.25], [-0.8, -0.55, -0.25]], curve: 0.7, lift: 6, seam: 0.06, cellFloor: 0.22,
      bumps: 9, seed: 2, m: { shell: SH, plate: PL, bump: BU }, clip: function (h) { return h[1] > 0.55; } });
    /* the front margin: a lip with spines, the mouth plates under it */
    w.tube(function (t) { var a = lerp(-1.25, 1.25, t); return [Math.sin(a) * 70, 6 - Math.cos(a * 1.4) * 2, Math.cos(a) * 54]; }, function () { return 4.2; }, { m: SH });
    P.spines(w, { path: function (t) { var a = lerp(-1.15, 1.15, t); return [Math.sin(a) * 72, 4, Math.cos(a) * 56]; }, dir: function (t) { var a = lerp(-1.15, 1.15, t); return [Math.sin(a) * 0.8, -0.5, Math.cos(a) * 0.9]; }, count: 11, len: [5, 9], r: 2.6, m: SH, seed: 8 });
    /* eye stalks rising from the front, eyes on top */
    [-1, 1].forEach(function (sd) { var b = [sd * 15, 2, 50], tp = [sd * 21, -40, 50];
      w.tube(function (t) { return [lerp(b[0], tp[0], t), lerp(b[1], tp[1], t) + Math.sin(t * Math.PI) * 2, lerp(b[2], tp[2], t)]; }, function (t) { return lerp(4.2, 3.2, t); }, { m: LEG });
      P.eye(w.at(tp, [['x', -20], ['y', sd * 14]]), { r: 7.4, iris: 0.66, pupil: 'slit', pupilW: 0.22, m: { sclera: SCL, iris: IR, pupil: PU, glint: TO } });
    });
  }
  function legs(sd) { return [0, 1, 2].map(function (i) { var z = [22, -2, -26][i], yaw = [-34, 2, 36][i];
    return { tag: 'leg', at: [56, 2, z], rot: [['y', yaw], ['z', 'legLift', [-40, -46, -50][i]]], draw: function (w, p) { P.leg(w, { l1: [38, 42, 40][i], l2: [46, 50, 46][i], r: [6.2, 6.4, 6][i], lift: 0, knee: (p.knee || 0) + [108, 112, 116][i], spikes: 3, m: { seg: LEG, tip: TIP } }); } }; }); }
  /* an arm: shoulder -> merus -> elbow -> carpus -> wrist -> claw; drawn as the right side, the left side is mirrored */
  function arm(pre, size, at, mirror) {
    return { tag: 'claw', at: at, mirror: mirror, rot: [['y', -28], ['z', pre + 'Sh']], draw: function (w) { w.tube(function (t) { return [t * 34 * size, -Math.sin(t * Math.PI) * 3, 0]; }, function (t) { return lerp(8, 7, t) * size; }, { m: LEG }); },
      kids: [{ at: [34 * size, 0, 0], rot: [['z', pre + 'El']], draw: function (w) { w.ell([0, 0, 0], [8.5 * size, 8.5 * size, 7 * size], { m: LEG }); w.tube(function (t) { return [t * 24 * size, 0, 0]; }, function (t) { return lerp(7.5, 8.5, t) * size; }, { m: LEG });
          P.spines(w, { path: function (t) { return [lerp(4, 20, t) * size, -7 * size, 2]; }, count: 2, len: [3, 5], r: 2, dir: [0.3, -1, 0.3], m: LEG, seed: 3 }); },
        kids: [{ at: [24 * size, 0, 0], rot: [['z', pre + 'Wr'], ['x', pre + 'Tw']], draw: function (w, p) { P.claw(w, { size: size, open: p[pre + 'Open'] || 0, teeth: size > 0.8 ? 5 : 3, spines: size > 0.8 ? 4 : 2, m: { shell: PALM, tip: TIP, tooth: TO } }); } }] }] };
  }
  var recipe = {
    bounds: [-210, -250, 210, 90], pitch: -26, mats: MATS, light: LIGHT, edgeRim: { col: '#8CD8D4', w: 2, dir: [-1, -1], face: 0.2 },
    root: { at: [0, -40, 0], rot: [['z', 'lean']], draw: body,
      kids: legs(1).concat(legs(-1).map(function (n) { n.mirror = true; n.at = [-56, n.at[1], n.at[2]]; return n; }))
        .concat([arm('S', 0.6, [40, 10, 58], false), arm('B', 1, [-42, 10, 60], true)]) }
  };
  var poses = {
    idle: { lean: 0, knee: 0, legLift: 0, BSh: 40, BEl: 90, BWr: 40, BTw: 0, BOpen: 16, SSh: 40, SEl: 92, SWr: 40, STw: 0, SOpen: 12 },
    windup: { lean: 5, knee: -6, legLift: -4, BSh: -70, BEl: -20, BWr: -10, BTw: -40, BOpen: 40, SSh: 40, SEl: 92, SWr: 40, STw: 0, SOpen: 12 },
    slam: { lean: -8, knee: 14, legLift: 8, BSh: 66, BEl: 66, BWr: 20, BTw: 0, BOpen: 0, SSh: 34, SEl: 96, SWr: 44, STw: 0, SOpen: 0 }
  };
  var views = [{ name: 'yaw -35', yaw: -35 }, { name: 'yaw 0', yaw: 0 }, { name: 'yaw +35', yaw: 35 }];
  /* colourways (KIT.recolor): body hue centre 230 */
  var crabWays = {
    deep: null,
    blood: { body: { c: 230, dh: 128, spread: -0.6, sat: 1.25 }, glow: { c: 40, dh: -10, sat: 1 }, light: { c: 180, dh: 175, sat: 0.7 } },
    gold: { body: { c: 230, dh: -188, spread: -0.6, sat: 1.15 }, glow: { c: 40, dh: 130, sat: 1 }, light: { c: 180, dh: -130, sat: 0.8 } },
    ghost: { body: { c: 230, dh: -45, spread: 0.3, sat: 0.3, gamma: 0.72 }, glow: { c: 40, dh: 140, sat: 1 }, light: { c: 180, dh: 0, sat: 0.4 } }
  };
  /* the Maw's colourways: skin hue centre ~190 (violet darks, green-teal lights), lure / eye glow get their own hue */
  var mawWays = {
    deep: null,
    blood: { body: { c: 190, dh: 165, spread: -0.25, sat: 1.3 }, glow: { c: 175, dh: -165, sat: 1 }, light: { c: 175, dh: -165, sat: 0.9 } },
    gold: { body: { c: 190, dh: -150, spread: -0.25, sat: 1.1 }, glow: { c: 175, dh: -125, sat: 1 }, light: { c: 175, dh: -125, sat: 0.9 } },
    ghost: { body: { c: 190, dh: 40, spread: 0.3, sat: 0.25 }, glow: { c: 175, dh: 95, sat: 0.7 }, light: { c: 175, dh: 95, sat: 0.4 } }
  };
  window.RECIPES = { crab: { recipe: recipe, poses: poses, views: views, ways: crabWays, label: 'KIT TEST: REEF CRAB (not a game decision)' }, maw: { ways: mawWays } };
})();
