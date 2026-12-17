/* rig.js: materials, the biped and serpent rigs, hair, hand-made faces, and the bone-keyframe animations. Gear and foes live in data.js. */
(function () {
  'use strict';
  var R = window.R3D, k;
  // ------------------------------------------------------------ materials (4-tone ramps: deep, shadow, base, light)
  var M = {
    skin1: { ramp: ['#8f4350', '#d08068', '#f6b98e', '#ffdfb8'] }, skin2: { ramp: ['#6e3340', '#b06a4c', '#dc9a68', '#f6c38e'] },
    skin3: { ramp: ['#43202e', '#754334', '#a3663f', '#c98d58'] }, skin4: { ramp: ['#2a1524', '#4b2a2a', '#6f4230', '#96603f'] },
    fish: { ramp: ['#1d2f6b', '#2c6aa0', '#4fa6c9', '#9be0e4'] }, fishBelly: { ramp: ['#5a6f9c', '#a9bfd0', '#e4eef0', '#ffffff'] },
    serp: { ramp: ['#10304f', '#17616e', '#2aa58a', '#8fe6a0'] }, serpBelly: { ramp: ['#7a5a3a', '#c9a35e', '#f2dc8c', '#fff6c8'] }, serpFin: { ramp: ['#5a1436', '#a8243e', '#e8503c', '#ffa058'] },
    hairBlack: { ramp: ['#0c0a1c', '#1b1832', '#2d2a4a', '#55568a'] }, hairBrown: { ramp: ['#2a1220', '#582a22', '#8a4a28', '#c07a3c'] }, hairBlond: { ramp: ['#7a4420', '#c08a2c', '#f2c84a', '#fff09a'] },
    hairRed: { ramp: ['#4a0f22', '#8f1f26', '#d2402a', '#ff8246'] }, hairWhite: { ramp: ['#5a6288', '#a3aed0', '#e6ecf8', '#ffffff'] }, hairTeal: { ramp: ['#0f2f4a', '#146a74', '#22b09a', '#8af0c8'] },
    pantsBase: '#4a5578', white: { ramp: ['#56608c', '#a9b6d6', '#eef2fa', '#ffffff'] }, cream: { ramp: ['#7a5a52', '#c4a888', '#f0e2c0', '#fffbe6'] },
    navy: { ramp: ['#0e1230', '#1c2552', '#2c3d7e', '#4f6bb6'] }, marine: { ramp: ['#1a2a5e', '#2c56a0', '#4a8ad8', '#90c4f8'] }, red: { ramp: ['#4a0d28', '#8e1a2c', '#cf3030', '#ff6a48'] },
    crimson: { ramp: ['#2e0820', '#641026', '#a01c2c', '#d8443a'] }, brown: { ramp: ['#2a1522', '#55301f', '#84522c', '#b5803f'] }, leather: { ramp: ['#1f1220', '#3e2420', '#63402a', '#8c6438'] },
    black: { ramp: ['#08081a', '#15152a', '#25263e', '#474a6e'] }, steel: { ramp: ['#242a48', '#5a6688', '#a4b0c8', '#eef4ff'] }, iron: { ramp: ['#14162a', '#30364e', '#586078', '#9aa4b8'] },
    gold: { ramp: ['#6a2f10', '#b86a14', '#f2b824', '#fff08a'] }, wood: { ramp: ['#33181c', '#6a3a22', '#9c6030', '#c88c48'] }, green: { ramp: ['#0f2f2e', '#1b5a36', '#36943c', '#84cf52'] },
    teal: { ramp: ['#0d2a44', '#11585e', '#1c9080', '#5cd0a0'] }, purple: { ramp: ['#1f0c3c', '#44187a', '#7a30c0', '#b878f0'] }, orange: { ramp: ['#5a1a14', '#a83c14', '#ea7a1c', '#ffc04a'] },
    sand: { ramp: ['#5a3a30', '#a07850', '#d8b878', '#f8e4a8'] }, pink: { ramp: ['#5a1440', '#a82a5e', '#ee5a88', '#ffa4b8'] }, bone: { ramp: ['#5a4a52', '#a8987e', '#e8dcb8', '#fffbe8'] },
    scale: { ramp: ['#0c2a4a', '#14627a', '#28a8a0', '#90f0c8'] }, dread: { ramp: ['#0a0614', '#1c0f2c', '#3a1c4e', '#7a3a8a'] }, haki: { ramp: ['#05040c', '#12101e', '#262238', '#5a4a80'] },
    gemR: { ramp: ['#5a0828', '#c01838', '#ff4a5a', '#ffc0c0'] }, gemB: { ramp: ['#0c2070', '#1858d0', '#48a8ff', '#c8f0ff'] }, gemG: { ramp: ['#0a4030', '#14a050', '#58e878', '#d0ffd0'] },
    molten: { base: '#ffb02a', flat: true, glow: '#ff4a14' }, moltenCore: { base: '#fff6b0', flat: true, glow: '#ffb02a' }, volt: { base: '#fff68a', flat: true, glow: '#ffb81c' },
    frost: { base: '#d8fbff', flat: true, glow: '#4ab8ff' }, spirit: { base: '#b8fff0', flat: true, glow: '#2ad0c0' }, mythic: { base: '#ffd0e0', flat: true, glow: '#ff3d7f' },
    lampGlow: { base: '#fff2a0', flat: true, glow: '#ffa020' }, void_: { base: '#1a0a2e', flat: true, glow: '#b060ff' }, eyeGlow: { base: '#ffffff', flat: true, glow: '#ff2a3a' },
    parrotR: { ramp: ['#5a0a28', '#b01c2c', '#f04030', '#ff9a5a'] }, parrotB: { ramp: ['#102a70', '#1c58c8', '#40a0f8', '#a8e0ff'] }, parrotY: { ramp: ['#8a4a10', '#d89018', '#ffd83a', '#fff8a8'] }
  };
  for (k in M) R.mat(k, M[k]);

  // ------------------------------------------------------------ THE BIPED RIG. One table of sizes (art pixels) makes a hero, a chibi, a brawler or a boss.
  var BP = { headW: 17, headH: 15, headD: 15, neck: 1, chestW: 13, chestH: 11, chestD: 8, hipW: 11, hipH: 5, hipD: 7.5, arm: 7, fore: 7, armW: 4.4, hand: 5, thigh: 8, shin: 8, legW: 5.2, footL: 8, footH: 3.5, tail: 10, taper: .35 };
  var HERO = { headW: 19, headH: 16.5, headD: 16.5, neck: .5, chestW: 13, chestH: 10.5, chestD: 8.4, hipW: 11.5, hipH: 5, hipD: 8, arm: 6.6, fore: 6.6, armW: 4.8, hand: 5.8, thigh: 6.6, shin: 6.8, legW: 5.8, footL: 9, footH: 3.8, tail: 10, taper: .4 };
  R.RIGS.biped = {
    anims: 'biped', P: HERO, REF: BP,
    bones: function (P) {
      var B = [{ name: 'root', at: [0, 0, 0] }, { name: 'hips', parent: 'root', at: [0, P.footH + P.shin + P.thigh, 0], dir: 1 }, { name: 'chest', parent: 'hips', at: [0, P.hipH - 1, 0], dir: 1 }, { name: 'head', parent: 'chest', at: [0, P.chestH + P.neck - 1, 0], dir: 1 }];
      [['R', -1], ['L', 1]].forEach(function (s) {
        B.push({ name: 'arm' + s[0], parent: 'chest', at: [s[1] * (P.chestW / 2 + P.armW * .22), P.chestH - 2.5, 0], side: s[1] }, { name: 'fore' + s[0], parent: 'arm' + s[0], at: [0, -P.arm, 0], side: s[1] }, { name: 'hand' + s[0], parent: 'fore' + s[0], at: [0, -P.fore, 0], side: s[1] }, { name: 'grip' + s[0], parent: 'hand' + s[0], at: [0, -P.hand * .5, 0], rest: [0, -90, 0] });
        B.push({ name: 'leg' + s[0], parent: 'hips', at: [s[1] * P.hipW * .26, 1, 0], side: s[1] }, { name: 'shin' + s[0], parent: 'leg' + s[0], at: [0, -P.thigh, 0], side: s[1] }, { name: 'foot' + s[0], parent: 'shin' + s[0], at: [0, -P.shin, 0], side: s[1] });
        B.push({ name: 'tail' + s[0], parent: 'hips', at: [s[1] * P.hipW * .42, 1.5, -P.hipD * .2], sway: { len: P.tail, k: .2, d: .72 } });
      });
      B.push({ name: 'drag', parent: 'root', at: [-3, 1.4, -5], rest: [82, 0, 0], sway: { len: 9, k: .12, d: .8, wind: 0, max: 1.2 } });
      B.push({ name: 'tailB', parent: 'hips', at: [0, 1.5, -P.hipD * .45], rest: [16, 0, 0], sway: { len: P.tail, k: .18, d: .74 } }, { name: 'cape1', parent: 'chest', at: [0, P.chestH - 1.5, -P.chestD * .55], rest: [36, 0, 0], sway: { len: P.tail * 1.1, k: .2, d: .72, wind: .12 } }, { name: 'cape2', parent: 'cape1', at: [0, -P.tail * 1.1, 0], rest: [-14, 0, 0], sway: { len: P.tail * 1.1, k: .16, d: .76, wind: .16 } },
        { name: 'hair1', parent: 'head', at: [0, P.headH * .62, -P.headD * .5], rest: [25, 0, 0], sway: { len: P.headH * .6, k: .22, d: .7 } }, { name: 'plume', parent: 'head', at: [0, P.headH * 1.02, -1], rest: [128, 0, 0], sway: { len: P.headH * .62, k: .3, d: .68, wind: .14 } }, { name: 'sash', parent: 'hips', at: [P.hipW * .5, 2, 1], sway: { len: P.tail * .8, k: .2, d: .7, wind: .14 } });
      return B;
    },
    fit: function (P) {
      var a = P.armW / BP.armW, l = P.legW / BP.legW, h = P.hand / BP.hand, f = {
        head: [P.headW / BP.headW, P.headH / BP.headH, P.headD / BP.headD], chest: [P.chestW / BP.chestW, P.chestH / BP.chestH, P.chestD / BP.chestD], hips: [P.hipW / BP.hipW, P.hipH / BP.hipH, P.hipD / BP.hipD],
        armR: [a, P.arm / BP.arm, a], foreR: [a, P.fore / BP.fore, a], handR: [h, h, h], legR: [l, P.thigh / BP.thigh, l], shinR: [l, P.shin / BP.shin, l], footR: [l, P.footH / BP.footH, P.footL / BP.footL],
        tailR: [P.hipW / BP.hipW, P.tail / BP.tail, P.hipD / BP.hipD], cape1: [P.chestW / BP.chestW, P.tail / BP.tail, 1], hair1: [P.headW / BP.headW, P.headH / BP.headH, P.headD / BP.headD], sash: [1, P.tail / BP.tail, 1] };
      f.plume = f.hair1; f.cape2 = f.cape1; f.tailL = f.tailB = f.tailR; ['arm', 'fore', 'hand', 'leg', 'shin', 'foot'].forEach(function (n) { f[n + 'L'] = f[n + 'R']; }); return f;
    },
    body: function (P, rec) {
      var s = rec.skin || 'skin1', b = [
        { n: 'hips', b: 'hips', s: ['ell', P.hipW, P.hipH + 2.5, P.hipD, { e: P.box || .7 }], at: [0, P.hipH / 2 - .8, 0], m: 'pantsBase' },
        { n: 'chest', b: 'chest', s: ['ell', P.chestW, P.chestH + 2, P.chestD, { e: P.box || .66, tp: P.taper }], at: [0, P.chestH / 2 - .2, 0], m: s },
        { n: 'head', b: 'head', s: ['ell', P.headW, P.headH, P.headD, { e: P.box || .76, tp: .1, nu: 16, nv: 10 }], at: [0, P.headH / 2 - .5, .5], m: s, g: 'hd' },
        { n: 'nose', b: 'head', s: ['ell', P.headW * .1, P.headH * .12, 2], at: [0, P.headH * .34, P.headD / 2 + .4], m: s, g: 'hd' }];
      [['R', -1], ['L', 1]].forEach(function (d) {
        b.push({ n: 'ear' + d[0], b: 'head', s: ['ell', 2, P.headH * .24, P.headD * .18], at: [d[1] * P.headW * .5, P.headH * .4, -.5], m: s, g: 'hd' },
          { n: 'arm' + d[0], b: 'arm' + d[0], s: ['ell', P.armW, P.arm + 2.6, P.armW, { e: P.box || .82 }], at: [0, -P.arm / 2, 0], m: s },
          { n: 'fore' + d[0], b: 'fore' + d[0], s: ['ell', P.armW * .96, P.fore + 2.2, P.armW * .96, { e: P.box || .82, tp: -.2 }], at: [0, -P.fore / 2, 0], m: s },
          { n: 'hand' + d[0], b: 'hand' + d[0], s: ['ell', P.hand * .86, P.hand, P.hand * .9, { e: P.box || .68 }], at: [0, -P.hand * .42, 0], m: s },
          { n: 'thumb' + d[0], b: 'hand' + d[0], s: ['ell', P.hand * .4, P.hand * .5, P.hand * .44, { e: P.box || .8 }], at: [-d[1] * P.hand * .3, -P.hand * .34, P.hand * .44], m: s },
          { n: 'leg' + d[0], b: 'leg' + d[0], s: ['ell', P.legW, P.thigh + 2.6, P.legW * 1.05, { e: P.box || .8 }], at: [0, -P.thigh / 2, 0], m: 'pantsBase' },
          { n: 'shin' + d[0], b: 'shin' + d[0], s: ['ell', P.legW * .92, P.shin + 2.2, P.legW, { e: P.box || .8 }], at: [0, -P.shin / 2, 0], m: s },
          { n: 'foot' + d[0], b: 'foot' + d[0], s: ['ell', P.legW * 1.08, P.footH + 1.2, P.footL, { e: P.box || .7 }], at: [0, -P.footH / 2 + .2, P.footL * .2], m: s });
      });
      return b;
    }
  };

  // ------------------------------------------------------------ hair (on the head bone; "top" parts go away under a full hat)
  function cone(r, h) { return ['lathe', [[r, 0], [r * .7, h * .45], [0, h]], { nu: 6 }]; }
  var cap = { b: 'head', s: ['ell', 18.6, 11, 17, { nu: 14 }], at: [0, 10.4, -.7], g: 'hair' }, nape = { b: 'head', s: ['ell', 17.6, 9, 8], at: [0, 6.5, -4.6], g: 'hair' };
  R.HAIR = {
    none: [],
    spiky: [cap, nape, { b: 'head', s: cone(3, 7), at: [-3.5, 12.5, 6.3], rot: [118, 0, 14], g: 'hair' }, { b: 'head', s: cone(3.2, 7.5), at: [1.5, 13, 6.5], rot: [112, 0, -8], g: 'hair' }, { b: 'head', s: cone(2.6, 6), at: [6, 12, 5], rot: [112, 0, -30], g: 'hair' },
      { b: 'head', s: cone(3.4, 8), at: [-4, 14, -2], rot: [-18, 0, 28], g: 'hair', top: 1 }, { b: 'head', s: cone(3.6, 9), at: [2, 14.5, -1], rot: [-12, 0, -10], g: 'hair', top: 1 }, { b: 'head', s: cone(3.2, 8), at: [6, 13, -3], rot: [-30, 0, -40], g: 'hair', top: 1 }, { b: 'head', s: cone(3.4, 8), at: [-1, 12.5, -6.5], rot: [-62, 0, 6], g: 'hair', top: 1 }, { b: 'head', s: cone(3, 7), at: [-6.5, 11, -4], rot: [-50, 0, 46], g: 'hair', top: 1 }],
    pony: [cap, { b: 'head', s: cone(3, 6), at: [-4, 12.5, 6.4], rot: [120, 0, 20], g: 'hair' }, { b: 'head', s: cone(3.4, 7), at: [2.5, 13, 6.4], rot: [114, 0, -16], g: 'hair' }, { b: 'head', s: ['ell', 4.4, 4.4, 4.4], at: [0, 10.5, -8.6], g: 'hair', top: 0 }, { b: 'hair1', s: ['ell', 5, 11, 4.6, { tp: -.5 }], at: [0, -5, 0], g: 'tailh' }],
    long: [cap, { b: 'head', s: ['ell', 18.4, 17, 8, { e: .8 }], at: [0, 4, -5.6], g: 'hair' }, { b: 'head', s: cone(3.2, 7), at: [-3, 12.6, 6.4], rot: [116, 0, 24], g: 'hair' }, { b: 'head', s: cone(3.4, 8), at: [3.5, 12.8, 6.3], rot: [116, 0, -24], g: 'hair' }, { b: 'head', s: ['ell', 3, 10, 4], at: [-8.6, 4.5, 1.5], g: 'hair' }, { b: 'head', s: ['ell', 3, 10, 4], at: [8.6, 4.5, 1.5], g: 'hair' }],
    mohawk: [{ b: 'head', s: ['prism', [[-8, -1], [-7, 4], [-4, 6.5], [-2, 4.5], [0, 8], [2, 5], [4.5, 7.5], [6, 4], [8.5, 4.5], [8, -2]], 3.4], at: [0, 13.6, -.5], rot: [0, 90, 0], g: 'hair', top: 1 }, { b: 'head', s: ['ell', 5, 3, 16], at: [0, 14, -.4], g: 'hair', top: 1 }],
    bob: [cap, nape, { b: 'head', s: ['ell', 18.8, 7, 9, { e: .7 }], at: [0, 11.2, 4.2], g: 'hair' }, { b: 'head', s: ['ell', 3.2, 9, 9], at: [-8.4, 6, -.5], g: 'hair' }, { b: 'head', s: ['ell', 3.2, 9, 9], at: [8.4, 6, -.5], g: 'hair' }]
  };

  // ------------------------------------------------------------ HAND-MADE FACES. Drawn pixel by pixel, stamped on after the 3D pass, by view (front, three-quarter, side).
  function mir(rows) { return rows.map(function (r) { return r.split('').reverse().join(''); }); }
  var EYE = {       // 4 wide: the near eye. K ink, h glint, I iris, i light iris
    idle: ['KKKK', 'KhIK', 'KIIK', '.Ki.'], blink: ['....', '....', 'KKKK', '....'], angry: ['KK..', 'KKKK', 'KhIK', '.KI.'], cast: ['....', 'KKKK', 'KhIK', '.KK.'],
    hurt: ['KK..', '..KK', '..KK', 'KK..'], win: ['....', '.KK.', 'K..K', '....'], ko: ['K..K', '.KK.', '.KK.', 'K..K'], glow: ['GG..', 'GGGG', 'GWWG', '.GG.']
  }, EYE3 = {       // 3 wide: the far eye in three-quarter view, and the eye in side view
    idle: ['KKK', 'hIK', 'IIK', 'Ki.'], blink: ['...', '...', 'KKK', '...'], angry: ['K..', 'KKK', 'hIK', 'KI.'], cast: ['...', 'KKK', 'hIK', 'KK.'], hurt: ['K..', '.KK', '.KK', 'K..'], win: ['...', '.K.', 'K.K', '...'], ko: ['K.K', '.K.', '.K.', 'K.K'], glow: ['G..', 'GGG', 'WWG', 'GG.']
  }, BROW = { idle: ['BBBB'], blink: ['BBBB'], angry: [], cast: ['BBBB'], hurt: ['.BBB'], win: ['BBB.'], ko: [], glow: [] },
    MOUTH = { idle: ['M...', '.MMM'], blink: ['M...', '.MMM'], angry: ['MMMM', 'MTTM', '.MM.'], cast: ['MMM'], hurt: ['.MM.', 'MrrM', '.MM.'], win: ['MTTTM', '.MMM.'], ko: ['MMMM', '..rr', '..rr'], glow: ['MTMTMTM', '.MMMMM.'] };
  function heroFace(opt) {
    opt = opt || {}; return {
      make: function (fig, view, ex, flip) {
        var P = fig.P, skin = R.MATS[R.matId(fig.rec.skin || 'skin1')].ramp, hc = R.MATS[R.matId(fig.rec.hairCol || 'hairBlack')].ramp, eye = fig.rec.eye || '#2a6ad8', st = [], e = EYE[ex] ? ex : 'idle', mo = e; if (fig.rec.glow && (e === 'idle' || e === 'angry' || e === 'cast' || e === 'blink')) e = 'glow'; if (opt.eye && opt.eye[e]) e = opt.eye[e]; if (opt.mouth && opt.mouth[mo]) mo = opt.mouth[mo];
        var MOUTH_ = {}; for (var kk in MOUTH) MOUTH_[kk] = MOUTH[kk];
        function h2(c) { return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
        var ir = R.ramp(eye), pal = { K: '#1b1030', h: '#ffffff', W: '#ffffff', I: eye, i: h2(ir[3]), B: h2(hc[0]), M: '#5a1428', T: '#ffffff', r: '#e85a6a', s: h2(skin[1]), b: h2(skin[1]), G: fig.rec.glow || '#ff2a3a' };
        var sx = P.headW / 17, eyeY = -2, mY = Math.round(3 * P.headH / 15), g;
        if (view === 'F') { g = Math.round(2.5 * sx); st.push({ rows: mir(EYE[e]), x: -g - 4, y: eyeY }, { rows: EYE[e], x: g + 1, y: eyeY }, { rows: mir(BROW[e]), x: -g - 4, y: eyeY - 2 }, { rows: BROW[e], x: g + 1, y: eyeY - 2 }, { rows: MOUTH_[mo], x: -Math.floor(MOUTH_[mo][0].length / 2), y: mY }); }
        else if (view === 'Q') { g = Math.round(1.2 * sx); st.push({ rows: mir(EYE[e]), x: -g - 6, y: eyeY }, { rows: mir(EYE3[e]), x: g, y: eyeY }, { rows: mir(BROW[e]), x: -g - 6, y: eyeY - 2 }, { rows: mir(BROW[e]).map(function (r) { return r.slice(0, 3); }), x: g, y: eyeY - 2 }, { rows: MOUTH_[mo].map(function (r) { return r.slice(0, 4); }), x: -3, y: mY }); }
        else { g = Math.round(5 * sx); st.push({ rows: mir(EYE3[e]), x: -g - 1, y: eyeY }, { rows: mir(BROW[e]).map(function (r) { return r.slice(0, 3); }), x: -g - 1, y: eyeY - 2 }, { rows: MOUTH_[mo].map(function (r) { return r.slice(-3); }), x: -3, y: mY }); }
        st = st.filter(function (s) { return s.rows.length && s.rows[0].length; });
        return { anchor: [0, P.headH * .43, P.headD / 2 + .5], pal: pal, stamps: st };
      }
    };
  }
  R.FACES.hero = heroFace();
  R.FACES.mean = heroFace({ eye: { idle: 'cast', blink: 'cast' }, mouth: { idle: 'cast', blink: 'cast' } });
  R.FACES.shark = heroFace({ eye: { idle: 'cast', blink: 'cast' }, mouth: { idle: 'glow', blink: 'glow', cast: 'glow' } });
  // the small face for chibis (head about 11 to 13 pixels): two-pixel eyes, one-line mouth
  var SE = { idle: ['KK', 'KK', 'hK'.replace('h', 'K')], blink: ['..', 'KK', '..'], angry: ['K.', 'KK', 'KK'], cast: ['..', 'KK', 'KK'], hurt: ['K.', '.K', 'K.'], win: ['.K', 'K.', '..'].map(function (r) { return r; }), ko: ['K.', '.K', 'K.'], glow: ['GG', 'GG', '..'] },
    SM = { idle: ['MM'], blink: ['MM'], angry: ['MMM', 'MrM'], cast: ['M'], hurt: ['MM', 'MM'], win: ['MTM', '.M.'], ko: ['MMM'], glow: ['MTM'] };
  R.FACES.small = {
    make: function (fig, view, ex, flip) {
      var P = fig.P, skin = R.MATS[R.matId(fig.rec.skin || 'skin1')].ramp, st = [], e = SE[ex] ? ex : 'idle', pal = { K: '#1b1030', M: '#5a1428', T: '#ffffff', r: '#e85a6a', G: fig.rec.glow || '#ff2a3a' };
      if (view === 'F') st.push({ rows: mir(SE[e]), x: -4, y: -1 }, { rows: SE[e], x: 2, y: -1 }, { rows: SM[e], x: -1, y: 3 });
      else if (view === 'Q') st.push({ rows: mir(SE[e]), x: -5, y: -1 }, { rows: mir(SE[e]), x: 0, y: -1 }, { rows: SM[e], x: -2, y: 3 });
      else st.push({ rows: mir(SE[e]), x: -4, y: -1 }, { rows: SM[e].map(function (r) { return r.slice(0, 2); }), x: -2, y: 3 });
      return { anchor: [0, P.headH * .42, P.headD / 2 + .5], pal: pal, stamps: st };
    }
  };

  // ------------------------------------------------------------ BIPED ANIMATIONS: bone keyframes at 10 frames a second. A pose lists only what differs from "stance".
  // Angles: [forward, outward, turn] in degrees. root = [x,y,z] shift, rootR = [pitch, roll, turn].
  var POSES = {
    stance: { root: [0, -1.4, 0], rootR: [0, 0, -12], chest: [8, 0, -8], head: [-5, 0, 4], legL: [27, 5, 0], shinL: [-26, 0, 0], footL: [0, 0, 0], legR: [-17, 7, 0], shinR: [-20, 0, 0], footR: [32, 0, 0], armR: [-34, 14, 0], foreR: [62, 0, 0], handR: [-6, 0, 0], armL: [30, 9, 0], foreL: [76, 0, 0], handL: [0, 0, 0] },
    breathe: { root: [0, -2.2, 0], chest: [11, 0, -8], head: [-7, 0, 4], armR: [-31, 16, 0], foreR: [58, 0, 0], armL: [33, 11, 0], foreL: [72, 0, 0] },
    windup: { root: [0, -2.4, -3], rootR: [-7, 0, 6], chest: [-8, 0, 12], head: [0, 0, -22], armR: [-72, 16, 0], foreR: [22, 0, 0], handR: [196, 0, 0], armL: [64, 12, 0], foreL: [38, 0, 0], legL: [34, 5, 0], shinL: [-36, 0, 0], legR: [-10, 7, 0], shinR: [-30, 0, 0], face: 'angry' },
    windup2: { of: 'windup', root: [0, -2.9, -3.6], chest: [-11, 0, 16], armR: [-82, 16, 0], foreR: [26, 0, 0], handR: [214, 0, 0] },
    strike: { root: [0, -3.4, 4.5], rootR: [8, 0, 18], chest: [15, 0, 20], head: [-8, 0, -40], armR: [52, 4, 0], foreR: [8, 0, 0], handR: [-25, 0, 0], armL: [-42, 16, 0], foreL: [34, 0, 0], legL: [44, 4, 0], shinL: [-50, 0, 0], legR: [-30, 6, 0], shinR: [-8, 0, 0], footR: [36, 0, 0], face: 'angry' },
    follow: { of: 'strike', root: [0, -4, 5.4], chest: [19, 0, 33], armR: [22, -4, 0], foreR: [5, 0, 0], handR: [-36, 0, 0] },
    gather: { root: [0, -4, -1.5], chest: [18, 0, -22], head: [4, 0, 22], armL: [34, 4, 0], foreL: [118, 0, 0], armR: [-44, 22, 0], foreR: [62, 0, 0], legL: [34, 6, 0], shinL: [-40, 0, 0], legR: [-14, 9, 0], shinR: [-34, 0, 0], face: 'cast' },
    gather2: { of: 'gather', root: [0, -4.7, -2], chest: [21, 0, -25] },
    thrust: { root: [0, -2.4, 4], rootR: [7, 0, 2], chest: [12, 0, 24], head: [-6, 0, -22], armL: [94, -2, 0], foreL: [3, 0, 0], handL: [-70, 0, 0], armR: [-46, 20, 0], foreR: [44, 0, 0], legL: [44, 5, 0], shinL: [-44, 0, 0], legR: [-30, 7, 0], shinR: [-8, 0, 0], footR: [34, 0, 0], face: 'angry' },
    thrust2: { of: 'thrust', root: [0, -2.2, 3.2], armL: [91, -2, 0] },
    hit: { root: [0, -1, -5], rootR: [-17, 0, -14], chest: [-22, 0, -12], head: [-24, 6, 8], armR: [-56, 38, 0], foreR: [42, 0, 0], armL: [-44, 44, 0], foreL: [52, 0, 0], legL: [36, 5, 0], shinL: [-22, 0, 0], face: 'hurt' },
    hit2: { of: 'hit', root: [0, -1.6, -6.5], rootR: [-21, 0, -14], chest: [-25, 0, -12] },
    crouch: { root: [0, -5, 0], rootR: [8, 0, -46], chest: [16, 0, 0], head: [-10, 0, 0], legL: [58, 10, 0], shinL: [-84, 0, 0], legR: [40, 10, 0], shinR: [-84, 0, 0], footR: [10, 0, 0], armR: [-30, 14, 0], foreR: [60, 0, 0], armL: [-30, 14, 0], foreL: [60, 0, 0], face: 'win' },
    jump: { root: [0, 7, 0], rootR: [-4, 0, -46], chest: [-8, 0, 0], head: [-14, 0, 0], legL: [48, 8, 0], shinL: [-88, 0, 0], legR: [-6, 10, 0], shinR: [-70, 0, 0], footR: [-20, 0, 0], footL: [-20, 0, 0], armR: [20, 122, 0], foreR: [16, 0, 0], armL: [20, 126, 0], foreL: [24, 0, 0], face: 'win' },
    apex: { of: 'jump', root: [0, 10, 0], legL: [40, 8, 0], shinL: [-70, 0, 0] },
    land: { of: 'crouch', root: [0, -4, 0], armR: [20, 100, 0], foreR: [14, 0, 0], armL: [20, 30, 0], foreL: [100, 0, 0], sq: [1.08, .92, 1] },
    cheer: { root: [0, -.6, 0], rootR: [-3, 0, -46], chest: [-6, 0, 0], head: [-12, 0, 0], legL: [8, 9, 0], shinL: [-6, 0, 0], legR: [-4, 9, 0], shinR: [-4, 0, 0], footR: [6, 0, 0], armR: [16, 132, 0], foreR: [10, 0, 0], handR: [0, 0, 0], armL: [14, 24, 0], foreL: [112, 0, 0], face: 'win' },
    stagger: { root: [0, -3, -5], rootR: [-30, 0, -20], chest: [-16, 0, -10], head: [-28, 0, 10], armR: [-30, 50, 0], foreR: [30, 0, 0], armL: [-20, 54, 0], foreL: [36, 0, 0], legL: [50, 6, 0], shinL: [-62, 0, 0], legR: [10, 8, 0], shinR: [-58, 0, 0], face: 'hurt' },
    fall: { root: [0, 6, -8], rootR: [-66, 0, -20], chest: [-6, 0, 0], head: [-16, 0, 0], armR: [-60, 60, 0], foreR: [24, 0, 0], armL: [-50, 66, 0], foreL: [30, 0, 0], legL: [58, 8, 0], shinL: [-40, 0, 0], legR: [30, 10, 0], shinR: [-50, 0, 0], face: 'ko' },
    down: { root: [0, 4.6, -6], rootR: [-90, 0, -20], chest: [0, 0, 0], head: [8, 0, 24], armR: [-14, 66, 0], foreR: [16, 0, 0], armL: [-8, 78, 0], foreL: [24, 0, 0], legL: [14, 12, 0], shinL: [-12, 0, 0], legR: [4, 14, 0], shinR: [-4, 0, 0], footR: [-20, 0, 0], footL: [-20, 0, 0], face: 'ko' },
    bounce: { of: 'down', root: [0, 7.5, -8], rootR: [-84, 0, -20], legL: [34, 12, 0], shinL: [-22, 0, 0], armR: [-34, 60, 0] },
    // stance families (the fighting style picks one): the idle pose and the basic attack change, everything else is shared
    bStance: { root: [0, -1.6, 0], rootR: [0, 0, -14], chest: [10, 0, -10], head: [-6, 0, 8], legL: [24, 6, 0], shinL: [-26, 0, 0], legR: [-16, 8, 0], shinR: [-22, 0, 0], footR: [32, 0, 0], armR: [22, 16, 0], foreR: [122, 0, 0], handR: [0, 0, 0], armL: [50, 8, 0], foreL: [104, 0, 0], handL: [0, 0, 0] },
    bBreathe: { of: 'bStance', root: [0, -.2, 0], chest: [8, 0, -10], armR: [26, 16, 0], foreR: [118, 0, 0], armL: [54, 8, 0], legL: [20, 6, 0], shinL: [-18, 0, 0], legR: [-12, 8, 0], shinR: [-14, 0, 0] },
    pBack: { of: 'bStance', root: [0, -2.6, -2.4], rootR: [-4, 0, -34], chest: [4, 0, -24], head: [-4, 0, 44], armR: [-46, 22, 0], foreR: [128, 0, 0], armL: [64, 6, 0], foreL: [70, 0, 0], face: 'angry' },
    pHit: { of: 'bStance', root: [0, -3, 5], rootR: [10, 0, 16], chest: [14, 0, 30], head: [-8, 0, -40], armR: [86, -6, 0], foreR: [4, 0, 0], armL: [-30, 16, 0], foreL: [120, 0, 0], legL: [42, 5, 0], shinL: [-48, 0, 0], legR: [-30, 7, 0], shinR: [-8, 0, 0], footR: [36, 0, 0], face: 'angry' },
    pHit2: { of: 'pHit', root: [0, -3.2, 5.8], armR: [84, -6, 0], chest: [16, 0, 34] },
    hStance: { root: [0, -4.2, 0], rootR: [4, 0, -16], chest: [12, 0, -6], head: [-10, 0, 8], legL: [34, 16, 0], shinL: [-46, 0, 0], legR: [-4, 20, 0], shinR: [-44, 0, 0], footR: [40, 0, 0], footL: [10, 0, 0], armR: [-20, 20, 0], foreR: [128, 0, 0], handR: [-34, 0, 0], armL: [20, 22, 0], foreL: [60, 0, 0], handL: [0, 0, 0] },
    hBreathe: { of: 'hStance', root: [0, -5, 0], chest: [15, 0, -6], foreR: [124, 0, 0] },
    aim: { root: [0, -1.6, -1], rootR: [0, 0, -30], chest: [4, 0, -14], head: [-4, 0, 40], armR: [88, -4, 0], foreR: [4, 0, 0], handR: [-86, 0, 0], armL: [30, 10, 0], foreL: [80, 0, 0], face: 'cast' },
    recoil: { of: 'aim', root: [0, -1.2, -3.4], rootR: [-7, 0, -30], chest: [-6, 0, -14], armR: [112, -4, 0], foreR: [26, 0, 0], face: 'angry' },
    smashUp: { root: [0, -1, -2], rootR: [-12, 0, -8], chest: [-14, 0, 0], head: [4, 0, 6], armR: [160, 36, 0], foreR: [24, 0, 0], handR: [-30, 0, 0], armL: [150, 40, 0], foreL: [36, 0, 0], legL: [20, 8, 0], shinL: [-22, 0, 0], legR: [-8, 9, 0], shinR: [-20, 0, 0], face: 'angry' },
    smashDown: { root: [0, -6, 5], rootR: [24, 0, 6], chest: [30, 0, 8], head: [-22, 0, -4], armR: [44, 0, 0], foreR: [6, 0, 0], handR: [-30, 0, 0], armL: [50, 2, 0], foreL: [20, 0, 0], legL: [56, 8, 0], shinL: [-68, 0, 0], legR: [-30, 9, 0], shinR: [-30, 0, 0], footR: [44, 0, 0], face: 'angry' }
  };
  var BURST = { W: '#ffffff', a: '#bff6ff', b: '#4ab8ff' };
  R.ANIMS.biped = {
    poses: POSES,
    anims: {
      idle: { n: 6, fps: 8, loop: true, keys: [{ f: 0, p: 'stance' }, { f: 3, p: 'breathe' }, { f: 6, p: 'stance' }], meta: { 4: { face: 'blink' } } },
      attack: { n: 8, fps: 10, keys: [{ f: 0, p: 'stance' }, { f: 1, p: 'windup', e: 'out' }, { f: 2, p: 'windup2', e: 'lin' }, { f: 3, p: 'strike', e: 'lin' }, { f: 4, p: 'follow', e: 'out' }, { f: 5, p: 'follow' }, { f: 7, p: 'stance', e: 'io' }], meta: { 3: { smear: { span: 1 } }, 4: { smear: { span: 1.25, from: .7 } } } },
      cast: { n: 8, fps: 10, keys: [{ f: 0, p: 'stance' }, { f: 1, p: 'gather', e: 'out' }, { f: 3, p: 'gather2', e: 'lin' }, { f: 4, p: 'thrust', e: 'lin' }, { f: 6, p: 'thrust2', e: 'out' }, { f: 7, p: 'stance' }], meta: { 2: { flare: 1 }, 3: { flare: 1 }, 4: { flare: 1, fx: [{ bone: 'handL', at: [0, -6, 0], bmp: 'burst1', pal: BURST }] }, 5: { fx: [{ bone: 'handL', at: [0, -8, 0], bmp: 'burst2', pal: BURST }] }, 6: { fx: [{ bone: 'handL', at: [0, -10, 0], bmp: 'burst3', pal: BURST }] } } },
      hit: { n: 4, fps: 10, keys: [{ f: 0, p: 'hit' }, { f: 1, p: 'hit2', e: 'out' }, { f: 3, p: 'stance' }], meta: { 0: { flash: 1 } } },
      victory: { n: 8, fps: 10, loop: true, keys: [{ f: 0, p: 'crouch' }, { f: 1, p: 'jump', e: 'out' }, { f: 2, p: 'apex', e: 'out' }, { f: 3, p: 'jump', e: 'in' }, { f: 4, p: 'land', e: 'lin' }, { f: 5, p: 'cheer', e: 'out' }, { f: 7, p: 'cheer' }, { f: 8, p: 'crouch', e: 'in' }] },
      defeated: { n: 6, fps: 10, keys: [{ f: 0, p: 'hit' }, { f: 1, p: 'stagger', e: 'out' }, { f: 2, p: 'fall', e: 'lin' }, { f: 3, p: 'down', e: 'in' }, { f: 4, p: 'bounce', e: 'out' }, { f: 5, p: 'down', e: 'in' }], meta: { 0: { flash: 1 } } },
      shoot: { n: 8, fps: 10, keys: [{ f: 0, p: 'stance' }, { f: 2, p: 'aim', e: 'out' }, { f: 3, p: 'aim' }, { f: 4, p: 'recoil', e: 'lin' }, { f: 5, p: 'aim', e: 'out' }, { f: 7, p: 'stance' }], meta: { 4: { fx: [{ bone: 'gripR', at: [17, 1.5, 0], bmp: 'muzzle1', pal: { W: '#ffffff', a: '#fff08a', b: '#ff9a2a' } }] }, 5: { fx: [{ bone: 'gripR', at: [18, 3, 0], bmp: 'burst3', pal: { W: '#e6ecf8', a: '#a3aed0', b: '#5a6288' } }] } } },
      punch: { n: 8, fps: 10, keys: [{ f: 0, p: 'stance' }, { f: 1, p: 'pBack', e: 'out' }, { f: 2, p: 'pBack' }, { f: 3, p: 'pHit', e: 'lin' }, { f: 5, p: 'pHit2', e: 'out' }, { f: 7, p: 'stance' }], meta: { 3: { smear: { span: 1, bone: 'handR', tip: [-2, 3], from: 0 }, fx: [{ bone: 'handR', at: [0, -7, 0], bmp: 'impact', pal: { W: '#ffffff', a: '#fff08a', b: '#ff9a2a' } }] } } },
      smash: { n: 8, fps: 10, keys: [{ f: 0, p: 'stance' }, { f: 2, p: 'smashUp', e: 'out' }, { f: 3, p: 'smashUp' }, { f: 4, p: 'smashDown', e: 'lin' }, { f: 5, p: 'smashDown' }, { f: 7, p: 'stance' }], meta: { 4: { smear: { span: 1 } }, 5: { fx: [{ bone: 'gripR', at: [14, -2, 0], bmp: 'impact', pal: { W: '#ffffff', a: '#fff08a', b: '#ff9a2a' } }] } } }
    }
  };
  R.STAMPS.pal = { K: '#1b1030', W: '#ffffff', G: '#f2b824', g: '#b86a14', R: '#cf3030', r: '#8e1a2c', B: '#4a8ad8', b: '#2c56a0', S: '#a4b0c8', s: '#5a6688', Y: '#fff08a', O: '#ea7a1c', P: '#ee5a88', T: '#ffffff', M: '#5a1428', e: '#e8dcb8', d: '#a8987e', N: '#1c2552', C: '#48e0d0' };
  R.STAMPS.burst1 = ['...W...', '..WaW..', '.WaaaW.', 'WaaWaaW', '.WaaaW.', '..WaW..', '...W...'];
  R.STAMPS.burst2 = ['..b.W.b..', '.b.....b.', 'b..WaW..b', '..Wa.aW..', 'W.a...a.W', '..Wa.aW..', 'b..WaW..b', '.b.....b.', '..b.W.b..'];
  R.STAMPS.burst3 = ['a...b...a', '.........', '..b...b..', '.........', 'b.......b', '.........', '..b...b..', '.........', 'a...b...a'];
  R.STAMPS.muzzle1 = ['....b....', '.b..a..b.', '..a.W.a..', '...WWW...', 'baWWWWWab', '...WWW...', '..a.W.a..', '.b..a..b.', '....b....'];
  R.STAMPS.impact = ['W.....b.....W', '.a....a....a.', '..a...W...a..', '...W.WWW.W...', 'b..WWWWWWW..b', '.aWWWWWWWWWa.', 'b..WWWWWWW..b', '...W.WWW.W...', '..a...W...a..'];
})();
