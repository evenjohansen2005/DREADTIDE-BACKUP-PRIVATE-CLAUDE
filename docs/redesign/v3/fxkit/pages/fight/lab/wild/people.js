/* lab/wild/people.js: STAND-IN figures (shared/people.js did not exist when this was made). Hand-placed heads, hats, torsos and weapons;
   arms and legs are 2 px pixel bones so one figure can take any pose. Everything faces right; flip for the other side.
   The avatar builder must replace this: see NOTES.md "what the avatar builder must provide". */
(function () {
  'use strict';
  var W = window.W, P = window.PEOPLE = {}, INK = '#14101f';
  var HEAD = ["..hhhhh..", ".hhhhhhh.", ".hhhssss.", ".hdssese.", ".hdssssss", "..dsssss.", "..dssmms.", "...dsss.."];
  var HATS = {
    bandana: { r: ["...rrrrrr..", "..rrrrrrrr.", "RRrRrrrrrr.", "R.R........", "R.........."], dx: -1, dy: -1 },
    tricorn: { r: ["....kkkkk..", "...kkkkkkk.", "kkyyyyyyyykk", ".kkkkkkkkkk."], dx: -1, dy: -2 },
    scarf: { r: ["..GGGGGG...", ".GGGGGGGG..", ".GgGGGGGG..", "Gg.........", "g.........."], dx: -1, dy: -1 },
    toque: { r: ["..wwwwww...", ".wwwwwwww..", ".wwwwwwww..", "..wwwwww...", "..wWWWWw...", "..wwwwww..."], dx: -1, dy: -4 },
    cap: { r: ["..bbbbbb...", ".bbbbbbbb..", ".byyybbbbbb"], dx: -1, dy: -1 },
    marine: { r: ["..wwwwww...", ".wwwwwwww..", ".wwbbwwwwbb"], dx: -1, dy: -1 },
    none: { r: ["."], dx: 0, dy: 0 }
  };
  var TORSO = {
    vest: [".vvsvv.", "vvvssvv", "vvsssvv", "vvsssvv", "vvsssvv", "yyyyyyy", "yyyyyyy", ".ppppp."],
    coatc: [".vyvyv.", "vvyvyvv", "vvvyvvv", "vvyvyvv", "vvvyvvv", "yyyyyyy", "vvvvvvv", "vvvpvvv"],
    shirt: [".wbbbw.", "wwwbwww", "wwwwwww", "wwwwwww", "wwwwwww", "wwwwwww", "kkkkkkk", ".bbbbb."],
    robe: [".wwsww.", "wwwssww", "wwwwsww", "wwwwwww", "ggggggg", "ggggggg", "ggggggg", ".kkkkk."],
    suit: [".kkwkk.", "kkkwkkk", "kkaaakk", "kkaaakk", "kkaaakk", "kkaaakk", "kkaaakk", ".kkkkk."],
    overall: [".oyyyo.", "ooyyyoo", "ooooooo", "ooYoYoo", "ooooooo", "ooooooo", "ooooooo", ".ooooo."],
    brute: ["wwwbbbwww", "wwwwbwwww", "wwwwwwwww", "wwwwwwwww", "wwwwwwwww", "wwwwwwwww", "wwwwwwwww", "kkkkyykkk", ".bbbbbbb."]
  };
  var BOSS_HEAD = ["...hhhhhhh...", "..hhhhhhhhh..", ".hhhhhhhhhhh.", ".hhsssssssss.", ".hsskkksskkk.", ".hdssesssess.", ".ddssssssssss", ".ddsjjjjjjjj.", "..djJjJjJjJj.", "..djjjjjjjjj.", "...jjjjjjjj.."];
  var BOSS_HAT = ["...wwwwwwwww...", "..wwwwwwwwwww..", "..wwwwyywwwww..", "..bbbbbbbbbbb..", "..bbbbbbbbbbbbbb"];
  var BOSS_TORSO = ["yyyccwwwwccyyy", "yyyccwwwwccyyy", "cccccwkkwccccc", "ccccccwwcccccc", ".cccccwwccccc.", ".cccccwwccccc.", ".ccccgwwgcccc.", ".cccccwwccccc.", ".cccccwwccccc.", ".kkkkkyykkkkk.", ".cccccccccccc.", ".cccccccccccc."];
  var AXE = ["....AAAAAAAA", "....aaaaaaaA", ".....aaaaaaa", "......aaaaa.", ".......aaa..", "hhhhhhhhhhhh", "hhhhhhhhhhhh", ".......aaa..", "......aaaaa."];
  var BASE = { s: '#f0b890', d: '#c88a68', e: '#1a1424', m: '#7a2a2a', k: '#22202e', w: '#f4f1e6', W: '#c9c6bd', y: '#f2c14e', Y: '#b8862c', b: '#2f5fa8', r: '#d8402f', R: '#9c2a22', G: '#2e8b57', g: '#1f6b43', v: '#c93a2c', p: '#2b3350', a: '#e9e6da', o: '#8a5a34', c: '#27345f', j: '#9aa3b2', J: '#5d6676', n: '#c88a68', A: '#f7fbff', h: '#1c1a24' };
  function pal(o) { var p = {}, k; for (k in BASE) p[k] = BASE[k]; for (k in o) p[k] = o[k]; return p; }
  function mkDef(o) {
    var p = pal(o.pal || {}), d = { pal: p, L: o.L || 4, A: o.A || 4, th: o.th || 2, big: !!o.big, weapon: o.weapon || 'none', name: o.name };
    d.head = W.spr(o.big ? BOSS_HEAD : HEAD, p); d.hat = o.big ? { c: W.spr(BOSS_HAT, p), dx: -1, dy: -3 } : { c: W.spr(HATS[o.hat || 'none'].r, p), dx: HATS[o.hat || 'none'].dx, dy: HATS[o.hat || 'none'].dy };
    d.torso = W.spr(o.big ? BOSS_TORSO : TORSO[o.torso], p); d.arm = o.arm || p.s; d.armD = o.armD || p.d; d.leg = o.leg || p.p; d.legD = o.legD || '#1c2238'; d.boot = o.boot || '#3a2a22'; d.hand = p.s;
    d.axe = W.spr(AXE, pal({ a: '#aab4c4', A: '#f7fbff', h: '#5d6676' }));
    return d;
  }
  P.defs = {
    captain: mkDef({ name: 'YOU', hat: 'bandana', torso: 'vest', weapon: 'cutlass', pal: { h: '#1c1a24' } }),
    captain2: mkDef({ name: 'YOU', hat: 'tricorn', torso: 'coatc', weapon: 'flame', pal: { h: '#1c1a24', v: '#2d2a3e' }, arm: '#2d2a3e', armD: '#1d1b2a' }),
    swordsman: mkDef({ name: 'SWORDSMAN', hat: 'scarf', torso: 'robe', weapon: 'katana2', pal: { h: '#3c6b4a' }, arm: '#f4f1e6', armD: '#c9c6bd', leg: '#22202e', legD: '#14121c' }),
    cook: mkDef({ name: 'COOK', hat: 'toque', torso: 'suit', weapon: 'none', pal: { h: '#d9b24a' }, arm: '#22202e', armD: '#14121c', leg: '#22202e', legD: '#14121c', boot: '#0e0c14' }),
    sniper: mkDef({ name: 'SNIPER', hat: 'cap', torso: 'overall', weapon: 'rifle', pal: { h: '#3a2a22', b: '#6b4a2c' }, leg: '#8a5a34', legD: '#6b4426' }),
    grunt: mkDef({ name: 'MARINE GRUNT', hat: 'marine', torso: 'shirt', weapon: 'saber', pal: { h: '#6b4a2c' }, arm: '#f4f1e6', armD: '#c9c6bd', leg: '#2f5fa8', legD: '#234a86' }),
    brute: mkDef({ name: 'IRON MACE', hat: 'marine', torso: 'brute', weapon: 'mace', L: 5, A: 5, th: 3, pal: { h: '#22202e', s: '#d9a077', d: '#b07a55' }, leg: '#2f5fa8', legD: '#234a86' }),
    boss: mkDef({ name: 'CAPTAIN IRONAXE', big: true, weapon: 'axearm', L: 7, A: 7, th: 4, pal: { h: '#c9b458', s: '#e0a880', d: '#b07a55' }, arm: '#27345f', armD: '#1a2444', leg: '#f4f1e6', legD: '#c9c6bd', boot: '#22202e' })
  };
  P.POSE = {
    idle: { aF: [12, 40], aB: [-15, 10], lF: [14, -4], lB: [-14, 4], by: 0, lean: 0, wa: 60 },
    ready: { aF: [45, 110], aB: [-30, 60], lF: [28, -10], lB: [-26, 10], by: 1, lean: 1, wa: 45 },
    windup: { aF: [-110, -165], aB: [50, 95], lF: [34, -10], lB: [-30, 0], by: 1, lean: -2, wa: 140 },
    strike: { aF: [95, 80], aB: [-70, -30], lF: [55, 0], lB: [-48, -20], by: 2, lean: 3, wa: -15 },
    hurt: { aF: [-50, -90], aB: [-70, -110], lF: [35, 45], lB: [-10, 30], by: 0, lean: -3, wa: 120, hd: [-1, 1] },
    kickup: { aF: [-60, -30], aB: [40, 70], lF: [140, 150], lB: [-8, 0], by: 0, lean: -3, wa: 100 },
    crouch: { aF: [20, 70], aB: [-20, 40], lF: [55, -40], lB: [-55, 40], by: 3, lean: 0, wa: 30 },
    jump: { aF: [150, 170], aB: [-150, -170], lF: [45, -50], lB: [-30, -60], by: 0, lean: 0, wa: 100 },
    over: { aF: [170, 195], aB: [160, 185], lF: [30, -50], lB: [-40, -30], by: 0, lean: -2, wa: 110 },
    smash: { aF: [55, 35], aB: [45, 25], lF: [50, 10], lB: [-40, -50], by: 1, lean: 3, wa: -60 },
    shoot: { aF: [92, 90], aB: [80, 100], lF: [22, -6], lB: [-26, 8], by: 1, lean: 1, wa: 0 },
    cheer: { aF: [165, 180], aB: [-165, -180], lF: [14, -4], lB: [-14, 4], by: 0, lean: 0, wa: 90 },
    run1: { aF: [-50, 20], aB: [50, 90], lF: [50, -20], lB: [-40, -60], by: 1, lean: 2, wa: 30 },
    run2: { aF: [50, 90], aB: [-50, 20], lF: [-40, -60], lB: [50, -20], by: 0, lean: 2, wa: 30 },
    axeup: { aF: [150, 175], aB: [-20, 40], lF: [30, -8], lB: [-30, 6], by: 1, lean: -2, wa: 90 },
    axedown: { aF: [70, 50], aB: [-60, -20], lF: [50, 0], lB: [-45, -15], by: 3, lean: 4, wa: -45 },
    arms: { aF: [60, 150], aB: [70, 160], lF: [18, -4], lB: [-18, 4], by: 0, lean: 0, wa: 90 }
  };
  P.mix = function (a, b, t) { var o = {}, k; for (k in a) { var u = a[k], v = b[k] === undefined ? u : b[k]; o[k] = typeof u === 'number' ? u + (v - u) * t : [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; } return o; };
  var T = W.cv(96, 96), tg = T.getContext('2d'), T2 = W.cv(96, 96), t2 = T2.getContext('2d');
  function bone(x, y, a, len) { a = a * Math.PI / 180; return [x + Math.sin(a) * len, y + Math.cos(a) * len]; }
  /* draws one figure with its feet at (x,y). o: flip, q (quarter turns, for a tumbling body), white (hit flash colour), bob, sc (whole-number scale) */
  P.fig = function (g, d, pose, x, y, o) {
    o = o || {}; var ox = 48, oy = 74, L = d.L, A = d.A, th = d.th, p = pose, tw = d.torso.width, tH = d.torso.height, by = Math.round(p.by || 0) + (o.bob || 0);
    tg.clearRect(0, 0, 96, 96);
    var hipY = oy - Math.round(L * 1.85) + by, hipX = ox, shX = ox + Math.round(p.lean || 0), shY = hipY - tH + 2, hd = p.hd || [0, 0];
    function limb(x0, y0, an, len, col, t, end, endCol) { var k = bone(x0, y0, an[0], len), f = bone(k[0], k[1], an[0] + an[1] - an[0] * 0 + (an[1] - an[0]) * 0, len); f = bone(k[0], k[1], an[1], len); W.pline(tg, x0, y0, k[0], k[1], t, col); W.pline(tg, k[0], k[1], f[0], f[1], t, col); if (end) W.rect(tg, Math.round(f[0]) - Math.floor(end / 2), Math.round(f[1]) - Math.floor(end / 2), end + (endCol === d.boot ? 1 : 0), end, endCol); return f; }
    limb(shX - 1, shY + 1, p.aB, A, d.armD, th, th, d.pal.d);
    if (d.weapon === 'katana2') { var hb = bone(bone(shX - 1, shY + 1, p.aB[0], A)[0], bone(shX - 1, shY + 1, p.aB[0], A)[1], p.aB[1], A); blade(hb, (p.wa || 0) + 25, 9, '#c9c6bd', '#8d8a99'); }
    limb(hipX - 1, hipY, p.lB, L, d.legD, th, th, d.boot);
    var tx = Math.round((hipX + shX) / 2 - tw / 2), ty = hipY - tH + 1; tg.drawImage(d.torso, tx, ty);
    limb(hipX + 1, hipY, p.lF, L, d.leg, th, th, d.boot);
    var hx = shX - Math.floor(d.head.width / 2) + 1 + hd[0], hy = ty - d.head.height + 1 + hd[1]; tg.drawImage(d.head, hx, hy); tg.drawImage(d.hat.c, hx + d.hat.dx, hy + d.hat.dy);
    var hand = limb(shX + 1, shY + 1, p.aF, A, d.arm, th, d.weapon === 'axearm' ? 0 : th, d.hand);
    function blade(h, ang, len, c1, c2) { var r = ang * Math.PI / 180, ex = h[0] + Math.cos(r) * len, ey = h[1] - Math.sin(r) * len; W.pline(tg, h[0], h[1], ex, ey, 2, c2); W.pline(tg, h[0], h[1] - 1, ex, ey - 1, 1, c1); W.rect(tg, Math.round(h[0]) - 1, Math.round(h[1]) - 1, 3, 3, '#f2c14e'); }
    var wa = p.wa || 0;
    if (d.weapon === 'cutlass' || d.weapon === 'saber') blade(hand, wa, d.weapon === 'cutlass' ? 10 : 8, '#f7fbff', '#aab4c4');
    else if (d.weapon === 'katana2') blade(hand, wa, 10, '#f7fbff', '#aab4c4');
    else if (d.weapon === 'mace') { var r = wa * Math.PI / 180, ex = hand[0] + Math.cos(r) * 8, ey = hand[1] - Math.sin(r) * 8; W.pline(tg, hand[0], hand[1], ex, ey, 2, '#6b4a2c'); W.disc(tg, ex, ey, 3, '#5d6676'); W.rect(tg, ex - 1, ey - 2, 2, 2, '#aab4c4'); W.rect(tg, ex - 4, ey, 1, 1, '#aab4c4'); W.rect(tg, ex + 4, ey, 1, 1, '#aab4c4'); W.rect(tg, ex, ey - 4, 1, 1, '#aab4c4'); W.rect(tg, ex, ey + 4, 1, 1, '#aab4c4'); }
    else if (d.weapon === 'rifle') { var r2 = wa * Math.PI / 180, e2x = hand[0] + Math.cos(r2) * 11, e2y = hand[1] - Math.sin(r2) * 11; W.pline(tg, hand[0] - Math.cos(r2) * 4, hand[1] + Math.sin(r2) * 4, e2x, e2y, 2, '#5a3b22'); W.pline(tg, hand[0] + Math.cos(r2) * 3, hand[1] - Math.sin(r2) * 3 - 1, e2x, e2y - 1, 1, '#aab4c4'); }
    else if (d.weapon === 'axearm') { var q = ((Math.round(wa / 90) % 4) + 4) % 4, ax = d.axe, cxp = Math.round(hand[0]), cyp = Math.round(hand[1]); tg.save(); tg.translate(cxp, cyp); tg.rotate(-q * Math.PI / 2); tg.drawImage(ax, -2, -6); tg.restore(); }
    else if (d.weapon === 'flame') { var fl = (W.frame >> 2) % 3; W.rect(tg, hand[0] - 2, hand[1] - 3 - fl, 4, 4 + fl, '#ff9a2e'); W.rect(tg, hand[0] - 1, hand[1] - 2, 2, 3, '#ffe27a'); W.rect(tg, hand[0] - 1 + (fl - 1), hand[1] - 5 - fl, 1, 2, '#ff9a2e'); }
    W.outline(T, INK);
    var src = T;
    if (o.white) { t2.clearRect(0, 0, 96, 96); t2.globalCompositeOperation = 'source-over'; t2.drawImage(T, 0, 0); t2.globalCompositeOperation = 'source-in'; t2.fillStyle = o.white; t2.fillRect(0, 0, 96, 96); t2.globalCompositeOperation = 'source-over'; src = T2; }
    g.save(); g.translate(Math.round(x), Math.round(y)); if (o.alpha !== undefined) g.globalAlpha = o.alpha; var sc = o.sc || 1; g.scale(o.flip ? -sc : sc, sc);
    if (o.q) { g.translate(0, -Math.round(L * 1.85 + tH / 2)); g.rotate(o.q * Math.PI / 2); g.translate(0, Math.round(L * 1.85 + tH / 2)); }
    g.drawImage(src, -ox, -oy); g.restore();
  };
  P.h = function (d) { return Math.round(d.L * 1.85) + d.torso.height + d.head.height; };
})();
