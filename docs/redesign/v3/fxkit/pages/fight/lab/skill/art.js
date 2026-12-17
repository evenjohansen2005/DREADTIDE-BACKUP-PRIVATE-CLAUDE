/* art.js: stand-in pixel art for the "fight as a game of hands" lab (helper: skill). Everything is hand-placed pixel maps on ONE art grid
   (1 art pixel = 4 screen pixels). Figures are paper dolls: legs, torso, head, hat, arm, weapon are separate layers (the Roblox answer: one
   ImageLabel per layer, swapped per pose). No people.js existed on 2026-12-14, so these are stand-ins. */
(function () {
  'use strict';
  var A = window.ART = {};
  var PAL = A.PAL = {
    k: '#1b1326', x: '#0d0a14', s: '#e8a76f', S: '#b9744a', h: '#2b2238', w: '#f4ead8', W: '#bfb49f', r: '#b3312e', R: '#7d1f2a',
    b: '#2f4a8a', B: '#1f3160', c: '#8fc0e0', C: '#5a8fc0', y: '#e8b84a', Y: '#a8752a', g: '#c4ccd8', G: '#8791a3', d: '#4a5266',
    o: '#f08a34', O: '#b34f1e', n: '#7a4a2a', N: '#4f2e1c', t: '#3a9f8f', T: '#1d5f5c', e: '#ffffff', m: '#7a2a2a', f: '#ffd86b', F: '#ff7a2e',
    v: '#6fe0d0', V: '#2f9fb0', z: '#3b3350'
  };
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  A.cv = cv;
  /* rows of characters -> sprite {c, cf (mirrored), w, h, a: anchors} */
  function spr(rows, anchors, swap) {
    var h = rows.length, w = 0, i, j; for (i = 0; i < h; i++) w = Math.max(w, rows[i].length);
    var c = cv(w, h), x = c.getContext('2d');
    for (i = 0; i < h; i++) for (j = 0; j < rows[i].length; j++) { var ch = rows[i][j]; if (ch === '.' || ch === ' ') continue; if (swap && swap[ch]) ch = swap[ch]; x.fillStyle = PAL[ch] || ch; x.fillRect(j, i, 1, 1); }
    return fin(c, anchors || {});
  }
  function fin(c, a) { var f = cv(c.width, c.height), x = f.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return { c: c, cf: f, w: c.width, h: c.height, a: a }; }
  function flipY(s) { var c = cv(s.w, s.h), x = c.getContext('2d'), a = {}, k; x.translate(0, s.h); x.scale(1, -1); x.drawImage(s.c, 0, 0); for (k in s.a) a[k] = [s.a[k][0], s.h - 1 - s.a[k][1]]; return fin(c, a); }
  function flipX(s) { var c = cv(s.w, s.h), x = c.getContext('2d'), a = {}, k; x.translate(s.w, 0); x.scale(-1, 1); x.drawImage(s.c, 0, 0); for (k in s.a) a[k] = [s.w - 1 - s.a[k][0], s.a[k][1]]; return fin(c, a); }
  function rot(s) { /* 90 degrees clockwise */ var c = cv(s.h, s.w), x = c.getContext('2d'), a = {}, k; x.translate(s.h, 0); x.rotate(Math.PI / 2); x.drawImage(s.c, 0, 0); for (k in s.a) a[k] = [s.h - 1 - s.a[k][1], s.a[k][0]]; return fin(c, a); }
  A.spr = spr;
  /* draw sprite so that its anchor `an` sits on (x,y); face -1 mirrors. Returns world position of anchor `to`. */
  function put(ctx, s, an, x, y, face, to) {
    var p = s.a[an] || [0, 0];
    if (face === 1) ctx.drawImage(s.c, x - p[0], y - p[1]); else ctx.drawImage(s.cf, x - (s.w - 1 - p[0]), y - p[1]);
    if (to) { var q = s.a[to]; return [x + face * (q[0] - p[0]), y + (q[1] - p[1])]; }
  }
  A.put = put;
  function eight(up, diag) { /* up: pointing up; diag: pointing up-right. -> 8 directions */
    var R = rot(up);
    return { U: up, D: flipY(up), R: R, L: flipX(R), UR: diag, UL: flipX(diag), DR: flipY(diag), DL: flipX(flipY(diag)) };
  }

  /* ---------- humanoid parts (drawn facing right) ---------- */
  var HEAD = ['....kkkkkk...', '...khhhhhhk..', '..khhhhhhhhk.', '..khhhsssssk.', '..khhsssssskk', '..khssseksssk', '..khsssssssk.', '...kSsssmmk..', '...kSSssssk..', '....kkSSkk...'];
  var HAT = ['......kkkkkk......', '....kkzzzzzzkk....', '...kzzzzffzzzzk...', '..kzzzzzffzzzzzk..', 'kkzzzzzzzzzzzzzzkk', 'kyyyyyyyyyyyyyyyyk', '.kkkkkkkkkkkkkkkk.'];
  var BANDANA = ['....kkkkkkk....', '...kttttttttk..', '..ktttTttttttk.', 'kkkTtttttttttk.', 'kttkkkkkkkkkkk.', '.kk............'];
  var TORSO = ['..kkkkkkkk..', '.krrrwwrrrk.', 'krrrrwwrrrrk', 'krrrrwwrrrrk', 'kRrrrwwrrrrk', 'kRrrrwwrrrrk', 'kRrrrwwrrrrk', 'kkyyyyfyyykk', '.kRrrrrrrrk.', '.kRrrrrrrrk.', '.kRRrrrrrrk.', '.kRRRrrrrrk.', '..kkkkkkkk..'];
  var LEGS = ['..kkkk.kkkk.', '..kbbk.kbbk.', '..kbbk.kbbk.', '..kbbk.kbbk.', '..kBbk.kBbk.', '..kBbk.kBbk.', '..knnk.knnk.', '..knnkkknnkk', '..knnnnknnnk', '..kkkkkkkkkk'];
  var LUNGE = ['..kkkk.....kkkk..', '.kbbbbk...kbbbk..', 'kbbbkk....kbbbk..', 'kbbk.......kbbbk.', 'kBbk........kBbk.', '.kBbk.......kBbk.', '.knnk.......knnk.', '.knnkk......knnkk', '.knnnk......knnnk', '.kkkkk......kkkkk'];
  var ARM_D = ['.kkk.', 'krrrk', 'krrrk', 'krrrk', 'kRrrk', 'kRrrk', 'kwwwk', 'ksssk', 'ksssk', '.kkk.'];
  var ARM_F = ['.kkkkkkkkk.', 'krrrrrrwssk', 'krrrrrrwssk', 'kRRRRRRwssk', '.kkkkkkkkk.'];
  var ARM_UB = ['.kkk.....', 'kssk.....', 'kswwk....', '.kwrrk...', '..krrrk..', '...krrrk.', '....krrrk', '.....krRk', '......kk.'];
  var CUT_U = ['..k...', '.kek..', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kegk.', '.kGGk.', 'kyyyyk', 'kyffyk', '.knnk.', '.knnk.', '.kkkk.'];
  var CUT_UR = ['............kk.', '...........kek.', '..........kegk.', '.........kegk..', '........kegk...', '.......kegk....', '......kegk.....', '.....kegk......', '..k.kegk.......', '.kykegk........', '..kyyk.........', '.knkyk.........', 'knk.k..........', 'kk.............'];
  /* a second weapon, to show that gear is SEEN: a flame blade */
  var FLM_U = ['..f...', '.fFf..', '.kFfk.', 'kfFfk.', '.kFffk', '.kFfk.', 'kfFfk.', '.kFffk', '.kFfk.', 'kfFfk.', '.kFffk', '.kFfk.', '.kFfk.', '.kOOk.', 'kxxxxk', 'kxFFxk', '.kxxk.', '.kxxk.', '.kkkk.'];
  var FLM_UR = ['...........ff..', '..........fFfk.', '.........fFfk..', '........kFffk..', '.......fFfk....', '......kFfk.f...', '.....fFffk.....', '....kFfk.......', '..k.kFfk.......', '.kxkFfk........', '..kxxk.........', '.kxkxk.........', 'kxk.k..........', 'kk.............'];
  var BATON_U = ['.kk.', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kddk', 'kyyk', 'knnk', 'knnk', '.kk.'];
  var BATON_UR = ['.........kk.', '........kddk', '.......kddk.', '......kddk..', '.....kddk...', '....kddk....', '...kddk.....', '..kyyk......', '.knyk.......', 'knnk........', '.kk.........'];
  var MACE_U = ['..k.k.k..', '.kdkdkdk.', 'kdGGgGGdk', '.kGgggGk.', 'kdGgggGdk', '.kGGgGGk.', 'kdkGGGkdk', '.k.kGk.k.', '...knk...', '...knk...', '...knk...', '...knk...', '...knk...', '...knk...', '...knk...', '...knk...', '...kyk...', '...knk...', '...kkk...'];
  var MACE_UR = ['.........k.k...', '........kdkdk..', '.......kGGgGdk.', '......kdGgggGk.', '.......kGggGdk.', '......kkGGGGk..', '.....knkkdkk...', '....knk..k.....', '...knk.........', '..knk..........', '.knk...........', 'kyk............', 'kk.............'];
  /* marine cap head, bald beard head */
  var HEAD_G = ['....kkkkkk...', '...kwwwwwwk..', '..kwwwbbwwwk.', '..kWWWbbWWWkk', '..kkkkkkkkkbk', '..khssseksskk', '..khsssssssk.', '...kSsssmmk..', '...kSSssssk..', '....kkSSkk...'];
  var HEAD_M = ['....kkkkkk...', '...kssssssk..', '..kssssssssk.', '..ksssssssskk', '..kskkskksssk', '..kSssexsssk.', '..knnssssnnk.', '..knnnmmnnnk.', '...knnnnnnk..', '....kknnkk...', '......kk.....'];
  var TORSO_M = ['...kkkkkkkkkk...', '.kkssssnnsssskk.', 'kssssssnnsssssk.', 'ksssssnnnnssssk.', 'kSsssssnnsssssk.', 'kSssssssssssssk.', 'kSssssssssssssk.', '.kSsssssssssSk..', '.kkddddyyddddkk.', '..kGGGGGGGGGGk..', '..kdGGGGGGGGdk..', '..kddGGGGGGddk..', '...kkkkkkkkkk...'];

  function human(o) {
    var sw = o.swap, as = o.armSwap || sw;
    var aD = spr(ARM_D, { sh: [2, 1], hd: [2, 8] }, as), aF = spr(ARM_F, { sh: [1, 2], hd: [9, 2] }, as), aUB = spr(ARM_UB, { sh: [7, 7], hd: [1, 1] }, as);
    var torso = spr(o.torso || TORSO, null, sw); torso.a = { ft: [Math.floor(torso.w / 2), torso.h - 1], nk: [Math.floor(torso.w / 2), 0], sh: [Math.floor(torso.w / 2) + 1, 3] };
    var head = spr(o.head || HEAD, null, sw); head.a = { nk: [6, head.h - 1], top: [6, 0] };
    var legs = spr(LEGS, { ft: [6, 9], hp: [6, 0] }, sw), lunge = spr(LUNGE, { ft: [8, 9], hp: [5, 0] }, sw);
    var hat = o.hat ? spr(o.hat, null, sw) : null; if (hat) hat.a = { b: [Math.floor(hat.w / 2) - 1, hat.h - 1] };
    return { kind: 'human', torso: torso, head: head, legs: legs, lunge: lunge, hat: hat, hatDy: o.hatDy || 3,
      arm: { D: aD, U: flipY(aD), F: aF, B: flipX(aF), UB: aUB, UF: flipX(aUB), DB: flipY(aUB), DF: flipX(flipY(aUB)) }, weapon: o.weapon, h: 34 };
  }
  var W = A.W = {
    cutlass: eight(spr(CUT_U, { g: [2, 16], tip: [2, 1] }), spr(CUT_UR, { g: [2, 11], tip: [12, 1] })),
    flame: eight(spr(FLM_U, { g: [2, 16], tip: [2, 1] }), spr(FLM_UR, { g: [2, 11], tip: [12, 1] })),
    baton: eight(spr(BATON_U, { g: [1, 13], tip: [1, 1] }), spr(BATON_UR, { g: [2, 8], tip: [10, 1] })),
    mace: eight(spr(MACE_U, { g: [4, 15], tip: [4, 3] }), spr(MACE_UR, { g: [1, 11], tip: [10, 3] }))
  };
  A.F = {};
  A.F.player = human({ hat: HAT, weapon: W.cutlass });
  A.F.player2 = human({ hat: BANDANA, hatDy: 4, weapon: W.flame, swap: { r: 't', R: 'T', b: 'z', B: 'x' } });
  A.F.grunt = human({ head: HEAD_G, weapon: W.baton, swap: { r: 'w', R: 'W', w: 'b', y: 'B', f: 'y', b: 'c', B: 'C' } });
  A.F.brute = human({ head: HEAD_M, torso: TORSO_M, weapon: W.mace, swap: { b: 'd', B: 'z' }, armSwap: { r: 's', R: 'S', w: 'd' } });

  /* ---------- boss: Captain Ironaxe stand-in (bigger sprites, same pixel size) ---------- */
  var B_HEAD = ['...kkkkkkkkkk....', '..kBBBBBBBBBBk...', '.kBBBBByyBBBBBk..', '.kBBBBByyBBBBBk..', '.kyyyyyyyyyyyykkk', '.kkkkkkkkkkkBBBBk', '..khsssssssskkkk.', '..khskkssskkssk..', '..khssexsssexsk..', '..khSssssssssk...', '..kgggggggggggk..', '..kgdgdgdgdgdgk..', '...kgggggggggk...', '....kkkkkkkkk....'];
  var B_TORSO = ['.kkkkk..kkkkkkkk..kkkkk.', 'kyyyyykkBBBBBBBBkkyyyyyk', 'kyYyYykBBBBwwBBBBkyYyYyk', 'kkkkkkBBBBBwwBBBBBkkkkkk', '.kBBBBBBBBBwwBBBBBBBBk..', '.kBBBBBByBBwwBByBBBBBk..', '.kBBBBBBBBBwwBBBBBBBBk..', '.kxBBBBByBBwwBByBBBBBk..', '.kxBBBBBBBBwwBBBBBBBBk..', '.kxBBBBByBBwwBByBBBBBk..', '.kxBBBBBBBBwwBBBBBBBBk..', '.kxBBBBByBBwwBByBBBBBk..', '.kxBBBBBBBBwwBBBBBBBBk..', '.kxxBBBBBBBwwBBBBBBBBk..', '.kkyyyyyyyyggyyyyyyykk..', '..kxBBBBBBBBBBBBBBBBk...', '..kxBBBBBBBBBBBBBBBBk...', '..kxBBBBBBBBBBBBBBBBk...', '..kxBBBBBBBBBBBBBBBBk...', '..kxBBBBBBBBBBBBBBBBk...', '..kxxBBBBBBBBBBBBBBBk...', '..kxxxBBBBBBBBBBBBBBk...', '...kkkkkkkkkkkkkkkkk....'];
  var B_PLATE = ['kkkkkkkkkkkkkk', 'kggggggggggggk', 'kgGGGGggGGGGgk', 'kgGddGggGddGgk', 'kgGGGGggGGGGgk', 'kggggggggggggk', '.kgGGGGGGGGgk.', '.kggggggggggk.', '..kgGGGGGGgk..', '...kkkkkkkk...'];
  var B_LEGS = ['..kkkkkkk..kkkkkkk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kwwwwwk..kwwwwwk..', '..kWwwwwk..kWwwwwk..', '..kWwwwwk..kWwwwwk..', '..kWWwwwk..kWWwwwk..', '..kxxxxxk..kxxxxxk..', '..kxxxxxk..kxxxxxk..', '..kxxxxxkk.kxxxxxkk.', '..kxxxxxxk.kxxxxxxk.', '..kkkkkkkk.kkkkkkkk.'];
  var B_ARM_D = ['.kkkkk.', 'kBBBBBk', 'kBBBBBk', 'kBBBBBk', 'kxBBBBk', 'kxBBBBk', 'kxBBBBk', 'kxBBBBk', 'kyyyyyk', 'kgggggk', 'kgGGGgk', 'kgGGGgk', '.kkkkk.'];
  var B_ARM_F = ['.kkkkkkkkkkkk.', 'kBBBBBBBByggGk', 'kBBBBBBBByggGk', 'kBBBBBBBByggGk', 'kxxxxxxxxyGGGk', '.kkkkkkkkkkkk.'];
  var AXE_U = ['.....kkk.......', '.....knkkkkk...', '.....knkggggkk.', '.....knkgggggek', '...kkknkGGggggek', '..kGGkykGGggggek', '...kkknkGGggggek', '.....knkgggggek', '.....knkggggkk.', '.....knkkkkk...', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....knk.......', '.....kyk.......', '.....knk.......', '.....knk.......', '.....kkk.......'];
  (function () {
    var aD = spr(B_ARM_D, { sh: [3, 2], hd: [3, 10] }), aF = spr(B_ARM_F, { sh: [2, 2], hd: [11, 2] });
    var torso = spr(B_TORSO, { ft: [11, 22], nk: [11, 0], sh: [18, 5], pl: [11, 3] }), head = spr(B_HEAD, { nk: [8, 13], top: [8, 0] });
    var legs = spr(B_LEGS, { ft: [10, 19], hp: [10, 0] });
    var axU = spr(AXE_U, { g: [6, 25], tip: [6, 4] }), axR = rot(axU);
    var ax = { U: axU, D: flipY(axU), R: axR, L: flipX(axR) }; ax.UR = ax.U; ax.UL = ax.U; ax.DR = ax.R; ax.DL = ax.U; ax.D = ax.U;
    var U = flipY(aD), Bk = flipX(aF);
    A.F.boss = { kind: 'boss', torso: torso, head: head, legs: legs, lunge: legs, hat: null, plate: spr(B_PLATE, { c: [7, 0] }),
      arm: { D: aD, U: U, F: aF, B: Bk, UB: U, UF: U, DB: aD, DF: aD }, weapon: ax, h: 57 };
  })();

  /* poses: lean (art px), bob, legs, arm dir, weapon dir */
  var POSE = A.POSE = {
    idle: { arm: 'DF', wp: 'UR' }, idle2: { arm: 'DF', wp: 'UR', bob: 1 },
    wind: { lean: -2, arm: 'UB', wp: 'UL', bob: 1 }, wind2: { lean: -3, arm: 'UB', wp: 'UL', bob: 2 },
    strike: { lean: 3, legs: 'lunge', arm: 'F', wp: 'R', bob: 1 }, follow: { lean: 2, legs: 'lunge', arm: 'DF', wp: 'DR', bob: 2 },
    guard: { lean: -1, arm: 'UF', wp: 'UL' }, parry: { lean: 1, arm: 'UF', wp: 'UL', legs: 'lunge', bob: 1 },
    hurt: { lean: -4, arm: 'DB', wp: 'DL', bob: 1 }, smashUp: { lean: -1, arm: 'U', wp: 'U', bob: -1 }, smash: { lean: 3, legs: 'lunge', arm: 'F', wp: 'R', bob: 2 },
    kneel: { lean: 2, arm: 'DF', wp: 'DR', bob: 5 }, walk: { arm: 'DF', wp: 'UR', bob: 1, lean: 1 }
  };
  /* draw a figure with feet at (x,y). o: {face, pose, flash (0..1 white), weapon (override), noPlate, noWeapon}. returns {tip:[x,y], hand:[x,y], chest:[x,y], head:[x,y]} */
  var tmp = cv(160, 140) /* a figure never exceeds 160 x 130 art px around its feet */, tx = tmp.getContext('2d');
  A.fig = function (ctx, F, x, y, o) {
    o = o || {}; var p = typeof o.pose === 'string' ? POSE[o.pose] : (o.pose || POSE.idle), face = o.face || 1, lean = (p.lean || 0), bob = p.bob || 0, wp = o.weapon || F.weapon;
    var c = tx, X = 80, Y = 130; c.clearRect(0, 0, 160, 140);
    var legs = p.legs === 'lunge' ? F.lunge : F.legs, big = F.kind === 'boss';
    var hip = put(c, legs, 'ft', X, Y, face, 'hp');
    var ty = hip[1] + 1 + bob, tX = X + face * lean;
    /* weapon behind the body when it points back */
    var sh = [tX + face * (F.torso.a.sh[0] - F.torso.a.ft[0]), ty - F.torso.a.ft[1] + F.torso.a.sh[1]];
    var arm = F.arm[p.arm], hand = [sh[0] + face * (arm.a.hd[0] - arm.a.sh[0]), sh[1] + (arm.a.hd[1] - arm.a.sh[1])], w = wp[p.wp], tip = null;
    var back = p.arm === 'UB' || p.arm === 'DB' || p.arm === 'B';
    function drawW() { if (!o.noWeapon) tip = put(c, w, 'g', hand[0], hand[1], face, 'tip'); }
    if (back) { drawW(); put(c, arm, 'sh', sh[0], sh[1], face); }
    var nk = put(c, F.torso, 'ft', tX, ty, face, 'nk');
    if (F.plate && !o.noPlate) put(c, F.plate, 'c', tX + face * 0, ty - F.torso.a.ft[1] + F.torso.a.pl[1], face);
    var hx = nk[0] + face * (lean > 0 ? 2 : lean < 0 ? -1 : 1), top = put(c, F.head, 'nk', hx, nk[1] + (big ? 2 : 1), face, 'top');
    if (F.hat && !o.noHat) put(c, o.hat || F.hat, 'b', top[0], top[1] + F.hatDy, face);
    if (!back) { drawW(); put(c, arm, 'sh', sh[0], sh[1], face); }
    if (o.flash) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = o.flashCol || '#ffffff'; c.globalAlpha = o.flash >= 1 ? 1 : 0.6; c.fillRect(0, 0, 160, 140); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(13,10,20,0.45)'; var sw = big ? 16 : 9; ctx.fillRect(x - sw, y, sw * 2, 2); ctx.fillRect(x - sw + 2, y + 2, sw * 2 - 4, 1); }
    ctx.drawImage(tmp, Math.round(x) - X, Math.round(y) - Y);
    var d = [Math.round(x) - X, Math.round(y) - Y];
    return { tip: tip ? [tip[0] + d[0], tip[1] + d[1]] : null, hand: [hand[0] + d[0], hand[1] + d[1]], chest: [tX + d[0], ty - 8 + d[1]], head: [hx + d[0], nk[1] - 5 + d[1]], top: top[1] + d[1] - (F.hat ? 5 : 0) };
  };

  /* fig2: the same figure at double size through EPX (Scale2x), so stand-ins are big enough to judge a fight. The final avatar must be DRAWN at this size. */
  var sc1 = cv(160, 140), sx1 = sc1.getContext('2d'), sc2 = cv(320, 280), sx2 = sc2.getContext('2d');
  A.fig2 = function (ctx, F, x, y, o) {
    o = o || {}; var sh = o.shadow !== false; o.shadow = false; sx1.clearRect(0, 0, 160, 140); var r = A.fig(sx1, F, 80, 130, o); o.shadow = sh;
    var w = 160, h = 140, s = sx1.getImageData(0, 0, w, h), Sd = new Uint32Array(s.data.buffer), d = sx2.createImageData(w * 2, h * 2), D = new Uint32Array(d.data.buffer), X, Y;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
      var P = Sd[Y * w + X], i = (Y * 2) * w * 2 + X * 2; if (!P && !(X > 0 && Sd[Y * w + X - 1]) && !(X < w - 1 && Sd[Y * w + X + 1])) continue;
      var a = Y > 0 ? Sd[(Y - 1) * w + X] : 0, b = X < w - 1 ? Sd[Y * w + X + 1] : 0, c = X > 0 ? Sd[Y * w + X - 1] : 0, e = Y < h - 1 ? Sd[(Y + 1) * w + X] : 0, p1 = P, p2 = P, p3 = P, p4 = P;
      if (c === a && c !== e && a !== b) p1 = a; if (a === b && a !== c && b !== e) p2 = b; if (e === c && e !== b && c !== a) p3 = c; if (b === e && b !== a && e !== c) p4 = e;
      D[i] = p1; D[i + 1] = p2; D[i + w * 2] = p3; D[i + w * 2 + 1] = p4;
    }
    sx2.putImageData(d, 0, 0); x = Math.round(x); y = Math.round(y);
    if (sh) { ctx.fillStyle = 'rgba(13,10,20,0.45)'; var sw = F.kind === 'boss' ? 30 : 17; ctx.fillRect(x - sw, y, sw * 2, 3); ctx.fillRect(x - sw + 3, y + 3, sw * 2 - 6, 2); }
    ctx.drawImage(sc2, x - 160, y - 260);
    function m(p) { return p ? [x + (p[0] - 80) * 2, y + (p[1] - 130) * 2] : null; }
    return { tip: m(r.tip), hand: m(r.hand), chest: m(r.chest), head: m(r.head), top: y + (r.top - 130) * 2 };
  };

  /* ---------- 5x7 pixel font (28 px tall on screen at scale 1; nothing smaller exists) ---------- */
  var G = { A: '01110/10001/10001/11111/10001/10001/10001', B: '11110/10001/10001/11110/10001/10001/11110', C: '01111/10000/10000/10000/10000/10000/01111', D: '11110/10001/10001/10001/10001/10001/11110', E: '11111/10000/10000/11110/10000/10000/11111', F: '11111/10000/10000/11110/10000/10000/10000', G: '01111/10000/10000/10011/10001/10001/01111', H: '10001/10001/10001/11111/10001/10001/10001', I: '111/010/010/010/010/010/111', J: '00111/00001/00001/00001/00001/10001/01110', K: '10001/10010/10100/11000/10100/10010/10001', L: '10000/10000/10000/10000/10000/10000/11111', M: '10001/11011/10101/10101/10001/10001/10001', N: '10001/11001/10101/10101/10011/10001/10001', O: '01110/10001/10001/10001/10001/10001/01110', P: '11110/10001/10001/11110/10000/10000/10000', Q: '01110/10001/10001/10001/10101/10010/01101', R: '11110/10001/10001/11110/10100/10010/10001', S: '01111/10000/10000/01110/00001/00001/11110', T: '11111/00100/00100/00100/00100/00100/00100', U: '10001/10001/10001/10001/10001/10001/01110', V: '10001/10001/10001/10001/10001/01010/00100', W: '10001/10001/10001/10101/10101/11011/10001', X: '10001/10001/01010/00100/01010/10001/10001', Y: '10001/10001/01010/00100/00100/00100/00100', Z: '11111/00001/00010/00100/01000/10000/11111',
    0: '01110/10001/10011/10101/11001/10001/01110', 1: '010/110/010/010/010/010/111', 2: '01110/10001/00001/00110/01000/10000/11111', 3: '11110/00001/00001/01110/00001/00001/11110', 4: '00010/00110/01010/10010/11111/00010/00010', 5: '11111/10000/11110/00001/00001/10001/01110', 6: '01110/10000/10000/11110/10001/10001/01110', 7: '11111/00001/00010/00100/01000/01000/01000', 8: '01110/10001/10001/01110/10001/10001/01110', 9: '01110/10001/10001/01111/00001/00001/01110',
    '!': '1/1/1/1/1/0/1', '?': '01110/10001/00001/00110/00100/00000/00100', '.': '0/0/0/0/0/0/1', '-': '000/000/000/111/000/000/000', '+': '00000/00100/00100/11111/00100/00100/00000', 'x': '00000/10001/01010/00100/01010/10001/00000', ':': '0/1/0/0/1/0/0', '%': '11001/11010/00010/00100/01000/01011/10011', "'": '1/1/0/0/0/0/0', '/': '00001/00001/00010/00100/01000/10000/10000', ' ': '000/000/000/000/000/000/000', ',': '00/00/00/00/00/01/10' };
  var GL = {}; Object.keys(G).forEach(function (k) { GL[k] = G[k].split('/'); });
  A.textW = function (s, sc) { var w = 0, i; s = String(s); for (i = 0; i < s.length; i++) w += ((GL[s[i]] || GL['?'])[0].length + 1) * sc; return w - sc; };
  function raw(ctx, s, x, y, sc, col) { ctx.fillStyle = col; for (var i = 0; i < s.length; i++) { var g = GL[s[i]] || GL['?'], r, q; for (r = 0; r < 7; r++) for (q = 0; q < g[r].length; q++) if (g[r][q] === '1') ctx.fillRect(x + q * sc, y + r * sc, sc, sc); x += (g[0].length + 1) * sc; } }
  /* align: 0 left, .5 centre, 1 right. outline: colour or null */
  A.text = function (ctx, s, x, y, sc, col, out, align) {
    s = String(s).toUpperCase().replace(/X(?=\d)/g, 'x'); sc = sc || 1; x = Math.round(x - A.textW(s, sc) * (align || 0)); y = Math.round(y);
    if (out) { for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 2; dy++) if (dx || dy) raw(ctx, s, x + dx, y + dy, sc, out); }
    raw(ctx, s, x, y, sc, col);
  };

  /* ---------- FX shapes (hard edged, on the art grid) ---------- */
  /* crescent smear: centre (x,y), radius r, thickness th, from angle a0 to a1 (radians, canvas sense) */
  A.smear = function (ctx, x, y, r, th, a0, a1, col, col2) {
    var i, j, R2 = r * r, off = th * 0.9;
    for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) {
      var d = i * i + j * j; if (d > R2) continue; var an = Math.atan2(j, i); if (a0 <= a1 ? (an < a0 || an > a1) : (an < a0 && an > a1)) continue;
      var mid = (a0 + a1) / 2, ox = -Math.cos(mid) * off, oy = -Math.sin(mid) * off, d2 = (i - ox) * (i - ox) + (j - oy) * (j - oy);
      if (d2 < R2 * 0.98) continue; ctx.fillStyle = (d > R2 * 0.78 || !col2) ? col : col2; ctx.fillRect(Math.round(x + i), Math.round(y + j), 1, 1);
    }
  };
  /* impact star: 4 long spikes + 4 short, n = size */
  A.star = function (ctx, x, y, n, col, core) {
    x = Math.round(x); y = Math.round(y); var i; ctx.fillStyle = col;
    for (i = 0; i <= n; i++) { var w = Math.max(1, Math.round((n - i) / 3)); ctx.fillRect(x + i, y - (w >> 1), 1, w); ctx.fillRect(x - i, y - (w >> 1), 1, w); ctx.fillRect(x - (w >> 1), y + i, w, 1); ctx.fillRect(x - (w >> 1), y - i, w, 1); }
    var m = Math.round(n * 0.55); for (i = 0; i <= m; i++) { var q = i < m * 0.6 ? 2 : 1; ctx.fillRect(x + i, y + i, q, q); ctx.fillRect(x - i - q + 1, y + i, q, q); ctx.fillRect(x + i, y - i - q + 1, q, q); ctx.fillRect(x - i - q + 1, y - i - q + 1, q, q); }
    if (core) { ctx.fillStyle = core; var c = Math.max(1, Math.round(n / 4)); ctx.fillRect(x - c, y - c, c * 2 + 1, c * 2 + 1); }
  };
  /* four corner brackets of a square "ring" with half-size r (timing ring: pixel, never a smooth circle) */
  A.brackets = function (ctx, x, y, r, len, th, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r); ctx.fillStyle = col; var s, t;
    for (s = -1; s <= 1; s += 2) for (t = -1; t <= 1; t += 2) { var cx = x + s * r, cy = y + t * r; ctx.fillRect(s > 0 ? cx - len + 1 : cx, t > 0 ? cy - th + 1 : cy, len, th); ctx.fillRect(s > 0 ? cx - th + 1 : cx, t > 0 ? cy - len + 1 : cy, th, len); }
  };
  A.disc = function (ctx, x, y, r, col) { ctx.fillStyle = col; for (var j = -r; j <= r; j++) { var w = Math.floor(Math.sqrt(r * r - j * j)); ctx.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); } };

  /* ---------- stages: a PLACE per story arc. Drawn into a world buffer WxH (art px); floor line at fy. t animates. ---------- */
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  A.hash = hash;
  function bands(c, W, list) { var y = 0; list.forEach(function (b) { c.fillStyle = b[1]; c.fillRect(0, y, W, b[0]); y += b[0]; }); return y; }
  function cloud(c, x, y, w, col, col2) { c.fillStyle = col; c.fillRect(x, y, w, 3); c.fillRect(x + 3, y - 2, w - 9, 2); c.fillRect(x + 7, y - 4, Math.max(3, w - 20), 2); c.fillStyle = col2; c.fillRect(x + 2, y + 3, w - 4, 1); }
  function planks(c, W, H, fy, a, b, line) { c.fillStyle = a; c.fillRect(0, fy, W, H - fy); c.fillStyle = b; for (var y = fy + 5; y < H; y += 7) c.fillRect(0, y, W, 1); c.fillStyle = line; for (var i = 0; i < 40; i++) { var x = Math.floor(hash(i) * W), r = Math.floor(hash(i + 50) * 5); c.fillRect(x, fy + r * 7 - 1, 1, 6); } c.fillStyle = b; c.fillRect(0, fy, W, 1); }
  A.stage = function (c, kind, W, H, fy, t) {
    var i, x, y, f2 = Math.floor(t * 3) % 2, f4 = Math.floor(t * 6) % 4;
    if (kind === 'base') {            /* arc 1: a navy base yard at sunset */
      bands(c, W, [[26, '#3a2f5c'], [22, '#6a3f6e'], [20, '#a8506a'], [18, '#d9744f'], [16, '#f0a04b'], [200, '#f6c66a']]);
      A.disc(c, 290, 92, 20, '#fff0b8'); A.disc(c, 290, 92, 16, '#fffbe0');
      cloud(c, 40 + Math.floor(t * 2) % 60, 34, 46, '#8a4a72', '#6a3f6e'); cloud(c, 190 + Math.floor(t * 1.2) % 40, 52, 60, '#c9627a', '#a8506a'); cloud(c, 330, 30, 40, '#8a4a72', '#6a3f6e');
      c.fillStyle = '#3f5f8f'; c.fillRect(0, 102, W, 30); c.fillStyle = '#5a7fae'; for (i = 0; i < 26; i++) { x = Math.floor(hash(i + 7) * W); y = 104 + Math.floor(hash(i + 90) * 24); c.fillRect((x + (f2 ? 2 : 0)) % W, y, 6 + Math.floor(hash(i) * 8), 1); }
      c.fillStyle = '#ffe9a8'; for (i = 0; i < 7; i++) c.fillRect(282 + (i % 2) * 3 - i, 103 + i * 3 + (f2 && i % 2 ? 1 : 0), 16 + i * 2, 1);
      /* far fortress */
      c.fillStyle = '#4a3a66'; c.fillRect(20, 76, 120, 40); c.fillRect(34, 56, 26, 24); c.fillRect(96, 64, 20, 16); for (i = 0; i < 12; i++) c.fillRect(20 + i * 10, 72, 6, 4);
      c.fillStyle = '#f0a04b'; c.fillRect(42, 64, 3, 5); c.fillRect(50, 64, 3, 5); c.fillRect(102, 70, 3, 4); c.fillStyle = '#3a2f5c'; c.fillRect(46, 40, 1, 16);
      c.fillStyle = '#c4ccd8'; c.fillRect(47, 40 + (f2 ? 1 : 0), 9, 5); c.fillStyle = '#2f4a8a'; c.fillRect(49, 41 + (f2 ? 1 : 0), 4, 3);
      /* near wall */
      c.fillStyle = '#5c4a6e'; c.fillRect(0, 118, W, fy - 118); c.fillStyle = '#4a3a5e'; for (y = 122; y < fy; y += 8) c.fillRect(0, y, W, 1);
      for (y = 118; y < fy; y += 8) for (x = ((y / 8) % 2) * 10; x < W; x += 20) c.fillRect(x, y, 1, 8);
      c.fillStyle = '#5c4a6e'; for (x = 0; x < W; x += 16) c.fillRect(x, 112, 10, 6); c.fillStyle = '#7a648a'; for (x = 0; x < W; x += 16) c.fillRect(x, 112, 10, 1); c.fillRect(0, 118, W, 1);
      /* banners */
      for (i = 0; i < 3; i++) { x = 70 + i * 130; c.fillStyle = '#2b2238'; c.fillRect(x, 100, 2, 34); c.fillStyle = '#e9e2d0'; c.fillRect(x + 2, 102, 18, 22); c.fillRect(x + 2 + (f2 ? 1 : 0), 124, 17, 3); c.fillStyle = '#2f4a8a'; c.fillRect(x + 6, 106, 10, 2); c.fillRect(x + 10, 104, 2, 12); c.fillRect(x + 7, 114, 8, 2); c.fillRect(x + 6, 110, 2, 5); c.fillRect(x + 14, 110, 2, 5); }
      /* yard floor */
      c.fillStyle = '#8a6f7a'; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#a58a8f'; c.fillRect(0, fy, W, 1); c.fillStyle = '#6e5766';
      for (y = fy + 6; y < H; y += 7) c.fillRect(0, y, W, 1); for (i = 0; i < 46; i++) { x = Math.floor(hash(i + 3) * W); c.fillRect(x, fy + Math.floor(hash(i + 60) * 5) * 7, 1, 6); }
      /* crates and a cannon */
      crate(c, 28, fy, 18); crate(c, 46, fy, 13); crate(c, 34, fy - 18, 12); barrel(c, 352, fy); barrel(c, 368, fy);
    } else if (kind === 'deck') {     /* a ship's deck at night */
      bands(c, W, [[30, '#0f1430'], [30, '#162048'], [30, '#1f2f66'], [200, '#2a427f']]);
      for (i = 0; i < 50; i++) { c.fillStyle = hash(i + f4 * 0.01) > 0.5 || (i + f4) % 5 ? '#cfe0ff' : '#5a7fae'; c.fillRect(Math.floor(hash(i) * W), Math.floor(hash(i + 20) * 80), 1, 1); }
      A.disc(c, 70, 40, 15, '#e9f0ff'); A.disc(c, 76, 36, 12, '#162048');
      c.fillStyle = '#1c2c5e'; c.fillRect(0, 100, W, 40); c.fillStyle = '#3a5a9a'; for (i = 0; i < 30; i++) { x = Math.floor(hash(i + 7) * W); y = 102 + Math.floor(hash(i + 90) * 34); c.fillRect((x + (f2 ? 3 : 0)) % W, y, 8, 1); }
      /* mast, sail, rigging */
      c.fillStyle = '#3d2618'; c.fillRect(196, 0, 8, fy); c.fillStyle = '#5a3a22'; c.fillRect(198, 0, 2, fy); c.fillStyle = '#3d2618'; c.fillRect(120, 22, 160, 4);
      c.fillStyle = '#d8cfb8'; c.fillRect(126, 26, 148, 46); c.fillStyle = '#b9ad94'; for (i = 0; i < 5; i++) c.fillRect(126 + i * 30 + 28, 26, 1, 46); c.fillRect(126, 68 + (f2 ? 1 : 0), 148, 4);
      c.fillStyle = '#2b2238'; A.disc(c, 200, 46, 9, '#2b2238'); c.fillStyle = '#d8cfb8'; c.fillRect(196, 43, 3, 3); c.fillRect(202, 43, 3, 3); c.fillRect(198, 50, 5, 2);
      c.fillStyle = '#3d2618'; for (i = 0; i < 40; i++) { c.fillRect(120 - i * 2, 24 + i * 3, 1, 3); c.fillRect(280 + i * 2, 24 + i * 3, 1, 3); }
      /* rail */
      c.fillStyle = '#5a3a22'; c.fillRect(0, fy - 22, W, 3); c.fillStyle = '#7a5232'; c.fillRect(0, fy - 22, W, 1); c.fillStyle = '#5a3a22'; for (x = 6; x < W; x += 14) c.fillRect(x, fy - 19, 3, 19);
      /* lanterns */
      for (i = 0; i < 2; i++) { x = 100 + i * 200; c.fillStyle = '#2b2238'; c.fillRect(x, fy - 40, 1, 12); c.fillRect(x - 2, fy - 28, 5, 7); c.fillStyle = f2 ? '#ffd86b' : '#ffb84a'; c.fillRect(x - 1, fy - 27, 3, 5); }
      planks(c, W, H, fy, '#7a5232', '#5a3a22', '#4a2e1a'); barrel(c, 30, fy); barrel(c, 364, fy); crate(c, 344, fy, 14);
    } else if (kind === 'town') {     /* a burning town */
      bands(c, W, [[30, '#1a0f1e'], [26, '#3a1420'], [24, '#6e1f1c'], [22, '#b33a18'], [200, '#f07a22']]);
      for (i = 0; i < 9; i++) { x = i * 48 - 10; var hh = 40 + Math.floor(hash(i + 4) * 46); c.fillStyle = '#1a0f1e'; c.fillRect(x, fy - hh, 38, hh); for (y = 0; y < 10; y++) c.fillRect(x + y * 2 - 2, fy - hh - 10 + y, 42 - y * 4, 1);
        c.fillStyle = (i + f2) % 3 ? '#ffb84a' : '#ff7a2e'; c.fillRect(x + 6, fy - hh + 10, 6, 8); c.fillRect(x + 24, fy - hh + 14, 6, 8); if (hh > 60) c.fillRect(x + 14, fy - hh + 34, 6, 8);
        /* fire tongues on the roofs */
        var k; for (k = 0; k < 5; k++) { var fx = x + 4 + k * 7, fh = 6 + Math.floor(hash(i * 9 + k + f4 * 3) * 14); c.fillStyle = '#ff7a2e'; c.fillRect(fx, fy - hh - fh, 4, fh); c.fillStyle = '#ffd86b'; c.fillRect(fx + 1, fy - hh - fh + 4, 2, Math.max(1, fh - 5)); } }
      for (i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#ffd86b' : '#ff7a2e'; x = Math.floor(hash(i) * W); y = (Math.floor(hash(i + 31) * 160) - Math.floor(t * (14 + i % 9))) % 160; if (y < 0) y += 160; c.fillRect(x + (f2 ? 1 : 0), y, 1, 1 + i % 2); }
      c.fillStyle = '#3a2a2e'; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#5a3a34'; c.fillRect(0, fy, W, 1); c.fillStyle = '#2a1c22'; for (y = fy + 6; y < H; y += 7) c.fillRect(0, y, W, 1);
      for (i = 0; i < 50; i++) { x = Math.floor(hash(i + 3) * W); c.fillRect(x, fy + Math.floor(hash(i + 60) * 5) * 7, 1, 6); } crate(c, 20, fy, 14);
    } else if (kind === 'beast') {    /* the back of a sea beast in a storm */
      bands(c, W, [[40, '#161c2c'], [30, '#222c40'], [30, '#2f3d54'], [200, '#3d5068']]);
      cloud(c, 20, 24, 90, '#2f3d54', '#222c40'); cloud(c, 160, 16, 120, '#2f3d54', '#222c40'); cloud(c, 300, 30, 90, '#2f3d54', '#222c40');
      if (Math.floor(t * 2) % 5 === 0) { c.fillStyle = '#e9f0ff'; x = 250; y = 20; for (i = 0; i < 22; i++) { c.fillRect(x, y, 2, 4); y += 4; x += (hash(i + 2) > 0.5 ? 2 : -3); } }
      c.fillStyle = '#c4d4e8'; for (i = 0; i < 60; i++) { x = (Math.floor(hash(i) * W) - Math.floor(t * 60)) % W; if (x < 0) x += W; y = (Math.floor(hash(i + 9) * 150) + Math.floor(t * 120)) % 150; c.fillRect(x, y, 1, 3); }
      /* the neck and head rising behind */
      c.fillStyle = '#1d5f5c'; for (i = 0; i < 70; i++) { x = 300 + Math.round(Math.sin(i / 14) * 12); c.fillRect(x, fy - i, 34, 1); } c.fillRect(270, fy - 96, 70, 28); c.fillRect(256, fy - 88, 20, 16);
      c.fillStyle = '#2f8f83'; for (i = 0; i < 70; i += 6) { x = 300 + Math.round(Math.sin(i / 14) * 12); c.fillRect(x + 4, fy - i, 8, 2); c.fillRect(x + 20, fy - i - 3, 8, 2); }
      c.fillStyle = '#ffd86b'; c.fillRect(282, fy - 88, 8, 6); c.fillStyle = '#0d0a14'; c.fillRect(285 + (f2 ? 1 : 0), fy - 88, 2, 6); c.fillStyle = '#f4ead8'; for (i = 0; i < 5; i++) c.fillRect(258 + i * 4, fy - 73, 2, 4);
      /* waves */
      c.fillStyle = '#2a4a6a'; c.fillRect(0, fy - 16, W, 16); c.fillStyle = '#5a8ab0'; for (i = 0; i < 24; i++) { x = (i * 18 + (f2 ? 4 : 0)) % W; c.fillRect(x, fy - 16 + (i % 3) * 4, 10, 1); }
      /* scaled back as the floor */
      c.fillStyle = '#1d5f5c'; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#2f8f83'; c.fillRect(0, fy, W, 1);
      for (y = 0; y < 5; y++) for (x = (y % 2) * 8 - 8; x < W; x += 16) { c.fillStyle = '#17494a'; c.fillRect(x, fy + 3 + y * 7, 14, 1); c.fillRect(x + 14, fy + 1 + y * 7, 1, 3); c.fillStyle = '#2f8f83'; c.fillRect(x + 2, fy + 1 + y * 7, 8, 1); }
      /* back fins */
      for (i = 0; i < 4; i++) { x = 30 + i * 112; c.fillStyle = '#17494a'; for (y = 0; y < 14; y++) c.fillRect(x + y, fy - 14 + y, 14 - y, 1); }
    }
  };
  function crate(c, x, fy, s) { c.fillStyle = '#1b1326'; c.fillRect(x, fy - s, s, s); c.fillStyle = '#8a5a32'; c.fillRect(x + 1, fy - s + 1, s - 2, s - 2); c.fillStyle = '#5f3c20'; c.fillRect(x + 1, fy - s + 1, s - 2, 2); c.fillRect(x + 1, fy - 3, s - 2, 2); for (var i = 2; i < s - 2; i++) c.fillRect(x + i, fy - s + i, 2, 1); }
  function barrel(c, x, fy) { c.fillStyle = '#1b1326'; c.fillRect(x, fy - 16, 12, 16); c.fillStyle = '#7a4a2a'; c.fillRect(x + 1, fy - 15, 10, 14); c.fillStyle = '#4a5266'; c.fillRect(x + 1, fy - 12, 10, 2); c.fillRect(x + 1, fy - 5, 10, 2); c.fillStyle = '#9a6a3a'; c.fillRect(x + 3, fy - 15, 2, 14); }
  A.crate = crate; A.barrel = barrel;
  /* chunky HP bar on the art grid: w wide, 6 tall; frac 0..1; ghost = trailing damage part */
  A.bar = function (c, x, y, w, frac, ghost, col, right, label) {
    var h = 11; c.fillStyle = '#1b1326'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = '#3b3350'; c.fillRect(x, y, w, h);
    var fw = Math.max(0, Math.round(w * frac)), gw = Math.max(fw, Math.round(w * ghost));
    c.fillStyle = '#f4ead8'; if (right) c.fillRect(x + w - gw, y, gw, h); else c.fillRect(x, y, gw, h);
    c.fillStyle = col; if (right) c.fillRect(x + w - fw, y, fw, h); else c.fillRect(x, y, fw, h);
    c.fillStyle = 'rgba(255,255,255,0.3)'; if (right) c.fillRect(x + w - fw, y + 1, fw, 1); else c.fillRect(x, y + 1, fw, 1);
    if (label !== undefined) A.text(c, label, x + w / 2, y + 2, 1, '#f4ead8', '#1b1326', 0.5);
  };
})();
